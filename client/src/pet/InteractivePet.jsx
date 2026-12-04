import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OUTFIT_MAP } from './outfitsCatalog.js';

const INK = '#4a3340';
const BUBBLES = ['Hehe~ 💖', 'Semangat! 🔥', 'Kangen!', 'Gemes bgt!', 'Api nyala! ✨', 'Salto dulu! 🤸'];
const IDLE_MOVES = ['breathe', 'hop', 'spin', 'tilt'];

export function AuraLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  return (
    <g>
      <motion.circle
        cx="60" cy="64" r="52" fill="none" stroke={color} strokeWidth="2" strokeDasharray="6 5" opacity="0.55"
        animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
        style={{ transformOrigin: '60px 64px' }}
      />
      {style === 'rainbow' && (
        <path d="M 14 66 A 46 46 0 0 1 106 66" fill="none" stroke={color} strokeWidth="5" opacity="0.4" strokeLinecap="round" />
      )}
      {[
        [14, 28, 0], [106, 30, 0.4], [12, 88, 0.8], [108, 86, 1.2], [60, 8, 0.6],
      ].map(([x, y, d], i) => (
        <motion.g
          key={i}
          animate={{ y: [0, -5, 0], opacity: [0.55, 1, 0.55], scale: [0.9, 1.15, 0.9] }}
          transition={{ repeat: Infinity, duration: 2.2, delay: d }}
        >
          {style === 'hearts' || style === 'sakura' ? (
            <path d={`M ${x} ${y + 3} C ${x - 6} ${y - 2} ${x - 4} ${y - 7} ${x} ${y - 3} C ${x + 4} ${y - 7} ${x + 6} ${y - 2} ${x} ${y + 3} Z`} fill={i % 2 ? color : accent} />
          ) : style === 'stars' || style === 'firefly' ? (
            <path d={`M ${x} ${y - 5} L ${x + 1.5} ${y - 1.5} L ${x + 5} ${y} L ${x + 1.5} ${y + 1.5} L ${x} ${y + 5} L ${x - 1.5} ${y + 1.5} L ${x - 5} ${y} L ${x - 1.5} ${y - 1.5} Z`} fill={i % 2 ? color : accent} />
          ) : style === 'spark' || style === 'bluefire' ? (
            <polygon points={`${x},${y - 6} ${x + 4},${y + 3} ${x - 3},${y}`} fill={color} />
          ) : (
            <circle cx={x} cy={y} r="3.8" fill={i % 2 ? color : accent} opacity="0.85" />
          )}
        </motion.g>
      ))}
    </g>
  );
}

