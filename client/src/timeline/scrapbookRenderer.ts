import type {
  ScrapbookElement,
  PageBackground,
  ScrapbookPage,
  ScrapbookMeta,
  PhotoElement,
  LetterElement,
  TextElement,
  StickerElement,
  VoiceElement,
  LinkElement,
} from './scrapbookTypes';

export const PW = 600;
export const PH = 800;

export const FONTS: Record<string, { label: string; css: string }> = {
  sans: { label: 'Sans-Serif', css: '"Plus Jakarta Sans", sans-serif' },
  hand: { label: 'Tulisan Tangan', css: 'Caveat, cursive' },
  script: { label: 'Kaligrafi', css: 'Pacifico, cursive' },
  serif: { label: 'Serif Elegan', css: '"Playfair Display", serif' },
};

export const THEMES: Record<string, { label: string; bg: string; ink: string; accent: string }> = {
  rose: { label: 'Rose Gold', bg: '#ffeef1', ink: '#4f2b33', accent: '#d9657b' },
  sage: { label: 'Sage Mint', bg: '#eef6f0', ink: '#263b2c', accent: '#5c966c' },
  lilac: { label: 'Lilac Dream', bg: '#f4eeff', ink: '#342647', accent: '#8b6ac7' },
  sky: { label: 'Sky Blue', bg: '#eef6fc', ink: '#22384a', accent: '#4e92c9' },
  butter: { label: 'Warm Butter', bg: '#fff9e6', ink: '#45351a', accent: '#cca23d' },
  cream: { label: 'Classic Cream', bg: '#fbf4ea', ink: '#3d3028', accent: '#b57954' },
};

import {
  BUILTIN_STICKERS,
  STICKER_CATEGORIES,
  STICKER_SWATCHES,
  drawBuiltinSticker,
  getStickerThumbUrl,
} from './scrapbookStickers';
export {
  BUILTIN_STICKERS,
  STICKER_CATEGORIES,
  STICKER_SWATCHES,
  drawBuiltinSticker,
  getStickerThumbUrl,
};
export type { BuiltinStickerDef, StickerCategory } from './scrapbookStickers';

export const PATTERNS = [
  { v: 'none', l: 'Polos' },
  { v: 'paper', l: 'Kertas Antik' },
  { v: 'polka', l: 'Polka Dots' },
  { v: 'dots_tiny', l: 'Titik Bullet Journal' },
  { v: 'grid', l: 'Kotak-kotak' },
  { v: 'graph', l: 'Kertas Grafik' },
  { v: 'check', l: 'Gingham Kotak' },
  { v: 'lined', l: 'Garis Buku' },
  { v: 'stripe', l: 'Garis Vertikal' },
  { v: 'diagonal', l: 'Garis Miring' },
  { v: 'hearts_bg', l: 'Motif Hati Mini' },
  { v: 'stars_bg', l: 'Motif Bintang Mini' },
];

export const PAGE_FRAMES = [
  { v: 'none', l: 'Tanpa Bingkai' },
  { v: 'lace', l: 'Renda Manis' },
  { v: 'stitch', l: 'Jahitan Benang' },
  { v: 'double_line', l: 'Garis Ganda Elegan' },
  { v: 'corner_floral', l: 'Sudut Klasik' },
  { v: 'film_border', l: 'Pinggiran Roll Film' },
  { v: 'scallop_edge', l: 'Bingkai Gelombang' },
  { v: 'vintage_stamp', l: 'Pinggiran Prangko' },
];

export const FRAME_STYLES = [
  { v: 'polaroid', l: 'Polaroid Klasik' },
  { v: 'taped', l: 'Polaroid + Selotip' },
  { v: 'pinned', l: 'Polaroid + Pin Merah' },
  { v: 'film', l: 'Bingkai Film Hitam' },
  { v: 'stamp', l: 'Bingkai Prangko' },
  { v: 'scalloped', l: 'Renda Bergelombang' },
  { v: 'soft', l: 'Sudut Lembut' },
  { v: 'clean', l: 'Minimalis Bersih' },
];

/* --- Image Cache + Auto-Redraw Listener --- */
const imgCache = new Map<string, HTMLImageElement>();
const imgLoadListeners = new Set<() => void>();
let imgNotifyScheduled = false;

export function subscribeImageLoad(cb: () => void): () => void {
  imgLoadListeners.add(cb);
  return () => {
    imgLoadListeners.delete(cb);
  };
}

function notifyImageLoaded() {
  if (imgNotifyScheduled) return;
  imgNotifyScheduled = true;
  requestAnimationFrame(() => {
    imgNotifyScheduled = false;
    for (const cb of imgLoadListeners) cb();
  });
}

