import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Box,
  Undo2,
  Redo2,
  Edit3,
  Plus,
  BookOpen,
  Palette,
  X,
  Upload,
} from 'lucide-react';
import type {
  ScrapbookState,
  ScrapbookPage,
  ScrapbookElement,
  ScrapbookMeta,
  UserId,
  PhotoElement,
  LetterElement,
  LinkElement,
} from './scrapbookTypes';
import { ScrapbookEngine } from './scrapbookEngine';
import { PW, PH } from './scrapbookRenderer';
import { createSeedScrapbook } from './scrapbookSeed';
import { ScrapbookOverlay, type PartnerFocus } from './ScrapbookOverlay';
import { ScrapbookEditorPanel } from './ScrapbookEditorPanel';
import {
  LetterModal,
  PhotoLightboxModal,
  LinkPreviewModal,
  SharedMediaPickerModal,
} from './ScrapbookModals';
import type { Memory, MemoryInput } from './types';
import {
  getSharedMediaPool,
  exportScrapbookElementToMemoryInput,
} from './scrapbookMediaService';
import { compressImage } from './imageUtils';
import { api } from '../api';
import { supabase } from '../supabase';

interface ScrapbookViewProps {
  currentUser: UserId;
  memories: Memory[];
  roomCode?: string;
  myName?: string;
  partnerName?: string;
  active?: boolean;
  onAddMemoryToTimeline?: (input: MemoryInput) => void;
}

const STORAGE_KEY = 'couplehub_scrapbook_state_v1';
const BLOB_CHUNK_SIZE = 96_000;

/** Snapshot ringan tanpa base64 `blobs` (~5KB vs 4MB) agar Undo/Redo instan <1ms */
function snapshotLite(s: ScrapbookState): string {
  return JSON.stringify({ meta: s.meta, pages: s.pages, assets: s.assets });
}

/** Kumpulkan ID blob yang direferensikan sebuah halaman/meta untuk deteksi blob yang belum datang */
function collectMissingBlobs(
  blobs: Record<string, string>,
  pages: ScrapbookPage[],
  meta?: ScrapbookMeta
): string[] {
  const missing: string[] = [];
  const check = (id?: string) => {
    if (!id || id.startsWith('data:') || id.startsWith('http://') || id.startsWith('https://')) return;
    if (!blobs[id]) missing.push(id);
  };
  if (meta?.coverImageBlobId) check(meta.coverImageBlobId);
  for (const p of pages) {
    if (p.background?.type === 'image') check(p.background.imageId);
    for (const el of p.elements) {
      if (el.type === 'photo') {
        for (const ph of (el as PhotoElement).photos || []) check(ph);
      } else if (el.type === 'link') {
        check((el as LinkElement).thumbBlobId);
      }
    }
  }
  return missing;
}

