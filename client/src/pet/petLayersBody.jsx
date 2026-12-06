const INK = '#1f1629';

/**
 * Layer belakang baju (kerah tinggi vampir/shinobi & ujung jubah melebar)
 * dirender DI BELAKANG tubuh Nooki.
 */
export function BackBodyLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, accent } = item;

  switch (style) {
    case 'vampire_coat':
      return (
        <g stroke={INK} strokeWidth="1.25" strokeLinejoin="round">
          <polygon points="24,84 10,50 38,70 60,72 82,70 110,50 96,84" fill="#18181b" />
          <polygon points="26,82 15,57 38,73 82,73 105,57 94,82" fill={color} stroke="none" />
          <path d="M 16 106 L 26 84 L 94 84 L 104 106 Q 60 116 16 106 Z" fill="#18181b" />
        </g>
      );
    case 'cape':
      return (
        <path d="M 28 84 L 12 108 Q 60 118 108 108 L 92 84 Z" fill={dark} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      );
    case 'cloud_cloak':
      return (
        <path d="M 23 86 L 14 68 L 32 76 L 88 76 L 106 68 L 97 86 L 104 108 Q 60 115 16 108 Z" fill="#0f1117" stroke={accent} strokeWidth="1.1" strokeLinejoin="round" />
      );
    case 'trench_hunter':
      return (
        <path d="M 24 88 L 14 110 L 32 106 L 88 106 L 106 110 L 96 88 Z" fill={dark} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      );
    default:
      return null;
  }
}

/**
 * Layer DEPAN baju, jaket, jubah & armor (30 model SVG unik & detail).
 */