export function getImage(src?: string | null): HTMLImageElement | null {
  if (!src) return null;
  let img = imgCache.get(src);
  if (img) {
    if (img.complete && img.naturalWidth > 0) return img;
    return null;
  }
  if (imgCache.size > 120) {
    const oldestKey = imgCache.keys().next().value;
    if (oldestKey) imgCache.delete(oldestKey);
  }
  img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => notifyImageLoaded();
  img.src = src;
  imgCache.set(src, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/* --- Pre-rendered Noise & LRU Background Caches --- */
let paperNoiseCanvas: HTMLCanvasElement | null = null;
function getPaperNoiseCanvas(): HTMLCanvasElement {
  if (paperNoiseCanvas) return paperNoiseCanvas;
  const c = document.createElement('canvas');
  c.width = PW;
  c.height = PH;
  const x = c.getContext('2d');
  if (x) {
    const rnd = seededRandom('paper-tex');
    x.fillStyle = '#7a5a3a';
    for (let i = 0; i < 700; i++) {
      x.globalAlpha = 0.03 + rnd() * 0.05;
      x.fillRect(rnd() * PW, rnd() * PH, 1.5, 1.5);
    }
  }
  paperNoiseCanvas = c;
  return c;
}

let clothNoiseCanvas: HTMLCanvasElement | null = null;
function getClothNoiseCanvas(w: number, h: number): HTMLCanvasElement {
  if (clothNoiseCanvas && clothNoiseCanvas.width === w && clothNoiseCanvas.height === h) {
    return clothNoiseCanvas;
  }
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d');
  if (x) {
    const rnd = seededRandom('cloth');
    x.lineWidth = 1;
    for (let i = 0; i < 400; i++) {
      const px = rnd() * w;
      const py = rnd() * h;
      x.globalAlpha = 0.04 + rnd() * 0.04;
      x.strokeStyle = i % 2 ? '#000' : '#fff';
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + rnd() * 20 - 10, py + 2);
      x.stroke();
    }
  }
  clothNoiseCanvas = c;
  return c;
}

const bgCache = new Map<string, HTMLCanvasElement>();
const MAX_BG_CACHE = 12;

export interface DrawOptions {
  fast?: boolean;
}

export interface PageDrawOptions extends DrawOptions {
  fromIndex?: number;
  toIndex?: number;
  includeBg?: boolean;
  includeGutter?: boolean;
}

function setCardShadow(
  ctx: CanvasRenderingContext2D,
  color: string,
  blur: number,
  offsetY: number,
  fast?: boolean
) {
  if (fast) return;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = offsetY;
}

/* --- Math & String Utilities --- */
export function seededRandom(seed: string | number) {
  let s = String(seed);
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function scallopPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  step = 10
) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < w; i += step) ctx.quadraticCurveTo(x + i + step / 2, y - 4, x + i + step, y);
  for (let i = 0; i < h; i += step) ctx.quadraticCurveTo(x + w + 4, y + i + step / 2, x + w, y + i + step);
  for (let i = w; i > 0; i -= step) ctx.quadraticCurveTo(x + i - step / 2, y + h + 4, x + i - step, y + h);
  for (let i = h; i > 0; i -= step) ctx.quadraticCurveTo(x - 4, y + i - step / 2, x, y + i - step);
  ctx.closePath();
}

export function fitText(ctx: CanvasRenderingContext2D, s: string, maxW: number): string {
  if (!s || ctx.measureText(s).width <= maxW) return s || '';
  let l = 0,
    r = s.length,
    ans = '';
  while (l <= r) {
    const m = (l + r) >> 1;
    const sub = s.slice(0, m) + '…';
    if (ctx.measureText(sub).width <= maxW) {
      ans = sub;
      l = m + 1;
    } else {
      r = m - 1;
    }
  }
  return ans;
}

export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of (text || '').split('\n')) {
    const words = para.split(' ');
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = w;
      }
    }
    if (cur || !words.length) lines.push(cur);
  }
  return lines;
}

function drawImgCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || 1,
    ih = img.naturalHeight || 1;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s,
    sh = h / s;
  const sx = (iw - sw) / 2,
    sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawImgContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || 1,
    ih = img.naturalHeight || 1;
  const s = Math.min(w / iw, h / ih);
  const dw = iw * s,
    dh = ih * s;
  const dx = x + (w - dw) / 2,
    dy = y + (h - dh) / 2;
  ctx.drawImage(img, 0, 0, iw, ih, dx, dy, dw, dh);
}

/* --- Builtin Vector Stickers dipindahkan ke ./scrapbookStickers.ts (122 aset) --- */

