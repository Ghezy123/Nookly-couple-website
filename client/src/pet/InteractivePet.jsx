import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OUTFIT_MAP } from './outfitsCatalog.js';

const INK = '#3b2531';
const BUBBLES = ['Hehe~ 💖', 'Semangat! 🔥', 'Kangen!', 'Gemes bgt!', 'Api nyala! ✨', 'Salto dulu! 🤸'];

export function AuraLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  return (
    <g>
      <motion.circle
        cx="60" cy="64" r="53" fill="none" stroke={color} strokeWidth="2.2" strokeDasharray="6 5" opacity="0.5"
        animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
        style={{ transformOrigin: '60px 64px' }}
      />
      <motion.circle
        cx="60" cy="64" r="47" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="2 7" opacity="0.45"
        animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
        style={{ transformOrigin: '60px 64px' }}
      />
      {style === 'rainbow' && (
        <>
          <path d="M 12 66 A 48 48 0 0 1 108 66" fill="none" stroke={color} strokeWidth="5.5" opacity="0.38" strokeLinecap="round" />
          <path d="M 17 66 A 43 43 0 0 1 103 66" fill="none" stroke={accent} strokeWidth="3.5" opacity="0.45" strokeLinecap="round" />
        </>
      )}
      {[
        [13, 27, 0], [107, 29, 0.4], [11, 88, 0.8], [109, 86, 1.2], [60, 7, 0.6],
      ].map(([x, y, d], i) => (
        <motion.g
          key={i}
          animate={{ y: [0, -5, 0], opacity: [0.55, 1, 0.55], scale: [0.9, 1.18, 0.9] }}
          transition={{ repeat: Infinity, duration: 2.2, delay: d }}
        >
          {style === 'hearts' || style === 'sakura' ? (
            <path d={`M ${x} ${y + 3.5} C ${x - 6.5} ${y - 2} ${x - 4} ${y - 7.5} ${x} ${y - 3} C ${x + 4} ${y - 7.5} ${x + 6.5} ${y - 2} ${x} ${y + 3.5} Z`} fill={i % 2 ? color : accent} stroke="#fff" strokeWidth="0.6" />
          ) : style === 'stars' || style === 'firefly' ? (
            <path d={`M ${x} ${y - 5.5} L ${x + 1.6} ${y - 1.6} L ${x + 5.5} ${y} L ${x + 1.6} ${y + 1.6} L ${x} ${y + 5.5} L ${x - 1.6} ${y + 1.6} L ${x - 5.5} ${y} L ${x - 1.6} ${y - 1.6} Z`} fill={i % 2 ? color : accent} />
          ) : style === 'spark' || style === 'bluefire' ? (
            <polygon points={`${x},${y - 6.5} ${x + 4.2},${y + 3} ${x - 3.2},${y}`} fill={color} stroke={accent} strokeWidth="0.6" />
          ) : (
            <g>
              <circle cx={x} cy={y} r="4.2" fill={i % 2 ? color : accent} opacity="0.75" />
              <circle cx={x - 1.3} cy={y - 1.3} r="1.2" fill="#fff" opacity="0.85" />
            </g>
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
          <polygon points="-17,9 -20,-8 -8,0 0,-13 8,0 20,-8 17,9" fill={color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="-15,8 -17,-4 -8,2 0,-9 8,2 17,-4 15,8" fill={accent} opacity="0.25" />
          <rect x="-17" y="6" width="34" height="4" rx="2" fill={accent} />
          <circle cx="0" cy="-13" r="2.8" fill={accent} stroke="#fff" strokeWidth="0.8" />
          <circle cx="-19" cy="-8" r="2.2" fill={accent} />
          <circle cx="19" cy="-8" r="2.2" fill={accent} />
          <circle cx="0" cy="3" r="2" fill="#fff" opacity="0.85" />
        </g>
      );
    case 'beanie':
      return (
        <g transform="translate(60, 29)">
          <path d="M -22 6 C -20 -15, 20 -15, 22 6 Z" fill={color} />
          <path d="M -14 -8 Q -8 -12 -2 -8 M 4 -9 Q 10 -12 15 -7" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.6" strokeLinecap="round" />
          <rect x="-23" y="2.5" width="46" height="8" rx="4" fill={accent} stroke={color} strokeWidth="1" />
          {[-14, -7, 0, 7, 14].map((x) => (
            <line key={x} x1={x} y1="3.5" x2={x} y2="9.5" stroke={color} strokeWidth="1" opacity="0.45" />
          ))}
          <circle cx="0" cy="-11.5" r="5" fill={accent} stroke={color} strokeWidth="1" />
          <circle cx="-1.5" cy="-13" r="1.6" fill="#fff" opacity="0.65" />
        </g>
      );
    case 'cap':
      return (
        <g transform="translate(60, 30)">
          <path d="M -21 5 C -19 -12, 19 -12, 21 5 Z" fill={color} />
          <path d="M -7 -9 Q 0 0 -1 5 M 7 -9 Q 1 0 1 5" fill="none" stroke={accent} strokeWidth="1.1" opacity="0.65" />
          <circle cx="0" cy="-10" r="2.2" fill={accent} />
          <path d="M -21 4 L 28 5 C 28 9.5, 12 11, -21 7.5 Z" fill={accent} stroke={color} strokeWidth="0.9" />
        </g>
      );
    case 'cat':
      return (
        <g transform="translate(60, 32)">
          <path d="M -26 4 Q 0 -10 26 4" fill="none" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="-24,4 -20,-14 -7,-1" fill={color} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="-21,2 -19,-9 -11,-1" fill={accent} opacity="0.85" />
          <polygon points="24,4 20,-14 7,-1" fill={color} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="21,2 19,-9 11,-1" fill={accent} opacity="0.85" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(77, 32) rotate(16)">
          <polygon points="0,0 -13,-7 -11,7" fill={color} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="0,0 13,-7 11,7" fill={color} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="-8" y1="0" x2="-3" y2="0" stroke={accent} strokeWidth="1.2" opacity="0.8" />
          <line x1="8" y1="0" x2="3" y2="0" stroke={accent} strokeWidth="1.2" opacity="0.8" />
          <circle cx="0" cy="0" r="3.6" fill={accent} stroke={color} strokeWidth="1" />
        </g>
      );
    case 'chef':
      return (
        <g transform="translate(60, 26)">
          <circle cx="-11" cy="-5" r="9.5" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
          <circle cx="11" cy="-5" r="9.5" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
          <circle cx="0" cy="-10" r="11" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
          <path d="M -7 -10 Q -4 -3 -5 1 M 7 -10 Q 4 -3 5 1" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="-16" y="1" width="32" height="8.5" rx="2.5" fill={color} />
          <line x1="-15" y1="3.5" x2="15" y2="3.5" stroke={accent} strokeWidth="1.2" opacity="0.7" />
        </g>
      );
    case 'beret':
      return (
        <g transform="translate(60, 29) rotate(-8)">
          <ellipse cx="0" cy="1.5" rx="23" ry="7.5" fill={color} />
          <path d="M -15 0 C -11 -11, 15 -11, 17 0 Z" fill={color} />
          <path d="M -12 -3 Q 0 -7 12 -3" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
          <line x1="0" y1="-8.5" x2="2" y2="-13.5" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'wizard':
      return (
        <g transform="translate(60, 29)">
          <polygon points="-17,5 3,-23 17,5" fill={color} />
          <rect x="-14" y="1" width="28" height="4" fill={accent} />
          <ellipse cx="0" cy="5.5" rx="26" ry="4.8" fill={color} stroke={accent} strokeWidth="1.2" />
          <polygon points="2,-12 3.5,-8 7.5,-8 4.2,-5.5 5.4,-2 2,-4.2 -1.4,-2 -0.2,-5.5 -3.5,-8 0.5,-8" fill="#fef08a" />
        </g>
      );
    case 'cowboy':
      return (
        <g transform="translate(60, 30)">
          <path d="M -28 2 Q 0 9 28 2 Q 21 -2 14 1 L 11 -11 Q 0 -7 -11 -11 L -14 1 Q -21 -2 -28 2 Z" fill={color} stroke={accent} strokeWidth="0.9" />
          <rect x="-13.5" y="-3" width="27" height="3.8" rx="1.5" fill={accent} />
          <rect x="-3" y="-3.5" width="6" height="4.8" rx="1" fill="#fbbf24" stroke={INK} strokeWidth="0.8" />
        </g>
      );
    case 'hair_bob':
      return (
        <g transform="translate(60, 42)">
          <path d="M -33 11 C -35 -19, 35 -19, 33 11 C 27 2, 16 -4, 0 -2 C -16 -4, -27 2, -33 11 Z" fill={color} />
          <path d="M -20 -6 Q -6 -12 8 -9 M 12 -8 Q 20 -6 24 -2" fill="none" stroke={accent} strokeWidth="2.2" opacity="0.65" strokeLinecap="round" />
          <path d="M -8 -2 L -6 4 M 6 -2 L 4 4" stroke={accent} strokeWidth="1.2" opacity="0.5" strokeLinecap="round" />
        </g>
      );
    case 'hair_spiky':
      return (
        <g transform="translate(60, 34)">
          <polygon points="-25,7 -21,-11 -10,0 -4,-17 4,0 12,-15 19,0 27,-9 23,7" fill={color} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M -14 -4 L -10 -1 M 0 -8 L 3 -2 M 12 -6 L 14 -1" stroke={accent} strokeWidth="1.4" opacity="0.6" strokeLinecap="round" />
        </g>
      );
    case 'hair_pigtail':
      return (
        <g transform="translate(60, 40)">
          <path d="M -29 2 C -27 -15, 27 -15, 29 2 Q 0 -4 -29 2 Z" fill={color} />
          <path d="M -15 -7 Q 0 -11 15 -7" fill="none" stroke={accent} strokeWidth="2" opacity="0.6" strokeLinecap="round" />
          <ellipse cx="-33" cy="13" rx="7.5" ry="15" transform="rotate(15 -33 13)" fill={color} />
          <ellipse cx="33" cy="13" rx="7.5" ry="15" transform="rotate(-15 33 13)" fill={color} />
          <circle cx="-26" cy="2" r="4" fill={accent} stroke="#fff" strokeWidth="0.9" />
          <circle cx="26" cy="2" r="4" fill={accent} stroke="#fff" strokeWidth="0.9" />
        </g>
      );
    case 'astronaut_helm':
      return (
        <g transform="translate(60, 62)">
          <circle cx="0" cy="0" r="39.5" fill={accent} fillOpacity="0.16" stroke={color} strokeWidth="3.8" />
          <circle cx="0" cy="0" r="37" fill="none" stroke="#fff" strokeWidth="1" opacity="0.45" />
          <rect x="-43" y="-6" width="5" height="12" rx="2.5" fill={color} />
          <rect x="38" y="-6" width="5" height="12" rx="2.5" fill={color} />
          <path d="M -25 -22 Q -14 -31 -3 -28" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
          <circle cx="20" cy="-26" r="2.2" fill="#fff" opacity="0.6" />
        </g>
      );
    case 'doctor_cap':
      return (
        <g transform="translate(60, 32)">
          <line x1="-24" y1="2" x2="24" y2="2" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="1" r="8.2" fill="#e2e8f0" stroke={color} strokeWidth="2" />
          <circle cx="0" cy="1" r="4.5" fill="#f8fafc" />
          <path d="M -3 -2 L 3 4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'pirate':
      return (
        <g transform="translate(60, 29)">
          <path d="M -29 5 Q 0 -19 29 5 Z" fill="#1e293b" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M -25 4 Q 0 -1 25 4" fill="none" stroke={accent} strokeWidth="1.4" />
          <circle cx="0" cy="-5" r="4.2" fill={accent} />
          <line x1="-5" y1="-1" x2="5" y2="-9" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="5" y1="-1" x2="-5" y2="-9" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'grad':
      return (
        <g transform="translate(60, 28)">
          <polygon points="0,-11 25,-2 0,7 -25,-2" fill="#1e293b" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="-12" y="2" width="24" height="6.5" rx="1.5" fill="#0f172a" />
          <circle cx="0" cy="-2" r="2" fill={accent} />
          <line x1="20" y1="-2" x2="23" y2="12" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23" cy="13" r="3" fill={accent} />
        </g>
      );
    default: // halo
      return (
        <g>
          <ellipse cx="60" cy="18" rx="20" ry="5.5" fill="none" stroke={color} strokeWidth="4" opacity="0.95" />
          <ellipse cx="60" cy="18" rx="20" ry="5.5" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.7" />
        </g>
      );
  }
}

export function FaceLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  switch (style) {
    case 'shades':
      return (
        <g transform="translate(60, 62)">
          <rect x="-24" y="-7.5" width="20" height="13" rx="4.5" fill="#18181b" stroke={color} strokeWidth="2.2" />
          <rect x="4" y="-7.5" width="20" height="13" rx="4.5" fill="#18181b" stroke={color} strokeWidth="2.2" />
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={color} strokeWidth="2.2" />
          <line x1="-20" y1="-4" x2="-14" y2="2" stroke="#fff" strokeWidth="1.8" opacity="0.45" strokeLinecap="round" />
          <line x1="8" y1="-4" x2="14" y2="2" stroke="#fff" strokeWidth="1.8" opacity="0.45" strokeLinecap="round" />
        </g>
      );
    case 'round':
      return (
        <g transform="translate(60, 62)">
          <circle cx="-14" cy="0" r="10" fill={accent} fillOpacity="0.24" stroke={color} strokeWidth="2.4" />
          <circle cx="14" cy="0" r="10" fill={accent} fillOpacity="0.24" stroke={color} strokeWidth="2.4" />
          <line x1="-4" y1="0" x2="4" y2="0" stroke={color} strokeWidth="2.2" />
          <path d="M -18 -4 Q -15 -6 -12 -4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.7" strokeLinecap="round" />
          <path d="M 10 -4 Q 13 -6 16 -4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.7" strokeLinecap="round" />
        </g>
      );
    case 'star':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <polygon points={`${x},-10.5 ${x + 3.2},-3 ${x + 10.5},-3 ${x + 4.5},2 ${x + 6.5},9.5 ${x},5 ${x - 6.5},9.5 ${x - 4.5},2 ${x - 10.5},-3 ${x - 3.2},-3`} fill={color} fillOpacity="0.82" stroke={accent} strokeWidth="1.3" strokeLinejoin="round" />
              <circle cx={x - 2} cy="-2" r="1.4" fill="#fff" opacity="0.75" />
            </g>
          ))}
          <line x1="-4" y1="-1" x2="4" y2="-1" stroke={accent} strokeWidth="2" />
        </g>
      );
    case 'heart':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <path d={`M ${x} 7.5 C ${x - 12.5} -1 ${x - 8} -10.5 ${x} -4 C ${x + 8} -10.5 ${x + 12.5} -1 ${x} 7.5 Z`} fill={color} fillOpacity="0.88" stroke={accent} strokeWidth="1.5" />
              <circle cx={x - 3} cy="-3" r="1.5" fill="#fff" opacity="0.7" />
            </g>
          ))}
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={accent} strokeWidth="2" />
        </g>
      );
    case 'blush':
      return (
        <g transform="translate(60, 74)">
          <ellipse cx="-23" cy="0" rx="8.5" ry="4.8" fill={color} opacity="0.85" />
          <ellipse cx="23" cy="0" rx="8.5" ry="4.8" fill={color} opacity="0.85" />
          <line x1="-26" y1="-1" x2="-24" y2="1" stroke="#fff" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
          <line x1="20" y1="-1" x2="22" y2="1" stroke="#fff" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
        </g>
      );
    case 'mustache':
      return (
        <g>
          <path d="M 44 76 Q 52 69 60 75 Q 68 69 76 76 Q 68 81 60 77 Q 52 81 44 76 Z" fill={color} stroke={accent} strokeWidth="0.9" />
          <path d="M 48 75 Q 54 72 58 75" fill="none" stroke="#fff" strokeWidth="1" opacity="0.4" strokeLinecap="round" />
        </g>
      );
    case 'monocle':
      return (
        <g transform="translate(74, 62)">
          <circle cx="0" cy="0" r="10" fill={accent} fillOpacity="0.22" stroke={color} strokeWidth="2.4" />
          <path d="M -4 -4 Q 0 -6 4 -4" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.7" strokeLinecap="round" />
          <line x1="9" y1="4" x2="12" y2="21" stroke={color} strokeWidth="1.5" strokeDasharray="2 1.5" />
        </g>
      );
    case 'mask':
      return (
        <g transform="translate(60, 62)">
          <rect x="-25" y="-8.5" width="50" height="16" rx="8" fill={color} stroke={accent} strokeWidth="1.2" />
          <path d="M -16 0 Q -11 3.5 -6 0 M 6 0 Q 11 3.5 16 0" stroke={accent} strokeWidth="1.9" fill="none" strokeLinecap="round" />
        </g>
      );
    default: // bandaid
      return (
        <g transform="translate(80, 71) rotate(-20)">
          <rect x="-7.5" y="-3.5" width="15" height="7" rx="3" fill={color} stroke={accent} strokeWidth="1" />
          <rect x="-3" y="-3" width="6" height="6" fill={accent} opacity="0.85" />
          <circle cx="-1" cy="-1" r="0.6" fill={color} />
          <circle cx="1" cy="1" r="0.6" fill={color} />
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
          <rect x="-26" y="-4" width="52" height="9.5" rx="4.8" fill={color} stroke={accent} strokeWidth="1" />
          <rect x="8" y="3" width="11" height="17" rx="3.5" fill={accent} stroke={color} strokeWidth="1" />
          <line x1="10" y1="17" x2="10" y2="21" stroke={color} strokeWidth="1.4" />
          <line x1="13.5" y1="17" x2="13.5" y2="21" stroke={color} strokeWidth="1.4" />
          <line x1="17" y1="17" x2="17" y2="21" stroke={color} strokeWidth="1.4" />
        </g>
      );
    case 'bowtie':
      return (
        <g transform="translate(60, 93)">
          <polygon points="0,0 -12,-6.5 -12,6.5" fill={color} stroke={accent} strokeWidth="1" strokeLinejoin="round" />
          <polygon points="0,0 12,-6.5 12,6.5" fill={color} stroke={accent} strokeWidth="1" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="3.4" fill={accent} stroke={color} strokeWidth="0.9" />
        </g>
      );
    case 'tie':
      return (
        <g transform="translate(60, 90)">
          <polygon points="-4,0 4,0 6.5,14 0,20 -6.5,14" fill={color} stroke={accent} strokeWidth="1" strokeLinejoin="round" />
          <line x1="-2" y1="6" x2="3" y2="11" stroke={accent} strokeWidth="1.2" opacity="0.7" />
        </g>
      );
    case 'necklace':
      return (
        <g transform="translate(60, 91)">
          <path d="M -23 -4 Q 0 11 23 -4" fill="none" stroke={accent} strokeWidth="2.4" strokeDasharray="3 1.5" />
          <path d="M 0 12 C -7.5 5.5 -5 -1 0 3.2 C 5 -1 7.5 5.5 0 12 Z" fill={color} stroke="#fff" strokeWidth="0.9" />
          <circle cx="-1.5" cy="4.5" r="1.2" fill="#fff" opacity="0.8" />
        </g>
      );
    case 'cape':
      return (
        <g transform="translate(60, 93)">
          <path d="M -29 -5 Q 0 4 29 -5 L 35 16 Q 0 22 -35 16 Z" fill={color} opacity="0.94" stroke={accent} strokeWidth="1.2" />
          <path d="M -18 2 L -21 15 M 18 2 L 21 15" stroke={accent} strokeWidth="1.2" opacity="0.45" />
          <circle cx="0" cy="-1" r="4" fill="#fbbf24" stroke="#fff" strokeWidth="1" />
        </g>
      );
    case 'apron':
      return (
        <g transform="translate(60, 94)">
          <rect x="-17" y="-4" width="34" height="17" rx="4.5" fill="#fff" stroke={color} strokeWidth="2" />
          <rect x="-9" y="2" width="18" height="7.5" rx="2.5" fill={accent} stroke={color} strokeWidth="1" />
          <line x1="-24" y1="-2" x2="-17" y2="0" stroke={color} strokeWidth="2" />
          <line x1="24" y1="-2" x2="17" y2="0" stroke={color} strokeWidth="2" />
        </g>
      );
    case 'doctor_coat':
      return (
        <g transform="translate(60, 93)">
          <path d="M -28 -6 Q 0 4 28 -6 L 25 14 Q 0 18 -25 14 Z" fill="#ffffff" stroke={color} strokeWidth="1.6" />
          <path d="M -10 -4 Q 0 7 10 -4" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="0" cy="6" r="3.4" fill={accent} stroke={color} strokeWidth="1.6" />
          <rect x="10" y="3" width="7" height="7" rx="1.5" fill={accent} opacity="0.7" />
          <line x1="13" y1="0" x2="13" y2="4" stroke={color} strokeWidth="1.5" />
        </g>
      );
    case 'astronaut_suit':
      return (
        <g transform="translate(60, 93)">
          <path d="M -28 -6 Q 0 4 28 -6 L 25 14 Q 0 18 -25 14 Z" fill="#f8fafc" stroke={color} strokeWidth="2" />
          <rect x="-10" y="0" width="20" height="10" rx="2.5" fill={color} stroke="#fff" strokeWidth="0.9" />
          <circle cx="-5" cy="5" r="1.7" fill={accent} />
          <circle cx="0" cy="5" r="1.7" fill="#4ade80" />
          <circle cx="5" cy="5" r="1.7" fill="#fbbf24" />
        </g>
      );
    case 'detective':
      return (
        <g transform="translate(60, 93)">
          <path d="M -28 -6 L -6 4 L 0 -2 L 6 4 L 28 -6 L 24 14 L -24 14 Z" fill={color} stroke={accent} strokeWidth="1" />
          <polygon points="0,-2 -5,11 5,11" fill={accent} />
          <circle cx="-8" cy="8" r="1.5" fill={accent} />
          <circle cx="8" cy="8" r="1.5" fill={accent} />
        </g>
      );
    case 'kimono':
      return (
        <g transform="translate(60, 94)">
          <path d="M -28 -6 L 0 5 L 28 -6 L 25 14 L -25 14 Z" fill={color} />
          <path d="M -12 -1 L 0 5 L 12 -1" fill="none" stroke="#fff" strokeWidth="2" />
          <rect x="-24" y="3.5" width="48" height="5.5" rx="1.5" fill={accent} />
          <rect x="-4" y="2.5" width="8" height="7" rx="1.5" fill="#fff" opacity="0.6" />
        </g>
      );
    case 'leather':
      return (
        <g transform="translate(60, 94)">
          <path d="M -28 -6 Q 0 4 28 -6 L 25 14 Q 0 18 -25 14 Z" fill="#18181b" stroke={color} strokeWidth="1.8" />
          <line x1="-6" y1="-2" x2="-6" y2="14" stroke={accent} strokeWidth="2.2" />
          <circle cx="10" cy="4" r="1.4" fill={accent} />
          <circle cx="15" cy="4" r="1.4" fill={accent} />
        </g>
      );
    default: // hoodie / vest / sweater
      return (
        <g transform="translate(60, 94)">
          <path d="M -28 -6 Q 0 5 28 -6 L 24 13 Q 0 17 -24 13 Z" fill={color} opacity="0.94" stroke={accent} strokeWidth="1" />
          <line x1="0" y1="0" x2="0" y2="14" stroke={accent} strokeWidth="2" />
          <line x1="-5" y1="-1" x2="-5" y2="6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
          <line x1="5" y1="-1" x2="5" y2="6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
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
          <rect x="-1.6" y="-12" width="3.2" height="24" rx="1.6" fill={accent} stroke={color} strokeWidth="0.8" />
          <polygon points="0,-22 3.2,-14 11,-14 4.5,-9.5 6.5,-2 0,-6.5 -6.5,-2 -4.5,-9.5 -11,-14 -3.2,-14" fill={color} stroke="#fff" strokeWidth="0.9" strokeLinejoin="round" />
          <circle cx="0" cy="-12" r="2" fill="#fff" opacity="0.8" />
        </g>
      );
    case 'boba':
      return (
        <g transform="translate(103, 76)">
          <rect x="-6.5" y="-7" width="13" height="17" rx="3" fill={accent} stroke={color} strokeWidth="1.8" />
          <rect x="-7.5" y="-9.5" width="15" height="3.5" rx="1.5" fill={color} />
          <line x1="2" y1="-16" x2="0" y2="-7" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="-3" cy="6" r="1.6" fill={INK} />
          <circle cx="0" cy="7" r="1.6" fill={INK} />
          <circle cx="3" cy="6" r="1.6" fill={INK} />
        </g>
      );
    case 'balloon':
      return (
        <g transform="translate(105, 56)">
          <path d="M 0 11 Q -4 18 -5 26" fill="none" stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="9" ry="11.5" fill={color} stroke={accent} strokeWidth="1" />
          <ellipse cx="-3" cy="-4.5" rx="2.5" ry="3.8" transform="rotate(-20 -3 -4.5)" fill="#fff" opacity="0.55" />
        </g>
      );
    case 'rose':
      return (
        <g transform="translate(103, 74) rotate(15)">
          <line x1="0" y1="0" x2="0" y2="17" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="-4" cy="9" rx="3.5" ry="1.8" transform="rotate(-25 -4 9)" fill="#22c55e" />
          <circle cx="0" cy="-2" r="6.5" fill={color} />
          <path d="M -3 -3 Q 0 -6 3 -3 Q 2 1 -2 0" fill="none" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'umbrella':
      return (
        <g transform="translate(104, 70) rotate(12)">
          <path d="M -13 0 A 13 10.5 0 0 1 13 0 Z" fill={color} stroke={accent} strokeWidth="1" />
          <line x1="0" y1="-10" x2="0" y2="0" stroke={accent} strokeWidth="1.2" opacity="0.7" />
          <path d="M 0 0 L 0 15 Q 0 18 3 17" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'guitar':
      return (
        <g transform="translate(102, 76) rotate(-20)">
          <ellipse cx="0" cy="5" rx="7.5" ry="9" fill={color} stroke={accent} strokeWidth="1" />
          <ellipse cx="0" cy="-1" rx="5.5" ry="5" fill={color} />
          <rect x="-1.6" y="-15" width="3.2" height="15" fill={accent} />
          <circle cx="0" cy="4" r="2.6" fill={INK} />
          <line x1="0" y1="-13" x2="0" y2="6" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
        </g>
      );
    case 'camera':
      return (
        <g transform="translate(103, 77)">
          <rect x="-4" y="-8.5" width="6" height="3" rx="1" fill={accent} />
          <rect x="-8.5" y="-6" width="17" height="12.5" rx="3" fill={color} stroke={accent} strokeWidth="1" />
          <circle cx="0" cy="0.5" r="4.2" fill="#1e293b" stroke={accent} strokeWidth="1.5" />
          <circle cx="-1.2" cy="-0.8" r="1.3" fill="#fff" opacity="0.75" />
        </g>
      );
    case 'sword':
      return (
        <g transform="translate(104, 72) rotate(22)">
          <polygon points="-2.8,4 -2.8,-17 0,-23 2.8,-17 2.8,4" fill="#f1f5f9" stroke={color} strokeWidth="1.1" strokeLinejoin="round" />
          <line x1="0" y1="-18" x2="0" y2="3" stroke="#94a3b8" strokeWidth="1" />
          <rect x="-6.5" y="4" width="13" height="3.2" rx="1.5" fill={color} />
          <rect x="-1.6" y="7.2" width="3.2" height="7" rx="1" fill={accent} />
          <circle cx="0" cy="14.5" r="2.2" fill={color} />
        </g>
      );
    case 'lightsaber':
      return (
        <g transform="translate(104, 72) rotate(20)">
          <rect x="-3" y="-23" width="6" height="27" rx="3" fill={color} opacity="0.45" />
          <rect x="-1.7" y="-22" width="3.4" height="26" rx="1.7" fill="#fff" stroke={color} strokeWidth="1" />
          <rect x="-3" y="4" width="6" height="9.5" rx="1.5" fill="#334155" stroke="#94a3b8" strokeWidth="0.8" />
          <line x1="-2.5" y1="8" x2="2.5" y2="8" stroke={color} strokeWidth="1.2" />
        </g>
      );
    case 'skateboard':
      return (
        <g transform="translate(102, 86) rotate(-24)">
          <rect x="-15" y="-4" width="30" height="7.5" rx="3.8" fill={color} stroke={accent} strokeWidth="1.4" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke={accent} strokeWidth="1.8" opacity="0.8" />
          <circle cx="-8.5" cy="4.8" r="2.8" fill="#18181b" stroke="#94a3b8" strokeWidth="0.9" />
          <circle cx="8.5" cy="4.8" r="2.8" fill="#18181b" stroke="#94a3b8" strokeWidth="0.9" />
        </g>
      );
    case 'icecream':
      return (
        <g transform="translate(103, 76)">
          <polygon points="-5.5,0 5.5,0 0,14" fill="#f59e0b" stroke="#b45309" strokeWidth="0.9" />
          <line x1="-3" y1="3" x2="2" y2="8" stroke="#b45309" strokeWidth="0.8" opacity="0.55" />
          <line x1="3" y1="3" x2="-2" y2="8" stroke="#b45309" strokeWidth="0.8" opacity="0.55" />
          <circle cx="0" cy="-3.5" r="6.5" fill={color} />
          <circle cx="-2" cy="-5.5" r="2" fill="#fff" opacity="0.55" />
          <circle cx="0" cy="-9.5" r="2" fill="#ef4444" />
        </g>
      );
    case 'basketball':
      return (
        <g transform="translate(104, 78)">
          <circle cx="0" cy="0" r="8.5" fill={color} stroke={INK} strokeWidth="1.3" />
          <path d="M -8 0 L 8 0 M 0 -8 L 0 8 M -5 -6 Q 0 0 -5 6 M 5 -6 Q 0 0 5 6" fill="none" stroke={INK} strokeWidth="1" />
          <circle cx="-3" cy="-3" r="2" fill="#fff" opacity="0.35" />
        </g>
      );
    default: // lantern
      return (
        <g transform="translate(104, 76)">
          <line x1="0" y1="-12" x2="0" y2="-6" stroke={accent} strokeWidth="1.8" />
          <ellipse cx="0" cy="1" rx="7.5" ry="9" fill={color} stroke={accent} strokeWidth="1.5" />
          <ellipse cx="0" cy="1" rx="3.5" ry="8.5" fill="none" stroke={accent} strokeWidth="1" opacity="0.7" />
          <circle cx="0" cy="1" r="2.2" fill="#fef08a" opacity="0.9" />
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
      bodyTop: '#fef08a',
      bodyBot: '#f59e0b',
      shade: '#d97706',
      earInner: '#fef9c3',
      flame: '#f43f5e',
      wings: true,
      wisps: true,
    };
  }
  if (streakDays >= 30 || level >= 10) {
    return {
      name: 'Mystic Nooki',
      bodyTop: '#c7d2fe',
      bodyBot: '#818cf8',
      shade: '#6366f1',
      earInner: '#eef2ff',
      flame: '#38bdf8',
      wings: false,
      wisps: true,
    };
  }
  if (streakDays >= 7 || level >= 4) {
    return {
      name: 'Flame Nooki',
      bodyTop: '#fecdd3',
      bodyBot: '#fb7185',
      shade: '#e11d48',
      earInner: '#fff1f2',
      flame: '#fb923c',
      wings: false,
      wisps: false,
    };
  }
  return {
    name: 'Baby Nooki',
    bodyTop: '#fef3c7',
    bodyBot: '#fbbf24',
    shade: '#d97706',
    earInner: '#fffbeb',
    flame: '#fb923c',
    wings: false,
    wisps: false,
  };
}

