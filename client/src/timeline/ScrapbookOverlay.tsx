import React, { useEffect, useRef, useState, useCallback } from 'react';
import type { ScrapbookElement, ScrapbookPage } from './scrapbookTypes';
import { PW, PH } from './scrapbookRenderer';
import type { ScrapbookEngine } from './scrapbookEngine';

export interface PartnerFocus {
  name: string;
  pageId?: string | null;
  selectedId?: string | null;
}

interface ScrapbookOverlayProps {
  engine: ScrapbookEngine | null;
  page: ScrapbookPage | null;
  side: 'left' | 'right';
  selectedId: string | null;
  partnerFocus?: PartnerFocus | null;
  onSelect: (id: string | null) => void;
  onDragStart?: (el: ScrapbookElement) => void;
  onLiveTransform?: (el: ScrapbookElement) => void;
  onChange: (el: ScrapbookElement, isFinished?: boolean) => void;
  onOpenProps: () => void;
}

const SNAP_DIST = 7;
const ANGLE_SNAPS = [-180, -135, -90, -45, 0, 45, 90, 135, 180];

export function ScrapbookOverlay({
  engine,
  page,
  side,
  selectedId,
  partnerFocus,
  onSelect,
  onDragStart,
  onLiveTransform,
  onChange,
  onOpenProps,
}: ScrapbookOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const guideXRef = useRef<HTMLDivElement>(null);
  const guideYRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);

  const [rect, setRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const rectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const lastTapRef = useRef<{ id: string; ts: number } | null>(null);

  const gestureRef = useRef<{
    type: 'move' | 'resize' | 'rotate';
    targetId: string;
    startPage: { x: number; y: number };
    startEl: { x: number; y: number; w: number; h: number; rotation: number };
    baseEl: ScrapbookElement;
    liveEl: ScrapbookElement;
    moved: boolean;
    handle?: number[];
    snapXs: number[];
    snapYs: number[];
    overlayRect: DOMRect;
  } | null>(null);

  const selectedEl = page?.elements.find((e) => e.id === selectedId) || null;
  const partnerEl =
    partnerFocus && partnerFocus.pageId === page?.id && partnerFocus.selectedId && partnerFocus.selectedId !== selectedId
      ? page?.elements.find((e) => e.id === partnerFocus.selectedId) || null
      : null;

  // Sinkronisasi posisi overlay hanya saat WebGL benar-benar merender frame baru (tanpa RAF idle!)
  const updateRect = useCallback(() => {
    if (!engine) return;
    const r = engine.getPageRect(side);
    if (!r || r.width <= 0 || r.height <= 0) return;
    const prev = rectRef.current;
    if (
      !prev ||
      Math.abs(prev.left - r.left) > 0.5 ||
      Math.abs(prev.top - r.top) > 0.5 ||
      Math.abs(prev.width - r.width) > 0.5 ||
      Math.abs(prev.height - r.height) > 0.5
    ) {
      rectRef.current = r;
      setRect(r);
    }
  }, [engine, side]);

  useEffect(() => {
    updateRect();
    if (!engine) return undefined;
    const unsub = engine.subscribeFrame(updateRect);
    engine.requestRender();
    return unsub;
  }, [engine, updateRect]);

  const hideGuidesAndHud = () => {
    if (guideXRef.current) guideXRef.current.style.opacity = '0';
    if (guideYRef.current) guideYRef.current.style.opacity = '0';
    if (hudRef.current) hudRef.current.style.opacity = '0';
  };

  const applyBoxDom = (el: ScrapbookElement, scale: number) => {
    const box = boxRef.current;
    if (!box) return;
    box.style.left = `${(el.x - el.w / 2) * scale}px`;
    box.style.top = `${(el.y - el.h / 2) * scale}px`;
    box.style.width = `${el.w * scale}px`;
    box.style.height = `${el.h * scale}px`;
    box.style.transform = `rotate(${el.rotation}deg)`;
  };

  const buildSnapTargets = (targetId: string) => {
    const snapXs = [PW / 2, 36, PW - 36];
    const snapYs = [PH / 2, 36, PH - 36];
    if (page) {
      for (const other of page.elements) {
        if (other.id === targetId) continue;
        snapXs.push(other.x);
        snapYs.push(other.y);
      }
    }
    return { snapXs, snapYs };
  };

  const startGesture = (
    e: React.PointerEvent,
    type: 'move' | 'resize' | 'rotate',
    el: ScrapbookElement,
    handle?: number[]
  ) => {
    if (!overlayRef.current) return;
    const overlayRect = overlayRef.current.getBoundingClientRect();
    const scale = overlayRect.width / PW || 1;
    const P = {
      x: (e.clientX - overlayRect.left) / scale,
      y: (e.clientY - overlayRect.top) / scale,
    };
    const { snapXs, snapYs } = buildSnapTargets(el.id);
    const clone = { ...el };
    gestureRef.current = {
      type,
      targetId: el.id,
      startPage: P,
      startEl: { x: el.x, y: el.y, w: el.w, h: el.h, rotation: el.rotation },
      baseEl: clone,
      liveEl: { ...el },
      moved: false,
      handle,
      snapXs,
      snapYs,
      overlayRect,
    };
    onDragStart?.(clone);
    overlayRef.current.setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!page || !overlayRef.current) return;
    const target = e.target as HTMLElement;
    const handleAttr = target.dataset.handle;

    // 1. Klik handle elemen terpilih
    if (handleAttr && selectedEl) {
      if (handleAttr === 'rot') {
        startGesture(e, 'rotate', selectedEl);
      } else if (handleAttr === 'move') {
        startGesture(e, 'move', selectedEl);
      } else {
        startGesture(e, 'resize', selectedEl, handleAttr.split(',').map(Number));
      }
      return;
    }

    // 2. Hit testing elemen di kanvas 600×800
    const r = overlayRef.current.getBoundingClientRect();
    const scale = r.width / PW || 1;
    const P = {
      x: (e.clientX - r.left) / scale,
      y: (e.clientY - r.top) / scale,
    };

    const hitPad = e.pointerType === 'touch' ? 28 : 16;
    const hit = page.elements
      .slice()
      .reverse()
      .find((el) => {
        const rad = (-el.rotation * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const dx = P.x - el.x;
        const dy = P.y - el.y;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const hitW = (el.w + hitPad) / 2;
        const hitH = (el.h + hitPad) / 2;
        return Math.abs(lx) <= hitW && Math.abs(ly) <= hitH;
      });

    if (hit) {
      onSelect(hit.id);
      startGesture(e, 'move', hit);
    } else {
      onSelect(null);
      gestureRef.current = null;
      hideGuidesAndHud();
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const g = gestureRef.current;
    if (!g) return;

    const r = g.overlayRect;
    const scale = r.width / PW || 1;
    const P = {
      x: (e.clientX - r.left) / scale,
      y: (e.clientY - r.top) / scale,
    };

    const next = { ...g.baseEl };
    let snappedX: number | null = null;
    let snappedY: number | null = null;
    let hudText = '';

    if (g.type === 'move') {
      let nx = Math.max(0, Math.min(PW, Math.round(g.startEl.x + P.x - g.startPage.x)));
      let ny = Math.max(0, Math.min(PH, Math.round(g.startEl.y + P.y - g.startPage.y)));

      // Canva Smart Snap Guides (tahan Alt untuk bebas geser tanpa snap)
      if (!e.altKey) {
        for (const tx of g.snapXs) {
          if (Math.abs(nx - tx) <= SNAP_DIST) {
            nx = tx;
            snappedX = tx;
            break;
          }
        }
        for (const ty of g.snapYs) {
          if (Math.abs(ny - ty) <= SNAP_DIST) {
            ny = ty;
            snappedY = ty;
            break;
          }
        }
      }

      next.x = nx;
      next.y = ny;
      hudText = `${nx}, ${ny}`;
    } else if (g.type === 'rotate') {
      let a = (Math.atan2(P.y - g.startEl.y, P.x - g.startEl.x) * 180) / Math.PI + 90;
      while (a > 180) a -= 360;
      while (a < -180) a += 360;
      if (e.shiftKey) {
        a = Math.round(a / 15) * 15;
      } else if (!e.altKey) {
        for (const snapDeg of ANGLE_SNAPS) {
          if (Math.abs(a - snapDeg) <= 3) {
            a = snapDeg;
            break;
          }
        }
      }
      next.rotation = Math.round(a * 10) / 10;
      hudText = `${next.rotation}°`;
    } else if (g.type === 'resize' && g.handle) {
      const [sx, sy] = g.handle;
      const rad = (g.startEl.rotation * Math.PI) / 180;
      const cos = Math.cos(-rad);
      const sin = Math.sin(-rad);
      const dx = P.x - g.startPage.x;
      const dy = P.y - g.startPage.y;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;

      let nw = g.startEl.w;
      let nh = g.startEl.h;
      if (sx) nw = g.startEl.w + sx * lx;
      if (sy) nh = g.startEl.h + sy * ly;

      if (next.lock && sx && sy) {
        const k = Math.max(nw / g.startEl.w, nh / g.startEl.h);
        nw = g.startEl.w * k;
        nh = g.startEl.h * k;
      }

      nw = Math.max(28, nw);
      nh = Math.max(28, nh);

      const cx = (sx * (nw - g.startEl.w)) / 2;
      const cy = (sy * (nh - g.startEl.h)) / 2;
      const wx = cx * Math.cos(rad) - cy * Math.sin(rad);
      const wy = cx * Math.sin(rad) + cy * Math.cos(rad);

      next.w = Math.round(nw);
      next.h = Math.round(nh);
      next.x = Math.round(g.startEl.x + wx);
      next.y = Math.round(g.startEl.y + wy);
      hudText = `${next.w} × ${next.h}`;
    }

    if (
      next.x !== g.liveEl.x ||
      next.y !== g.liveEl.y ||
      next.w !== g.liveEl.w ||
      next.h !== g.liveEl.h ||
      next.rotation !== g.liveEl.rotation
    ) {
      g.moved = true;
    }
    g.liveEl = next;

    // 1. Update bounding box & smart guides langsung di DOM (0 React re-render!)
    applyBoxDom(next, scale);
    if (guideXRef.current) {
      if (snappedX !== null) {
        guideXRef.current.style.left = `${snappedX * scale}px`;
        guideXRef.current.style.opacity = '1';
      } else {
        guideXRef.current.style.opacity = '0';
      }
    }
    if (guideYRef.current) {
      if (snappedY !== null) {
        guideYRef.current.style.top = `${snappedY * scale}px`;
        guideYRef.current.style.opacity = '1';
      } else {
        guideYRef.current.style.opacity = '0';
      }
    }
    if (hudRef.current && hudText) {
      hudRef.current.textContent = hudText;
      hudRef.current.style.left = `${Math.min(r.width - 36, Math.max(36, next.x * scale))}px`;
      hudRef.current.style.top = `${Math.max(12, (next.y + next.h / 2) * scale + 10)}px`;
      hudRef.current.style.opacity = '1';
    }

    // 2. Update layer snapshot GPU + throttled delta broadcast ke pasangan
    if (onLiveTransform) {
      onLiveTransform(next);
    } else {
      onChange(next, false);
    }
  };

  const handlePointerUp = () => {
    hideGuidesAndHud();
    const g = gestureRef.current;
    gestureRef.current = null;
    if (!g) return;
    if (g.moved) {
      lastTapRef.current = null;
      onChange(g.liveEl, true);
    } else {
      if (engine && page) {
        engine.endDragLayer(page.id);
      }
      if (g.type === 'move') {
        const now = Date.now();
        if (lastTapRef.current && lastTapRef.current.id === g.targetId && now - lastTapRef.current.ts < 340) {
          lastTapRef.current = null;
          onOpenProps();
        } else {
          lastTapRef.current = { id: g.targetId, ts: now };
        }
      }
    }
  };

  if (!rect) return null;
  const scale = rect.width / PW;

  return (
    <div
      ref={overlayRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={onOpenProps}
      className="absolute z-20 cursor-default select-none touch-none overflow-visible"
      style={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }}
    >
      {/* Smart Snap Guides (Canva-style, di-update langsung via ref) */}
      <div
        ref={guideXRef}
        className="absolute top-0 bottom-0 w-px bg-rose-500 pointer-events-none transition-opacity duration-75"
        style={{ opacity: 0 }}
      />
      <div
        ref={guideYRef}
        className="absolute left-0 right-0 h-px bg-rose-500 pointer-events-none transition-opacity duration-75"
        style={{ opacity: 0 }}
      />

      {/* Indikator Live HUD saat geser / resize / putar */}
      <div
        ref={hudRef}
        className="absolute -translate-x-1/2 px-2 py-0.5 rounded-md bg-zinc-900/90 text-white text-[10px] font-mono font-bold shadow pointer-events-none whitespace-nowrap z-30"
        style={{ opacity: 0 }}
      />

      {/* Indikator elemen yang sedang dipilih / diedit pasangan secara realtime */}
      {partnerEl && partnerFocus && (
        <div
          className="absolute border-2 border-dashed border-emerald-400 rounded-sm pointer-events-none z-10"
          style={{
            left: (partnerEl.x - partnerEl.w / 2) * scale,
            top: (partnerEl.y - partnerEl.h / 2) * scale,
            width: partnerEl.w * scale,
            height: partnerEl.h * scale,
            transform: `rotate(${partnerEl.rotation}deg)`,
            transformOrigin: 'center center',
          }}
        >
          <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-bold whitespace-nowrap shadow">
            {partnerFocus.name}
          </span>
        </div>
      )}

      {/* Selection Box Elemen Aktif */}
      {selectedEl && (
        <div
          ref={boxRef}
          className="absolute border-2 border-accent rounded-sm pointer-events-auto will-change-transform"
          style={{
            left: (selectedEl.x - selectedEl.w / 2) * scale,
            top: (selectedEl.y - selectedEl.h / 2) * scale,
            width: selectedEl.w * scale,
            height: selectedEl.h * scale,
            transform: `rotate(${selectedEl.rotation}deg)`,
            transformOrigin: 'center center',
          }}
        >
          <div
            data-handle="move"
            className="absolute inset-0 cursor-move bg-accent/5 hover:bg-accent/10 transition-colors"
            title="Seret untuk pindah (Tahan Alt untuk bebas snap)"
          />

          <div
            data-handle="rot"
            className="absolute -top-9 sm:-top-7 left-1/2 -translate-x-1/2 w-5 h-5 sm:w-4 sm:h-4 rounded-full bg-accent border-2 border-white shadow-md cursor-grab active:cursor-grabbing flex items-center justify-center z-10 before:content-[''] before:absolute before:-inset-2.5"
            title="Putar (Shift: snap 15°)"
          />
          <div className="absolute -top-4 sm:-top-3 left-1/2 -translate-x-1/2 w-0.5 h-4 sm:h-3 bg-accent pointer-events-none" />

          {[
            { pos: '-top-2 -left-2 sm:-top-1.5 sm:-left-1.5', h: [-1, -1], cur: 'nwse-resize', edge: false },
            { pos: '-top-2 sm:-top-1.5 left-1/2 -translate-x-1/2', h: [0, -1], cur: 'ns-resize', edge: true },
            { pos: '-top-2 -right-2 sm:-top-1.5 sm:-right-1.5', h: [1, -1], cur: 'nesw-resize', edge: false },
            { pos: 'top-1/2 -translate-y-1/2 -right-2 sm:-right-1.5', h: [1, 0], cur: 'ew-resize', edge: true },
            { pos: '-bottom-2 -right-2 sm:-bottom-1.5 sm:-right-1.5', h: [1, 1], cur: 'nwse-resize', edge: false },
            { pos: '-bottom-2 sm:-bottom-1.5 left-1/2 -translate-x-1/2', h: [0, 1], cur: 'ns-resize', edge: true },
            { pos: '-bottom-2 -left-2 sm:-bottom-1.5 sm:-left-1.5', h: [-1, 1], cur: 'nesw-resize', edge: false },
            { pos: 'top-1/2 -translate-y-1/2 -left-2 sm:-left-1.5', h: [-1, 0], cur: 'ew-resize', edge: true },
          ]
            .filter((item) => {
              if (!item.edge) return true;
              const bw = selectedEl.w * scale;
              const bh = selectedEl.h * scale;
              return item.h[0] === 0 ? bw >= 54 : bh >= 54;
            })
            .map((item, idx) => (
              <div
                key={idx}
                data-handle={item.h.join(',')}
                className={`absolute ${item.pos} w-4 h-4 sm:w-3 sm:h-3 bg-white border-2 border-accent rounded-full sm:rounded-sm shadow-sm z-10 before:content-[''] before:absolute before:-inset-2.5`}
                style={{ cursor: item.cur }}
              />
            ))}
        </div>
      )}
    </div>
  );
}
