import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OUTFIT_MAP } from './outfitsCatalog.js';

const BUBBLES = ['Hehe~ 💖', 'Semangat! 🔥', 'Kangen!', 'Gemes bgt!', 'Api nyala! ✨', 'Sayang kalian!'];

function AuraLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  return (
    <g>
      <motion.circle
        cx="100" cy="112" r="76" fill="none" stroke={color} strokeWidth="2.5" strokeDasharray="8 6" opacity="0.55"
        animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
        style={{ transformOrigin: '100px 112px' }}
      />
      {style === 'rainbow' && (
        <path d="M 32 105 A 68 68 0 0 1 168 105" fill="none" stroke={color} strokeWidth="6" opacity="0.35" strokeLinecap="round" />
      )}
      {[
        [34, 62, 0], [166, 68, 0.4], [28, 138, 0.8], [172, 136, 1.2], [100, 26, 0.6],
      ].map(([x, y, d], i) => (
        <motion.g
          key={i}
          animate={{ y: [0, -7, 0], opacity: [0.5, 1, 0.5], scale: [0.9, 1.15, 0.9] }}
          transition={{ repeat: Infinity, duration: 2.2, delay: d }}
        >
          {style === 'hearts' || style === 'sakura' ? (
            <circle cx={x} cy={y} r="5.5" fill={i % 2 ? color : accent} />
          ) : style === 'spark' ? (
            <polygon points={`${x},${y - 7} ${x + 5},${y + 4} ${x - 4},${y}`} fill={color} />
          ) : (
            <circle cx={x} cy={y} r="4.5" fill={color} />
          )}
        </motion.g>
      ))}
    </g>
  );
}

function HatLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  if (style === 'crown') {
    return (
      <g transform="translate(100, 42)">
        <polygon points="-24,14 -28,-10 -10,2 0,-16 10,2 28,-10 24,14" fill={color} stroke="#fff" strokeWidth="1.5" />
        <circle cx="0" cy="-16" r="3.5" fill={accent} />
      </g>
    );
  }
  if (style === 'beanie') {
    return (
      <g transform="translate(100, 46)">
        <path d="M -30 12 C -28 -18, 28 -18, 30 12 Z" fill={color} />
        <rect x="-32" y="8" width="64" height="10" rx="5" fill={accent} />
        <circle cx="0" cy="-14" r="6" fill={accent} />
      </g>
    );
  }
  if (style === 'cap') {
    return (
      <g transform="translate(100, 48)">
        <path d="M -28 10 C -26 -14, 26 -14, 28 10 Z" fill={color} />
        <path d="M -28 8 L 38 10 C 38 15, 18 16, -28 12 Z" fill={accent} />
      </g>
    );
  }
  if (style === 'cat') {
    return (
      <g transform="translate(100, 48)">
        <polygon points="-28,12 -22,-14 -6,4" fill={color} stroke={accent} strokeWidth="2" />
        <polygon points="28,12 22,-14 6,4" fill={color} stroke={accent} strokeWidth="2" />
      </g>
    );
  }
  if (style === 'bow') {
    return (
      <g transform="translate(120, 50) rotate(14)">
        <polygon points="0,0 -16,-9 -16,9" fill={color} />
        <polygon points="0,0 16,-9 16,9" fill={color} />
        <circle cx="0" cy="0" r="4.5" fill={accent} />
      </g>
    );
  }
  if (style === 'chef') {
    return (
      <g transform="translate(100, 44)">
        <circle cx="-14" cy="-6" r="13" fill="#fff" />
        <circle cx="14" cy="-6" r="13" fill="#fff" />
        <circle cx="0" cy="-12" r="15" fill="#fff" />
        <rect x="-22" y="2" width="44" height="12" rx="3" fill={color} />
      </g>
    );
  }
  if (style === 'wizard') {
    return (
      <g transform="translate(100, 46)">
        <polygon points="-24,10 2,-28 24,10" fill={color} />
        <ellipse cx="0" cy="10" rx="34" ry="6" fill={accent} />
      </g>
    );
  }
  if (style === 'halo') {
    return <ellipse cx="100" cy="30" rx="26" ry="7" fill="none" stroke={color} strokeWidth="4.5" />;
  }
  // beret / cowboy fallback
  return (
    <g transform="translate(100, 46)">
      <ellipse cx="0" cy="4" rx="32" ry="9" fill={color} />
      <path d="M -20 4 C -18 -14, 18 -14, 20 4 Z" fill={accent} />
    </g>
  );
}

function FaceLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  if (style === 'shades') {
    return (
      <g transform="translate(100, 102)">
        <rect x="-32" y="-9" width="27" height="17" rx="5" fill="#18181b" stroke={color} strokeWidth="2.5" />
        <rect x="5" y="-9" width="27" height="17" rx="5" fill="#18181b" stroke={color} strokeWidth="2.5" />
        <line x1="-5" y1="-2" x2="5" y2="-2" stroke={color} strokeWidth="2.5" />
      </g>
    );
  }
  if (style === 'round' || style === 'star' || style === 'heart') {
    return (
      <g transform="translate(100, 102)">
        <circle cx="-18" cy="0" r="13" fill={accent} fillOpacity="0.25" stroke={color} strokeWidth="2.8" />
        <circle cx="18" cy="0" r="13" fill={accent} fillOpacity="0.25" stroke={color} strokeWidth="2.8" />
        <line x1="-5" y1="0" x2="5" y2="0" stroke={color} strokeWidth="2.5" />
      </g>
    );
  }
  if (style === 'blush') {
    return (
      <g transform="translate(100, 114)">
        <ellipse cx="-26" cy="0" rx="9" ry="5" fill={color} opacity="0.7" />
        <ellipse cx="26" cy="0" rx="9" ry="5" fill={color} opacity="0.7" />
      </g>
    );
  }
  if (style === 'mustache') {
    return (
      <path d="M 80 120 Q 90 112 100 119 Q 110 112 120 120 Q 110 125 100 121 Q 90 125 80 120 Z" fill={color} />
    );
  }
  if (style === 'monocle') {
    return (
      <g transform="translate(118, 102)">
        <circle cx="0" cy="0" r="13" fill={accent} fillOpacity="0.2" stroke={color} strokeWidth="2.5" />
        <line x1="12" y1="5" x2="15" y2="26" stroke={color} strokeWidth="1.5" />
      </g>
    );
  }
  if (style === 'mask') {
    return (
      <g transform="translate(100, 102)">
        <rect x="-32" y="-10" width="64" height="20" rx="10" fill={color} />
        <path d="M -22 0 Q -16 4 -10 0 M 10 0 Q 16 4 22 0" stroke={accent} strokeWidth="2" fill="none" />
      </g>
    );
  }
  // bandaid
  return (
    <g transform="translate(124, 112) rotate(-18)">
      <rect x="-9" y="-4" width="18" height="8" rx="3" fill={color} stroke={accent} strokeWidth="1" />
    </g>
  );
}

function BodyLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  if (style === 'scarf') {
    return (
      <g transform="translate(100, 146)">
        <rect x="-34" y="-6" width="68" height="13" rx="6" fill={color} />
        <rect x="10" y="4" width="14" height="22" rx="5" fill={accent} />
      </g>
    );
  }
  if (style === 'bowtie') {
    return (
      <g transform="translate(100, 146)">
        <polygon points="0,0 -15,-8 -15,8" fill={color} />
        <polygon points="0,0 15,-8 15,8" fill={color} />
        <circle cx="0" cy="0" r="4" fill={accent} />
      </g>
    );
  }
  if (style === 'tie') {
    return (
      <g transform="translate(100, 144)">
        <polygon points="-5,0 5,0 8,20 0,28 -8,20" fill={color} />
      </g>
    );
  }
  if (style === 'necklace') {
    return (
      <g transform="translate(100, 145)">
        <path d="M -28 -4 Q 0 12 28 -4" fill="none" stroke={accent} strokeWidth="2.5" />
        <circle cx="0" cy="8" r="6" fill={color} />
      </g>
    );
  }
  return (
    <g transform="translate(100, 152)">
      <path d="M -38 -8 Q 0 6 38 -8 L 32 18 Q 0 24 -32 18 Z" fill={color} opacity="0.9" />
      <line x1="0" y1="-2" x2="0" y2="18" stroke={accent} strokeWidth="2" />
    </g>
  );
}

function HandLayer({ item }) {
  if (!item) return null;
  const { style, color, accent } = item;
  if (style === 'wand') {
    return (
      <g transform="translate(158, 128) rotate(18)">
        <rect x="-2" y="-20" width="4" height="38" rx="2" fill={accent} />
        <polygon points="0,-32 4,-22 14,-22 6,-16 9,-6 0,-12 -9,-6 -6,-16 -14,-22 -4,-22" fill={color} />
      </g>
    );
  }
  if (style === 'boba') {
    return (
      <g transform="translate(158, 128)">
        <rect x="-8" y="-10" width="16" height="22" rx="3" fill={accent} stroke={color} strokeWidth="2" />
        <rect x="-9" y="-12" width="18" height="4" rx="2" fill={color} />
        <line x1="2" y1="-20" x2="0" y2="-10" stroke="#333" strokeWidth="2.5" />
      </g>
    );
  }
  if (style === 'balloon') {
    return (
      <g transform="translate(160, 102)">
        <line x1="0" y1="12" x2="-8" y2="38" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="0" cy="0" rx="12" ry="15" fill={color} />
        <circle cx="-4" cy="-5" r="3" fill={accent} opacity="0.7" />
      </g>
    );
  }
  return (
    <g transform="translate(158, 128)">
      <circle cx="0" cy="0" r="10" fill={color} stroke={accent} strokeWidth="2" />
    </g>
  );
}

