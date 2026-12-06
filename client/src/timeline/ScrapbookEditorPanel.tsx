import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Plus,
  Sliders,
  Paintbrush,
  Image as ImageIcon,
  Mail,
  Type,
  Mic,
  Link as LinkIcon,
  Smile,
  Upload,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  BookmarkPlus,
  RotateCw,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  ScrapbookElement,
  ScrapbookPage,
  ScrapbookState,
  UserId,
  PhotoElement,
  LetterElement,
  TextElement,
  StickerElement,
  VoiceElement,
  LinkElement,
  FrameStyle,
} from './scrapbookTypes';
import {
  FONTS,
  THEMES,
  BUILTIN_STICKERS,
  STICKER_CATEGORIES,
  STICKER_SWATCHES,
  getStickerThumbUrl,
  PATTERNS,
  PAGE_FRAMES,
  FRAME_STYLES,
  type BuiltinStickerDef,
  type StickerCategory,
} from './scrapbookRenderer';
import { compressImage } from './imageUtils';

const StickerThumb = React.memo(function StickerThumb({
  def,
  overrideColor,
}: {
  def: BuiltinStickerDef;
  overrideColor?: string;
}) {
  const src = useMemo(() => getStickerThumbUrl(def, overrideColor), [def, overrideColor]);
  return (
    <img
      src={src}
      alt={def.label}
      width={40}
      height={40}
      loading="lazy"
      decoding="async"
      className="w-10 h-10 object-contain pointer-events-none select-none"
    />
  );
});

interface EditorPanelProps {
  page: ScrapbookPage | null;
  side: 'left' | 'right';
  selectedId: string | null;
  state?: ScrapbookState;
  currentUser: UserId;
  onClose: () => void;
  onSwitchSide: () => void;
  onAddElement: (
    type: ScrapbookElement['type'],
    extra?: Partial<ScrapbookElement>,
    newBlobs?: Record<string, string>
  ) => void;
  onUpdateElement: (el: ScrapbookElement, isFinished?: boolean) => void;
  onDeleteElement: (id: string) => void;
  onDuplicateElement: (el: ScrapbookElement) => void;
  onReorderElement: (id: string, action: 'front' | 'back' | 'up' | 'down') => void;
  onUpdateBackground: (
    updateFn: (bg: ScrapbookPage['background']) => void,
    newBlobs?: Record<string, string>
  ) => void;
  onOpenMediaPool: (onPick: (url: string) => void) => void;
  onExportToLinimasa?: (el: ScrapbookElement) => void;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

export const ScrapbookEditorPanel = React.memo(function ScrapbookEditorPanel({
  page,
  side,
  selectedId,
  currentUser,
  onClose,
  onSwitchSide,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onReorderElement,
  onUpdateBackground,
  onOpenMediaPool,
  onExportToLinimasa,
  mobileOpen = true,
  onMobileOpenChange,
}: EditorPanelProps) {
  const [tab, setTab] = useState<'add' | 'props' | 'bg'>('add');
  const [stickerCat, setStickerCat] = useState<'all' | StickerCategory>('all');
  const [stickerSearch, setStickerSearch] = useState('');
  const [stickerTint, setStickerTint] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgImgInputRef = useRef<HTMLInputElement>(null);

  const selectedEl = page?.elements.find((e) => e.id === selectedId) || null;

  const filteredStickers = useMemo(() => {
    const q = stickerSearch.trim().toLowerCase();
    return BUILTIN_STICKERS.filter((s) => {
      if (!q && stickerCat !== 'all' && s.cat !== stickerCat) return false;
      if (!q) return true;
      return (
        s.label.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.tags && s.tags.toLowerCase().includes(q))
      );
    });
  }, [stickerCat, stickerSearch]);

  // Auto-switch to properties tab when an element is selected
  React.useEffect(() => {
    if (selectedId) setTab('props');
  }, [selectedId]);

  if (!page) return null;

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    try {
      // 960px @ 0.76 tetap tajam di halaman 600×800 namun ~55% lebih ringan untuk sync realtime
      const compressed = await compressImage(files[0], 960, 0.76);
      const blobId = `bl_${Date.now()}`;
      onAddElement(
        'photo',
        {
          photos: [blobId],
          frame: 'polaroid',
          caption: files[0].name.replace(/\.[^.]+$/, ''),
          date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        } as Partial<PhotoElement>,
        { [blobId]: compressed }
      );
    } catch (err: any) {
      alert('Gagal mengompres foto: ' + err.message);
    }
    e.target.value = '';
  };

