import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OUTFIT_MAP } from './outfitsCatalog.js';
import { AuraFrontLayer, AuraLayer } from './petLayersAura.jsx';
import { BackHatLayer, HatLayer } from './petLayersHead.jsx';
import { FaceLayer } from './petLayersFace.jsx';
import { BackBodyLayer, BodyLayer } from './petLayersBody.jsx';
import { HandLayer } from './petLayersHand.jsx';

export { AuraLayer, HatLayer, FaceLayer, BodyLayer, HandLayer };

const INK = '#3b2531';
const BUBBLES = [
  'Hehe~ 💖',
  'Semangat! 🔥',
  'Kangen!',
  'Keren gak? ⚡',
  'Api nyala! ✨',
  'Salto dulu! 🤸',
];

const FULL_HELM_STYLES = new Set(['cyber_helm', 'dark_hood', 'samurai_kabuto', 'knight_helm']);
const EYE_REPLACE_STYLES = new Set(['crimson_eye', 'void_eye']);
const WING_AURA_STYLES = new Set(['angel_wings', 'dragon_wings']);

function getIconViewBox(item) {
  if (item.slot === 'hat') {
    if (item.style === 'astronaut_helm') return '12 12 96 96';
    if (item.style === 'headphones') return '10 18 100 68';
    if (['hair_hime', 'hair_twintail_long', 'hair_wolfcut', 'hair_braid', 'dark_hood'].includes(item.style)) {
      return '-4 8 128 106';
    }
    if (['hair_super', 'hair_sorcerer', 'hair_samurai', 'samurai_kabuto'].includes(item.style)) {
      return '8 -4 104 82';
    }
    if (['hair_pigtail', 'hair_bob', 'hair_shonen_flame', 'hair_curtain', 'hair_emo_sweep', 'ninja_band', 'ushanka'].includes(item.style)) {
      return '8 12 104 78';
    }
    if (item.style === 'straw_hat') return '14 8 92 48';
    return '22 2 76 52';
  }
  if (item.slot === 'face') {
    if (item.style === 'kitsune_mask') return '28 36 64 54';
    if (['oni_mask', 'tech_mask'].includes(item.style)) return '26 56 68 42';
    if (item.style === 'curse_mark') return '24 36 72 52';
    return '22 44 76 44';
  }
  if (item.slot === 'body') {
    if (item.style === 'vampire_coat') return '6 48 108 70';
    if (['cloud_cloak', 'cape', 'trench_hunter'].includes(item.style)) return '10 66 100 54';
    return '18 78 84 40';
  }
  if (item.slot === 'hand') {
    if (item.style === 'double_saber') return '76 34 60 76';
    if (['katana', 'buster_sword', 'flame_blade', 'frost_blade', 'scythe', 'trident', 'electric_guitar'].includes(item.style)) {
      return '72 34 62 68';
    }
    if (item.style === 'balloon') return '86 38 38 52';
    if (item.style === 'skateboard') return '80 62 46 42';
    return '80 42 48 56';
  }
  // aura
  return '-10 -8 140 138';
}

/** Preview icon SVG statis (tanpa loop animasi agar scroll toko 1.440 outfit mulus 60fps) */
export function OutfitIcon({ item, size = 40 }) {
  if (!item) return null;
  const viewBox = getIconViewBox(item);
  return (
    <svg viewBox={viewBox} width={size} height={size} className="shrink-0 overflow-visible">
      {item.slot === 'hat' && (
        <>
          <BackHatLayer item={item} />
          <HatLayer item={item} />
        </>
      )}
      {item.slot === 'face' && <FaceLayer item={item} />}
      {item.slot === 'body' && (
        <>
          <BackBodyLayer item={item} />
          <BodyLayer item={item} />
        </>
      )}
      {item.slot === 'hand' && <HandLayer item={item} />}
      {item.slot === 'aura' && <AuraLayer item={item} animated={false} />}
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
  const hideEars = hatItem && FULL_HELM_STYLES.has(hatItem.style);
  const hideEyeFace = faceItem && EYE_REPLACE_STYLES.has(faceItem.style) && (blink || happy);
  const showStageWings = stage.wings && !(auraItem && WING_AURA_STYLES.has(auraItem.style));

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
    <div className="relative flex flex-col items-center justify-center select-none py-1">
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

          {/* 1. Aura beranimasi belakang */}
          <AuraLayer item={auraItem} animated />

          {/* 2. Layer belakang jubah & rambut panjang (efek 2.5D) */}
          <BackBodyLayer item={bodyItem} />
          <BackHatLayer item={hatItem} />

          {/* 3. Sayap Mythic bawaan (otomatis disembunyikan jika pakai aura sayap) */}
          {showStageWings && (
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

          {/* Telinga Lancip bergradasi (rapi terselip saat pakai helm penuh) */}
          {!hideEars && (
            <>
              <polygon points="27,48 24,19 47,35" fill={`url(#body-${uid})`} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="29,43 27,25 41,36" fill={stage.earInner} />
              <polygon points="93,48 96,19 73,35" fill={`url(#body-${uid})`} stroke={stage.shade} strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="91,43 93,25 79,36" fill={stage.earInner} />
            </>
          )}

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

          {/* 4. Layer depan outfit */}
          <BodyLayer item={bodyItem} />
          {!hideEyeFace && <FaceLayer item={faceItem} />}
          <HatLayer item={hatItem} />
          <HandLayer item={handItem} />

          {/* 5. Partikel aura depan tipis (bara api / petir / sakura) */}
          <AuraFrontLayer item={auraItem} animated />
        </svg>
      </motion.button>
    </div>
  );
}