export function HatLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  switch (style) {
    case 'crown':
      return (
        <g transform="translate(60, 26)">
          <polygon points="-16,8 -19,-8 -7,0 0,-12 7,0 19,-8 16,8" fill={color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="0" cy="-12" r="2.6" fill={accent} />
          <circle cx="-18" cy="-8" r="2" fill={accent} />
          <circle cx="18" cy="-8" r="2" fill={accent} />
        </g>
      );
    case 'beanie':
      return (
        <g transform="translate(60, 29)">
          <path d="M -21 6 C -19 -14, 19 -14, 21 6 Z" fill={color} />
          <rect x="-22" y="3" width="44" height="7" rx="3.5" fill={accent} />
          <circle cx="0" cy="-11" r="4.5" fill={accent} />
        </g>
      );
    case 'cap':
      return (
        <g transform="translate(60, 30)">
          <path d="M -20 5 C -18 -11, 18 -11, 20 5 Z" fill={color} />
          <path d="M -20 4 L 27 5 C 27 9, 12 10, -20 7 Z" fill={accent} />
        </g>
      );
    case 'cat':
      return (
        <g transform="translate(60, 32)">
          <path d="M -26 4 Q 0 -10 26 4" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="-24,4 -20,-13 -8,-1" fill={color} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="24,4 20,-13 8,-1" fill={color} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(77, 32) rotate(16)">
          <polygon points="0,0 -11,-6 -11,6" fill={color} stroke={accent} strokeWidth="1" />
          <polygon points="0,0 11,-6 11,6" fill={color} stroke={accent} strokeWidth="1" />
          <circle cx="0" cy="0" r="3.2" fill={accent} />
        </g>
      );
    case 'chef':
      return (
        <g transform="translate(60, 26)">
          <circle cx="-10" cy="-5" r="9" fill="#fff" />
          <circle cx="10" cy="-5" r="9" fill="#fff" />
          <circle cx="0" cy="-9" r="10.5" fill="#fff" />
          <rect x="-15" y="1" width="30" height="8" rx="2.5" fill={color} />
        </g>
      );
    case 'beret':
      return (
        <g transform="translate(60, 29) rotate(-8)">
          <ellipse cx="0" cy="1" rx="22" ry="7" fill={color} />
          <path d="M -14 0 C -10 -10, 14 -10, 16 0 Z" fill={color} />
          <line x1="0" y1="-8" x2="2" y2="-13" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'wizard':
      return (
        <g transform="translate(60, 29)">
          <polygon points="-16,5 2,-22 16,5" fill={color} />
          <ellipse cx="0" cy="5" rx="25" ry="4.5" fill={accent} />
          <circle cx="2" cy="-7" r="2.5" fill="#fef08a" />
        </g>
      );
    case 'cowboy':
      return (
        <g transform="translate(60, 30)">
          <path d="M -27 2 Q 0 8 27 2 Q 20 -2 14 1 L 11 -11 Q 0 -7 -11 -11 L -14 1 Q -20 -2 -27 2 Z" fill={color} />
          <rect x="-13" y="-3" width="26" height="3.5" rx="1.5" fill={accent} />
        </g>
      );
    case 'hair_bob':
      return (
        <g transform="translate(60, 42)">
          <path d="M -32 10 C -34 -18, 34 -18, 32 10 C 26 2, 16 -4, 0 -2 C -16 -4, -26 2, -32 10 Z" fill={color} />
          <path d="M -18 -5 Q 0 -10 18 -5" fill="none" stroke={accent} strokeWidth="2" opacity="0.6" strokeLinecap="round" />
        </g>
      );
    case 'hair_spiky':
      return (
        <g transform="translate(60, 34)">
          <polygon points="-24,6 -20,-10 -10,0 -4,-16 4,0 12,-14 18,0 26,-8 22,6" fill={color} stroke={accent} strokeWidth="1" strokeLinejoin="round" />
        </g>
      );
    case 'hair_pigtail':
      return (
        <g transform="translate(60, 40)">
          <path d="M -28 2 C -26 -14, 26 -14, 28 2 Q 0 -4 -28 2 Z" fill={color} />
          <ellipse cx="-32" cy="12" rx="7" ry="14" transform="rotate(15 -32 12)" fill={color} />
          <ellipse cx="32" cy="12" rx="7" ry="14" transform="rotate(-15 32 12)" fill={color} />
          <circle cx="-26" cy="2" r="3.5" fill={accent} />
          <circle cx="26" cy="2" r="3.5" fill={accent} />
        </g>
      );
    case 'astronaut_helm':
      return (
        <g transform="translate(60, 62)">
          <circle cx="0" cy="0" r="39" fill={accent} fillOpacity="0.18" stroke={color} strokeWidth="3.5" />
          <path d="M -24 -22 Q -14 -30 -4 -28" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'doctor_cap':
      return (
        <g transform="translate(60, 32)">
          <line x1="-22" y1="2" x2="22" y2="2" stroke={color} strokeWidth="3" />
          <circle cx="0" cy="1" r="7.5" fill="#e2e8f0" stroke={color} strokeWidth="2" />
          <circle cx="0" cy="1" r="2.5" fill="#fff" />
        </g>
      );
    case 'pirate':
      return (
        <g transform="translate(60, 29)">
          <path d="M -28 5 Q 0 -18 28 5 Z" fill="#1e293b" stroke={color} strokeWidth="1.8" />
          <circle cx="0" cy="-4" r="3.5" fill={accent} />
        </g>
      );
    case 'grad':
      return (
        <g transform="translate(60, 28)">
          <polygon points="0,-10 24,-2 0,6 -24,-2" fill="#1e293b" stroke={color} strokeWidth="1.5" />
          <rect x="-12" y="2" width="24" height="6" fill="#1e293b" />
          <line x1="20" y1="-2" x2="22" y2="11" stroke={color} strokeWidth="2" />
          <circle cx="22" cy="12" r="2.5" fill={accent} />
        </g>
      );
    default: // halo
      return <ellipse cx="60" cy="18" rx="19" ry="5" fill="none" stroke={color} strokeWidth="3.5" />;
  }
}

export function FaceLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  switch (style) {
    case 'shades':
      return (
        <g transform="translate(60, 62)">
          <rect x="-23" y="-7" width="19" height="12" rx="4" fill="#18181b" stroke={color} strokeWidth="2" />
          <rect x="4" y="-7" width="19" height="12" rx="4" fill="#18181b" stroke={color} strokeWidth="2" />
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={color} strokeWidth="2" />
        </g>
      );
    case 'round':
      return (
        <g transform="translate(60, 62)">
          <circle cx="-14" cy="0" r="9.5" fill={accent} fillOpacity="0.22" stroke={color} strokeWidth="2.2" />
          <circle cx="14" cy="0" r="9.5" fill={accent} fillOpacity="0.22" stroke={color} strokeWidth="2.2" />
          <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke={color} strokeWidth="2" />
        </g>
      );
    case 'star':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <polygon key={x} points={`${x},-10 ${x + 3},-3 ${x + 10},-3 ${x + 4},2 ${x + 6},9 ${x},5 ${x - 6},9 ${x - 4},2 ${x - 10},-3 ${x - 3},-3`} fill={color} fillOpacity="0.8" stroke={accent} strokeWidth="1.2" />
          ))}
          <line x1="-4" y1="-1" x2="4" y2="-1" stroke={accent} strokeWidth="2" />
        </g>
      );
    case 'heart':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <path key={x} d={`M ${x} 7 C ${x - 12} -1 ${x - 8} -10 ${x} -4 C ${x + 8} -10 ${x + 12} -1 ${x} 7 Z`} fill={color} fillOpacity="0.85" stroke={accent} strokeWidth="1.4" />
          ))}
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={accent} strokeWidth="2" />
        </g>
      );
    case 'blush':
      return (
        <g transform="translate(60, 74)">
          <ellipse cx="-23" cy="0" rx="8" ry="4.5" fill={color} opacity="0.85" />
          <ellipse cx="23" cy="0" rx="8" ry="4.5" fill={color} opacity="0.85" />
        </g>
      );
    case 'mustache':
      return (
        <path d="M 45 76 Q 52 70 60 75 Q 68 70 75 76 Q 68 80 60 77 Q 52 80 45 76 Z" fill={color} stroke={accent} strokeWidth="0.8" />
      );
    case 'monocle':
      return (
        <g transform="translate(74, 62)">
          <circle cx="0" cy="0" r="9.5" fill={accent} fillOpacity="0.2" stroke={color} strokeWidth="2.2" />
          <line x1="9" y1="3" x2="11" y2="20" stroke={color} strokeWidth="1.4" />
        </g>
      );
    case 'mask':
      return (
        <g transform="translate(60, 62)">
          <rect x="-24" y="-8" width="48" height="15" rx="7.5" fill={color} />
          <path d="M -16 0 Q -11 3 -6 0 M 6 0 Q 11 3 16 0" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    default: // bandaid
      return (
        <g transform="translate(80, 71) rotate(-20)">
          <rect x="-7" y="-3" width="14" height="6" rx="2.5" fill={color} stroke={accent} strokeWidth="1" />
        </g>
      );
  }
}