  const handleBgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    try {
      const compressed = await compressImage(files[0], 1080, 0.74);
      const blobId = `bl_bg_${Date.now()}`;
      onUpdateBackground(
        (bg) => {
          bg.type = 'image';
          bg.imageId = blobId;
        },
        { [blobId]: compressed }
      );
    } catch (err: any) {
      alert('Gagal mengunggah background: ' + err.message);
    }
    e.target.value = '';
  };

  const patchEl = (patch: Record<string, any>, commit = false) => {
    if (!selectedEl) return;
    onUpdateElement({ ...selectedEl, ...patch, updatedBy: currentUser } as ScrapbookElement, commit);
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 flex flex-col border-t lg:border border-[var(--border)] overflow-hidden font-display backdrop-blur-none shadow-2xl transition-[height] duration-200 safe-pb lg:pb-5 lg:top-16 lg:right-4 lg:left-auto lg:bottom-6 lg:w-96 lg:h-auto lg:max-h-none lg:rounded-3xl ${
        mobileOpen
          ? 'h-[48dvh] min-h-[260px] max-h-[500px] rounded-t-3xl px-3.5 pt-2 pb-2 lg:p-5'
          : 'h-auto rounded-t-2xl px-2.5 pt-1.5 pb-1.5 lg:p-5'
      }`}
      style={{ backgroundColor: 'var(--surface, #ffffff)', color: 'var(--fg, #1a1a1a)' }}
    >
      {/* Mobile Bottom-Sheet Drag/Toggle Handle */}
      <button
        type="button"
        onClick={() => onMobileOpenChange?.(!mobileOpen)}
        className="lg:hidden flex items-center justify-center gap-1.5 w-full py-1 mb-1 text-[10px] font-bold opacity-65 active:opacity-100 shrink-0"
        aria-label={mobileOpen ? 'Kecilkan panel editor' : 'Buka panel editor'}
      >
        <span className="w-9 h-1 rounded-full bg-current opacity-40" />
        <span className="ml-1 inline-flex items-center gap-0.5">
          {mobileOpen ? (
            <>
              <ChevronDown size={13} /> Kanvas Penuh
            </>
          ) : (
            <>
              <ChevronUp size={13} /> Buka Panel ({side === 'left' ? 'Kiri' : 'Kanan'})
            </>
          )}
        </span>
      </button>

      {/* Header Panel (selalu tampil di desktop, tampil saat sheet terbuka di mobile) */}
      <div className={`${mobileOpen ? 'flex' : 'hidden lg:flex'} items-center justify-between pb-2 lg:pb-3 border-b border-[var(--border)] shrink-0`}>
        <div className="min-w-0">
          <h2 className="font-bold text-sm lg:text-lg truncate">Edit Halaman ({side === 'left' ? 'Kiri' : 'Kanan'})</h2>
          <p className="hidden lg:block text-xs opacity-70">Oleh User {currentUser}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSwitchSide}
            className="btn-soft text-[11px] lg:text-xs !px-2.5 !py-1.5"
            title="Ganti ke halaman sebelah"
          >
            ⇄ {side === 'left' ? 'Kanan' : 'Kiri'}
          </button>
          <button type="button" onClick={onClose} className="p-1.5 rounded-xl hover:bg-chip transition" aria-label="Tutup editor">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Tabs (di mobile tetap tampil sebagai dock bar meski sheet dikecilkan) */}
      <div className={`flex gap-1 p-1 bg-chip rounded-2xl shrink-0 ${mobileOpen ? 'my-2 lg:my-3' : 'my-0.5 lg:my-3'}`}>
        {[
          { id: 'add', label: 'Tambah', icon: Plus },
          { id: 'props', label: 'Properti', icon: Sliders },
          { id: 'bg', label: 'Background', icon: Paintbrush },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id as any);
              if (!mobileOpen) onMobileOpenChange?.(true);
            }}
            className={`flex-1 py-1.5 text-[11px] lg:text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition ${
              tab === t.id ? 'bg-[var(--surface)] text-accent shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
          >
            <t.icon size={14} />
            <span>{t.label}</span>
          </button>
        ))}
        {!mobileOpen && (
          <button
            type="button"
            onClick={onSwitchSide}
            className="lg:hidden px-2.5 py-1.5 text-[11px] font-bold rounded-xl opacity-80 hover:opacity-100 shrink-0"
            title="Pindah sisi halaman"
          >
            ⇄
          </button>
        )}
      </div>

      {/* Tab Body */}
      <div className={`${mobileOpen ? 'flex-1' : 'hidden lg:block lg:flex-1'} overflow-y-auto overflow-x-hidden pr-0.5 lg:pr-1 space-y-4 text-xs`}>
        {/* ================= TAB 1: TAMBAH ELEMEN ================= */}
        {tab === 'add' && (
          <div className="space-y-4">
            <div>
              <p className="font-bold opacity-60 mb-2 uppercase tracking-wider text-[10px]">
                Elemen Kenangan
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <ImageIcon size={20} className="text-accent" />
                  <span>Upload Foto</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPhoto}
                  className="hidden"
                />

                <button
                  onClick={() =>
                    onOpenMediaPool((url) => {
                      const blobId = `bl_pool_${Date.now()}`;
                      onAddElement(
                        'photo',
                        {
                          photos: [blobId],
                          frame: 'polaroid',
                          caption: 'Kenangan Kita',
                        } as Partial<PhotoElement>,
                        { [blobId]: url }
                      );
                    })
                  }
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <span className="text-lg">📸</span>
                  <span>Pilih dari Galeri</span>
                </button>

                <button
                  onClick={() =>
                    onAddElement('letter', {
                      from: `User ${currentUser}`,
                      to: currentUser === 'A' ? 'User B' : 'User A',
                      title: 'Surat untukmu',
                      body: 'Tulis pesan rahasia atau ungkapan manismu di sini...',
                      theme: 'rose',
                    } as Partial<LetterElement>)
                  }
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <Mail size={20} className="text-accent2" />
                  <span>Surat Cinta</span>
                </button>

                <button
                  onClick={() =>
                    onAddElement('text', {
                      text: 'Tulis kenangan di sini...',
                      font: 'hand',
                      size: 32,
                      color: '#4a3b34',
                    } as Partial<TextElement>)
                  }
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <Type size={20} className="text-purple-400" />
                  <span>Teks / Tulisan</span>
                </button>

                <button
                  onClick={() =>
                    onAddElement('voice', {
                      title: 'Catatan Suara',
                      duration: 10,
                      theme: 'lilac',
                    } as Partial<VoiceElement>)
                  }
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <Mic size={20} className="text-amber-500" />
                  <span>Voice Note</span>
                </button>

                <button
                  onClick={() =>
                    onAddElement('link', {
                      title: 'Lagu Favorit',
                      subtitle: 'Spotify / YouTube / Maps',
                      url: 'https://open.spotify.com/',
                      theme: 'sky',
                    } as Partial<LinkElement>)
                  }
                  className="p-3 rounded-2xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1.5 font-bold"
                >
                  <LinkIcon size={20} className="text-blue-500" />
                  <span>Lagu / Link</span>
                </button>
              </div>
            </div>

            {/* Stiker & Aset Dekorasi Vektor (122 aset) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="font-bold opacity-60 uppercase tracking-wider text-[10px]">
                  Dekorasi & Stiker ({BUILTIN_STICKERS.length})
                </p>
                <span className="text-[10px] opacity-55">{filteredStickers.length} tampil</span>
              </div>

              {/* Search dekorasi */}
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                <input
                  type="text"
                  value={stickerSearch}
                  onChange={(e) => setStickerSearch(e.target.value)}
                  placeholder="Cari dekorasi..."
                  className="field w-full !pl-7 !pr-7 !py-1.5 text-[11px] bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                />
                {stickerSearch && (
                  <button
                    type="button"
                    onClick={() => setStickerSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Kategori pills (scroll horizontal rapi di HP, wrap di desktop) */}
              <div className="flex flex-nowrap lg:flex-wrap gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {STICKER_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setStickerCat(c.id)}
                    className={`shrink-0 px-2.5 lg:px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                      stickerCat === c.id && !stickerSearch
                        ? 'bg-accent text-white shadow-sm'
                        : 'bg-chip opacity-75 hover:opacity-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Swatch warna cepat (Auto = warna asli tiap stiker) */}
              <div className="flex items-center gap-1.5 lg:gap-1 flex-nowrap lg:flex-wrap overflow-x-auto no-scrollbar py-0.5">
                <button
                  type="button"
                  onClick={() => setStickerTint('')}
                  title="Warna asli (Auto)"
                  className={`shrink-0 px-1.5 h-6 lg:h-5 rounded-md text-[9px] font-bold border transition ${
                    !stickerTint ? 'border-accent text-accent bg-accent/10' : 'border-[var(--border)] opacity-70'
                  }`}
                >
                  Auto
                </button>
                {STICKER_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setStickerTint(hex)}
                    title={hex}
                    className={`shrink-0 w-5 h-5 lg:w-4 lg:h-4 rounded-full border border-black/20 transition-transform ${
                      stickerTint === hex ? 'scale-110 ring-2 ring-accent' : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="color"
                  value={stickerTint || '#ff6b8b'}
                  onChange={(e) => setStickerTint(e.target.value)}
                  title="Pilih warna bebas"
                  className="shrink-0 w-6 h-6 lg:w-5 lg:h-5 rounded cursor-pointer border-0 p-0 bg-transparent"
                />
              </div>

              {/* Grid thumbnail vektor asli */}
              <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-3 gap-1.5 max-h-56 lg:max-h-80 overflow-y-auto pr-0.5">
                {filteredStickers.length === 0 ? (
                  <div className="col-span-full py-8 text-center opacity-55 text-[11px]">
                    Dekorasi tidak ditemukan.
                  </div>
                ) : (
                  filteredStickers.map((stk) => {
                    const useColor = stickerTint || stk.color;
                    return (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() =>
                          onAddElement('sticker', {
                            kind: 'builtin',
                            name: stk.id,
                            color: useColor,
                            w: stk.w || 96,
                            h: stk.h || 96,
                          } as Partial<StickerElement>)
                        }
                        className="p-2 rounded-xl bg-chip hover:bg-[var(--surface)] border border-transparent hover:border-accent/40 transition flex flex-col items-center gap-1 group"
                        title={stk.label}
                      >
                        <div className="w-10 h-10 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <StickerThumb def={stk} overrideColor={stickerTint || undefined} />
                        </div>
                        <span className="text-[10px] leading-tight truncate max-w-full font-semibold opacity-85">
                          {stk.label}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: PROPERTI ELEMEN ================= */}
        {tab === 'props' && (
          <div className="space-y-4">
            {!selectedEl ? (
              <div className="py-12 text-center opacity-60">
                <Smile size={32} className="mx-auto mb-2 opacity-50" />
                <p>Klik elemen di atas halaman untuk mengedit ukuran, warna, posisi, dan teks.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Actions Layer & Edit */}
                <div className="flex flex-wrap items-center gap-1 pb-2 border-b border-[var(--border)]">
                  <button
                    onClick={() => onReorderElement(selectedEl.id, 'front')}
                    className="btn-soft text-[10px] px-2 py-1"
                    title="Paling Depan"
                  >
                    <ChevronsUp size={12} /> Depan
                  </button>
                  <button
                    onClick={() => onReorderElement(selectedEl.id, 'up')}
                    className="btn-soft text-[10px] px-2 py-1"
                    title="Maju 1 Lapis"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    onClick={() => onReorderElement(selectedEl.id, 'down')}
                    className="btn-soft text-[10px] px-2 py-1"
                    title="Mundur 1 Lapis"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    onClick={() => onReorderElement(selectedEl.id, 'back')}
                    className="btn-soft text-[10px] px-2 py-1"
                    title="Paling Belakang"
                  >
                    <ChevronsDown size={12} /> Belakang
                  </button>
                  <button
                    onClick={() => onDuplicateElement(selectedEl)}
                    className="btn-soft text-[10px] px-2 py-1"
                    title="Duplikat Elemen"
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    onClick={() => onDeleteElement(selectedEl.id)}
                    className="btn-soft text-[10px] px-2 py-1 text-red-500 hover:bg-red-500/10"
                    title="Hapus Elemen (Del)"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* Shortcut Cheat Sheet */}
                <div className="p-2.5 rounded-xl bg-accent/5 border border-accent/20 text-[10px] space-y-1">
                  <div className="font-bold text-accent flex items-center gap-1">
                    <span>⌨️ Shortcut Keyboard:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 opacity-80">
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Ctrl+C</kbd> / <kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">V</kbd> Salin-Tempel</div>
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Ctrl+D</kbd> Duplikat</div>
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Del</kbd> Hapus Elemen</div>
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Panah</kbd> Geser (Shift: 10px)</div>
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Ctrl+Z</kbd> / <kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Y</kbd> Undo / Redo</div>
                    <div><kbd className="font-mono bg-black/10 dark:bg-white/10 px-1 rounded">Esc</kbd> Batal Pilih</div>
                  </div>
                </div>

                {/* 2-Way Sync to Linimasa */}
                {(selectedEl.type === 'photo' || selectedEl.type === 'letter') && onExportToLinimasa && (
                  <button
                    onClick={() => onExportToLinimasa(selectedEl)}
                    className="w-full btn-soft text-accent border border-accent/30 py-2 justify-center font-bold"
                  >
                    <BookmarkPlus size={14} /> Jadikan Momen di Linimasa
                  </button>
                )}

                {/* Ukuran & Rotasi */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="opacity-60 text-[10px] block mb-1">Lebar (px)</label>
                    <input
                      type="number"
                      value={selectedEl.w}
                      onChange={(e) => patchEl({ w: Math.max(20, parseInt(e.target.value, 10) || 20) }, false)}
                      onBlur={() => patchEl({}, true)}
                      className="field py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="opacity-60 text-[10px] block mb-1">Tinggi (px)</label>
                    <input
                      type="number"
                      value={selectedEl.h}
                      onChange={(e) => patchEl({ h: Math.max(20, parseInt(e.target.value, 10) || 20) }, false)}
                      onBlur={() => patchEl({}, true)}
                      className="field py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="opacity-60 text-[10px]">Rotasi: {selectedEl.rotation}°</label>
                    <button
                      onClick={() => patchEl({ rotation: 0 }, true)}
                      className="text-[10px] text-accent hover:underline flex items-center gap-0.5"
                    >
                      <RotateCw size={10} /> Reset
                    </button>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedEl.rotation}
                    onChange={(e) => patchEl({ rotation: parseInt(e.target.value, 10) || 0 }, false)}
                    onPointerUp={() => patchEl({}, true)}
                    className="w-full accent-accent"
                  />
                </div>

                {/* Transparansi (Opacity) untuk semua elemen */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="opacity-60 text-[10px]">
                      Transparansi: {Math.round((selectedEl.opacity ?? 1) * 100)}%
                    </label>
                    {(selectedEl.opacity ?? 1) < 1 && (
                      <button
                        type="button"
                        onClick={() => patchEl({ opacity: 1 }, true)}
                        className="text-[10px] text-accent hover:underline"
                      >
                        100%
                      </button>
                    )}
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={Math.round((selectedEl.opacity ?? 1) * 100)}
                    onChange={(e) => patchEl({ opacity: (parseInt(e.target.value, 10) || 100) / 100 }, false)}
                    onPointerUp={() => patchEl({}, true)}
                    className="w-full accent-accent"
                  />
                </div>

                {/* Elemen Spesifik: STIKER / DEKORASI */}
                {selectedEl.type === 'sticker' && (selectedEl as StickerElement).kind !== 'asset' && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    <div className="flex items-center justify-between">
                      <label className="opacity-60 text-[10px]">Warna Dekorasi</label>
                      <input
                        type="color"
                        value={(selectedEl as StickerElement).color || '#ff6b8b'}
                        onChange={(e) => patchEl({ color: e.target.value }, false)}
                        className="w-7 h-6 rounded-lg border-0 cursor-pointer"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STICKER_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => patchEl({ color: hex }, true)}
                          className={`w-5 h-5 rounded-full border border-black/20 transition-transform ${
                            (selectedEl as StickerElement).color === hex ? 'scale-125 ring-2 ring-accent' : 'hover:scale-110'
                          }`}
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Elemen Spesifik: FOTO */}
                {selectedEl.type === 'photo' && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    <label className="opacity-60 text-[10px] block">Gaya Bingkai</label>
                    <select
                      value={(selectedEl as PhotoElement).frame}
                      onChange={(e) => patchEl({ frame: e.target.value as FrameStyle }, true)}
                      style={{ colorScheme: 'dark' }}
                      className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
                    >
                      {FRAME_STYLES.map((f) => (
                        <option key={f.v} value={f.v} style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">
                          {f.l}
                        </option>
                      ))}
                    </select>

                    <label className="opacity-60 text-[10px] block">Caption Foto</label>
                    <input
                      type="text"
                      value={(selectedEl as PhotoElement).caption || ''}
                      onChange={(e) => patchEl({ caption: e.target.value }, false)}
                      placeholder="Tulis caption singkat..."
                      className="field py-1.5 text-xs bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                    />

                    <label className="opacity-60 text-[10px] block">Tanggal Momen</label>
                    <input
                      type="text"
                      value={(selectedEl as PhotoElement).date || ''}
                      onChange={(e) => patchEl({ date: e.target.value }, false)}
                      placeholder="Contoh: 12 Juli 2024"
                      className="field py-1.5 text-xs bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                    />
                  </div>
                )}

                {/* Elemen Spesifik: TEKS */}
                {selectedEl.type === 'text' && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    <label className="opacity-60 text-[10px] block">Isi Teks</label>
                    <textarea
                      rows={3}
                      value={(selectedEl as TextElement).text}
                      onChange={(e) => patchEl({ text: e.target.value }, false)}
                      className="field py-1.5 text-xs resize-none bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="opacity-60 text-[10px] block mb-1">Gaya Font</label>
                        <select
                          value={(selectedEl as TextElement).font}
                          onChange={(e) => patchEl({ font: e.target.value }, true)}
                          style={{ colorScheme: 'dark' }}
                          className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
                        >
                          {Object.entries(FONTS).map(([k, f]) => (
                            <option key={k} value={k} style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="opacity-60 text-[10px] block mb-1">Ukuran (px)</label>
                        <input
                          type="number"
                          value={(selectedEl as TextElement).size}
                          onChange={(e) => patchEl({ size: parseInt(e.target.value, 10) || 20 }, false)}
                          className="field py-1.5 text-xs font-mono bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="opacity-60 text-[10px]">Warna Teks:</label>
                      <input
                        type="color"
                        value={(selectedEl as TextElement).color}
                        onChange={(e) => patchEl({ color: e.target.value }, false)}
                        className="w-7 h-7 rounded-lg border-0 cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* Elemen Spesifik: SURAT */}
                {selectedEl.type === 'letter' && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    <label className="opacity-60 text-[10px] block">Judul Surat</label>
                    <input
                      type="text"
                      value={(selectedEl as LetterElement).title || ''}
                      onChange={(e) => patchEl({ title: e.target.value }, false)}
                      className="field py-1.5 text-xs"
                    />

                    <label className="opacity-60 text-[10px] block">Isi Surat</label>
                    <textarea
                      rows={4}
                      value={(selectedEl as LetterElement).body || ''}
                      onChange={(e) => patchEl({ body: e.target.value }, false)}
                      className="field py-1.5 text-xs resize-none"
                    />

                    <label className="opacity-60 text-[10px] block">Tema Warna Amplop</label>
                    <select
                      value={(selectedEl as LetterElement).theme || 'rose'}
                      onChange={(e) => patchEl({ theme: e.target.value }, true)}
                      style={{ colorScheme: 'dark' }}
                      className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
                    >
                      {Object.entries(THEMES).map(([k, t]) => (
                        <option key={k} value={k} style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: BACKGROUND HALAMAN ================= */}
        {tab === 'bg' && (
          <div className="space-y-4">
            <div>
              <label className="opacity-60 text-[10px] block mb-1">Tipe Background</label>
              <select
                value={page.background.type}
                onChange={(e) =>
                  onUpdateBackground((bg) => {
                    bg.type = e.target.value as any;
                  })
                }
                style={{ colorScheme: 'dark' }}
                className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
              >
                <option value="solid" style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">Warna Solid</option>
                <option value="gradient" style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">Gradasi Lembut</option>
                <option value="image" style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">Gambar Kustom</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <div>
                <label className="opacity-60 text-[10px] block mb-1">Warna Utama</label>
                <input
                  type="color"
                  value={page.background.color}
                  onChange={(e) =>
                    onUpdateBackground((bg) => {
                      bg.color = e.target.value;
                    })
                  }
                  className="w-10 h-8 rounded-lg border-0 cursor-pointer"
                />
              </div>

              {page.background.type === 'gradient' && (
                <div>
                  <label className="opacity-60 text-[10px] block mb-1">Warna Kedua</label>
                  <input
                    type="color"
                    value={page.background.color2 || '#ffeef1'}
                    onChange={(e) =>
                      onUpdateBackground((bg) => {
                        bg.color2 = e.target.value;
                      })
                    }
                    className="w-10 h-8 rounded-lg border-0 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {page.background.type === 'image' && (
              <div className="space-y-2">
                <button
                  onClick={() => bgImgInputRef.current?.click()}
                  className="btn-soft w-full py-2 justify-center text-xs"
                >
                  <Upload size={14} /> Unggah Gambar Background
                </button>
                <input
                  ref={bgImgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBgImageUpload}
                  className="hidden"
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="opacity-60 text-[10px]">Pola Kertas ({PATTERNS.length})</label>
                {page.background.pattern !== 'none' && page.background.pattern !== 'paper' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] opacity-60">Warna:</span>
                    <input
                      type="color"
                      value={page.background.patternColor || '#d9c3a5'}
                      onChange={(e) =>
                        onUpdateBackground((bg) => {
                          bg.patternColor = e.target.value;
                        })
                      }
                      className="w-6 h-5 rounded border-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
              <select
                value={page.background.pattern}
                onChange={(e) =>
                  onUpdateBackground((bg) => {
                    bg.pattern = e.target.value as any;
                  })
                }
                style={{ colorScheme: 'dark' }}
                className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
              >
                {PATTERNS.map((p) => (
                  <option key={p.v} value={p.v} style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">
                    {p.l}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="opacity-60 text-[10px]">Bingkai Tepi Halaman ({PAGE_FRAMES.length})</label>
                {page.background.frame !== 'none' && page.background.frame !== 'film_border' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] opacity-60">Warna:</span>
                    <input
                      type="color"
                      value={page.background.frameColor || '#ffffff'}
                      onChange={(e) =>
                        onUpdateBackground((bg) => {
                          bg.frameColor = e.target.value;
                        })
                      }
                      className="w-6 h-5 rounded border-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
              <select
                value={page.background.frame}
                onChange={(e) =>
                  onUpdateBackground((bg) => {
                    bg.frame = e.target.value as any;
                  })
                }
                style={{ colorScheme: 'dark' }}
                className="w-full rounded-xl px-3 py-2 bg-[var(--chip)] text-[var(--fg)] border border-[var(--border)] outline-none text-xs font-semibold shadow-sm"
              >
                {PAGE_FRAMES.map((f) => (
                  <option key={f.v} value={f.v} style={{ backgroundColor: '#2b2426', color: '#ffffff' }} className="bg-[#2b2426] text-white py-1.5 font-medium">
                    {f.l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