/* --- Element Drawing Functions --- */
function drawPhoto(
  ctx: CanvasRenderingContext2D,
  el: PhotoElement,
  blobs: Record<string, string>,
  fast?: boolean
) {
  const w = el.w,
    h = el.h,
    x = -w / 2,
    y = -h / 2;
  const imgs = el.photos || [];
  const primarySrc = blobs[imgs[0]] || imgs[0];
  const im = getImage(primarySrc);
  const hasCap = !!(el.caption || el.date);

  if (imgs.length > 1) {
    ctx.save();
    ctx.rotate(0.07);
    setCardShadow(ctx, 'rgba(60,40,30,.25)', 8, 3, fast);
    ctx.fillStyle = '#fffdf8';
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.restore();
  }

  let box = { x: x + 9, y: y + 9, w: w - 18, h: h - 18 };
  let cap: { x: number; y: number; w: number; h: number } | null = null;
  let radius = 2;
  let textColor = '#5a4038';

  if (fast) {
    ctx.fillStyle = 'rgba(60,40,30,.14)';
    rr(ctx, x + 2, y + 5, w, h, el.frame === 'soft' ? 16 : 4);
    ctx.fill();
  }

  ctx.save();
  setCardShadow(ctx, 'rgba(60,40,30,.28)', 10, 4, fast);

  switch (el.frame) {
    case 'polaroid':
    case 'taped':
    case 'pinned': {
      ctx.fillStyle = '#fffdf8';
      rr(ctx, x, y, w, h, 3);
      ctx.fill();
      const p = w * 0.06;
      const ch = h * 0.19;
      box = { x: x + p, y: y + p, w: w - 2 * p, h: h - p - ch - p * 0.6 };
      cap = { x: x + p, y: box.y + box.h, w: w - 2 * p, h: ch + p * 0.6 };
      break;
    }
    case 'film': {
      ctx.fillStyle = '#18181b';
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      const px = w * 0.095;
      const py = h * 0.06;
      const ch = hasCap ? h * 0.14 : 0;
      box = { x: x + px, y: y + py, w: w - 2 * px, h: h - 2 * py - ch };
      cap = hasCap ? { x: x + px, y: box.y + box.h, w: box.w, h: ch } : null;
      textColor = '#f4f4f5';
      break;
    }
    case 'stamp': {
      ctx.fillStyle = '#fffdf8';
      scallopPath(ctx, x + 5, y + 5, w - 10, h - 10, 11);
      ctx.fill();
      const p = w * 0.085;
      const ch = hasCap ? h * 0.14 : 0;
      box = { x: x + p, y: y + p, w: w - 2 * p, h: h - 2 * p - ch };
      cap = hasCap ? { x: x + p, y: box.y + box.h, w: box.w, h: ch } : null;
      break;
    }
    case 'scalloped': {
      ctx.fillStyle = '#fff1f4';
      scallopPath(ctx, x + 7, y + 7, w - 14, h - 14, 9);
      ctx.fill();
      const p = w * 0.09;
      const ch = hasCap ? h * 0.14 : 0;
      box = { x: x + p, y: y + p, w: w - 2 * p, h: h - 2 * p - ch };
      cap = hasCap ? { x: x + p, y: box.y + box.h, w: box.w, h: ch } : null;
      radius = 6;
      break;
    }
    case 'soft': {
      ctx.fillStyle = '#fff';
      rr(ctx, x, y, w, h, 16);
      ctx.fill();
      box = { x, y, w, h };
      radius = 16;
      if (hasCap) {
        cap = { x, y: y + h * 0.82, w, h: h * 0.18 };
        textColor = '#fff';
      }
      break;
    }
    default: {
      ctx.fillStyle = '#fff';
      rr(ctx, x, y, w, h, 3);
      ctx.fill();
      const p = 8;
      const ch = hasCap ? h * 0.13 : 0;
      box = { x: x + p, y: y + p, w: w - 2 * p, h: h - 2 * p - ch };
      cap = hasCap ? { x: x + p, y: box.y + box.h, w: box.w, h: ch } : null;
    }
  }
  ctx.restore();

  // Gambar isi foto
  ctx.save();
  rr(ctx, box.x, box.y, box.w, box.h, radius);
  ctx.clip();
  if (im) {
    drawImgCover(ctx, im, box.x, box.y, box.w, box.h);
  } else {
    const g = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    g.addColorStop(0, '#f6e4d0');
    g.addColorStop(1, '#eecbd6');
    ctx.fillStyle = g;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = 'rgba(90,64,56,.6)';
    ctx.font = `600 ${Math.max(12, w * 0.06)}px ${FONTS.sans.css}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📷 foto', box.x + box.w / 2, box.y + box.h / 2);
  }
  ctx.restore();

  // Caption & Tanggal
  if (cap) {
    const fs = Math.max(14, Math.min(30, h * 0.075));
    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fs}px ${FONTS.hand.css}`;
    const cy = cap.y + cap.h / 2;
    const dateW = el.date ? Math.min(cap.w * 0.42, 120) : 0;
    if (el.date) {
      ctx.font = `500 ${Math.max(9, Math.min(13, fs * 0.55))}px ${FONTS.sans.css}`;
      ctx.globalAlpha = 0.75;
      ctx.textAlign = 'right';
      ctx.fillText(fitText(ctx, el.date, dateW), cap.x + cap.w - 4, cy);
      ctx.globalAlpha = 1;
      ctx.font = `700 ${fs}px ${FONTS.hand.css}`;
    }
    ctx.textAlign = 'left';
    ctx.fillText(fitText(ctx, el.caption || '', cap.w - dateW - 12), cap.x + 6, cy);
  }

  // Dekorasi tambahan bingkai foto baru
  if (el.frame === 'taped') {
    ctx.save();
    ctx.translate(0, y + 2);
    ctx.rotate(-0.07);
    drawBuiltinSticker(ctx, 'washi', Math.min(115, w * 0.42), Math.max(18, h * 0.075), '#f4a6b8');
    ctx.restore();
  } else if (el.frame === 'pinned') {
    ctx.save();
    ctx.translate(0, y + 6);
    drawBuiltinSticker(ctx, 'pushpin', Math.max(24, w * 0.13), Math.max(24, w * 0.13), '#ea4335');
    ctx.restore();
  } else if (el.frame === 'film') {
    ctx.fillStyle = '#f4f4f5';
    const holeW = Math.max(5, w * 0.042);
    const holeH = Math.max(8, h * 0.042);
    const gap = holeH * 1.9;
    for (let hy = y + 12; hy < y + h - holeH - 8; hy += gap) {
      rr(ctx, x + 5, hy, holeW, holeH, 1.5);
      ctx.fill();
      rr(ctx, x + w - holeW - 5, hy, holeW, holeH, 1.5);
      ctx.fill();
    }
  }
}