export function BodyLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  switch (style) {
    case 'scarf':
      return (
        <g transform="translate(60, 92)">
          <rect x="-25" y="-4" width="50" height="9" rx="4.5" fill={color} />
          <rect x="8" y="3" width="10" height="16" rx="3.5" fill={accent} />
        </g>
      );
    case 'bowtie':
      return (
        <g transform="translate(60, 93)">
          <polygon points="0,0 -11,-6 -11,6" fill={color} />
          <polygon points="0,0 11,-6 11,6" fill={color} />
          <circle cx="0" cy="0" r="3" fill={accent} />
        </g>
      );
    case 'tie':
      return (
        <g transform="translate(60, 90)">
          <polygon points="-4,0 4,0 6,13 0,19 -6,13" fill={color} />
        </g>
      );
    case 'necklace':
      return (
        <g transform="translate(60, 91)">
          <path d="M -22 -4 Q 0 10 22 -4" fill="none" stroke={accent} strokeWidth="2.2" />
          <path d="M 0 11 C -7 5 -5 -1 0 3 C 5 -1 7 5 0 11 Z" fill={color} />
        </g>
      );
    case 'cape':
      return (
        <g transform="translate(60, 93)">
          <path d="M -28 -5 Q 0 4 28 -5 L 34 15 Q 0 20 -34 15 Z" fill={color} opacity="0.92" />
          <circle cx="0" cy="0" r="3.5" fill={accent} />
        </g>
      );
    case 'apron':
      return (
        <g transform="translate(60, 94)">
          <rect x="-16" y="-4" width="32" height="16" rx="4" fill="#fff" stroke={color} strokeWidth="2" />
          <rect x="-8" y="2" width="16" height="7" rx="2" fill={accent} />
        </g>
      );
    case 'doctor_coat':
      return (
        <g transform="translate(60, 93)">
          <path d="M -27 -6 Q 0 4 27 -6 L 24 14 Q 0 18 -24 14 Z" fill="#ffffff" stroke={color} strokeWidth="1.5" />
          <path d="M -10 -4 Q 0 6 10 -4" fill="none" stroke={color} strokeWidth="2.2" />
          <circle cx="0" cy="5" r="3" fill={accent} stroke={color} strokeWidth="1.5" />
        </g>
      );
    case 'astronaut_suit':
      return (
        <g transform="translate(60, 93)">
          <path d="M -28 -6 Q 0 4 28 -6 L 25 14 Q 0 18 -25 14 Z" fill="#f8fafc" stroke={color} strokeWidth="2" />
          <rect x="-9" y="0" width="18" height="9" rx="2.5" fill={color} />
          <circle cx="-4" cy="4.5" r="1.5" fill={accent} />
          <circle cx="4" cy="4.5" r="1.5" fill="#4ade80" />
        </g>
      );
    case 'detective':
      return (
        <g transform="translate(60, 93)">
          <path d="M -27 -6 L -6 4 L 0 -2 L 6 4 L 27 -6 L 23 13 L -23 13 Z" fill={color} />
          <polygon points="0,-2 -5,10 5,10" fill={accent} />
        </g>
      );
    case 'kimono':
      return (
        <g transform="translate(60, 94)">
          <path d="M -27 -6 L 0 5 L 27 -6 L 24 13 L -24 13 Z" fill={color} />
          <rect x="-23" y="3" width="46" height="5" fill={accent} />
        </g>
      );
    case 'leather':
      return (
        <g transform="translate(60, 94)">
          <path d="M -27 -6 Q 0 4 27 -6 L 24 13 Q 0 17 -24 13 Z" fill="#18181b" stroke={color} strokeWidth="1.8" />
          <line x1="-6" y1="-2" x2="-6" y2="14" stroke={accent} strokeWidth="2" />
        </g>
      );
    default: // hoodie / vest / sweater
      return (
        <g transform="translate(60, 94)">
          <path d="M -27 -6 Q 0 5 27 -6 L 23 12 Q 0 16 -23 12 Z" fill={color} opacity="0.92" />
          <line x1="0" y1="0" x2="0" y2="13" stroke={accent} strokeWidth="2" />
        </g>
      );
  }
}

