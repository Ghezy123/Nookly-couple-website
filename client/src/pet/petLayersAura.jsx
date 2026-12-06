import { motion } from 'framer-motion';

function AnimG({ animated, animate, transition, style, children, ...rest }) {
  if (!animated) return <g {...rest}>{children}</g>;
  return (
    <motion.g animate={animate} transition={transition} style={style} {...rest}>
      {children}
    </motion.g>
  );
}

/**
 * Layer Aura di BELAKANG tubuh Nooki (22 jenis unik dengan animasi berbeda).
 * Saat `animated={false}` (untuk thumbnail toko), render murni statis agar scroll 60fps.
 */
export function AuraLayer({ item, animated = true }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#ffffff', accent, glow = color } = item;

  switch (style) {
    case 'inferno': {
      const flames = [
        { x: 22, y: 94, s: 1.0, d: 0, h: 48 },
        { x: 35, y: 98, s: 1.15, d: 0.22, h: 62 },
        { x: 48, y: 100, s: 1.2, d: 0.45, h: 74 },
        { x: 60, y: 100, s: 1.3, d: 0.12, h: 82 },
        { x: 72, y: 100, s: 1.2, d: 0.35, h: 72 },
        { x: 85, y: 98, s: 1.12, d: 0.18, h: 60 },
        { x: 98, y: 94, s: 0.98, d: 0.5, h: 46 },
      ];
      return (
        <g>
          {/* Glow dasar membara */}
          <AnimG
            animated={animated}
            animate={{ scale: [0.96, 1.08, 0.98], opacity: [0.22, 0.38, 0.22] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 66px' }}
          >
            <circle cx="60" cy="66" r="54" fill={glow} opacity="0.26" />
          </AnimG>
          {/* Lidah api berkobar */}
          {flames.map((f, i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{
                scaleY: [0.86, 1.16, 0.92, 1.12, 0.86],
                scaleX: [1.04, 0.9, 1.06, 0.94, 1.04],
                skewX: i % 2 ? [-4, 5, -3, 4, -4] : [4, -5, 3, -4, 4],
              }}
              transition={{ repeat: Infinity, duration: 0.95 + (i % 3) * 0.18, delay: f.d, ease: 'easeInOut' }}
              style={{ transformOrigin: `${f.x}px ${f.y}px` }}
            >
              <path
                d={`M ${f.x - 13 * f.s} ${f.y} Q ${f.x - 16 * f.s} ${f.y - f.h * 0.48} ${f.x - 3} ${f.y - f.h * 0.8} Q ${f.x + 2} ${f.y - f.h} ${f.x + 4} ${f.y - f.h} Q ${f.x + 15 * f.s} ${f.y - f.h * 0.55} ${f.x + 13 * f.s} ${f.y} Z`}
                fill={dark}
                opacity="0.72"
              />
              <path
                d={`M ${f.x - 9 * f.s} ${f.y} Q ${f.x - 10 * f.s} ${f.y - f.h * 0.45} ${f.x + 1} ${f.y - f.h * 0.85} Q ${f.x + 10 * f.s} ${f.y - f.h * 0.45} ${f.x + 9 * f.s} ${f.y} Z`}
                fill={color}
                opacity="0.9"
              />
              <path
                d={`M ${f.x - 4.5 * f.s} ${f.y} Q ${f.x - 5} ${f.y - f.h * 0.35} ${f.x} ${f.y - f.h * 0.58} Q ${f.x + 5} ${f.y - f.h * 0.35} ${f.x + 4.5 * f.s} ${f.y} Z`}
                fill="#fef08a"
                opacity="0.88"
              />
            </AnimG>
          ))}
          {/* Cincin api bawah */}
          <ellipse cx="60" cy="106" rx="44" ry="8" fill="none" stroke={glow} strokeWidth="3.2" opacity="0.75" />
          <ellipse cx="60" cy="106" rx="34" ry="5" fill="none" stroke="#fef08a" strokeWidth="1.6" opacity="0.85" />
          {/* Percikan bara naik */}
          {[[14, 78, 0], [106, 72, 0.35], [26, 46, 0.6], [96, 48, 0.9], [46, 22, 0.2], [78, 24, 0.7]].map(([x, y, d], i) => (
            <AnimG
              key={`e${i}`}
              animated={animated}
              animate={{ y: [8, -22], x: [0, i % 2 ? 5 : -5, 0], opacity: [0, 1, 0], scale: [0.6, 1.2, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.3 + (i % 2) * 0.4, delay: d, ease: 'easeOut' }}
            >
              <circle cx={x} cy={y} r={i % 2 ? 2.4 : 1.7} fill={i % 2 ? '#fef08a' : light} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'bluefire': {
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ scale: [0.95, 1.06, 0.95], opacity: [0.22, 0.42, 0.22] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="52" fill={color} opacity="0.22" />
          </AnimG>
          {/* Twin cold-plasma flame spirals */}
          {[
            'M 18 100 C 0 78, 8 42, 24 22 C 20 42, 28 52, 30 34 C 38 56, 32 84, 42 102 Z',
            'M 102 100 C 120 78, 112 42, 96 22 C 100 42, 92 52, 90 34 C 82 56, 88 84, 78 102 Z',
            'M 40 94 C 36 52, 50 18, 60 2 C 70 18, 84 52, 80 94 Z',
          ].map((dPath, i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scaleY: [0.9, 1.12, 0.94, 1.09, 0.9], y: [2, -4, 1, -3, 2] }}
              transition={{ repeat: Infinity, duration: 1.15 + i * 0.2, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 98px' }}
            >
              <path d={dPath} fill={i === 2 ? dark : color} opacity={i === 2 ? 0.55 : 0.85} />
            </AnimG>
          ))}
          {[
            'M 21 98 C 10 80, 14 54, 24 38 C 28 58, 28 80, 34 98 Z',
            'M 99 98 C 110 80, 106 54, 96 38 C 92 58, 92 80, 86 98 Z',
          ].map((dPath, i) => (
            <AnimG
              key={`in${i}`}
              animated={animated}
              animate={{ scaleY: [0.85, 1.16, 0.9], opacity: [0.65, 1, 0.65] }}
              transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.25, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 96px' }}
            >
              <path d={dPath} fill={light} />
            </AnimG>
          ))}
          {[[14, 52, 0], [106, 54, 0.4], [32, 18, 0.7], [88, 18, 0.2], [60, 8, 0.55]].map(([x, y, d], i) => (
            <AnimG
              key={`w${i}`}
              animated={animated}
              animate={{ y: [6, -16], opacity: [0, 0.95, 0], scale: [0.6, 1.25, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.4, delay: d }}
            >
              <path d={`M ${x} ${y - 6} Q ${x + 4} ${y} ${x} ${y + 4} Q ${x - 4} ${y} ${x} ${y - 6} Z`} fill={i % 2 ? '#fff' : light} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'super_surge': {
      // DBZ-style jagged spiky energy ki aura bursting upward + lightning sparks
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ scaleY: [0.94, 1.1, 0.96, 1.07, 0.94], scaleX: [0.96, 1.05, 0.97, 1.03, 0.96] }}
            transition={{ repeat: Infinity, duration: 0.48, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 104px' }}
          >
            <polygon
              points="14,104 4,76 16,66 6,40 24,36 22,12 42,22 54,-4 66,18 82,0 84,26 108,18 98,46 116,52 104,78 114,96 102,106"
              fill={color}
              opacity="0.48"
              stroke={light}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="22,104 14,80 24,70 18,48 32,44 32,22 48,30 60,6 70,28 86,16 86,40 102,36 94,62 106,72 96,104"
              fill={light}
              opacity="0.52"
            />
          </AnimG>
          {/* Garis angin naik */}
          {[[18, 90, 0], [102, 86, 0.15], [30, 56, 0.3], [92, 54, 0.45]].map(([x, y, d], i) => (
            <AnimG
              key={`st${i}`}
              animated={animated}
              animate={{ y: [10, -34], opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 0.65, delay: d, ease: 'easeOut' }}
            >
              <line x1={x} y1={y} x2={x} y2={y - 16} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            </AnimG>
          ))}
          {/* Kilat ki melompat */}
          {[
            { pts: '14,72 22,58 17,56 26,40', d: 0 },
            { pts: '106,70 98,54 103,52 94,36', d: 0.24 },
            { pts: '40,14 48,6 46,12 56,2', d: 0.42 },
          ].map((b, i) => (
            <AnimG
              key={`bolt${i}`}
              animated={animated}
              animate={{ opacity: [0, 1, 0, 0.9, 0] }}
              transition={{ repeat: Infinity, duration: 0.75, delay: b.d }}
            >
              <polyline points={b.pts} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={b.pts} fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            </AnimG>
          ))}
          {/* Shockwave dasar */}
          <ellipse cx="60" cy="107" rx="46" ry="7.5" fill="none" stroke={light} strokeWidth="2.4" opacity="0.8" />
        </g>
      );
    }

    case 'spark': {
      const bolts = [
        'M 12 42 L 24 48 L 17 58 L 28 66',
        'M 108 38 L 96 46 L 104 56 L 92 65',
        'M 42 6 L 47 18 L 41 21 L 48 31',
        'M 78 6 L 73 19 L 80 22 L 72 32',
        'M 16 94 L 26 84 L 21 79 L 31 72',
        'M 104 94 L 94 84 L 99 79 L 89 72',
      ];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="53" fill="none" stroke={color} strokeWidth="2.4" strokeDasharray="10 6 3 6" opacity="0.7" />
          </AnimG>
          <AnimG
            animated={animated}
            animate={{ scale: [0.96, 1.06, 0.98], opacity: [0.16, 0.34, 0.16] }}
            transition={{ repeat: Infinity, duration: 0.55 }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="49" fill={glow} />
          </AnimG>
          {bolts.map((dPath, i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ opacity: [0.1, 1, 0.15, 0.95, 0.1], scale: [0.94, 1.08, 0.96] }}
              transition={{ repeat: Infinity, duration: 0.65 + (i % 3) * 0.14, delay: i * 0.12 }}
              style={{ transformOrigin: '60px 64px' }}
            >
              <path d={dPath} fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
              <path d={dPath} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'domain_void': {
      // JJK-inspired infinite void dark eclipse & distorting gravity rings
      return (
        <g>
          {/* Lubang hitam belakang */}
          <circle cx="60" cy="64" r="54" fill="#070710" opacity="0.88" />
          {/* Cincin luar neon berdenyut */}
          <AnimG
            animated={animated}
            animate={{ scale: [0.97, 1.04, 0.97], opacity: [0.75, 1, 0.75] }}
            transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="54" fill="none" stroke={color} strokeWidth="4" />
            <circle cx="60" cy="64" r="51.5" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.9" />
          </AnimG>
          {/* Cincin elips gravitasi berputar berlawanan */}
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 7, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <ellipse cx="60" cy="64" rx="57" ry="22" fill="none" stroke={light} strokeWidth="1.8" strokeDasharray="16 8 4 8" opacity="0.85" />
            <circle cx="117" cy="64" r="3" fill="#fff" />
            <circle cx="3" cy="64" r="2.5" fill={color} />
          </AnimG>
          <AnimG
            animated={animated}
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <ellipse cx="60" cy="64" rx="55" ry="24" transform="rotate(55 60 64)" fill="none" stroke={color} strokeWidth="1.6" strokeDasharray="12 10" opacity="0.8" />
            <ellipse cx="60" cy="64" rx="55" ry="24" transform="rotate(-55 60 64)" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.55" />
          </AnimG>
          {/* Bintang dimensi */}
          {[[20, 26], [100, 30], [18, 96], [102, 94], [60, 14], [12, 60], [108, 66]].map(([x, y], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.3, 0.7] }}
              transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.25 }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <circle cx={x} cy={y} r={i % 2 ? 2 : 1.3} fill={i % 2 ? '#fff' : light} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'shadow_arise': {
      // Solo Leveling inspired dark monarch rising smoke + neon edges
      const wisps = [
        'M 12 106 Q -2 76 16 48 Q 8 28 24 14 Q 24 38 34 46 Q 28 74 38 106 Z',
        'M 108 106 Q 122 76 104 48 Q 112 28 96 14 Q 96 38 86 46 Q 92 74 82 106 Z',
        'M 34 106 Q 26 62 46 28 Q 52 8 60 -2 Q 68 8 74 28 Q 94 62 86 106 Z',
      ];
      return (
        <g>
          <ellipse cx="60" cy="107" rx="50" ry="9" fill="#09090f" stroke={color} strokeWidth="2.2" />
          {wisps.map((dPath, i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scaleY: [0.92, 1.1, 0.95], skewX: i === 0 ? [-3, 4, -3] : i === 1 ? [3, -4, 3] : [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 1.9 + i * 0.25, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 106px' }}
            >
              <path d={dPath} fill="#090912" stroke={color} strokeWidth="2.6" strokeLinejoin="round" opacity="0.92" />
              <path d={dPath} fill="none" stroke={light} strokeWidth="0.9" opacity="0.7" />
            </AnimG>
          ))}
          {/* Mata bayangan kecil melayang */}
          {[[14, 42, 0], [106, 40, 0.6], [22, 78, 1.1], [98, 76, 0.3]].map(([x, y, d], i) => (
            <AnimG
              key={`sw${i}`}
              animated={animated}
              animate={{ y: [0, -9, 0], opacity: [0.45, 1, 0.45] }}
              transition={{ repeat: Infinity, duration: 2.1, delay: d }}
            >
              <circle cx={x} cy={y} r="4" fill="#090912" stroke={color} strokeWidth="1.2" />
              <ellipse cx={x} cy={y} rx="2" ry="1.1" fill={light} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'blood_moon': {
      return (
        <g>
          {/* Corona gerhana */}
          <AnimG
            animated={animated}
            animate={{ scale: [0.97, 1.05, 0.97], opacity: [0.6, 0.95, 0.6] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 54px' }}
          >
            <circle cx="60" cy="54" r="49" fill={glow} opacity="0.28" />
            <circle cx="60" cy="54" r="44" fill={color} opacity="0.92" />
          </AnimG>
          {/* Bayangan gerhana di tengah bulan */}
          <circle cx="65" cy="57" r="39" fill="#120914" opacity="0.92" />
          {/* Cincin kabut */}
          <ellipse cx="60" cy="96" rx="52" ry="11" fill={color} opacity="0.22" />
          {/* Kelelawar kecil terbang */}
          {[[18, 28, 0], [100, 22, 0.4], [14, 66, 0.8], [106, 62, 1.2]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ y: [0, -7, 0], scaleY: [1, 0.6, 1] }}
              transition={{ repeat: Infinity, duration: 1.1 + (i % 2) * 0.3, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path
                d={`M ${x} ${y} Q ${x - 4} ${y - 5} ${x - 8} ${y - 1} Q ${x - 4} ${y + 1} ${x} ${y + 2.5} Q ${x + 4} ${y + 1} ${x + 8} ${y - 1} Q ${x + 4} ${y - 5} ${x} ${y} Z`}
                fill="#120914"
                stroke={light}
                strokeWidth="0.6"
              />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'angel_wings': {
      const renderWing = (flip) => (
        <g transform={flip ? 'translate(120, 0) scale(-1, 1)' : undefined}>
          {/* Lapisan luar bulu panjang */}
          <path
            d="M 32 62 C 10 38, -10 26, -6 46 C -2 54, 8 56, -4 62 C 0 70, 12 70, 2 76 C 8 84, 20 82, 14 88 C 22 92, 32 84, 36 74 Z"
            fill={light}
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Lapisan tengah */}
          <path
            d="M 33 65 C 16 48, 2 40, 4 53 C 8 59, 16 61, 8 66 C 12 73, 22 72, 18 78 C 24 81, 32 76, 35 71 Z"
            fill={accent}
            stroke={color}
            strokeWidth="1.1"
            opacity="0.92"
          />
          {/* Detail garis bulu */}
          <path d="M 28 60 Q 10 46 0 42 M 26 66 Q 12 60 2 62 M 26 72 Q 16 72 9 75" fill="none" stroke={color} strokeWidth="1" opacity="0.65" strokeLinecap="round" />
        </g>
      );
      return (
        <g>
          <circle cx="60" cy="60" r="46" fill={light} opacity="0.16" />
          <AnimG
            animated={animated}
            animate={{ rotate: [-7, 9, -7] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
            style={{ transformOrigin: '34px 66px' }}
          >
            {renderWing(false)}
          </AnimG>
          <AnimG
            animated={animated}
            animate={{ rotate: [7, -9, 7] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
            style={{ transformOrigin: '86px 66px' }}
          >
            {renderWing(true)}
          </AnimG>
          {/* Bulu jatuh berkilau */}
          {[[16, 20, 0], [104, 24, 0.7], [26, 98, 1.3], [96, 96, 0.4]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ y: [-6, 12], x: [0, i % 2 ? -5 : 5, 0], rotate: [-15, 20, -15], opacity: [0, 0.95, 0] }}
              transition={{ repeat: Infinity, duration: 2.8, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <ellipse cx={x} cy={y} rx="2.2" ry="5.5" fill={light} stroke={color} strokeWidth="0.7" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'dragon_wings': {
      const renderWing = (flip) => (
        <g transform={flip ? 'translate(120, 0) scale(-1, 1)' : undefined}>
          {/* Membran sayap naga */}
          <path
            d="M 32 62 L 6 24 L -10 46 Q 2 52 -4 68 Q 8 66 8 82 Q 20 74 26 86 L 36 74 Z"
            fill={dark}
            stroke="#0f172a"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Inner glow membran */}
          <path
            d="M 29 64 L 8 34 L -3 49 Q 6 54 2 65 Q 11 65 11 76 Q 20 71 25 80 Z"
            fill={color}
            opacity="0.78"
          />
          {/* Tulang sayap + duri atas */}
          <path d="M 32 62 L 6 24 L 1 18 M 6 24 L -4 68 M 14 40 L 8 82" fill="none" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="6,24 2,16 11,22" fill={light} />
        </g>
      );
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ rotate: [-9, 8, -9], scale: [0.98, 1.04, 0.98] }}
            transition={{ repeat: Infinity, duration: 1.65, ease: 'easeInOut' }}
            style={{ transformOrigin: '34px 66px' }}
          >
            {renderWing(false)}
          </AnimG>
          <AnimG
            animated={animated}
            animate={{ rotate: [9, -8, 9], scale: [0.98, 1.04, 0.98] }}
            transition={{ repeat: Infinity, duration: 1.65, ease: 'easeInOut' }}
            style={{ transformOrigin: '86px 66px' }}
          >
            {renderWing(true)}
          </AnimG>
          {[[14, 88, 0], [106, 86, 0.45], [60, 10, 0.8]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ y: [6, -14], opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 1.4, delay: d }}
            >
              <polygon points={`${x},${y - 4} ${x + 2.5},${y} ${x},${y + 4} ${x - 2.5},${y}`} fill={glow} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'floating_swords': {
      // 6 spirit blades orbiting in halo formation
      const angles = [-65, -38, -14, 14, 38, 65];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="49" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
          </AnimG>
          {angles.map((ang, i) => (
            <g key={ang} transform={`translate(60, 66) rotate(${ang})`}>
              <AnimG
                animated={animated}
                animate={{ y: [0, -5, 0], opacity: [0.85, 1, 0.85] }}
                transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.22, ease: 'easeInOut' }}
              >
                {/* Portal ripple */}
                <ellipse cx="0" cy="-42" rx="7" ry="2.6" fill={glow} opacity="0.4" stroke={light} strokeWidth="0.9" />
                {/* Pedang energi */}
                <polygon points="-2.2,-42 -2.2,-59 0,-66 2.2,-59 2.2,-42" fill={light} stroke={color} strokeWidth="0.9" strokeLinejoin="round" />
                <line x1="0" y1="-61" x2="0" y2="-43" stroke="#fff" strokeWidth="0.8" />
                <rect x="-5" y="-42" width="10" height="2.4" rx="1" fill={accent} stroke={dark} strokeWidth="0.6" />
                <rect x="-1.2" y="-39.6" width="2.4" height="5" fill={dark} />
              </AnimG>
            </g>
          ))}
        </g>
      );
    }

    case 'magic_circle': {
      return (
        <g>
          <circle cx="60" cy="64" r="54" fill={color} opacity="0.1" />
          {/* Cincin luar + rune dots */}
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="55" fill="none" stroke={color} strokeWidth="2.4" opacity="0.88" />
            <circle cx="60" cy="64" r="50" fill="none" stroke={light} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.85" />
            <polygon points="60,11 106,90 14,90" fill="none" stroke={color} strokeWidth="1.7" opacity="0.78" />
            <polygon points="60,117 106,38 14,38" fill="none" stroke={accent} strokeWidth="1.7" opacity="0.78" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 60 + Math.cos(rad) * 52.5;
              const cy = 64 + Math.sin(rad) * 52.5;
              return <circle key={deg} cx={cx} cy={cy} r="3.4" fill={light} stroke={color} strokeWidth="1" />;
            })}
          </AnimG>
          {/* Cincin dalam berlawanan */}
          <AnimG
            animated={animated}
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <rect x="27" y="31" width="66" height="66" fill="none" stroke={light} strokeWidth="1.1" opacity="0.6" />
            <rect x="27" y="31" width="66" height="66" transform="rotate(45 60 64)" fill="none" stroke={color} strokeWidth="1.1" opacity="0.6" />
          </AnimG>
        </g>
      );
    }

    case 'frost_shards': {
      const shards = [0, 60, 120, 180, 240, 300];
      return (
        <g>
          <polygon
            points="60,8 108,36 108,92 60,120 12,92 12,36"
            fill={light}
            fillOpacity="0.12"
            stroke={color}
            strokeWidth="1.6"
            strokeDasharray="8 5"
          />
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            {shards.map((deg, i) => (
              <g key={deg} transform={`translate(60, 64) rotate(${deg}) translate(0, -52)`}>
                <polygon points="0,-9 4.5,0 0,9 -4.5,0" fill={i % 2 ? light : color} stroke="#fff" strokeWidth="0.9" />
                <line x1="0" y1="-8" x2="0" y2="8" stroke="#fff" strokeWidth="0.9" opacity="0.8" />
              </g>
            ))}
          </AnimG>
          {[[16, 28, 0], [104, 34, 0.5], [14, 88, 1.0], [105, 86, 1.5]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scale: [0.7, 1.25, 0.7], opacity: [0.45, 1, 0.45], rotate: [0, 45, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y - 5} L ${x} ${y + 5} M ${x - 5} ${y} L ${x + 5} ${y} M ${x - 3.5} ${y - 3.5} L ${x + 3.5} ${y + 3.5} M ${x + 3.5} ${y - 3.5} L ${x - 3.5} ${y + 3.5}`} stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'cyber_hud': {
      return (
        <g>
          {/* Outer segmented HUD reticle */}
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="54" fill="none" stroke={color} strokeWidth="2.8" strokeDasharray="24 10 6 10" opacity="0.88" />
            <circle cx="60" cy="64" r="47" fill="none" stroke={light} strokeWidth="1.2" strokeDasharray="3 5" opacity="0.7" />
          </AnimG>
          {/* 4 corner scanner brackets */}
          <AnimG
            animated={animated}
            animate={{ scale: [0.97, 1.04, 0.97] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <path d="M 10 26 L 10 12 L 24 12" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="square" />
            <path d="M 96 12 L 110 12 L 110 26" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="square" />
            <path d="M 10 100 L 10 114 L 24 114" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="square" />
            <path d="M 96 114 L 110 114 L 110 100" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="square" />
          </AnimG>
          {/* Garis scan laser naik-turun */}
          <AnimG
            animated={animated}
            animate={{ y: [-40, 40, -40], opacity: [0.25, 0.75, 0.25] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
          >
            <line x1="12" y1="64" x2="108" y2="64" stroke={light} strokeWidth="2" opacity="0.65" />
          </AnimG>
          {/* Data bits */}
          <rect x="6" y="54" width="6" height="3" fill={color} opacity="0.85" />
          <rect x="6" y="60" width="9" height="2" fill={light} opacity="0.75" />
          <rect x="108" y="62" width="7" height="3" fill={color} opacity="0.85" />
          <rect x="105" y="68" width="9" height="2" fill={light} opacity="0.75" />
        </g>
      );
    }

    case 'galaxy_orbit': {
      return (
        <g>
          <circle cx="60" cy="64" r="50" fill={dark} opacity="0.22" />
          {/* Cincin Saturnus miring */}
          <ellipse cx="60" cy="68" rx="60" ry="18" transform="rotate(-18 60 68)" fill="none" stroke={color} strokeWidth="4.5" opacity="0.55" />
          <ellipse cx="60" cy="68" rx="54" ry="14" transform="rotate(-18 60 68)" fill="none" stroke={light} strokeWidth="1.6" strokeDasharray="18 6" opacity="0.9" />
          {/* Planet & bulan mengorbit */}
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="113" cy="54" r="6" fill={color} stroke="#fff" strokeWidth="1.1" />
            <ellipse cx="113" cy="54" rx="10" ry="2.6" transform="rotate(-25 113 54)" fill="none" stroke={accent} strokeWidth="1.3" />
            <circle cx="8" cy="76" r="3.8" fill={light} stroke={color} strokeWidth="0.8" />
          </AnimG>
          {[[20, 22, 0], [96, 18, 0.5], [106, 94, 0.9], [22, 102, 1.3], [60, 8, 0.3]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.7, 1.3, 0.7] }}
              transition={{ repeat: Infinity, duration: 1.9, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y - 4.5} L ${x + 1.2} ${y - 1.2} L ${x + 4.5} ${y} L ${x + 1.2} ${y + 1.2} L ${x} ${y + 4.5} L ${x - 1.2} ${y + 1.2} L ${x - 4.5} ${y} L ${x - 1.2} ${y - 1.2} Z`} fill="#fff" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'crimson_slash': {
      return (
        <g>
          <circle cx="60" cy="64" r="50" fill={dark} opacity="0.16" />
          {[
            { d: 'M 4 86 Q 48 22 114 26 Q 58 38 14 96 Z', rot: 0, delay: 0 },
            { d: 'M 116 86 Q 72 22 6 26 Q 62 38 106 96 Z', rot: 0, delay: 0.45 },
            { d: 'M 6 58 Q 60 2 114 58 Q 60 18 6 58 Z', rot: 0, delay: 0.9 },
          ].map((s, i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ opacity: [0.15, 1, 0.15], scale: [0.92, 1.06, 0.96] }}
              transition={{ repeat: Infinity, duration: 1.35, delay: s.delay, ease: 'easeOut' }}
              style={{ transformOrigin: '60px 64px' }}
            >
              <path d={s.d} fill={color} stroke="#fff" strokeWidth="1" opacity="0.88" />
            </AnimG>
          ))}
          {[[14, 24], [106, 24], [16, 94], [104, 94]].map(([x, y], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scale: [0, 1.3, 0], opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.25 }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y - 6} L ${x + 1.5} ${y - 1.5} L ${x + 6} ${y} L ${x + 1.5} ${y + 1.5} L ${x} ${y + 6} L ${x - 1.5} ${y + 1.5} L ${x - 6} ${y} L ${x - 1.5} ${y - 1.5} Z`} fill={light} />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'speed_lines': {
      const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ scale: [0.94, 1.06, 0.94], opacity: [0.65, 1, 0.65] }}
            transition={{ repeat: Infinity, duration: 0.42, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            {rays.map((deg, i) => (
              <polygon
                key={deg}
                points={i % 2 === 0 ? '0,-42 -2.6,-62 2.6,-62' : '0,-46 -1.5,-59 1.5,-59'}
                fill={i % 3 === 0 ? '#fff' : i % 2 === 0 ? color : light}
                transform={`translate(60, 64) rotate(${deg})`}
                opacity={i % 2 === 0 ? 0.9 : 0.68}
              />
            ))}
          </AnimG>
          <circle cx="60" cy="64" r="46" fill="none" stroke={color} strokeWidth="2" opacity="0.45" />
        </g>
      );
    }

    case 'sakura': {
      const petals = [
        [14, 24, 0, -20], [104, 22, 0.5, 25], [8, 66, 1.0, 15], [110, 64, 1.5, -30],
        [24, 96, 0.8, 35], [96, 94, 1.2, -15], [60, 8, 0.3, 10],
      ];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 22, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="52" fill="none" stroke={color} strokeWidth="1.6" strokeDasharray="4 8" opacity="0.45" />
          </AnimG>
          {petals.map(([x, y, d, rot], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{
                x: [-4, 7, -3],
                y: [-6, 10, -6],
                rotate: [rot, rot + 45, rot - 15, rot],
                opacity: [0.65, 1, 0.65],
              }}
              transition={{ repeat: Infinity, duration: 3.1 + (i % 3) * 0.4, delay: d, ease: 'easeInOut' }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              {/* Kelopak sakura berlekuk */}
              <path
                d={`M ${x} ${y + 5} C ${x - 5} ${y + 1} ${x - 5} ${y - 4} ${x - 1.5} ${y - 6} L ${x} ${y - 3.5} L ${x + 1.5} ${y - 6} C ${x + 5} ${y - 4} ${x + 5} ${y + 1} ${x} ${y + 5} Z`}
                fill={i % 2 ? color : light}
                stroke="#fff"
                strokeWidth="0.6"
              />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'rainbow': {
      const bands = [
        { r: 54, c: '#fb7185' },
        { r: 50, c: '#fbbf24' },
        { r: 46, c: '#34d399' },
        { r: 42, c: '#38bdf8' },
        { r: 38, c: '#a78bfa' },
      ];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ scale: [0.98, 1.03, 0.98], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 70px' }}
          >
            {bands.map((b) => (
              <path
                key={b.r}
                d={`M ${60 - b.r} 72 A ${b.r} ${b.r} 0 0 1 ${60 + b.r} 72`}
                fill="none"
                stroke={b.c}
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.72"
              />
            ))}
          </AnimG>
          {/* Awan imut di kedua ujung */}
          {[11, 109].map((cx) => (
            <g key={cx} opacity="0.92">
              <circle cx={cx - 5} cy="75" r="5" fill="#fff" />
              <circle cx={cx} cy="72" r="6.5" fill="#fff" />
              <circle cx={cx + 5} cy="75" r="5" fill="#fff" />
            </g>
          ))}
          {[[26, 22, 0], [94, 22, 0.5], [60, 9, 1.0]].map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scale: [0.6, 1.25, 0.6], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.8, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y - 4.5} L ${x + 1.3} ${y - 1.3} L ${x + 4.5} ${y} L ${x + 1.3} ${y + 1.3} L ${x} ${y + 4.5} L ${x - 1.3} ${y + 1.3} L ${x - 4.5} ${y} L ${x - 1.3} ${y - 1.3} Z`} fill="#fef08a" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'hearts': {
      const pts = [[13, 28, 0, 1], [107, 30, 0.45, 0.95], [10, 74, 0.9, 0.85], [110, 72, 1.3, 0.9], [28, 12, 0.7, 0.75], [92, 12, 1.1, 0.8]];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ scale: [0.97, 1.04, 0.97], opacity: [0.3, 0.55, 0.3] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="52" fill="none" stroke={color} strokeWidth="2.2" strokeDasharray="6 6" />
          </AnimG>
          {pts.map(([x, y, d, s], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ y: [4, -9, 4], scale: [s * 0.85, s * 1.15, s * 0.85], opacity: [0.6, 1, 0.6] }}
              transition={{ repeat: Infinity, duration: 2.1, delay: d, ease: 'easeInOut' }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y + 4} C ${x - 7} ${y - 1.5} ${x - 4.5} ${y - 8} ${x} ${y - 3} C ${x + 4.5} ${y - 8} ${x + 7} ${y - 1.5} ${x} ${y + 4} Z`} fill={i % 2 ? color : light} stroke="#fff" strokeWidth="0.7" />
              <circle cx={x - 2} cy={y - 2.5} r="1" fill="#fff" opacity="0.85" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'stars': {
      const pts = [[14, 24, 0], [106, 26, 0.4], [10, 78, 0.8], [110, 76, 1.2], [60, 6, 0.6], [30, 102, 1.0], [90, 102, 1.4]];
      return (
        <g>
          <AnimG
            animated={animated}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
            style={{ transformOrigin: '60px 64px' }}
          >
            <circle cx="60" cy="64" r="52" fill="none" stroke={color} strokeWidth="1.8" strokeDasharray="3 8" opacity="0.65" />
          </AnimG>
          {pts.map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ scale: [0.65, 1.3, 0.65], rotate: [0, 35, 0], opacity: [0.45, 1, 0.45] }}
              transition={{ repeat: Infinity, duration: 1.9, delay: d }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <path d={`M ${x} ${y - 6.5} L ${x + 1.8} ${y - 1.8} L ${x + 6.5} ${y} L ${x + 1.8} ${y + 1.8} L ${x} ${y + 6.5} L ${x - 1.8} ${y + 1.8} L ${x - 6.5} ${y} L ${x - 1.8} ${y - 1.8} Z`} fill={i % 2 ? color : light} stroke="#fff" strokeWidth="0.5" />
            </AnimG>
          ))}
        </g>
      );
    }

    case 'firefly': {
      const flies = [[16, 30, 0], [104, 28, 0.6], [12, 74, 1.1], [108, 70, 0.3], [36, 12, 0.9], [86, 14, 1.5], [22, 96, 0.4], [98, 96, 1.2]];
      return (
        <g>
          {flies.map(([x, y, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ x: [0, i % 2 ? 5 : -5, 0], y: [0, -8, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 2.6 + (i % 3) * 0.4, delay: d, ease: 'easeInOut' }}
            >
              <circle cx={x} cy={y} r="6.5" fill={glow} opacity="0.24" />
              <circle cx={x} cy={y} r="3.4" fill={color} opacity="0.7" />
              <circle cx={x} cy={y} r="1.6" fill="#fef9c3" />
            </AnimG>
          ))}
        </g>
      );
    }

    default: { // bubbles
      const bubs = [[14, 34, 6, 0], [106, 38, 5.2, 0.5], [12, 82, 4.4, 1.0], [108, 80, 6.2, 1.4], [30, 14, 4, 0.8], [90, 16, 4.8, 0.2]];
      return (
        <g>
          {bubs.map(([x, y, r, d], i) => (
            <AnimG
              key={i}
              animated={animated}
              animate={{ y: [6, -12, 6], x: [0, i % 2 ? 3 : -3, 0], scale: [0.92, 1.08, 0.92] }}
              transition={{ repeat: Infinity, duration: 2.7 + (i % 2) * 0.5, delay: d, ease: 'easeInOut' }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <circle cx={x} cy={y} r={r} fill={i % 2 ? color : light} fillOpacity="0.28" stroke={light} strokeWidth="1.2" />
              <path d={`M ${x - r * 0.5} ${y - r * 0.2} A ${r * 0.55} ${r * 0.55} 0 0 1 ${x - r * 0.1} ${y - r * 0.55}`} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx={x + r * 0.35} cy={y + r * 0.35} r={r * 0.16} fill="#fff" opacity="0.7" />
            </AnimG>
          ))}
        </g>
      );
    }
  }
}

/**
 * Partikel tipis di DEPAN tubuh Nooki khusus aura tertentu (api/petir/sakura/tebasan)
 * supaya terasa benar-benar menyelimuti karakter.
 */
export function AuraFrontLayer({ item, animated = true }) {
  if (!item || !animated) return null;
  const { style, color, light = '#fff' } = item;
  if (style === 'inferno' || style === 'bluefire') {
    return (
      <g pointerEvents="none">
        {[[32, 102, 0], [88, 100, 0.35], [52, 106, 0.65]].map(([x, y, d], i) => (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r="1.9"
            fill={style === 'inferno' ? '#fef08a' : light}
            animate={{ y: [0, -34], x: [0, i % 2 ? 6 : -6], opacity: [0, 0.95, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, delay: d, ease: 'easeOut' }}
          />
        ))}
      </g>
    );
  }
  if (style === 'super_surge' || style === 'spark') {
    return (
      <motion.polyline
        points="24,84 32,76 28,74 36,64"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        pointerEvents="none"
        animate={{ opacity: [0, 0.95, 0, 0, 0.85, 0] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
      />
    );
  }
  if (style === 'sakura') {
    return (
      <motion.ellipse
        cx="26"
        cy="34"
        rx="2.6"
        ry="4.2"
        fill={light}
        stroke={color}
        strokeWidth="0.5"
        pointerEvents="none"
        animate={{ x: [0, 68], y: [0, 58], rotate: [0, 180], opacity: [0, 0.85, 0] }}
        transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
      />
    );
  }
  return null;
}