function drawLetter(ctx: CanvasRenderingContext2D, el: LetterElement, fast?: boolean) {
  const w = el.w,
    h = el.h,
    x = -w / 2,
    y = -h / 2;
  const th = THEMES[el.theme || 'rose'] || THEMES.rose;

  if (fast) {
    ctx.fillStyle = 'rgba(60,40,30,.14)';
    rr(ctx, x + 2, y + 5, w, h, 10);
    ctx.fill();
  }
  ctx.save();
  setCardShadow(ctx, 'rgba(60,40,30,.25)', 10, 4, fast);
  ctx.fillStyle = th.bg;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = th.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 7);
  ctx.stroke();
  ctx.restore();

  const pad = 20,
    maxW = w - pad * 2;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const f1 = Math.max(14, Math.min(26, h * 0.11));
  ctx.font = `700 ${f1}px ${FONTS.hand.css}`;
  ctx.fillStyle = th.accent;
  ctx.fillText(fitText(ctx, el.label || 'A little letter for you', maxW), x + pad, y + pad + f1 * 0.8);

  const f2 = Math.max(15, Math.min(28, h * 0.12));
  ctx.font = `700 ${f2}px ${FONTS.serif.css}`;
  ctx.fillStyle = th.ink;
  ctx.fillText(fitText(ctx, el.title || '', maxW), x + pad, y + pad + f1 + f2 * 0.9);

  const bs = Math.max(11, Math.min(14, h * 0.065));
  ctx.font = `500 ${bs}px ${FONTS.sans.css}`;
  ctx.fillStyle = th.ink;
  ctx.globalAlpha = 0.65;
  const by = y + pad + f1 + f2 + 20;
  const lines = wrapLines(ctx, el.body || '', maxW - 20);
  const maxL = Math.max(1, Math.floor((y + h - 20 - by) / (bs * 1.4)));
  lines.slice(0, maxL).forEach((l, i) => {
    ctx.fillText(i === maxL - 1 && lines.length > maxL ? fitText(ctx, l + ' …', maxW - 20) : l, x + pad, by + i * bs * 1.4);
  });
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(x + w - 24, y + h - 24);
  drawBuiltinSticker(ctx, 'heart', 18, 18, th.accent);
  ctx.restore();
}

function drawText(ctx: CanvasRenderingContext2D, el: TextElement) {
  const fs = el.size || 24;
  ctx.font = `${el.weight || '400'} ${fs}px ${(FONTS[el.font] || FONTS.sans).css}`;
  ctx.fillStyle = el.color || '#333';
  ctx.textBaseline = 'top';
  ctx.textAlign = el.align || 'center';
  const pad = 4;
  const lines = wrapLines(ctx, el.text, el.w - pad * 2);
  const tx = el.align === 'left' ? -el.w / 2 + pad : el.align === 'right' ? el.w / 2 - pad : 0;
  lines.forEach((l, i) => {
    const ly = -el.h / 2 + pad + i * fs * 1.25;
    if (ly < el.h / 2) ctx.fillText(l, tx, ly);
  });
}

function drawSticker(
  ctx: CanvasRenderingContext2D,
  el: StickerElement,
  assets: { id: string; blobId: string }[],
  blobs: Record<string, string>,
  fast?: boolean
) {
  ctx.save();
  setCardShadow(ctx, 'rgba(60,40,30,.25)', 6, 3, fast);

  if (el.kind === 'asset') {
    const a = assets.find((s) => s.id === el.assetId);
    const im = a ? getImage(blobs[a.blobId] || a.blobId) : null;
    if (im) {
      drawImgContain(ctx, im, -el.w / 2, -el.h / 2, el.w, el.h);
    } else {
      ctx.strokeStyle = '#d9657b';
      ctx.strokeRect(-el.w / 2, -el.h / 2, el.w, el.h);
    }
  } else {
    drawBuiltinSticker(ctx, el.name || 'heart', el.w, el.h, el.color || '#ff6b8b');
  }
  ctx.restore();
}