export function ScrapbookView({
  currentUser,
  memories,
  roomCode,
  myName,
  partnerName = 'Pasangan',
  active = true,
  onAddMemoryToTimeline,
}: ScrapbookViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ScrapbookEngine | null>(null);
  const clientIdRef = useRef<string>(`sb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);

  // Load state dari localStorage atau seed
  const [state, setState] = useState<ScrapbookState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Gagal memuat scrapbook dari localStorage', e);
    }
    return createSeedScrapbook();
  });
  const stateRef = useRef<ScrapbookState>(state);
  stateRef.current = state;

  const [turned, setTurned] = useState(state.ui?.turned || 0);
  const [mode3d, setMode3d] = useState(state.ui?.mode3d !== false);
  const [editing, setEditing] = useState(false);
  const [editSide, setEditSide] = useState<'left' | 'right'>('right');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingCover, setEditingCover] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(true);
  const coverImgInputRef = useRef<HTMLInputElement>(null);

  const editingRef = useRef(editing);
  editingRef.current = editing;
  const editingCoverRef = useRef(editingCover);
  editingCoverRef.current = editingCover;
  const mobileSheetOpenRef = useRef(mobileSheetOpen);
  mobileSheetOpenRef.current = mobileSheetOpen;

  // Status sinkronisasi realtime & presence pasangan
  const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'offline'>('synced');
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [partnerFocus, setPartnerFocus] = useState<PartnerFocus | null>(null);
  const [historyMeta, setHistoryMeta] = useState({ idx: 0, len: 1 });

  const channelRef = useRef<any>(null);
  const localSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cloudSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingInFlightRef = useRef(false);
  const dirtyAfterSaveRef = useRef(false);
  const propCommitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const metaCommitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const missingBlobTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveThrottleRef = useRef<{ last: number; timer: ReturnType<typeof setTimeout> | null; pending: { pageId: string; el: ScrapbookElement } | null }>({
    last: 0,
    timer: null,
    pending: null,
  });
  const incomingChunksRef = useRef<Map<string, { total: number; parts: string[]; count: number }>>(new Map());
  const remoteReactSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quotaWarnedRef = useRef(false);

  // History stack ringan (tanpa base64 blobs!)
  const historyRef = useRef<string[]>([snapshotLite(state)]);
  const historyIdxRef = useRef(0);
  const clipboardRef = useRef<ScrapbookElement | null>(null);

  // Active Modals
  const [activeLetter, setActiveLetter] = useState<LetterElement | null>(null);
  const [activePhoto, setActivePhoto] = useState<PhotoElement | null>(null);
  const [activeLink, setActiveLink] = useState<LinkElement | null>(null);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const mediaPickCallbackRef = useRef<((url: string) => void) | null>(null);

  // Target page for editor
  const L = Math.floor(state.pages.length / 2);
  const editPageIndex =
    editSide === 'right'
      ? turned >= 1 && turned <= L
        ? 2 * turned - 2
        : -1
      : turned >= 2 && turned - 1 <= L
      ? 2 * turned - 3
      : -1;
  const editPage = editPageIndex >= 0 && editPageIndex < state.pages.length ? state.pages[editPageIndex] : null;
  const editPageRef = useRef<ScrapbookPage | null>(editPage);
  editPageRef.current = editPage;

  // Debounced localStorage save (di luar hot path drag/ketik)
  const scheduleLocalSave = useCallback((target?: ScrapbookState) => {
    if (localSaveTimerRef.current) clearTimeout(localSaveTimerRef.current);
    localSaveTimerRef.current = setTimeout(() => {
      localSaveTimerRef.current = null;
      const s = target || stateRef.current;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      } catch {
        if (!quotaWarnedRef.current) {
          quotaWarnedRef.current = true;
          console.warn('localStorage scrapbook penuh — data tetap aman tersimpan di cloud Supabase.');
        }
      }
    }, 900);
  }, []);

  // Serialized debounced cloud save (mencegah request lama menimpa edit terbaru)
  const flushCloudSave = useCallback(async () => {
    if (savingInFlightRef.current) {
      dirtyAfterSaveRef.current = true;
      return;
    }
    savingInFlightRef.current = true;
    dirtyAfterSaveRef.current = false;
    setSyncStatus('saving');
    try {
      await api.saveScrapbook(stateRef.current);
      if (!dirtyAfterSaveRef.current) {
        setSyncStatus('synced');
      }
    } catch (err) {
      console.warn('Gagal sinkron cloud:', err);
      setSyncStatus('offline');
    } finally {
      savingInFlightRef.current = false;
      if (dirtyAfterSaveRef.current) {
        void flushCloudSave();
      }
    }
  }, []);

  const scheduleCloudSave = useCallback(() => {
    if (cloudSaveTimerRef.current) clearTimeout(cloudSaveTimerRef.current);
    setSyncStatus('saving');
    cloudSaveTimerRef.current = setTimeout(() => {
      cloudSaveTimerRef.current = null;
      void flushCloudSave();
    }, 850);
  }, [flushCloudSave]);

  // --- Helper Delta Broadcast (<1 KB per edit, sub-50ms Canva-style!) ---
  const broadcastBlobs = useCallback((newBlobs?: Record<string, string>) => {
    const ch = channelRef.current;
    if (!ch || !newBlobs) return;
    let delay = 0;
    for (const [blobId, data] of Object.entries(newBlobs)) {
      if (!data) continue;
      const total = Math.max(1, Math.ceil(data.length / BLOB_CHUNK_SIZE));
      for (let idx = 0; idx < total; idx++) {
        const chunk = data.slice(idx * BLOB_CHUNK_SIZE, (idx + 1) * BLOB_CHUNK_SIZE);
        const send = () => {
          channelRef.current?.send({
            type: 'broadcast',
            event: 'blob_chunk',
            payload: { sender: clientIdRef.current, blobId, idx, total, data: chunk },
          });
        };
        if (delay === 0) send();
        else setTimeout(send, delay);
        delay += 60;
      }
    }
  }, []);

  const broadcastElLive = useCallback((pageId: string, el: ScrapbookElement) => {
    const ch = channelRef.current;
    if (!ch) return;
    const now = performance.now();
    const lt = liveThrottleRef.current;
    const sendNow = (pid: string, target: ScrapbookElement) => {
      lt.last = performance.now();
      channelRef.current?.send({
        type: 'broadcast',
        event: 'el_live',
        payload: { sender: clientIdRef.current, pageId: pid, el: target },
      });
    };
    if (now - lt.last >= 50) {
      if (lt.timer) {
        clearTimeout(lt.timer);
        lt.timer = null;
      }
      lt.pending = null;
      sendNow(pageId, el);
    } else {
      lt.pending = { pageId, el };
      if (!lt.timer) {
        lt.timer = setTimeout(() => {
          lt.timer = null;
          if (lt.pending) {
            const p = lt.pending;
            lt.pending = null;
            sendNow(p.pageId, p.el);
          }
        }, Math.max(16, 50 - (now - lt.last)));
      }
    }
  }, []);

  const broadcastPagePatch = useCallback(
    (page: ScrapbookPage, newBlobs?: Record<string, string>) => {
      broadcastBlobs(newBlobs);
      channelRef.current?.send({
        type: 'broadcast',
        event: 'page_patch',
        payload: { sender: clientIdRef.current, page },
      });
    },
    [broadcastBlobs]
  );

  const broadcastMetaPatch = useCallback(
    (meta: ScrapbookMeta, newBlobs?: Record<string, string>) => {
      broadcastBlobs(newBlobs);
      channelRef.current?.send({
        type: 'broadcast',
        event: 'meta_patch',
        payload: { sender: clientIdRef.current, meta },
      });
    },
    [broadcastBlobs]
  );

  const broadcastStructurePatch = useCallback((s: ScrapbookState) => {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'structure_patch',
      payload: { sender: clientIdRef.current, meta: s.meta, pages: s.pages, assets: s.assets },
    });
  }, []);

  const scheduleMissingBlobFetch = useCallback(() => {
    if (missingBlobTimerRef.current) return;
    missingBlobTimerRef.current = setTimeout(async () => {
      missingBlobTimerRef.current = null;
      const cur = stateRef.current;
      const missing = collectMissingBlobs(cur.blobs, cur.pages, cur.meta);
      if (!missing.length) return;
      try {
        const cloud = await api.getScrapbook();
        if (cloud?.state?.blobs) {
          const mergedBlobs = { ...cloud.state.blobs, ...stateRef.current.blobs };
          const next = { ...stateRef.current, blobs: mergedBlobs };
          stateRef.current = next;
          setState(next);
          engineRef.current?.syncState(next, { cover: true, allPages: true });
          scheduleLocalSave(next);
        }
      } catch {
        /* ignore offline fallback */
      }
    }, 1500);
  }, [scheduleLocalSave]);

  const recordHistory = useCallback((s: ScrapbookState) => {
    const snap = snapshotLite(s);
    const cur = historyRef.current;
    if (cur[historyIdxRef.current] === snap) return;
    const next = cur.slice(0, historyIdxRef.current + 1);
    next.push(snap);
    if (next.length > 40) next.shift();
    historyRef.current = next;
    historyIdxRef.current = next.length - 1;
    setHistoryMeta({ idx: historyIdxRef.current, len: next.length });
  }, []);

  // Cleanup timers saat unmount
  useEffect(() => {
    return () => {
      if (localSaveTimerRef.current) clearTimeout(localSaveTimerRef.current);
      if (cloudSaveTimerRef.current) {
        clearTimeout(cloudSaveTimerRef.current);
        void api.saveScrapbook(stateRef.current).catch(() => {});
      }
      if (propCommitTimerRef.current) clearTimeout(propCommitTimerRef.current);
      if (metaCommitTimerRef.current) clearTimeout(metaCommitTimerRef.current);
      if (missingBlobTimerRef.current) clearTimeout(missingBlobTimerRef.current);
      if (liveThrottleRef.current.timer) clearTimeout(liveThrottleRef.current.timer);
      if (remoteReactSyncTimerRef.current) clearTimeout(remoteReactSyncTimerRef.current);
    };
  }, []);

  // 1. Muat Buku dari Supabase saat pertama kali dibuka
  useEffect(() => {
    let mounted = true;
    async function loadCloudBook() {
      try {
        const cloud = await api.getScrapbook();
        if (mounted && cloud && cloud.state) {
          stateRef.current = cloud.state;
          setState(cloud.state);
          engineRef.current?.syncState(cloud.state, { cover: true, allPages: true });
          scheduleLocalSave(cloud.state);
          historyRef.current = [snapshotLite(cloud.state)];
          historyIdxRef.current = 0;
          setHistoryMeta({ idx: 0, len: 1 });
          setSyncStatus('synced');
        }
      } catch (err) {
        console.warn('Mode offline atau buku belum ada di cloud:', err);
        setSyncStatus('offline');
      }
    }
    void loadCloudBook();
    return () => {
      mounted = false;
    };
  }, [scheduleLocalSave]);

  // 2. Realtime Channel terisolasi per pasangan (Delta Broadcast + Presence)
  useEffect(() => {
    if (!supabase) return undefined;
    const chName = roomCode ? `nookly-scrapbook-${roomCode}` : 'nookly-scrapbook-collab';
    const channel = supabase.channel(chName, {
      config: {
        broadcast: { self: false },
        presence: { key: clientIdRef.current },
      },
    });

    const syncPresence = () => {
      const ps = channel.presenceState() as Record<string, any[]>;
      let found: PartnerFocus | null = null;
      let online = false;
      for (const [key, list] of Object.entries(ps)) {
        if (key === clientIdRef.current) continue;
        const entry = list?.[0];
        if (entry) {
          online = true;
          found = {
            name: entry.name || partnerName,
            pageId: entry.pageId ?? null,
            selectedId: entry.selectedId ?? null,
          };
          break;
        }
      }
      setPartnerOnline(online);
      setPartnerFocus(found);
    };

    channel
      .on('presence', { event: 'sync' }, syncPresence)
      .on('presence', { event: 'join' }, syncPresence)
      .on('presence', { event: 'leave' }, syncPresence)
      .on('broadcast', { event: 'blob_chunk' }, ({ payload }) => {
        if (!payload || payload.sender === clientIdRef.current) return;
        const { blobId, idx, total, data } = payload as {
          blobId: string;
          idx: number;
          total: number;
          data: string;
        };
        if (!blobId || typeof data !== 'string') return;
        let fullData: string | null = null;
        if (total <= 1) {
          fullData = data;
        } else {
          let entry = incomingChunksRef.current.get(blobId);
          if (!entry || entry.total !== total) {
            entry = { total, parts: new Array(total).fill(''), count: 0 };
            incomingChunksRef.current.set(blobId, entry);
          }
          if (!entry.parts[idx]) {
            entry.parts[idx] = data;
            entry.count++;
          }
          if (entry.count >= entry.total) {
            fullData = entry.parts.join('');
            incomingChunksRef.current.delete(blobId);
          }
        }
        if (fullData) {
          const next: ScrapbookState = {
            ...stateRef.current,
            blobs: { ...stateRef.current.blobs, [blobId]: fullData },
          };
          stateRef.current = next;
          setState(next);
          const isCover = next.meta.coverImageBlobId === blobId;
          engineRef.current?.syncState(next, { cover: isCover, allPages: !isCover });
          scheduleLocalSave(next);
        }
      })
      .on('broadcast', { event: 'el_live' }, ({ payload }) => {
        if (!payload || payload.sender === clientIdRef.current) return;
        const { pageId, el } = payload as { pageId: string; el: ScrapbookElement };
        if (!pageId || !el?.id) return;
        const cur = stateRef.current;
        const nextPages = cur.pages.map((p) =>
          p.id === pageId ? { ...p, elements: p.elements.map((it) => (it.id === el.id ? el : it)) } : p
        );
        const next: ScrapbookState = { ...cur, pages: nextPages };
        stateRef.current = next;
        engineRef.current?.setState(next);
        engineRef.current?.invalidatePage(pageId);

        if (!remoteReactSyncTimerRef.current) {
          remoteReactSyncTimerRef.current = setTimeout(() => {
            remoteReactSyncTimerRef.current = null;
            setState(stateRef.current);
          }, 90);
        }
      })
      .on('broadcast', { event: 'page_patch' }, ({ payload }) => {
        if (!payload || payload.sender === clientIdRef.current || !payload.page) return;
        const incomingPage = payload.page as ScrapbookPage;
        const cur = stateRef.current;
        const next: ScrapbookState = {
          ...cur,
          pages: cur.pages.map((p) => (p.id === incomingPage.id ? incomingPage : p)),
        };
        stateRef.current = next;
        setState(next);
        engineRef.current?.syncState(next, { pageIds: [incomingPage.id] });
        scheduleLocalSave(next);
        if (collectMissingBlobs(next.blobs, [incomingPage]).length > 0) {
          scheduleMissingBlobFetch();
        }
      })
      .on('broadcast', { event: 'meta_patch' }, ({ payload }) => {
        if (!payload || payload.sender === clientIdRef.current || !payload.meta) return;
        const incomingMeta = payload.meta as ScrapbookMeta;
        const next: ScrapbookState = { ...stateRef.current, meta: incomingMeta };
        stateRef.current = next;
        setState(next);
        engineRef.current?.syncState(next, { cover: true });
        scheduleLocalSave(next);
        if (collectMissingBlobs(next.blobs, [], incomingMeta).length > 0) {
          scheduleMissingBlobFetch();
        }
      })
      .on('broadcast', { event: 'structure_patch' }, ({ payload }) => {
        if (!payload || payload.sender === clientIdRef.current || !payload.pages) return;
        const next: ScrapbookState = {
          ...stateRef.current,
          meta: payload.meta || stateRef.current.meta,
          pages: payload.pages,
          assets: payload.assets || stateRef.current.assets,
        };
        stateRef.current = next;
        setState(next);
        engineRef.current?.syncState(next, { cover: true, allPages: true });
        scheduleLocalSave(next);
        if (collectMissingBlobs(next.blobs, next.pages, next.meta).length > 0) {
          scheduleMissingBlobFetch();
        }
      })
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          void channel.track({
            clientId: clientIdRef.current,
            name: myName || `User ${currentUser}`,
            editing: editingRef.current,
            pageId: editPageRef.current?.id ?? null,
            selectedId: null,
          });
        }
      });

    channelRef.current = channel;
    return () => {
      supabase?.removeChannel(channel);
      channelRef.current = null;
      setPartnerOnline(false);
      setPartnerFocus(null);
    };
  }, [currentUser, myName, partnerName, roomCode, scheduleLocalSave, scheduleMissingBlobFetch]);

  // Update presence saat pindah halaman edit / pilih elemen
  useEffect(() => {
    const ch = channelRef.current;
    if (!ch) return;
    ch.track({
      clientId: clientIdRef.current,
      name: myName || `User ${currentUser}`,
      editing,
      pageId: editing ? editPage?.id ?? null : null,
      selectedId: editing ? selectedId : null,
    }).catch(() => {});
  }, [currentUser, editPage?.id, editing, myName, selectedId]);

  const commitPageChange = useCallback(
    (newState: ScrapbookState, updatedPage: ScrapbookPage, newBlobs?: Record<string, string>) => {
      stateRef.current = newState;
      setState(newState);
      engineRef.current?.setState(newState);
      engineRef.current?.invalidatePage(updatedPage.id);
      recordHistory(newState);
      broadcastPagePatch(updatedPage, newBlobs);
      scheduleLocalSave(newState);
      scheduleCloudSave();
    },
    [broadcastPagePatch, recordHistory, scheduleCloudSave, scheduleLocalSave]
  );

  const handleUndo = useCallback(() => {
    if (historyIdxRef.current <= 0) return;
    historyIdxRef.current--;
    const parsed = JSON.parse(historyRef.current[historyIdxRef.current]);
    const restored: ScrapbookState = {
      ...stateRef.current,
      meta: parsed.meta,
      pages: parsed.pages,
      assets: parsed.assets,
    };
    stateRef.current = restored;
    setState(restored);
    setHistoryMeta({ idx: historyIdxRef.current, len: historyRef.current.length });
    engineRef.current?.syncState(restored, { cover: true, allPages: true });
    broadcastStructurePatch(restored);
    scheduleLocalSave(restored);
    scheduleCloudSave();
  }, [broadcastStructurePatch, scheduleCloudSave, scheduleLocalSave]);

  const handleRedo = useCallback(() => {
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    historyIdxRef.current++;
    const parsed = JSON.parse(historyRef.current[historyIdxRef.current]);
    const restored: ScrapbookState = {
      ...stateRef.current,
      meta: parsed.meta,
      pages: parsed.pages,
      assets: parsed.assets,
    };
    stateRef.current = restored;
    setState(restored);
    setHistoryMeta({ idx: historyIdxRef.current, len: historyRef.current.length });
    engineRef.current?.syncState(restored, { cover: true, allPages: true });
    broadcastStructurePatch(restored);
    scheduleLocalSave(restored);
    scheduleCloudSave();
  }, [broadcastStructurePatch, scheduleCloudSave, scheduleLocalSave]);

  // Inisialisasi Three.js Engine (dengan Canva desktop insets agar halaman tidak ketutup panel editor)
  useEffect(() => {
    if (!containerRef.current) return undefined;

    const eng = new ScrapbookEngine(containerRef.current, stateRef.current, {
      onTurn: (t) => {
        setTurned(t);
        setState((prev) => {
          const next = { ...prev, ui: { ...prev.ui, turned: t } };
          stateRef.current = next;
          return next;
        });
      },
      insets: () => {
        const vw = window.innerWidth;
        const vh = containerRef.current?.clientHeight || window.innerHeight;
        const isDesktop = vw >= 1024;
        const right = editingRef.current && isDesktop ? 396 : editingCoverRef.current && vw >= 768 ? 284 : 0;
        let bottom = vw < 640 ? 64 : 72;
        if (editingRef.current && !isDesktop) {
          bottom = mobileSheetOpenRef.current
            ? Math.min(500, Math.max(260, Math.round(vh * 0.48))) + 12
            : 84;
        } else if (editingCoverRef.current && vw < 768) {
          bottom = Math.min(460, Math.max(240, Math.round(vh * 0.48))) + 12;
        }
        const top = vw < 640 ? (editingRef.current ? 56 : 86) : 64;
        return { top, right, bottom };
      },
    });

    engineRef.current = eng;
    eng.setTurned(stateRef.current.ui?.turned || 0);
    eng.setMode3d(mode3d);
    eng.setPaused(!active);

    return () => {
      eng.destroy();
      engineRef.current = null;
    };
  }, []);

  // Jeda WebGL sepenuhnya saat pindah ke tab lain (Home/Chat/Nobar)
  useEffect(() => {
    engineRef.current?.setPaused(!active);
  }, [active]);

  useEffect(() => {
    engineRef.current?.setMode3d(mode3d);
  }, [mode3d]);

  useEffect(() => {
    engineRef.current?.setEditing(editing, editSide);
  }, [editing, editSide]);

  useEffect(() => {
    engineRef.current?.requestRender();
  }, [editingCover, mobileSheetOpen]);

  // Kunci scroll halaman belakang saat mode edit layar penuh di HP/tablet
  useEffect(() => {
    if ((!editing && !editingCover) || window.innerWidth >= 1024) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [editing, editingCover]);

  // Pointer drag untuk orbit 3D (abaikan klik tepat sesudah orbit; toleransi tap jari 12px di HP)
  const dragRef = useRef<{ id: number; sx: number; sy: number; lx: number; ly: number; isTouch: boolean; moved: boolean } | null>(null);
  const suppressNextClickRef = useRef(false);

  const handleStageClick = (e: React.MouseEvent) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (editing || !engineRef.current) return;
    const hit = engineRef.current.raycastPage(e.clientX, e.clientY);
    if (!hit) return;

    if (hit.cover) {
      if (hit.cover === 'front') void engineRef.current.next();
      else void engineRef.current.prev();
      return;
    }

    if (hit.pageIndex >= 0) {
      const page = stateRef.current.pages[hit.pageIndex];
      if (page) {
        const el = page.elements
          .slice()
          .reverse()
          .find((item) => {
            const rad = (-item.rotation * Math.PI) / 180;
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);
            const dx = hit.x - item.x;
            const dy = hit.y - item.y;
            const lx = dx * cos - dy * sin;
            const ly = dx * sin + dy * cos;
            return Math.abs(lx) <= item.w / 2 && Math.abs(ly) <= item.h / 2;
          });

        if (el) {
          if (el.type === 'letter') setActiveLetter(el as LetterElement);
          else if (el.type === 'photo') setActivePhoto(el as PhotoElement);
          else if (el.type === 'link') setActiveLink(el as LinkElement);
          else if (el.type === 'voice') {
            alert(`🎙 Memutar catatan suara: "${(el as any).title}"`);
          }
          return;
        }
      }

      if (hit.side === 'right' && hit.x > 500) {
        void engineRef.current.next();
      } else if (hit.side === 'left' && hit.x < 100) {
        void engineRef.current.prev();
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (editing) return;
    dragRef.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
      isTouch: e.pointerType === 'touch',
      moved: false,
    };
    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch { /* ignore Safari synthetic capture */ }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !mode3d || !engineRef.current || editing) return;
    const dx = e.clientX - d.lx;
    const dy = e.clientY - d.ly;
    const thresh = d.isTouch ? 12 : 4;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > thresh) {
      d.moved = true;
    }
    if (d.moved) {
      engineRef.current.orbitBy(dx, dy);
    }
    d.lx = e.clientX;
    d.ly = e.clientY;
  };

  const handlePointerUp = () => {
    if (dragRef.current?.moved) {
      suppressNextClickRef.current = true;
    }
    dragRef.current = null;
  };

  // Drag layer Canva-style (0 React re-render selama drag!)
  const handleOverlayDragStart = useCallback((el: ScrapbookElement) => {
    const pg = editPageRef.current;
    if (!pg) return;
    engineRef.current?.beginDragLayer(pg.id, el.id);
  }, []);

  const handleOverlayLiveTransform = useCallback(
    (el: ScrapbookElement) => {
      const pg = editPageRef.current;
      if (!pg) return;
      engineRef.current?.updateDragElement(pg.id, el);
      broadcastElLive(pg.id, el);
    },
    [broadcastElLive]
  );

  // Add Element to Page
  const handleAddElement = useCallback(
    (
      type: ScrapbookElement['type'],
      extra: Partial<ScrapbookElement> = {},
      newBlobs?: Record<string, string>
    ) => {
      const pg = editPageRef.current;
      if (!pg) return;
      const defaultSizes: Record<string, [number, number]> = {
        photo: [300, 360],
        letter: [360, 250],
        voice: [340, 70],
        link: [360, 120],
        text: [300, 80],
        sticker: [100, 100],
      };
      const [defW, defH] = defaultSizes[type] || [120, 120];

      const newEl: ScrapbookElement = {
        id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        x: 300,
        y: 400,
        w: extra.w || defW,
        h: extra.h || defH,
        rotation: extra.rotation ?? Math.round((Math.random() * 6 - 3) * 10) / 10,
        opacity: extra.opacity ?? 1,
        lock: extra.lock ?? true,
        createdBy: currentUser,
        updatedBy: currentUser,
        ...extra,
      } as ScrapbookElement;

      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = { ...pg, updatedBy: currentUser, elements: [...pg.elements, newEl] };
      const newState: ScrapbookState = {
        ...cur,
        blobs: newBlobs ? { ...cur.blobs, ...newBlobs } : cur.blobs,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };
      commitPageChange(newState, updatedPage, newBlobs);
      setSelectedId(newEl.id);
    },
    [commitPageChange, currentUser]
  );

  // Update Element (instant delta broadcast + auto-debounced save untuk ketik/slider!)
  const handleUpdateElement = useCallback(
    (updatedEl: ScrapbookElement, isFinished = false) => {
      const pg = editPageRef.current;
      if (!pg) return;
      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = {
        ...pg,
        updatedBy: currentUser,
        elements: pg.elements.map((e) => (e.id === updatedEl.id ? updatedEl : e)),
      };
      const newState: ScrapbookState = {
        ...cur,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };

      if (isFinished) {
        if (propCommitTimerRef.current) {
          clearTimeout(propCommitTimerRef.current);
          propCommitTimerRef.current = null;
        }
        stateRef.current = newState;
        setState(newState);
        engineRef.current?.setState(newState);
        engineRef.current?.endDragLayer(pg.id);
        recordHistory(newState);
        broadcastPagePatch(updatedPage);
        scheduleLocalSave(newState);
        scheduleCloudSave();
      } else {
        stateRef.current = newState;
        setState(newState);
        engineRef.current?.setState(newState);
        engineRef.current?.invalidatePage(pg.id);
        broadcastElLive(pg.id, updatedEl);
        if (propCommitTimerRef.current) clearTimeout(propCommitTimerRef.current);
        propCommitTimerRef.current = setTimeout(() => {
          propCommitTimerRef.current = null;
          const latest = stateRef.current;
          const latestPg = latest.pages.find((p) => p.id === pg.id);
          if (latestPg) {
            recordHistory(latest);
            broadcastPagePatch(latestPg);
            scheduleLocalSave(latest);
            scheduleCloudSave();
          }
        }, 450);
      }
    },
    [broadcastElLive, broadcastPagePatch, currentUser, recordHistory, scheduleCloudSave, scheduleLocalSave]
  );

  // Delete Element
  const handleDeleteElement = useCallback(
    (id: string) => {
      const pg = editPageRef.current;
      if (!pg) return;
      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = {
        ...pg,
        updatedBy: currentUser,
        elements: pg.elements.filter((e) => e.id !== id),
      };
      const newState: ScrapbookState = {
        ...cur,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };
      commitPageChange(newState, updatedPage);
      setSelectedId(null);
    },
    [commitPageChange, currentUser]
  );

  // Duplicate Element
  const handleDuplicateElement = useCallback(
    (el: ScrapbookElement) => {
      const pg = editPageRef.current;
      if (!pg) return;
      const dup: ScrapbookElement = {
        ...el,
        id: `el_${Date.now()}_dup`,
        x: Math.min(PW - 30, el.x + 24),
        y: Math.min(PH - 30, el.y + 24),
        createdBy: currentUser,
        updatedBy: currentUser,
      };
      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = { ...pg, updatedBy: currentUser, elements: [...pg.elements, dup] };
      const newState: ScrapbookState = {
        ...cur,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };
      commitPageChange(newState, updatedPage);
      setSelectedId(dup.id);
    },
    [commitPageChange, currentUser]
  );

  // Reorder Layer
  const handleReorderElement = useCallback(
    (id: string, action: 'front' | 'back' | 'up' | 'down') => {
      const pg = editPageRef.current;
      if (!pg) return;
      const els = [...pg.elements];
      const idx = els.findIndex((e) => e.id === id);
      if (idx === -1) return;
      const [target] = els.splice(idx, 1);
      const newIdx =
        action === 'front'
          ? els.length
          : action === 'back'
          ? 0
          : action === 'up'
          ? Math.min(els.length, idx + 1)
          : Math.max(0, idx - 1);
      els.splice(newIdx, 0, target);

      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = { ...pg, updatedBy: currentUser, elements: els };
      const newState: ScrapbookState = {
        ...cur,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };
      commitPageChange(newState, updatedPage);
    },
    [commitPageChange, currentUser]
  );

  // Update Background (mendukung upload blob baru secara immutable + broadcast!)
  const handleUpdateBackground = useCallback(
    (updateFn: (bg: ScrapbookPage['background']) => void, newBlobs?: Record<string, string>) => {
      const pg = editPageRef.current;
      if (!pg) return;
      const bgCopy = { ...pg.background };
      updateFn(bgCopy);
      const cur = stateRef.current;
      const updatedPage: ScrapbookPage = { ...pg, updatedBy: currentUser, background: bgCopy };
      const newState: ScrapbookState = {
        ...cur,
        blobs: newBlobs ? { ...cur.blobs, ...newBlobs } : cur.blobs,
        pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
      };
      commitPageChange(newState, updatedPage, newBlobs);
    },
    [commitPageChange, currentUser]
  );

  // Keyboard Shortcuts (hanya aktif saat tab Buku Kenangan terlihat)
  useEffect(() => {
    if (!active) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = (activeEl?.tagName || '').toUpperCase();
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        activeEl?.isContentEditable
      ) {
        return;
      }

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      if (isCtrlOrCmd && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (
        (isCtrlOrCmd && e.key.toLowerCase() === 'y') ||
        (isCtrlOrCmd && e.key.toLowerCase() === 'z' && e.shiftKey)
      ) {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Escape') {
        setSelectedId(null);
        return;
      }

      const pg = editPageRef.current;
      const currentSelected = pg?.elements.find((el) => el.id === selectedId);

      if (isCtrlOrCmd && e.key.toLowerCase() === 'd') {
        if (currentSelected) {
          e.preventDefault();
          handleDuplicateElement(currentSelected);
        }
        return;
      }

      if (isCtrlOrCmd && e.key.toLowerCase() === 'c') {
        if (currentSelected) {
          e.preventDefault();
          clipboardRef.current = JSON.parse(JSON.stringify(currentSelected));
        }
        return;
      }

      if (isCtrlOrCmd && e.key.toLowerCase() === 'v') {
        if (clipboardRef.current && pg) {
          e.preventDefault();
          const pasted: ScrapbookElement = {
            ...JSON.parse(JSON.stringify(clipboardRef.current)),
            id: `el_${Date.now()}_paste`,
            x: Math.min(PW - 40, clipboardRef.current.x + 20),
            y: Math.min(PH - 40, clipboardRef.current.y + 20),
            createdBy: currentUser,
            updatedBy: currentUser,
          };
          const cur = stateRef.current;
          const updatedPage: ScrapbookPage = { ...pg, updatedBy: currentUser, elements: [...pg.elements, pasted] };
          const newState: ScrapbookState = {
            ...cur,
            pages: cur.pages.map((p) => (p.id === pg.id ? updatedPage : p)),
          };
          commitPageChange(newState, updatedPage);
          setSelectedId(pasted.id);
          clipboardRef.current.x = pasted.x;
          clipboardRef.current.y = pasted.y;
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          e.preventDefault();
          handleDeleteElement(selectedId);
        }
        return;
      }

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        if (currentSelected) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 2;
          let dx = 0;
          let dy = 0;
          if (e.key === 'ArrowLeft') dx = -step;
          if (e.key === 'ArrowRight') dx = step;
          if (e.key === 'ArrowUp') dy = -step;
          if (e.key === 'ArrowDown') dy = step;

          const nudged: ScrapbookElement = {
            ...currentSelected,
            x: Math.max(0, Math.min(PW, currentSelected.x + dx)),
            y: Math.max(0, Math.min(PH, currentSelected.y + dy)),
          };
          handleUpdateElement(nudged, false);
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, commitPageChange, currentUser, handleDeleteElement, handleDuplicateElement, handleRedo, handleUndo, handleUpdateElement, selectedId]);

  const handleAddLeaf = () => {
    const cur = stateRef.current;
    const ts = Date.now();
    const newP1: ScrapbookPage = {
      id: `pg_${ts}_a`,
      author: currentUser,
      updatedBy: currentUser,
      background: {
        type: 'solid',
        color: '#fbf3e4',
        pattern: 'paper',
        patternColor: '#d9c3a5',
        frame: 'none',
        frameColor: '#ffffff',
        imageDim: 0,
      },
      elements: [],
    };
    const newP2: ScrapbookPage = {
      id: `pg_${ts}_b`,
      author: currentUser,
      updatedBy: currentUser,
      background: {
        type: 'solid',
        color: '#fbf3e4',
        pattern: 'paper',
        patternColor: '#d9c3a5',
        frame: 'none',
        frameColor: '#ffffff',
        imageDim: 0,
      },
      elements: [],
    };
    const newState: ScrapbookState = { ...cur, pages: [...cur.pages, newP1, newP2] };
    stateRef.current = newState;
    setState(newState);
    recordHistory(newState);
    engineRef.current?.syncState(newState, { cover: false });
    engineRef.current?.setTurned(newState.pages.length / 2);
    broadcastStructurePatch(newState);
    scheduleLocalSave(newState);
    scheduleCloudSave();
  };

  // Update Meta (debounced history/broadcast/save agar drag color-picker mulus)
  const handleUpdateMeta = (updateFn: (meta: ScrapbookMeta) => void) => {
    const cur = stateRef.current;
    const newMeta = { ...cur.meta };
    updateFn(newMeta);
    const newState: ScrapbookState = { ...cur, meta: newMeta };
    stateRef.current = newState;
    setState(newState);
    if (engineRef.current) {
      engineRef.current.setState(newState);
      engineRef.current.setScene(newMeta.sceneColor);
      engineRef.current.invalidateCover();
    }
    if (metaCommitTimerRef.current) clearTimeout(metaCommitTimerRef.current);
    metaCommitTimerRef.current = setTimeout(() => {
      metaCommitTimerRef.current = null;
      const latest = stateRef.current;
      recordHistory(latest);
      broadcastMetaPatch(latest.meta);
      scheduleLocalSave(latest);
      scheduleCloudSave();
    }, 280);
  };

  // Upload foto sampul cover (pakai static import compressImage — hilangkan Vite warning!)
  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1080, 0.76);
      const blobId = `bl_cover_${Date.now()}`;
      const cur = stateRef.current;
      const newMeta: ScrapbookMeta = { ...cur.meta, coverImageBlobId: blobId };
      const newState: ScrapbookState = {
        ...cur,
        meta: newMeta,
        blobs: { ...cur.blobs, [blobId]: compressed },
      };
      stateRef.current = newState;
      setState(newState);
      recordHistory(newState);
      if (engineRef.current) {
        engineRef.current.setState(newState);
        engineRef.current.invalidateCover();
      }
      broadcastMetaPatch(newMeta, { [blobId]: compressed });
      scheduleLocalSave(newState);
      scheduleCloudSave();
    } catch (err: any) {
      alert('Gagal memproses gambar: ' + err.message);
    }
    e.target.value = '';
  };

  // Memoize media pool HANYA saat modal benar-benar dibuka
  const sharedMediaItems = useMemo(
    () => (mediaPickerOpen ? getSharedMediaPool(memories, state) : []),
    [mediaPickerOpen, memories, state]
  );

  // 2-Way Sync: Export element from Scrapbook to Timeline
  const handleExportToLinimasa = useCallback(
    (el: ScrapbookElement) => {
      const memInput = exportScrapbookElementToMemoryInput(el, stateRef.current);
      if (!memInput) {
        alert('Elemen ini belum bisa diekspor ke linimasa.');
        return;
      }
      if (onAddMemoryToTimeline) {
        onAddMemoryToTimeline(memInput);
        alert('Momen berhasil ditambahkan ke Linimasa Kenangan! ✔');
      }
    },
    [onAddMemoryToTimeline]
  );

  const handleCloseEditor = useCallback(() => {
    setEditing(false);
    setSelectedId(null);
  }, []);

  const handleSwitchSide = useCallback(() => {
    setEditSide((s) => (s === 'left' ? 'right' : 'left'));
    setSelectedId(null);
  }, []);

  const handleOpenMediaPool = useCallback((onPick: (url: string) => void) => {
    mediaPickCallbackRef.current = onPick;
    setMediaPickerOpen(true);
  }, []);

  // Total Spreads
  const totalLeaves = Math.floor(state.pages.length / 2) + 2;

  const isMobileFullscreen = editing || editingCover;

  return (
    <div
      className={`${
        isMobileFullscreen
          ? 'fixed inset-0 z-40 h-[100dvh] rounded-none border-0 lg:relative lg:inset-auto lg:z-auto lg:h-[84vh] lg:rounded-3xl lg:border'
          : 'relative h-[66dvh] min-h-[420px] sm:h-[78dvh] lg:h-[84vh] rounded-2xl sm:rounded-3xl border'
      } w-full overflow-hidden bg-[#e6d6bf] border-[var(--border)] shadow-xl font-display select-none`}
    >
      {/* 3D WebGL Canvas Stage */}
      <div
        ref={containerRef}
        onClick={handleStageClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Canva 2D Overlay saat mode edit */}
      {editing && editPage && (
        <ScrapbookOverlay
          engine={engineRef.current}
          page={editPage}
          side={editSide}
          selectedId={selectedId}
          partnerFocus={partnerFocus}
          onSelect={setSelectedId}
          onDragStart={handleOverlayDragStart}
          onLiveTransform={handleOverlayLiveTransform}
          onChange={handleUpdateElement}
          onOpenProps={() => setMobileSheetOpen(true)}
        />
      )}

      {/* Top Bar Controls */}
      <div
        className={`absolute left-2.5 right-2.5 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 pointer-events-none z-30 ${
          isMobileFullscreen ? 'top-[max(0.6rem,env(safe-area-inset-top))] lg:top-4' : 'top-2.5 sm:top-4'
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto min-w-0">
          <div
            className={`${
              editing ? 'hidden sm:flex' : 'flex'
            } card !p-0 !px-2.5 sm:!px-3.5 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl shadow-md items-center gap-1.5 sm:gap-2 bg-[var(--surface)]/90 backdrop-blur-md min-w-0`}
          >
            <BookOpen size={16} className="text-accent shrink-0" />
            <span className="font-bold text-xs sm:text-sm tracking-tight truncate max-w-[115px] sm:max-w-[220px]">
              {state.meta.title}
            </span>
          </div>

          {!editing && (
            <button
              onClick={() => setMode3d(!mode3d)}
              disabled={editing}
              className={`btn-soft !px-2 sm:!px-3 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl text-xs shadow-md backdrop-blur-md ${
                mode3d ? 'text-accent border border-accent/40' : ''
              }`}
              title="Ganti Sudut Pandang"
            >
              {mode3d ? <Box size={14} /> : <Eye size={14} />}
              <span className="hidden sm:inline">{mode3d ? '3D View' : 'Flat View'}</span>
            </button>
          )}

          {/* Collaborative Sync Status + Live Presence Badge */}
          <div className="card !p-0 !px-2.5 sm:!px-3 !py-1.5 !rounded-xl sm:!rounded-2xl shadow-md flex items-center gap-1.5 sm:gap-2 bg-[var(--surface)]/90 backdrop-blur-md text-[11px] font-bold">
            {syncStatus === 'saving' ? (
              <span className="text-amber-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="hidden sm:inline">Menyimpan…</span>
              </span>
            ) : syncStatus === 'offline' ? (
              <span className="opacity-60 flex items-center gap-1.5" title="Tersimpan di perangkat lokal">
                <span className="w-2 h-2 rounded-full bg-zinc-400" />
                <span className="hidden sm:inline">Lokal</span>
              </span>
            ) : (
              <span className="text-emerald-500 flex items-center gap-1.5" title="Tersinkron realtime">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline">Live</span>
              </span>
            )}
            {partnerOnline && (
              <span className="pl-1.5 sm:pl-2 border-l border-[var(--border)] text-accent flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate max-w-[68px] sm:max-w-[90px]">{partnerFocus?.name || partnerName}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 pointer-events-auto flex-wrap justify-end">
          <button
            onClick={handleUndo}
            disabled={historyMeta.idx <= 0}
            className="btn-soft !p-1.5 sm:!p-2 !rounded-xl sm:!rounded-2xl disabled:opacity-40 shadow-md backdrop-blur-md"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={15} />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyMeta.idx >= historyMeta.len - 1}
            className="btn-soft !p-1.5 sm:!p-2 !rounded-xl sm:!rounded-2xl disabled:opacity-40 shadow-md backdrop-blur-md"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={15} />
          </button>

          {!editing ? (
            <div className="flex gap-1 sm:gap-1.5">
              {turned >= 2 && turned <= state.pages.length / 2 + 1 && (
                <button
                  onClick={() => {
                    setEditingCover(false);
                    setEditing(true);
                    setEditSide('left');
                    setMobileSheetOpen(true);
                    setSelectedId(null);
                  }}
                  className="btn-soft !px-2 sm:!px-3 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl text-[11px] sm:text-xs font-bold shadow-md backdrop-blur-md"
                >
                  <Edit3 size={13} /> <span className="hidden sm:inline">Edit </span>Kiri
                </button>
              )}
              {turned >= 1 && turned <= state.pages.length / 2 && (
                <button
                  onClick={() => {
                    setEditingCover(false);
                    setEditing(true);
                    setEditSide('right');
                    setMobileSheetOpen(true);
                    setSelectedId(null);
                  }}
                  className="btn-warm !px-2.5 sm:!px-3.5 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl text-[11px] sm:text-xs font-bold shadow-md"
                >
                  <Edit3 size={13} /> <span className="hidden sm:inline">Edit </span>Kanan
                </button>
              )}
              {(turned === 0 || turned === totalLeaves - 1) && (
                <button
                  onClick={() => setEditingCover(true)}
                  className="btn-soft !px-2.5 sm:!px-3 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl text-[11px] sm:text-xs font-bold shadow-md backdrop-blur-md text-accent border border-accent/40"
                >
                  <Palette size={13} /> <span className="hidden sm:inline">Edit </span>Sampul
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                setEditing(false);
                setSelectedId(null);
              }}
              className="btn-warm !px-3 sm:!px-4 !py-1.5 sm:!py-2 !rounded-xl sm:!rounded-2xl text-[11px] sm:text-xs font-bold shadow-md bg-emerald-600 hover:bg-emerald-500"
            >
              ✓ Selesai<span className="hidden sm:inline"> Edit</span>
            </button>
          )}

          {!editing && (
            <button
              onClick={handleAddLeaf}
              className="btn-soft !p-1.5 sm:!p-2 !rounded-xl sm:!rounded-2xl shadow-md backdrop-blur-md text-accent"
              title="Tambah 2 Halaman Baru"
            >
              <Plus size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Bar: Spread Navigator (disembunyikan saat mode edit agar tidak tabrakan dengan bottom sheet HP) */}
      {!editing && !editingCover && (
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-3 z-30 pointer-events-auto max-w-[92%]">
          <button
            onClick={() => engineRef.current?.prev()}
            disabled={turned <= 0}
            className="btn-soft !p-2 sm:!p-2.5 !rounded-full shadow-lg disabled:opacity-30 backdrop-blur-md shrink-0"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft size={19} />
          </button>

          <div className="card !px-3.5 sm:!px-4 !py-1.5 !rounded-2xl shadow-lg backdrop-blur-md text-xs font-bold text-center whitespace-nowrap">
            {turned === 0
              ? 'Sampul Depan'
              : turned === totalLeaves - 1
              ? 'Sampul Belakang'
              : `Hal. ${2 * turned - 2} – ${2 * turned - 1}`}
            <div className="text-[10px] opacity-60 font-medium">
              {turned + 1} / {totalLeaves} spread
            </div>
          </div>

          <button
            onClick={() => engineRef.current?.next()}
            disabled={turned >= totalLeaves - 1}
            className="btn-soft !p-2 sm:!p-2.5 !rounded-full shadow-lg disabled:opacity-30 backdrop-blur-md shrink-0"
            title="Halaman Selanjutnya"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      )}

      {/* Side Editor Panel (Desktop) / Canva Bottom Sheet (Mobile & Tablet) */}
      {editing && editPage && (
        <ScrapbookEditorPanel
          page={editPage}
          side={editSide}
          selectedId={selectedId}
          currentUser={currentUser}
          mobileOpen={mobileSheetOpen}
          onMobileOpenChange={setMobileSheetOpen}
          onClose={handleCloseEditor}
          onSwitchSide={handleSwitchSide}
          onAddElement={handleAddElement}
          onUpdateElement={handleUpdateElement}
          onDeleteElement={handleDeleteElement}
          onDuplicateElement={handleDuplicateElement}
          onReorderElement={handleReorderElement}
          onUpdateBackground={handleUpdateBackground}
          onOpenMediaPool={handleOpenMediaPool}
          onExportToLinimasa={handleExportToLinimasa}
        />
      )}

      {/* Cover Editor Panel (Bottom sheet di HP, side panel di tablet/desktop) */}
      {editingCover && (
        <div
          className="absolute inset-x-0 bottom-0 h-[48dvh] min-h-[240px] max-h-[460px] rounded-t-3xl border-t safe-pb md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[280px] md:rounded-none md:border-t-0 md:border-l border-[var(--border)] z-40 flex flex-col overflow-y-auto"
          style={{
            backgroundColor: 'var(--surface, #ffffff)',
            color: 'var(--fg, #1a1a1a)',
            boxShadow: '0 -6px 24px rgba(0,0,0,0.14)',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] shrink-0">
            <div>
              <p className="font-bold text-sm">🎨 Edit Sampul Buku</p>
              <p className="text-[10px] opacity-60">Ubah tampilan cover buku kenangan</p>
            </div>
            <button
              onClick={() => setEditingCover(false)}
              className="p-1.5 rounded-xl hover:bg-chip transition"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 p-4 space-y-5 text-xs">

            {/* Judul & Subtitle */}
            <div className="space-y-3">
              <p className="font-bold opacity-60 uppercase tracking-wider text-[10px]">Teks Sampul</p>
              <div>
                <label className="opacity-60 text-[10px] block mb-1">Judul Buku</label>
                <input
                  type="text"
                  value={state.meta.title}
                  onChange={(e) => handleUpdateMeta((m) => { m.title = e.target.value; })}
                  placeholder="Judul buku kenangan..."
                  className="field py-1.5 text-xs font-bold bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                />
              </div>
              <div>
                <label className="opacity-60 text-[10px] block mb-1">Subjudul / Keterangan</label>
                <input
                  type="text"
                  value={state.meta.subtitle}
                  onChange={(e) => handleUpdateMeta((m) => { m.subtitle = e.target.value; })}
                  placeholder="kumpulan momen kita..."
                  className="field py-1.5 text-xs bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                />
              </div>
            </div>

            {/* Warna */}
            <div className="space-y-3">
              <p className="font-bold opacity-60 uppercase tracking-wider text-[10px]">Warna</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="opacity-60 text-[10px] block mb-1.5">Warna Sampul</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={state.meta.coverColor}
                      onChange={(e) => handleUpdateMeta((m) => { m.coverColor = e.target.value; })}
                      className="w-10 h-8 rounded-lg border-0 cursor-pointer"
                    />
                    <span className="font-mono text-[10px] opacity-70">{state.meta.coverColor}</span>
                  </div>
                </div>
                <div>
                  <label className="opacity-60 text-[10px] block mb-1.5">Warna Aksen</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={state.meta.accent}
                      onChange={(e) => handleUpdateMeta((m) => { m.accent = e.target.value; })}
                      className="w-10 h-8 rounded-lg border-0 cursor-pointer"
                    />
                    <span className="font-mono text-[10px] opacity-70">{state.meta.accent}</span>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="opacity-60 text-[10px] block mb-1.5">Warna Meja 3D</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={state.meta.sceneColor}
                      onChange={(e) => {
                        handleUpdateMeta((m) => { m.sceneColor = e.target.value; });
                      }}
                      className="w-10 h-8 rounded-lg border-0 cursor-pointer"
                    />
                    <span className="font-mono text-[10px] opacity-70">{state.meta.sceneColor}</span>
                  </div>
                </div>
              </div>

              {/* Preset warna cover */}
              <div>
                <label className="opacity-60 text-[10px] block mb-2">Preset Cepat</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { cover: '#c9677a', accent: '#f6d58e', label: 'Rose 🌹' },
                    { cover: '#7a5bb0', accent: '#f6a0c8', label: 'Lilac 💜' },
                    { cover: '#4a7c6f', accent: '#f6e49e', label: 'Sage 🌿' },
                    { cover: '#3b6fa8', accent: '#f6d58e', label: 'Ocean 🌊' },
                    { cover: '#8b4513', accent: '#f6e0b8', label: 'Coklat ☕' },
                    { cover: '#1a1a2e', accent: '#e94560', label: 'Galaxy 🌌' },
                  ].map((p) => (
                    <button
                      key={p.cover}
                      onClick={() => handleUpdateMeta((m) => { m.coverColor = p.cover; m.accent = p.accent; })}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 hover:scale-105 transition"
                      style={{
                        borderColor: state.meta.coverColor === p.cover ? p.accent : 'transparent',
                        backgroundColor: p.cover,
                      }}
                      title={p.label}
                    >
                      <span className="text-base">{p.label.split(' ')[1]}</span>
                      <span className="text-[9px] text-white/90 font-bold">{p.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Foto Cover */}
            <div className="space-y-2">
              <p className="font-bold opacity-60 uppercase tracking-wider text-[10px]">Foto Sampul Depan</p>
              <p className="opacity-60 text-[10px]">Foto akan dijadikan background sampul dengan overlay warna di atasnya.</p>

              {state.meta.coverImageBlobId && state.blobs[state.meta.coverImageBlobId] && (
                <div className="relative rounded-2xl overflow-hidden aspect-[3/4] border border-[var(--border)]">
                  <img
                    src={state.blobs[state.meta.coverImageBlobId]}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleUpdateMeta((m) => { m.coverImageBlobId = undefined; })}
                    className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                    title="Hapus foto sampul"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <button
                onClick={() => coverImgInputRef.current?.click()}
                className="btn-soft w-full py-2 justify-center text-xs font-bold"
              >
                <Upload size={14} />
                {state.meta.coverImageBlobId ? 'Ganti Foto Sampul' : 'Upload Foto Sampul'}
              </button>
              <input
                ref={coverImgInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverImageUpload}
                className="hidden"
              />
            </div>

            {/* Info */}
            <div className="p-2.5 rounded-xl bg-accent/5 border border-accent/20 text-[10px] opacity-80">
              💡 Perubahan warna & teks langsung terlihat di buku 3D. Balik halaman dulu ke sampul kalau belum terlihat.
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <LetterModal letter={activeLetter} onClose={() => setActiveLetter(null)} />
      <PhotoLightboxModal
        photo={activePhoto}
        blobs={state.blobs}
        onClose={() => setActivePhoto(null)}
      />
      <LinkPreviewModal
        link={activeLink}
        blobs={state.blobs}
        onClose={() => setActiveLink(null)}
      />
      <SharedMediaPickerModal
        open={mediaPickerOpen}
        items={sharedMediaItems}
        onSelect={(item) => {
          if (mediaPickCallbackRef.current) {
            mediaPickCallbackRef.current(item.url);
          }
        }}
        onUploadNew={async (file) => {
          try {
            const compressed = await compressImage(file, 960, 0.76);
            const blobId = `bl_${Date.now()}`;
            handleAddElement(
              'photo',
              {
                photos: [blobId],
                frame: 'polaroid',
                caption: file.name.replace(/\.[^.]+$/, ''),
                date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
              },
              { [blobId]: compressed }
            );
          } catch (err: any) {
            alert('Gagal memproses gambar: ' + err.message);
          }
        }}
        onClose={() => setMediaPickerOpen(false)}
      />
    </div>
  );
}