export function BodyLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#fff', accent, glow = color } = item;

  switch (style) {
    // ===== KOSTUM ANIME, ARMOR & STREETWEAR BARU =====
    case 'cloud_cloak':
      // Akatsuki-inspired dark shinobi cloak with outlined cloud motifs
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -34 -10 L -18 -2 L 0 -1 L 18 -2 L 34 -10 L 36 16 Q 0 21 -36 16 Z" fill="#11131a" />
          {/* Kerah tinggi bagian dalam */}
          <path d="M -32 -10 L -18 -2 L -14 -8 L -28 -14 Z M 32 -10 L 18 -2 L 14 -8 L 28 -14 Z" fill={color} />
          {/* Ritsleting tengah */}
          <line x1="0" y1="-1" x2="0" y2="18" stroke="#334155" strokeWidth="1.4" />
          {/* Motif awan ikonik */}
          {[-17, 17].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, ${i === 0 ? 7 : 6}) scale(${i === 0 ? 0.9 : -0.85}, 0.9)`}>
              <path
                d="M -7 2 C -9 -1, -6 -4, -3 -3 C -2 -6, 3 -6, 4 -3 C 7 -4, 9 -1, 7 2 Z"
                fill={color}
                stroke="#f8fafc"
                strokeWidth="1.1"
              />
            </g>
          ))}
        </g>
      );

    case 'haori_flame':
      // Demon-slayer inspired flame-hem Japanese haori over dark corps uniform
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Seragam dalam gelap */}
          <path d="M -28 -6 Q 0 2 28 -6 L 26 16 Q 0 19 -26 16 Z" fill="#18181b" />
          {/* Sabuk putih */}
          <rect x="-12" y="8" width="24" height="3.5" fill="#f8fafc" stroke="none" />
          <circle cx="0" cy="2" r="1.4" fill="#fbbf24" stroke="none" />
          {/* Sayap haori kiri & kanan */}
          <path d="M -32 -7 L -8 -1 L -10 17 L -35 16 Z" fill="#f8fafc" />
          <path d="M 32 -7 L 8 -1 L 10 17 L 35 16 Z" fill="#f8fafc" />
          {/* Motif lidah api di bawah haori */}
          <path d="M -35 16 L -31 7 L -26 12 L -21 4 L -16 11 L -11 6 L -10 17 Z" fill={color} stroke="none" />
          <path d="M 35 16 L 31 7 L 26 12 L 21 4 L 16 11 L 11 6 L 10 17 Z" fill={color} stroke="none" />
          <path d="M -34 16 L -28 11 L -21 10 L -15 14 L -10 17 Z" fill={accent} stroke="none" opacity="0.85" />
          <path d="M 34 16 L 28 11 L 21 10 L 15 14 L 10 17 Z" fill={accent} stroke="none" opacity="0.85" />
        </g>
      );

    case 'haori_check':
      // Crisp checkered pattern haori over corps uniform
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -28 -6 Q 0 2 28 -6 L 26 16 Q 0 19 -26 16 Z" fill="#18181b" />
          <rect x="-10" y="9" width="20" height="3.2" fill="#e2e8f0" stroke="none" />
          <circle cx="0" cy="2.5" r="1.4" fill="#fbbf24" stroke="none" />
          {/* Panel haori kiri kotak-kotak */}
          <path d="M -33 -7 L -8 -1 L -10 17 L -35 16 Z" fill={color} />
          <rect x="-32" y="-1" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="-18" y="-1" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="-25" y="5" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="-33" y="11" width="7" height="5" fill="#0f172a" stroke="none" />
          <rect x="-19" y="11" width="7" height="5" fill="#0f172a" stroke="none" />
          {/* Panel haori kanan kotak-kotak */}
          <path d="M 33 -7 L 8 -1 L 10 17 L 35 16 Z" fill={color} />
          <rect x="25" y="-1" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="11" y="-1" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="18" y="5" width="7" height="6" fill="#0f172a" stroke="none" />
          <rect x="26" y="11" width="7" height="5" fill="#0f172a" stroke="none" />
          <rect x="12" y="11" width="7" height="5" fill="#0f172a" stroke="none" />
        </g>
      );

    case 'samurai_armor':
      // Layered lacquered Yoroi chest & shoulder plates with tied cords
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Pelindung bahu sode */}
          <path d="M -37 -6 L -22 -4 L -24 12 L -39 9 Z" fill={dark} />
          <path d="M 37 -6 L 22 -4 L 24 12 L 39 9 Z" fill={dark} />
          <line x1="-37" y1="0" x2="-23" y2="2" stroke={accent} strokeWidth="1.5" />
          <line x1="-38" y1="5" x2="-23" y2="7" stroke={accent} strokeWidth="1.5" />
          <line x1="37" y1="0" x2="23" y2="2" stroke={accent} strokeWidth="1.5" />
          <line x1="38" y1="5" x2="23" y2="7" stroke={accent} strokeWidth="1.5" />
          {/* Pelat dada lamellar */}
          <rect x="-23" y="-5" width="46" height="21" rx="4" fill={color} />
          <line x1="-22" y1="2" x2="22" y2="2" stroke={dark} strokeWidth="1.8" />
          <line x1="-22" y1="9" x2="22" y2="9" stroke={dark} strokeWidth="1.8" />
          {/* Tali pita tengah & emblem emas */}
          <path d="M -10 -4 L 0 5 L 10 -4" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="0" cy="5.5" r="4" fill={accent} />
          <circle cx="0" cy="5.5" r="1.6" fill={dark} stroke="none" />
        </g>
      );

    case 'cyber_armor':
      // Sleek sci-fi Iron/Mecha exo-suit with glowing arc reactor core
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -33 -8 L -14 -2 L 0 -5 L 14 -2 L 33 -8 L 28 16 L 10 19 L -10 19 L -28 16 Z" fill={dark} />
          <polygon points="-28,-5 -10,0 -12,13 -25,11" fill={color} />
          <polygon points="28,-5 10,0 12,13 25,11" fill={color} />
          {/* Glowing arc core */}
          <polygon points="0,-2 7,5 0,12 -7,5" fill={glow} stroke="#fff" strokeWidth="1.1" />
          <polygon points="0,1 4,5 0,9 -4,5" fill="#fff" stroke="none" />
          {/* Neon circuit lines */}
          <path d="M -22 3 L -13 5 M 22 3 L 13 5 M -19 9 L -13 9 M 19 9 L 13 9" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );

    case 'techwear':
      // Matte dark tactical streetwear jacket with buckle straps & high collar
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -31 -7 Q 0 2 31 -7 L 28 16 Q 0 19 -28 16 Z" fill="#18181b" />
          {/* High wind collar */}
          <path d="M -20 -6 L 0 -1 L 20 -6 L 16 2 L 0 5 L -16 2 Z" fill="#27272a" stroke={color} strokeWidth="1.2" />
          {/* Strap taktis & gesper */}
          <line x1="-18" y1="-2" x2="-10" y2="16" stroke={color} strokeWidth="3.2" />
          <line x1="18" y1="-2" x2="10" y2="16" stroke={color} strokeWidth="3.2" />
          <rect x="-12" y="6" width="24" height="3.2" rx="1" fill="#334155" />
          <rect x="-4" y="4.8" width="8" height="5.6" rx="1.2" fill={accent} />
          {/* Kantong miring */}
          <rect x="-25" y="7" width="8" height="6" rx="1" fill="#27272a" stroke={light} strokeWidth="0.7" />
          <rect x="17" y="7" width="8" height="6" rx="1" fill="#27272a" stroke={light} strokeWidth="0.7" />
        </g>
      );

    case 'trench_hunter':
      // Gothic long hunter coat with double lapel, belt & buckles
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -32 -8 L -8 2 L 0 -3 L 8 2 L 32 -8 L 30 17 L -30 17 Z" fill={color} />
          {/* Kerah besar terlipat */}
          <polygon points="-24,-6 -6,2 -14,9 -28,1" fill={dark} />
          <polygon points="24,-6 6,2 14,9 28,1" fill={dark} />
          {/* Kemeja dalam + dasi */}
          <polygon points="-6,1 6,1 0,10" fill="#18181b" />
          {/* Sabuk & gesper perak */}
          <rect x="-29" y="9" width="58" height="4" fill="#0f172a" />
          <rect x="-4.5" y="8" width="9" height="6" rx="1" fill={accent} />
          <circle cx="-11" cy="5" r="1.4" fill={accent} stroke="none" />
          <circle cx="11" cy="5" r="1.4" fill={accent} stroke="none" />
        </g>
      );

    case 'mafia_suit':
      // Crisp noir tuxedo blazer + white V-shirt + silk tie + glowing lapel rose
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -7 Q 0 1 30 -7 L 26 16 Q 0 19 -26 16 Z" fill="#111827" />
          {/* Kemeja putih V */}
          <polygon points="-9,-3 9,-3 0,12" fill="#f8fafc" />
          {/* Dasi ramping */}
          <polygon points="-2.5,-2 2.5,-2 3,7 0,12 -3,7" fill={color} stroke="none" />
          {/* Lapel jas */}
          <polygon points="-14,-4 -9,-3 0,12 -8,11" fill="#1f2937" />
          <polygon points="14,-4 9,-3 0,12 8,11" fill="#1f2937" />
          {/* Mawar saku */}
          <circle cx="13" cy="4" r="3.4" fill={color} stroke={accent} strokeWidth="0.8" />
          <circle cx="13" cy="4" r="1.2" fill={light} stroke="none" />
          {/* Saputangan saku */}
          <polygon points="-18,8 -12,8 -15,4" fill={accent} stroke="none" />
        </g>
      );

    case 'knight_plate':
      // Polished steel breastplate with beveled crest & pauldrons
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Pauldrons bahu */}
          <ellipse cx="-28" cy="-1" rx="9" ry="7" fill="#94a3b8" />
          <ellipse cx="28" cy="-1" rx="9" ry="7" fill="#94a3b8" />
          {/* Pelat dada baja */}
          <path d="M -25 -6 Q 0 2 25 -6 L 21 15 L 0 20 L -21 15 Z" fill="#cbd5e1" />
          <path d="M 0 -2 L 0 19" stroke="#64748b" strokeWidth="1.4" />
          <path d="M -18 -2 L -6 4 L -14 10 Z" fill="#fff" stroke="none" opacity="0.55" />
          {/* Emblem tengah & trim */}
          <polygon points="0,1 6,7 0,14 -6,7" fill={color} stroke={accent} strokeWidth="1.2" />
          <path d="M -24 -4 Q 0 4 24 -4" fill="none" stroke={accent} strokeWidth="2" />
        </g>
      );

    case 'scout_cloak':
      // AOT-inspired cropped green/colored wing mantle with leather harness
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Harness kulit bawah */}
          <path d="M -26 6 L 26 6 L 24 16 L -24 16 Z" fill="#f5f5f4" />
          <line x1="-14" y1="6" x2="-14" y2="16" stroke="#78350f" strokeWidth="2.6" />
          <line x1="14" y1="6" x2="14" y2="16" stroke="#78350f" strokeWidth="2.6" />
          <rect x="-24" y="10" width="48" height="3" fill="#78350f" stroke="none" />
          {/* Jubah bahu pendek */}
          <path d="M -34 -6 Q 0 2 34 -6 L 37 11 Q 18 14 0 9 Q -18 14 -37 11 Z" fill={color} />
          <path d="M -18 1 L -22 11 M 18 1 L 22 11" stroke={dark} strokeWidth="1.2" opacity="0.55" />
          {/* Kancing & sayap mini */}
          <rect x="-5" y="-2" width="10" height="7" rx="2" fill={dark} stroke={accent} strokeWidth="0.9" />
          <path d="M -3 0 L 0 3 L 3 0" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'varsity':
      // Retro college bomber with contrast sleeves, snap buttons & letter patch
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Lengan kontras */}
          <path d="M -32 -6 L -18 -2 L -20 15 L -30 14 Z" fill={accent} />
          <path d="M 32 -6 L 18 -2 L 20 15 L 30 14 Z" fill={accent} />
          {/* Badan bomber */}
          <path d="M -20 -4 Q 0 3 20 -4 L 19 16 L -19 16 Z" fill={color} />
          {/* Kancing tengah */}
          <line x1="0" y1="0" x2="0" y2="16" stroke={dark} strokeWidth="1.2" />
          {[3, 8, 13].map((y) => (
            <circle key={y} cx="0" cy={y} r="1.4" fill="#fff" stroke="none" />
          ))}
          {/* Patch huruf N */}
          <path d="M 7 3 L 7 10 L 13 3 L 13 10" fill="none" stroke={accent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rib pinggang bergaris */}
          <rect x="-24" y="13.5" width="48" height="3.2" rx="1" fill={dark} />
          <line x1="-22" y1="15.1" x2="22" y2="15.1" stroke={accent} strokeWidth="1" />
        </g>
      );

    case 'puffer':
      // Chunky quilted glossy streetwear down jacket
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <rect x="-32" y="-6" width="64" height="8" rx="4" fill={color} />
          <rect x="-31" y="1" width="62" height="8" rx="4" fill={color} />
          <rect x="-29" y="8" width="58" height="8" rx="4" fill={dark} />
          {/* Ritsleting tengah */}
          <line x1="0" y1="-6" x2="0" y2="16" stroke={accent} strokeWidth="2.2" />
          {/* Kilau glossy puffer */}
          <line x1="-24" y1="-3.5" x2="-8" y2="-3.5" stroke={light} strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
          <line x1="8" y1="-3.5" x2="24" y2="-3.5" stroke={light} strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
          <line x1="-22" y1="3.5" x2="-9" y2="3.5" stroke={light} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
        </g>
      );

    case 'denim':
      // Vintage trucker jacket with contrast stitching, flap pockets & brass buttons
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -7 Q 0 2 30 -7 L 26 16 Q 0 18 -26 16 Z" fill={color} />
          {/* Kerah bulu/sherpa */}
          <path d="M -18 -6 L -6 3 L 0 -1 L 6 3 L 18 -6 Q 0 0 -18 -6 Z" fill={accent} />
          {/* Garis jahitan vertikal */}
          <line x1="-8" y1="2" x2="-8" y2="16" stroke={light} strokeWidth="0.9" strokeDasharray="2 1.5" opacity="0.7" />
          <line x1="8" y1="2" x2="8" y2="16" stroke={light} strokeWidth="0.9" strokeDasharray="2 1.5" opacity="0.7" />
          {/* 2 kantong dada */}
          <path d="M -22 3 L -11 3 L -11 10 L -22 10 Z" fill={dark} opacity="0.5" />
          <path d="M -22 3 L -16.5 6.5 L -11 3 Z" fill={color} />
          <path d="M 11 3 L 22 3 L 22 10 L 11 10 Z" fill={dark} opacity="0.5" />
          <path d="M 11 3 L 16.5 6.5 L 22 3 Z" fill={color} />
          {/* Kancing kuning kuningan */}
          {[3, 8, 13].map((y) => (
            <circle key={y} cx="0" cy={y} r="1.4" fill="#fbbf24" stroke="none" />
          ))}
        </g>
      );

    case 'vampire_coat':
      // High gothic cloak front + ruby brooch + gold chains
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -32 -7 Q 0 3 32 -7 L 35 16 Q 0 21 -35 16 Z" fill="#18181b" />
          {/* Rompi dalam beludru */}
          <polygon points="-12,-2 12,-2 9,16 -9,16" fill={dark} />
          {/* Renda cravat putih */}
          <path d="M -6 -1 L 6 -1 L 4 9 L 0 12 L -4 9 Z" fill="#f8fafc" />
          {/* Rantai emas & bros permata */}
          <path d="M -18 0 Q 0 8 18 0" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2.5 1.2" />
          <polygon points="0,-3 4.5,2 0,7 -4.5,2" fill={color} stroke="#fbbf24" strokeWidth="1.4" />
        </g>
      );

    case 'sorcerer_uniform':
      // JJK-inspired dark high-neck buttoned uniform with iconic swirl gold button
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -7 Q 0 1 30 -7 L 26 16 Q 0 19 -26 16 Z" fill="#131624" stroke={color} strokeWidth="1.2" />
          {/* Kerah tinggi menyilang */}
          <path d="M -16 -7 L 0 -3 L 16 -7 L 14 2 L -14 2 Z" fill="#1e2238" />
          {/* Lipatan diagonal + kancing emas */}
          <line x1="-10" y1="2" x2="-4" y2="17" stroke={dark} strokeWidth="1.6" />
          <circle cx="-2" cy="-2" r="3" fill="#fbbf24" />
          <path d="M -3.2 -2 C -3.2 -3.2, -0.8 -3.2, -0.8 -1.8" fill="none" stroke="#78350f" strokeWidth="0.9" />
          <circle cx="-8" cy="7" r="1.5" fill={accent} stroke="none" />
          <circle cx="-6" cy="13" r="1.5" fill={accent} stroke="none" />
          {/* Syal/aksen trim */}
          <path d="M -26 13 Q 0 16 26 13" fill="none" stroke={color} strokeWidth="1.6" opacity="0.8" />
        </g>
      );

    case 'jersey':
      // Sleek esports / athletic V-neck jersey with diagonal stripes & #01
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -6 Q 0 3 30 -6 L 26 16 Q 0 18 -26 16 Z" fill={color} />
          {/* Garis samping sporty */}
          <polygon points="-28,-4 -19,-1 -21,15 -26,15" fill={dark} stroke="none" />
          <polygon points="28,-4 19,-1 21,15 26,15" fill={dark} stroke="none" />
          <path d="M -12 -3 L 0 4 L 12 -3" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Garis chevron tengah */}
          <path d="M -18 9 L 0 13 L 18 9" fill="none" stroke={light} strokeWidth="1.8" opacity="0.8" />
          <text x="0" y="11" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff" stroke="none" fontFamily="sans-serif">01</text>
        </g>
      );

    // ===== ORIGINAL 14 (SEMUA UNIK & UPGRADED DETAIL) =====
    case 'scarf':
      return (
        <g transform="translate(60, 92)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <rect x="-28" y="-4.5" width="56" height="10.5" rx="5.2" fill={color} />
          <line x1="-18" y1="-4" x2="-18" y2="5.5" stroke={accent} strokeWidth="2.4" />
          <line x1="-2" y1="-4" x2="-2" y2="5.5" stroke={accent} strokeWidth="2.4" />
          <rect x="8" y="3" width="12" height="17" rx="3.5" fill={color} />
          <rect x="8.5" y="10" width="11" height="3.2" fill={accent} stroke="none" />
          <line x1="10.5" y1="18" x2="10.5" y2="22" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="14" y1="18" x2="14" y2="22" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="17.5" y1="18" x2="17.5" y2="22" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );

    case 'bowtie':
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <polygon points="0,0 -13,-7 -13,7" fill={color} />
          <polygon points="0,0 13,-7 13,7" fill={color} />
          <line x1="-9" y1="0" x2="-4" y2="0" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="9" y1="0" x2="4" y2="0" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="0" cy="0" r="3.8" fill={accent} />
        </g>
      );

    case 'tie':
      return (
        <g transform="translate(60, 90)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <polygon points="-5,0 5,0 3,4 -3,4" fill={dark} />
          <polygon points="-3.5,4 3.5,4 6.5,15 0,21 -6.5,15" fill={color} />
          <line x1="-2.5" y1="7" x2="3.5" y2="12" stroke={accent} strokeWidth="1.5" />
          <line x1="-4" y1="12" x2="2" y2="17" stroke={accent} strokeWidth="1.5" />
        </g>
      );

    case 'necklace':
      return (
        <g transform="translate(60, 91)">
          <path d="M -25 -4 Q 0 12 25 -4" fill="none" stroke={accent} strokeWidth="2.6" strokeDasharray="3 1.5" />
          <path d="M 0 13 C -8 6 -5.5 -1 0 3.5 C 5.5 -1 8 6 0 13 Z" fill={color} stroke={INK} strokeWidth="1" />
          <circle cx="-1.8" cy="4.8" r="1.3" fill="#fff" opacity="0.85" />
        </g>
      );

    case 'cape':
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -31 -6 Q 0 4 31 -6 L 36 16 Q 0 22 -36 16 Z" fill={color} />
          {/* Trim bulu putih */}
          <path d="M -31 -6 Q 0 4 31 -6" fill="none" stroke="#f8fafc" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M -18 2 L -21 15 M 18 2 L 21 15" stroke={dark} strokeWidth="1.3" opacity="0.45" />
          <circle cx="0" cy="-1" r="4.4" fill="#fbbf24" stroke={INK} strokeWidth="1" />
          <circle cx="0" cy="-1" r="1.8" fill={accent} stroke="none" />
        </g>
      );

    case 'vest':
      // Distinct preppy diamond-argyle knit vest!
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -27 -6 Q 0 2 27 -6 L 24 15 Q 0 18 -24 15 Z" fill={color} />
          <polygon points="-9,-4 9,-4 0,6" fill="#f8fafc" />
          <path d="M -9 -4 L 0 6 L 9 -4" fill="none" stroke={accent} strokeWidth="1.8" />
          {[-13, 0, 13].map((x) => (
            <polygon key={x} points={`${x},5 ${x + 4},10 ${x},15 ${x - 4},10`} fill={accent} stroke="none" opacity="0.7" />
          ))}
        </g>
      );

    case 'sweater':
      // Distinct cozy striped sweater!
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -6 Q 0 3 30 -6 L 26 15 Q 0 18 -26 15 Z" fill={color} />
          <path d="M -27 1 Q 0 8 27 1" fill="none" stroke={accent} strokeWidth="3.4" />
          <path d="M -26 8 Q 0 14 26 8" fill="none" stroke={dark} strokeWidth="2.8" opacity="0.75" />
          <path d="M -20 -5 Q 0 2 20 -5" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'apron':
      return (
        <g transform="translate(60, 94)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <line x1="-25" y1="-2" x2="-18" y2="0" stroke={color} strokeWidth="2.2" />
          <line x1="25" y1="-2" x2="18" y2="0" stroke={color} strokeWidth="2.2" />
          <rect x="-18" y="-4" width="36" height="18" rx="4.5" fill="#fff" stroke={color} strokeWidth="2.1" />
          <rect x="-10" y="3" width="20" height="8" rx="2.5" fill={accent} stroke={color} strokeWidth="1" />
        </g>
      );

    case 'doctor_coat':
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -29 -6 Q 0 4 29 -6 L 26 15 Q 0 18 -26 15 Z" fill="#ffffff" stroke={color} strokeWidth="1.7" />
          <path d="M -10 -4 Q 0 8 10 -4" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="0" cy="7" r="3.6" fill={accent} stroke={color} strokeWidth="1.6" />
          <rect x="10" y="3" width="8" height="7" rx="1.5" fill={accent} stroke="none" opacity="0.8" />
          <line x1="14" y1="0" x2="14" y2="4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );

    case 'astronaut_suit':
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -29 -6 Q 0 4 29 -6 L 26 15 Q 0 18 -26 15 Z" fill="#f8fafc" stroke={color} strokeWidth="2" />
          <rect x="-11" y="0" width="22" height="11" rx="2.5" fill={color} />
          <circle cx="-5.5" cy="5.5" r="1.8" fill={accent} stroke="none" />
          <circle cx="0" cy="5.5" r="1.8" fill="#4ade80" stroke="none" />
          <circle cx="5.5" cy="5.5" r="1.8" fill="#fbbf24" stroke="none" />
          <rect x="-25" y="4" width="8" height="3" rx="1" fill={color} stroke="none" />
          <rect x="17" y="4" width="8" height="3" rx="1" fill={color} stroke="none" />
        </g>
      );

    case 'detective':
      return (
        <g transform="translate(60, 93)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -29 -6 L -6 4 L 0 -2 L 6 4 L 29 -6 L 25 15 L -25 15 Z" fill={color} />
          <polygon points="0,-2 -5,12 5,12" fill={accent} />
          <circle cx="-9" cy="8" r="1.6" fill={dark} stroke="none" />
          <circle cx="9" cy="8" r="1.6" fill={dark} stroke="none" />
        </g>
      );

    case 'kimono':
      return (
        <g transform="translate(60, 94)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -6 L 0 5 L 30 -6 L 27 15 L -27 15 Z" fill={color} />
          <path d="M -14 -2 L 0 5 L 14 -2" fill="none" stroke="#fff" strokeWidth="2.4" />
          <rect x="-26" y="4" width="52" height="6" rx="1.5" fill={accent} />
          <rect x="-4.5" y="2.8" width="9" height="8" rx="1.5" fill={dark} />
          <line x1="-25" y1="7" x2="25" y2="7" stroke="#fff" strokeWidth="1" opacity="0.7" />
        </g>
      );

    case 'leather':
      return (
        <g transform="translate(60, 94)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -6 Q 0 4 30 -6 L 26 15 Q 0 18 -26 15 Z" fill="#18181b" stroke={color} strokeWidth="1.8" />
          {/* Kerah biker miring */}
          <polygon points="-16,-4 -5,3 -14,7" fill="#27272a" stroke={accent} strokeWidth="0.8" />
          <polygon points="16,-4 5,3 14,7" fill="#27272a" stroke={accent} strokeWidth="0.8" />
          <line x1="-5" y1="1" x2="-5" y2="15" stroke={accent} strokeWidth="2.2" />
          <circle cx="10" cy="4" r="1.4" fill="#e2e8f0" stroke="none" />
          <circle cx="15" cy="5" r="1.4" fill="#e2e8f0" stroke="none" />
          <circle cx="20" cy="6" r="1.4" fill="#e2e8f0" stroke="none" />
        </g>
      );

    default: // hoodie
      return (
        <g transform="translate(60, 94)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -30 -6 Q 0 5 30 -6 L 26 15 Q 0 18 -26 15 Z" fill={color} />
          {/* Kantong kanguru */}
          <path d="M -13 6 L 13 6 L 16 14 L -16 14 Z" fill={dark} opacity="0.55" />
          <line x1="0" y1="0" x2="0" y2="15" stroke={accent} strokeWidth="1.8" opacity="0.75" />
          <line x1="-6" y1="-1" x2="-6" y2="7" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="6" y1="-1" x2="6" y2="7" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );
  }
}