function drawVoice(ctx: CanvasRenderingContext2D, el: VoiceElement, fast?: boolean) {
  const w = el.w,
    h = el.h,
    x = -w / 2,
    y = -h / 2;
  const th = THEMES[el.theme || 'cream'] || THEMES.cream;

  if (fast) {
    ctx.fillStyle = 'rgba(60,40,30,.14)';
    rr(ctx, x + 2, y + 4, w, h, h * 0.28);
    ctx.fill();
  }
  ctx.save();
  setCardShadow(ctx, 'rgba(60,40,30,.25)', 10, 4, fast);
  ctx.fillStyle = th.bg;
  rr(ctx, x, y, w, h, h * 0.28);
  ctx.fill();
  ctx.restore();

  const r = h * 0.3;
  const cx = x + h * 0.5;
  const cy = 0;
  ctx.fillStyle = th.accent;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 7);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.25, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.45, cy);
  ctx.lineTo(cx - r * 0.25, cy + r * 0.42);
  ctx.closePath();
  ctx.fill();

  const lx = x + h * 0.5 + r + 14;
  const rw = x + w - 16 - lx;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = th.ink;
  ctx.font = `700 ${Math.max(12, Math.min(17, h * 0.16))}px ${FONTS.sans.css}`;
  ctx.fillText(fitText(ctx, '🎙 ' + (el.title || 'Voice note'), rw - 40), lx, y + h * 0.28);

  const rnd = seededRandom(el.id);
  const n = Math.max(10, Math.floor(rw / 8));
  for (let i = 0; i < n; i++) {
    const bh = h * (0.12 + 0.35 * rnd());
    ctx.fillStyle = th.accent;
    ctx.globalAlpha = 0.6;
    rr(ctx, lx + i * (rw / n), h * 0.14 - bh / 2 + 4, Math.max(2, rw / n - 3), bh, 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLink(
  ctx: CanvasRenderingContext2D,
  el: LinkElement,
  blobs: Record<string, string>,
  fast?: boolean
) {
  const w = el.w,
    h = el.h,
    x = -w / 2,
    y = -h / 2;
  const th = THEMES[el.theme || 'sky'] || THEMES.sky;

  if (fast) {
    ctx.fillStyle = 'rgba(60,40,30,.14)';
    rr(ctx, x + 2, y + 4, w, h, 14);
    ctx.fill();
  }
  ctx.save();
  setCardShadow(ctx, 'rgba(60,40,30,.25)', 10, 4, fast);
  ctx.fillStyle = th.bg;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.restore();

  const ts = h - 24,
    tx = x + 12,
    ty = y + 12;
  ctx.save();
  rr(ctx, tx, ty, ts, ts, 10);
  ctx.clip();
  const im = getImage(el.thumbBlobId ? blobs[el.thumbBlobId] || el.thumbBlobId : null);
  if (im) {
    drawImgCover(ctx, im, tx, ty, ts, ts);
  } else {
    ctx.fillStyle = '#4285f4';
    ctx.fillRect(tx, ty, ts, ts);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${ts * 0.35}px ${FONTS.sans.css}`;
    ctx.fillText('🔗', tx + ts / 2, ty + ts / 2);
  }
  ctx.restore();

  const lx = tx + ts + 14;
  const rw = x + w - 14 - lx;
  ctx.textAlign = 'left';
  ctx.fillStyle = th.ink;
  ctx.font = `700 ${Math.max(12, Math.min(18, h * 0.16))}px ${FONTS.sans.css}`;
  ctx.fillText(fitText(ctx, el.title || 'Tautan', rw), lx, y + 30);

  ctx.font = `500 ${Math.max(10, Math.min(13, h * 0.11))}px ${FONTS.sans.css}`;
  ctx.globalAlpha = 0.7;
  wrapLines(ctx, el.subtitle || '', rw)
    .slice(0, 2)
    .forEach((l, i) => ctx.fillText(l, lx, y + 50 + i * 15));
  ctx.globalAlpha = 1;
}

export function drawElement(
  ctx: CanvasRenderingContext2D,
  el: ScrapbookElement,
  assets: { id: string; blobId: string }[],
  blobs: Record<string, string>,
  opts?: DrawOptions
) {
  const fast = opts?.fast;
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.rotate((el.rotation * Math.PI) / 180);
  ctx.globalAlpha = el.opacity ?? 1;

  switch (el.type) {
    case 'photo':
      drawPhoto(ctx, el as PhotoElement, blobs, fast);
      break;
    case 'letter':
      drawLetter(ctx, el as LetterElement, fast);
      break;
    case 'text':
      drawText(ctx, el as TextElement);
      break;
    case 'sticker':
      drawSticker(ctx, el as StickerElement, assets, blobs, fast);
      break;
    case 'voice':
      drawVoice(ctx, el as VoiceElement, fast);
      break;
    case 'link':
      drawLink(ctx, el as LinkElement, blobs, fast);
      break;
  }

  ctx.restore();
}

/* --- Background, Patterns & Frames (Cached) --- */
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  bg: PageBackground,
  blobs: Record<string, string>
) {
  const bgSrc = bg.type === 'image' && bg.imageId ? (blobs[bg.imageId] || bg.imageId) : null;
  const loadedImg = bgSrc ? getImage(bgSrc) : null;
  const cacheKey = `${bg.type}|${bg.color}|${bg.color2 || ''}|${bg.gradient || ''}|${bg.pattern}|${bg.patternColor}|${bg.frame}|${bg.frameColor}|${bg.imageId || ''}|${bg.imageDim || 0}|${loadedImg ? 1 : 0}`;

  const cached = bgCache.get(cacheKey);
  if (cached) {
    // Refresh posisi LRU
    bgCache.delete(cacheKey);
    bgCache.set(cacheKey, cached);
    ctx.drawImage(cached, 0, 0, PW, PH);
    return;
  }

  const off = document.createElement('canvas');
  off.width = PW;
  off.height = PH;
  const octx = off.getContext('2d');
  if (!octx) return;

  octx.save();
  if (bg.type === 'gradient' && bg.color2) {
    let g: CanvasGradient;
    if (bg.gradient === 'vertical') {
      g = octx.createLinearGradient(0, 0, 0, PH);
    } else if (bg.gradient === 'radial') {
      g = octx.createRadialGradient(PW / 2, PH / 2, 60, PW / 2, PH / 2, PH * 0.7);
    } else {
      g = octx.createLinearGradient(0, 0, PW, PH);
    }
    g.addColorStop(0, bg.color);
    g.addColorStop(1, bg.color2);
    octx.fillStyle = g;
    octx.fillRect(0, 0, PW, PH);
  } else if (bg.type === 'image' && loadedImg) {
    drawImgCover(octx, loadedImg, 0, 0, PW, PH);
    if (bg.imageDim > 0) {
      octx.fillStyle = `rgba(255,255,255,${bg.imageDim})`;
      octx.fillRect(0, 0, PW, PH);
    }
  } else {
    octx.fillStyle = bg.color || '#fbf3e4';
    octx.fillRect(0, 0, PW, PH);
  }

  // Pola (paper pakai offscreen cache 1× drawImage!)
  if (bg.pattern === 'polka') {
    octx.fillStyle = bg.patternColor;
    octx.globalAlpha = 0.55;
    octx.beginPath();
    for (let r = 0, y = 22; y < PH + 22; y += 38, r++) {
      for (let x = r % 2 ? 22 : 0; x < PW + 44; x += 44) {
        octx.moveTo(x + 5, y);
        octx.arc(x, y, 5, 0, Math.PI * 2);
      }
    }
    octx.fill();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'grid') {
    octx.strokeStyle = bg.patternColor;
    octx.globalAlpha = 0.45;
    octx.lineWidth = 1;
    octx.beginPath();
    for (let x = 0; x <= PW; x += 30) {
      octx.moveTo(x, 0);
      octx.lineTo(x, PH);
    }
    for (let y = 0; y <= PH; y += 30) {
      octx.moveTo(0, y);
      octx.lineTo(PW, y);
    }
    octx.stroke();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'lined') {
    octx.strokeStyle = bg.patternColor;
    octx.globalAlpha = 0.6;
    octx.lineWidth = 1.2;
    octx.beginPath();
    for (let y = 96; y < PH; y += 34) {
      octx.moveTo(0, y);
      octx.lineTo(PW, y);
    }
    octx.stroke();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'paper') {
    octx.drawImage(getPaperNoiseCanvas(), 0, 0);
  } else if (bg.pattern === 'dots_tiny') {
    octx.fillStyle = bg.patternColor;
    octx.globalAlpha = 0.55;
    octx.beginPath();
    for (let y = 20; y < PH; y += 22) {
      for (let x = 20; x < PW; x += 22) {
        octx.moveTo(x + 1.8, y);
        octx.arc(x, y, 1.8, 0, Math.PI * 2);
      }
    }
    octx.fill();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'graph') {
    octx.strokeStyle = bg.patternColor;
    octx.globalAlpha = 0.25;
    octx.lineWidth = 0.8;
    octx.beginPath();
    for (let x = 0; x <= PW; x += 15) { octx.moveTo(x, 0); octx.lineTo(x, PH); }
    for (let y = 0; y <= PH; y += 15) { octx.moveTo(0, y); octx.lineTo(PW, y); }
    octx.stroke();
    octx.globalAlpha = 0.5;
    octx.lineWidth = 1.3;
    octx.beginPath();
    for (let x = 0; x <= PW; x += 75) { octx.moveTo(x, 0); octx.lineTo(x, PH); }
    for (let y = 0; y <= PH; y += 75) { octx.moveTo(0, y); octx.lineTo(PW, y); }
    octx.stroke();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'check') {
    octx.fillStyle = bg.patternColor;
    octx.globalAlpha = 0.22;
    for (let x = 0; x < PW; x += 64) octx.fillRect(x, 0, 32, PH);
    for (let y = 0; y < PH; y += 64) octx.fillRect(0, y, PW, 32);
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'stripe') {
    octx.fillStyle = bg.patternColor;
    octx.globalAlpha = 0.22;
    for (let x = 0; x < PW; x += 36) octx.fillRect(x, 0, 14, PH);
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'diagonal') {
    octx.strokeStyle = bg.patternColor;
    octx.globalAlpha = 0.32;
    octx.lineWidth = 6;
    octx.beginPath();
    for (let x = -PH; x < PW + PH; x += 34) {
      octx.moveTo(x, PH);
      octx.lineTo(x + PH, 0);
    }
    octx.stroke();
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'hearts_bg') {
    octx.globalAlpha = 0.28;
    for (let r = 0, y = 32; y < PH; y += 64, r++) {
      for (let x = r % 2 ? 48 : 20; x < PW; x += 64) {
        octx.save();
        octx.translate(x, y);
        drawBuiltinSticker(octx, 'heart', 14, 14, bg.patternColor);
        octx.restore();
      }
    }
    octx.globalAlpha = 1;
  } else if (bg.pattern === 'stars_bg') {
    octx.globalAlpha = 0.34;
    for (let r = 0, y = 32; y < PH; y += 64, r++) {
      for (let x = r % 2 ? 48 : 20; x < PW; x += 64) {
        octx.save();
        octx.translate(x, y);
        drawBuiltinSticker(octx, r % 2 ? 'sparkle' : 'star', 15, 15, bg.patternColor);
        octx.restore();
      }
    }
    octx.globalAlpha = 1;
  }

  // Bingkai
  if (bg.frame === 'lace') {
    const c = bg.frameColor || '#fff';
    octx.fillStyle = c;
    octx.fillRect(0, 0, PW, 12);
    octx.fillRect(0, PH - 12, PW, 12);
    octx.fillRect(0, 0, 12, PH);
    octx.fillRect(PW - 12, 0, 12, PH);
    octx.beginPath();
    for (let x = 12; x < PW; x += 22) {
      octx.moveTo(x + 8, 12);
      octx.arc(x, 12, 8, 0, Math.PI * 2);
      octx.moveTo(x + 8, PH - 12);
      octx.arc(x, PH - 12, 8, 0, Math.PI * 2);
    }
    for (let y = 12; y < PH; y += 22) {
      octx.moveTo(20, y);
      octx.arc(12, y, 8, 0, Math.PI * 2);
      octx.moveTo(PW - 4, y);
      octx.arc(PW - 12, y, 8, 0, Math.PI * 2);
    }
    octx.fill();
  } else if (bg.frame === 'stitch') {
    octx.strokeStyle = bg.frameColor || '#ffffff';
    octx.lineWidth = 2;
    octx.setLineDash([8, 6]);
    rr(octx, 16, 16, PW - 32, PH - 32, 8);
    octx.stroke();
  } else if (bg.frame === 'double_line') {
    octx.strokeStyle = bg.frameColor || '#b58d67';
    octx.lineWidth = 2.4;
    rr(octx, 14, 14, PW - 28, PH - 28, 6);
    octx.stroke();
    octx.lineWidth = 1.2;
    rr(octx, 22, 22, PW - 44, PH - 44, 4);
    octx.stroke();
  } else if (bg.frame === 'corner_floral') {
    const fc = bg.frameColor || '#d9657b';
    octx.strokeStyle = fc;
    octx.lineWidth = 1.8;
    rr(octx, 20, 20, PW - 40, PH - 40, 10);
    octx.stroke();
    [[26, 26], [PW - 26, 26], [26, PH - 26], [PW - 26, PH - 26]].forEach(([cx, cy]) => {
      octx.save();
      octx.translate(cx, cy);
      drawBuiltinSticker(octx, 'flower', 28, 28, fc);
      octx.restore();
    });
  } else if (bg.frame === 'film_border') {
    octx.fillStyle = '#1f2024';
    octx.fillRect(0, 0, 26, PH);
    octx.fillRect(PW - 26, 0, 26, PH);
    octx.fillStyle = '#f8fafc';
    for (let y = 14; y < PH - 14; y += 34) {
      rr(octx, 6, y, 14, 19, 3); octx.fill();
      rr(octx, PW - 20, y, 14, 19, 3); octx.fill();
    }
  } else if (bg.frame === 'scallop_edge') {
    octx.strokeStyle = bg.frameColor || '#ffffff';
    octx.lineWidth = 5;
    scallopPath(octx, 14, 14, PW - 28, PH - 28, 22);
    octx.stroke();
  } else if (bg.frame === 'vintage_stamp') {
    octx.strokeStyle = bg.frameColor || '#c49a6c';
    octx.lineWidth = 3;
    octx.setLineDash([2, 10]);
    octx.lineCap = 'round';
    rr(octx, 14, 14, PW - 28, PH - 28, 4);
    octx.stroke();
    octx.setLineDash([]);
    octx.lineWidth = 1.2;
    rr(octx, 24, 24, PW - 48, PH - 48, 2);
    octx.stroke();
  }
  octx.restore();

  if (bgCache.size >= MAX_BG_CACHE) {
    const oldest = bgCache.keys().next().value;
    if (oldest) bgCache.delete(oldest);
  }
  bgCache.set(cacheKey, off);
  ctx.drawImage(off, 0, 0, PW, PH);
}

export function drawGutterShadow(ctx: CanvasRenderingContext2D, side: 'left' | 'right') {
  const g = ctx.createLinearGradient(side === 'right' ? 0 : PW - 80, 0, side === 'right' ? 80 : PW, 0);
  g.addColorStop(side === 'right' ? 0 : 1, 'rgba(0,0,0,0.18)');
  g.addColorStop(side === 'right' ? 1 : 0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(side === 'right' ? 0 : PW - 80, 0, 80, PH);
}

export function drawPageToCanvas(
  ctx: CanvasRenderingContext2D,
  page: ScrapbookPage,
  side: 'left' | 'right',
  assets: { id: string; blobId: string }[],
  blobs: Record<string, string>,
  opts?: PageDrawOptions
) {
  const includeBg = opts?.includeBg !== false;
  const includeGutter = opts?.includeGutter !== false;
  const from = opts?.fromIndex ?? 0;
  const to = opts?.toIndex ?? page.elements.length;

  if (includeBg) {
    drawBackground(ctx, page.background, blobs);
  }
  for (let i = from; i < to && i < page.elements.length; i++) {
    drawElement(ctx, page.elements[i], assets, blobs, opts);
  }
  if (includeGutter) {
    drawGutterShadow(ctx, side);
  }
}

export function drawCoverToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  meta: ScrapbookMeta,
  front: boolean,
  blobs?: Record<string, string>
) {
  ctx.save();

  // Jika ada foto background cover, gambar dulu sebelum overlay warna
  const coverImgSrc = front && meta.coverImageBlobId && blobs
    ? (blobs[meta.coverImageBlobId] || meta.coverImageBlobId)
    : null;
  const coverImg = coverImgSrc ? getImage(coverImgSrc) : null;

  if (coverImg) {
    drawImgCover(ctx, coverImg, 0, 0, w, h);
    // Overlay warna semi-transparan agar teks tetap terbaca
    ctx.fillStyle = meta.coverColor;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = meta.coverColor;
    ctx.fillRect(0, 0, w, h);

    // Efek tekstur kain (cached offscreen canvas)
    ctx.drawImage(getClothNoiseCanvas(w, h), 0, 0, w, h);
  }

  // Garis emas tepi sampul
  ctx.strokeStyle = meta.accent;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 7]);
  rr(ctx, 42, 26, w - 68, h - 52, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  const cx = w / 2;
  if (front) {
    const pw = w * 0.68,
      ph = h * 0.34,
      px = cx - pw / 2,
      py = h * 0.22;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.3)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#fff7e8';
    rr(ctx, px, py, pw, ph, 16);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = meta.coverColor;
    ctx.globalAlpha = 0.6;
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    rr(ctx, px + 8, py + 8, pw - 16, ph - 16, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#5a3a3a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${w * 0.075}px ${FONTS.serif.css}`;

    const lines = wrapLines(ctx, meta.title || 'Scrapbook', pw - 40).slice(0, 3);
    const lh = w * 0.09;
    const y0 = py + ph * 0.42 - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => ctx.fillText(l, cx, y0 + i * lh));

    ctx.fillStyle = meta.coverColor;
    ctx.font = `${w * 0.056}px ${FONTS.script.css}`;
    ctx.fillText(fitText(ctx, meta.subtitle || '', pw - 40), cx, py + ph * 0.82);

    ctx.save();
    ctx.translate(cx, py - 4);
    drawBuiltinSticker(ctx, 'heart', 30, 30, meta.accent);
    ctx.restore();

    ctx.save();
    ctx.translate(cx, h * 0.78);
    drawBuiltinSticker(ctx, 'flower', 64, 64, meta.accent);
    ctx.restore();

    ctx.fillStyle = meta.accent;
    ctx.font = `600 ${w * 0.028}px ${FONTS.sans.css}`;
    ctx.fillText('· ALBUM KENANGAN KITA ·', cx, h * 0.9);
  } else {
    ctx.save();
    ctx.translate(cx, h / 2);
    drawBuiltinSticker(ctx, 'heart', 80, 80, meta.accent);
    ctx.restore();
  }
  ctx.restore();
}

export function drawEndpaperToCanvas(ctx: CanvasRenderingContext2D, side: 'left' | 'right') {
  ctx.fillStyle = '#f6e9d7';
  ctx.fillRect(0, 0, PW, PH);
  const rnd = seededRandom('endpaper');
  for (let i = 0; i < 50; i++) {
    const x = rnd() * PW,
      y = rnd() * PH,
      s = 8 + rnd() * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * 6);
    ctx.globalAlpha = 0.55;
    drawBuiltinSticker(
      ctx,
      rnd() > 0.5 ? 'flower' : 'sparkle',
      s,
      s,
      ['#f2b5c4', '#f4d58a', '#b8d8c4', '#c9b8e8'][Math.floor(rnd() * 4)]
    );
    ctx.restore();
  }
  // Gutter
  const g = ctx.createLinearGradient(side === 'right' ? 0 : PW - 80, 0, side === 'right' ? 80 : PW, 0);
  g.addColorStop(side === 'right' ? 0 : 1, 'rgba(0,0,0,0.18)');
  g.addColorStop(side === 'right' ? 1 : 0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(side === 'right' ? 0 : PW - 80, 0, 80, PH);
}