export default function InteractivePet({ equipped = {}, level = 1, streakDays = 0, onTap }) {
  const uid = useId().replace(/:/g, '');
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
          <defs>
            <radialGradient id={`body-${uid}`} cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor={stage.bodyTop} />
              <stop offset="65%" stopColor={stage.bodyBot} />
              <stop offset="100%" stopColor={stage.shade} />
            </radialGradient>
            <linearGradient id={`flame-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor={stage.flame} />
            </linearGradient>
          </defs>

          <AuraLayer item={auraItem} />

          {stage.wings && (
            <g opacity="0.92">
              <motion.path
                d="M 24 68 Q 2 46 11 78 Q 18 86 30 80 Z"
                fill="#fef08a"
                stroke="#f59e0b"
                strokeWidth="1.5"
                animate={{ rotate: [-4, 6, -4] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                style={{ transformOrigin: '28px 74px' }}
              />
              <motion.path
                d="M 96 68 Q 118 46 109 78 Q 102 86 90 80 Z"
                fill="#fef08a"
                stroke="#f59e0b"
                strokeWidth="1.5"
                animate={{ rotate: [4, -6, 4] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                style={{ transformOrigin: '92px 74px' }}
              />
            </g>
          )}

          <ellipse cx="60" cy="108" rx="28" ry="5" fill="#000" opacity="0.18" />

          {/* Ekor bergradasi + ujung api menyala */}
          <motion.g
            animate={{ rotate: [-6, 8, -6] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            style={{ transformOrigin: '28px 86px' }}
          >
            <path d="M 24 88 Q 5 76 11 58 Q 18 52 24 64 Q 26 76 32 86 Z" fill={stage.shade} />
            <circle cx="15" cy="60" r="4.5" fill={`url(#flame-${uid})`} />
          </motion.g>

          {/* Telinga Lancip bergradasi */}
          <polygon points="27,48 24,19 47,35" fill={`url(#body-${uid})`} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="29,43 27,25 41,36" fill={stage.earInner} />
          <polygon points="93,48 96,19 73,35" fill={`url(#body-${uid})`} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="91,43 93,25 79,36" fill={stage.earInner} />

          {/* Kaki & Tangan dengan shading */}
          <ellipse cx="44" cy="100" rx="10" ry="5.5" fill={stage.shade} />
          <ellipse cx="76" cy="100" rx="10" ry="5.5" fill={stage.shade} />
          <ellipse cx="22" cy="78" rx="6.5" ry="9" fill={stage.shade} />
          <ellipse cx="98" cy="78" rx="6.5" ry="9" fill={stage.shade} />

          {/* Badan 3D Glossy */}
          <ellipse cx="60" cy="67" rx="38" ry="34" fill={`url(#body-${uid})`} />
          <ellipse cx="60" cy="79" rx="22" ry="16" fill={stage.earInner} opacity="0.7" />
          <ellipse cx="46" cy="46" rx="14" ry="6" transform="rotate(-14 46 46)" fill="#fff" opacity="0.38" />

          {/* Api Streak bergradasi di dada */}
          <path
            d="M 60 82 C 64.5 82, 66.5 88, 63 92.5 C 61 94.5, 59 94.5, 57 92.5 C 53.5 88, 55.5 82, 60 82 Z"
            fill={`url(#flame-${uid})`}
            stroke="#fff"
            strokeWidth="0.7"
          />

          {/* Mata Detail dengan refleksi ganda */}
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
              <circle cx="46" cy="62" r="6.8" fill={INK} />
              <circle cx="74" cy="62" r="6.8" fill={INK} />
              <circle cx="48.3" cy="59.4" r="2.5" fill="#fff" />
              <circle cx="76.3" cy="59.4" r="2.5" fill="#fff" />
              <circle cx="44" cy="64.8" r="1.2" fill="#fff" opacity="0.65" />
              <circle cx="72" cy="64.8" r="1.2" fill="#fff" opacity="0.65" />
            </g>
          )}

          <ellipse cx="35" cy="73" rx="6.8" ry="4.2" fill="#ff8fa3" opacity="0.65" />
          <ellipse cx="85" cy="73" rx="6.8" ry="4.2" fill="#ff8fa3" opacity="0.65" />
          <ellipse cx="60" cy="69" rx="3" ry="2.2" fill={INK} />
          {happy ? (
            <path d="M 52 72 Q 60 84 68 72 Z" fill="#8a3548" />
          ) : (
            <path d="M 52 73 Q 56 77 60 72 Q 64 77 68 73" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}

          {stage.wisps && (
            <>
              <motion.circle
                cx="16" cy="40" r="4.2" fill={`url(#flame-${uid})`}
                animate={{ y: [0, -6, 0], opacity: [0.6, 1, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
              />
              <motion.circle
                cx="104" cy="40" r="4.2" fill={`url(#flame-${uid})`}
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