export function HandLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  switch (style) {
    case 'wand':
      return (
        <g transform="translate(103, 74) rotate(18)">
          <rect x="-1.5" y="-12" width="3" height="24" rx="1.5" fill={accent} />
          <polygon points="0,-21 3,-14 10,-14 4,-10 6,-3 0,-7 -6,-3 -4,-10 -10,-14 -3,-14" fill={color} />
        </g>
      );
    case 'boba':
      return (
        <g transform="translate(103, 76)">
          <rect x="-6" y="-7" width="12" height="16" rx="2.5" fill={accent} stroke={color} strokeWidth="1.8" />
          <rect x="-7" y="-9" width="14" height="3" rx="1.5" fill={color} />
          <line x1="2" y1="-15" x2="0" y2="-7" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'balloon':
      return (
        <g transform="translate(105, 56)">
          <line x1="0" y1="10" x2="-5" y2="26" stroke="#fff" strokeWidth="1.4" />
          <ellipse cx="0" cy="0" rx="8.5" ry="11" fill={color} />
          <circle cx="-3" cy="-4" r="2.2" fill={accent} opacity="0.75" />
        </g>
      );
    case 'rose':
      return (
        <g transform="translate(103, 74) rotate(15)">
          <line x1="0" y1="0" x2="0" y2="16" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="0" cy="-2" r="6" fill={color} />
          <circle cx="0" cy="-2" r="2.5" fill={accent} />
        </g>
      );
    case 'umbrella':
      return (
        <g transform="translate(104, 70) rotate(12)">
          <path d="M -12 0 A 12 10 0 0 1 12 0 Z" fill={color} />
          <line x1="0" y1="0" x2="0" y2="16" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'guitar':
      return (
        <g transform="translate(102, 76) rotate(-20)">
          <ellipse cx="0" cy="4" rx="7" ry="9" fill={color} />
          <rect x="-1.5" y="-14" width="3" height="14" fill={accent} />
          <circle cx="0" cy="4" r="2.5" fill={accent} />
        </g>
      );
    case 'camera':
      return (
        <g transform="translate(103, 77)">
          <rect x="-8" y="-6" width="16" height="12" rx="3" fill={color} />
          <circle cx="0" cy="0" r="3.8" fill={accent} stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case 'sword':
      return (
        <g transform="translate(104, 72) rotate(22)">
          <polygon points="-2.5,4 -2.5,-16 0,-22 2.5,-16 2.5,4" fill="#e2e8f0" stroke={color} strokeWidth="1" />
          <rect x="-6" y="4" width="12" height="3" rx="1.5" fill={color} />
          <rect x="-1.5" y="7" width="3" height="7" rx="1" fill={accent} />
        </g>
      );
    case 'lightsaber':
      return (
        <g transform="translate(104, 72) rotate(20)">
          <rect x="-2" y="-22" width="4" height="26" rx="2" fill={color} stroke="#fff" strokeWidth="1.2" />
          <rect x="-3" y="4" width="6" height="9" rx="1.5" fill="#334155" />
        </g>
      );
    case 'skateboard':
      return (
        <g transform="translate(102, 86) rotate(-24)">
          <rect x="-14" y="-3.5" width="28" height="7" rx="3.5" fill={color} stroke={accent} strokeWidth="1.4" />
          <circle cx="-8" cy="4.5" r="2.5" fill="#18181b" />
          <circle cx="8" cy="4.5" r="2.5" fill="#18181b" />
        </g>
      );
    case 'icecream':
      return (
        <g transform="translate(103, 76)">
          <polygon points="-5,0 5,0 0,13" fill="#f59e0b" />
          <circle cx="0" cy="-3" r="6" fill={color} />
          <circle cx="0" cy="-7" r="2" fill={accent} />
        </g>
      );
    case 'basketball':
      return (
        <g transform="translate(104, 78)">
          <circle cx="0" cy="0" r="8" fill={color} stroke={INK} strokeWidth="1.2" />
          <path d="M -7 0 L 7 0 M 0 -7 L 0 7" stroke={INK} strokeWidth="1" />
        </g>
      );
    default: // lantern
      return (
        <g transform="translate(104, 76)">
          <line x1="0" y1="-12" x2="0" y2="-6" stroke={accent} strokeWidth="1.8" />
          <ellipse cx="0" cy="1" rx="7" ry="8.5" fill={color} stroke={accent} strokeWidth="1.5" />
        </g>
      );
  }
}

/** Preview icon SVG untuk tiap item di Toko Outfit */
export function OutfitIcon({ item, size = 40 }) {
  if (!item) return null;
  const viewBox =
    item.slot === 'hat'
      ? item.style === 'astronaut_helm'
        ? '14 14 92 92'
        : '28 4 64 42'
      : item.slot === 'face'
        ? '30 46 60 38'
        : item.slot === 'body'
          ? '24 80 72 36'
          : item.slot === 'hand'
            ? '82 44 42 52'
            : '4 4 112 112';

  return (
    <svg viewBox={viewBox} width={size} height={size} className="shrink-0 overflow-visible">
      {item.slot === 'hat' && <HatLayer item={item} />}
      {item.slot === 'face' && <FaceLayer item={item} />}
      {item.slot === 'body' && <BodyLayer item={item} />}
      {item.slot === 'hand' && <HandLayer item={item} />}
      {item.slot === 'aura' && <AuraLayer item={item} />}
    </svg>
  );
}

export function getPetStage(streakDays = 0, level = 1) {
  if (streakDays >= 100) {
    return {
      name: 'Mythic Nooki',
      body: '#fde047',
      shade: '#f59e0b',
      earInner: '#fef9c3',
      flame: '#f43f5e',
      wings: true,
      wisps: true,
    };
  }
  if (streakDays >= 30 || level >= 10) {
    return {
      name: 'Mystic Nooki',
      body: '#a5b4fc',
      shade: '#818cf8',
      earInner: '#e0e7ff',
      flame: '#38bdf8',
      wings: false,
      wisps: true,
    };
  }
  if (streakDays >= 7 || level >= 4) {
    return {
      name: 'Flame Nooki',
      body: '#fda4af',
      shade: '#fb7185',
      earInner: '#ffe4e6',
      flame: '#fb923c',
      wings: false,
      wisps: false,
    };
  }
  return {
    name: 'Baby Nooki',
    body: '#fde68a',
    shade: '#f59e0b',
    earInner: '#fef3c7',
    flame: '#fb923c',
    wings: false,
    wisps: false,
  };
}

export default function InteractivePet({ equipped = {}, level = 1, streakDays = 0, onTap }) {
  const [happy, setHappy] = useState(false);
  const [blink, setBlink] = useState(false);
  const [idleMode, setIdleMode] = useState('breathe');
  const [bubble, setBubble] = useState('');
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3600);
    return () => clearInterval(t);
  }, []);

  // Transisi mulus ke gerakan idle berikutnya setelah gerakan selesai (tidak terpotong tengah jalan)
  useEffect(() => {
    if (idleMode !== 'breathe') return undefined;
    const t = setTimeout(() => {
      const specials = ['hop', 'spin', 'tilt'];
      setIdleMode(specials[Math.floor(Math.random() * specials.length)]);
    }, 5200);
    return () => clearTimeout(t);
  }, [idleMode]);

  const handleTap = () => {
    setHappy(true);
    setBubble(BUBBLES[Math.floor(Math.random() * BUBBLES.length)]);
    const id = Date.now() + Math.random();
    setHearts((h) => [...h, { id, x: (Math.random() - 0.5) * 70 }]);
    setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 1100);
    setTimeout(() => setHappy(false), 650);
    onTap?.();
  };

  const auraItem = OUTFIT_MAP.get(equipped?.aura);
  const hatItem = OUTFIT_MAP.get(equipped?.hat);
  const faceItem = OUTFIT_MAP.get(equipped?.face);
  const bodyItem = OUTFIT_MAP.get(equipped?.body);
  const handItem = OUTFIT_MAP.get(equipped?.hand);

  const stage = getPetStage(streakDays, level);

  // Squash & stretch alami untuk tiap gerakan + durasi lebih panjang agar smooth
  const idleAnim = happy
    ? { y: [0, 3, -18, 2, 0], scaleY: [1, 0.9, 1.08, 0.93, 1], scaleX: [1, 1.07, 0.95, 1.05, 1], rotate: 0 }
    : idleMode === 'spin'
      ? { y: [0, 4, -26, 2, 0], rotate: [0, 0, 360, 360, 360], scaleY: [1, 0.9, 1.06, 0.93, 1], scaleX: [1, 1.08, 0.96, 1.05, 1] }
      : idleMode === 'hop'
        ? { y: [0, 3, -16, 2, -12, 2, 0], scaleY: [1, 0.91, 1.07, 0.93, 1.05, 0.94, 1], scaleX: [1, 1.07, 0.95, 1.05, 0.96, 1.04, 1], rotate: 0 }
        : idleMode === 'tilt'
          ? { rotate: [0, -9, -9, 9, 9, 0], y: [0, -2, -2, -2, -2, 0], scaleY: [1, 1.02, 1.02, 1.02, 1.02, 1], scaleX: 1 }
          : { y: [0, -4, 0], scaleY: [1, 1.03, 1], scaleX: [1, 0.985, 1], rotate: 0 };

  const idleTrans = happy
    ? { duration: 0.7, ease: 'easeInOut' }
    : idleMode === 'spin'
      ? { duration: 2.2, times: [0, 0.16, 0.55, 0.84, 1], ease: 'easeInOut' }
      : idleMode === 'hop'
        ? { duration: 2.4, times: [0, 0.12, 0.34, 0.5, 0.68, 0.85, 1], ease: 'easeInOut' }
        : idleMode === 'tilt'
          ? { duration: 3.2, times: [0, 0.2, 0.38, 0.62, 0.8, 1], ease: 'easeInOut' }
          : { repeat: Infinity, duration: 3.6, ease: 'easeInOut' };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <AnimatePresence>
        {bubble && happy && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: -14 }}
            className="absolute -top-2 z-20 px-3 py-1 rounded-full text-xs font-extrabold badge shadow-md pointer-events-none"
          >
            {bubble}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-20">
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            initial={{ opacity: 1, y: 0, x: h.x, scale: 0.7 }}
            animate={{ opacity: 0, y: -65, scale: 1.3 }}
            transition={{ duration: 0.9 }}
            className="absolute text-xl"
          >
            💖
          </motion.span>
        ))}
      </div>

      <motion.button
        type="button"
        onClick={handleTap}
        aria-label="Sentuh Pet"
        whileTap={{ scale: 0.92 }}
        animate={idleAnim}
        transition={idleTrans}
        onAnimationComplete={() => {
          if (!happy && idleMode !== 'breathe') setIdleMode('breathe');
        }}
        className="cursor-pointer focus:outline-none"
      >
        <svg viewBox="0 0 120 120" className="w-40 h-40 sm:w-44 sm:h-44 drop-shadow-xl overflow-visible">
          <AuraLayer item={auraItem} />

          {stage.wings && (
            <g opacity="0.9">
              <motion.path
                d="M 24 68 Q 2 48 12 78 Q 18 86 30 80 Z"
                fill="#fef08a"
                stroke="#f59e0b"
                strokeWidth="1.5"
                animate={{ rotate: [-4, 6, -4] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                style={{ transformOrigin: '28px 74px' }}
              />
              <motion.path
                d="M 96 68 Q 118 48 108 78 Q 102 86 90 80 Z"
                fill="#fef08a"
                stroke="#f59e0b"
                strokeWidth="1.5"
                animate={{ rotate: [4, -6, 4] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                style={{ transformOrigin: '92px 74px' }}
              />
            </g>
          )}

          <ellipse cx="60" cy="108" rx="28" ry="5" fill="#000" opacity="0.16" />

          <motion.path
            d="M 24 88 Q 6 76 12 58 Q 18 52 24 64 Q 26 76 32 86 Z"
            fill={stage.shade}
            animate={{ rotate: [-6, 8, -6] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            style={{ transformOrigin: '28px 86px' }}
          />
          <circle cx="15" cy="60" r="4" fill={stage.flame} opacity="0.9" />

          <polygon points="27,48 24,20 46,35" fill={stage.body} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="29,43 27,26 41,36" fill={stage.earInner} />
          <polygon points="93,48 96,20 74,35" fill={stage.body} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="91,43 93,26 79,36" fill={stage.earInner} />

          <ellipse cx="44" cy="100" rx="10" ry="5.5" fill={stage.shade} />
          <ellipse cx="76" cy="100" rx="10" ry="5.5" fill={stage.shade} />
          <ellipse cx="22" cy="78" rx="6.5" ry="9" fill={stage.shade} />
          <ellipse cx="98" cy="78" rx="6.5" ry="9" fill={stage.shade} />

          <ellipse cx="60" cy="67" rx="38" ry="34" fill={stage.body} />
          <ellipse cx="60" cy="79" rx="22" ry="16" fill={stage.earInner} opacity="0.65" />
          <ellipse cx="47" cy="49" rx="13" ry="6" fill="#fff" opacity="0.32" />

          <path
            d="M 60 83 C 64 83, 66 88, 63 92 C 61 94, 59 94, 57 92 C 54 88, 56 83, 60 83 Z"
            fill={stage.flame}
          />

          {happy ? (
            <g stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round">
              <path d="M 39 63 Q 46 56 53 63" />
              <path d="M 67 63 Q 74 56 81 63" />
            </g>
          ) : blink ? (
            <g stroke={INK} strokeWidth="3" strokeLinecap="round">
              <line x1="40" y1="62" x2="52" y2="62" />
              <line x1="68" y1="62" x2="80" y2="62" />
            </g>
          ) : (
            <g>
              <circle cx="46" cy="62" r="6.5" fill={INK} />
              <circle cx="74" cy="62" r="6.5" fill={INK} />
              <circle cx="48.2" cy="59.6" r="2.3" fill="#fff" />
              <circle cx="76.2" cy="59.6" r="2.3" fill="#fff" />
            </g>
          )}

          <ellipse cx="35" cy="73" rx="6.5" ry="4" fill="#ff8fa3" opacity="0.6" />
          <ellipse cx="85" cy="73" rx="6.5" ry="4" fill="#ff8fa3" opacity="0.6" />
          <ellipse cx="60" cy="69" rx="3" ry="2.2" fill={INK} />
          {happy ? (
            <path d="M 52 72 Q 60 84 68 72 Z" fill="#8a3548" />
          ) : (
            <path d="M 52 73 Q 56 77 60 72 Q 64 77 68 73" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}

          {stage.wisps && (
            <>
              <motion.circle
                cx="16" cy="40" r="4" fill={stage.flame}
                animate={{ y: [0, -6, 0], opacity: [0.6, 1, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
              />
              <motion.circle
                cx="104" cy="40" r="4" fill={stage.flame}
                animate={{ y: [0, -6, 0], opacity: [0.6, 1, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.8, delay: 0.9 }}
              />
            </>
          )}

          <BodyLayer item={bodyItem} />
          <FaceLayer item={faceItem} />
          <HatLayer item={hatItem} />
          <HandLayer item={handItem} />
        </svg>
      </motion.button>
    </div>
  );
}