export default function InteractivePet({ equipped = {}, level = 1, streakDays = 0, onTap }) {
  const [happy, setHappy] = useState(false);
  const [blink, setBlink] = useState(false);
  const [bubble, setBubble] = useState('');
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3600);
    return () => clearInterval(t);
  }, []);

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

  // Warna api pet ikut level evolusi
  const bodyColor = streakDays >= 30 ? '#f59e0b' : level >= 5 ? '#fb7185' : '#fbbf24';
  const bodyHighlight = streakDays >= 30 ? '#fef08a' : level >= 5 ? '#fecdd3' : '#fef3c7';

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Bubble reaksi lucu */}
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

      {/* Partikel hati saat di-tap */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-20">
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            initial={{ opacity: 1, y: 0, x: h.x, scale: 0.7 }}
            animate={{ opacity: 0, y: -70, scale: 1.3 }}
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
        animate={
          happy
            ? { y: [0, -18, 0, -8, 0], scaleY: [1, 1.08, 0.94, 1.04, 1] }
            : { y: [0, -5, 0], scaleY: [1, 1.03, 1] }
        }
        transition={happy ? { duration: 0.55 } : { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
        className="cursor-pointer focus:outline-none"
      >
        <svg viewBox="0 0 200 200" className="w-44 h-44 sm:w-48 sm:h-48 drop-shadow-xl overflow-visible">
          <defs>
            <radialGradient id="petBodyGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor={bodyHighlight} />
              <stop offset="55%" stopColor={bodyColor} />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
          </defs>

          {/* Aura di belakang pet */}
          <AuraLayer item={auraItem} />

          {/* Bayangan di lantai */}
          <ellipse cx="100" cy="176" rx="38" ry="8" fill="rgba(0,0,0,0.22)" />

          {/* Kaki & tangan kecil */}
          <path d="M 80 164 L 76 175 M 120 164 L 124 175" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
          <path d="M 55 122 Q 42 130 48 140 M 145 122 Q 158 130 152 140" fill="none" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />

          {/* Badan Pet berbentuk api lucu ala Nookly */}
          <path
            d="M 100 44 C 118 44, 128 66, 134 72 C 142 62, 148 74, 146 96 C 150 132, 134 166, 100 166 C 66 166, 50 132, 54 96 C 52 72, 66 56, 76 66 C 82 52, 90 44, 100 44 Z"
            fill="url(#petBodyGrad)"
          />

          {/* Mata & ekspresi */}
          {happy ? (
            <g stroke="#27272a" strokeWidth="3.5" fill="none" strokeLinecap="round">
              <path d="M 74 104 Q 82 96 90 104" />
              <path d="M 110 104 Q 118 96 126 104" />
            </g>
          ) : blink ? (
            <g stroke="#27272a" strokeWidth="3.2" strokeLinecap="round">
              <line x1="74" y1="103" x2="90" y2="103" />
              <line x1="110" y1="103" x2="126" y2="103" />
            </g>
          ) : (
            <g>
              <circle cx="82" cy="102" r="9.5" fill="#fff" />
              <circle cx="118" cy="102" r="9.5" fill="#fff" />
              <circle cx="83" cy="102" r="6" fill="#18181b" />
              <circle cx="119" cy="102" r="6" fill="#18181b" />
              <circle cx="85" cy="99" r="2.2" fill="#fff" />
              <circle cx="121" cy="99" r="2.2" fill="#fff" />
            </g>
          )}

          {/* Mulut imut */}
          <path
            d={happy ? 'M 91 120 Q 100 132 109 120 Z' : 'M 92 121 Q 100 128 108 121'}
            fill={happy ? '#be123c' : 'none'}
            stroke="#27272a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Layer Outfit: Baju, Wajah, Kepala, Tangan */}
          <BodyLayer item={bodyItem} />
          <FaceLayer item={faceItem} />
          <HatLayer item={hatItem} />
          <HandLayer item={handItem} />
        </svg>
      </motion.button>
    </div>
  );
}
