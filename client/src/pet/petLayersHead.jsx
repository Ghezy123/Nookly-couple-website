const INK = '#1f1629';

/**
 * Layer belakang kepala (rambut panjang, kuncir, pita ninja, hood)
 * dirender DI BELAKANG tubuh Nooki agar terasa melingkupi kepala secara 3D.
 */
export function BackHatLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#fff', accent } = item;

  switch (style) {
    case 'hair_wolfcut':
      return (
        <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M 24 54 L 10 74 L 19 72 L 12 92 L 28 84 L 30 98 L 44 90 L 76 90 L 90 98 L 92 84 L 108 92 L 101 72 L 110 74 L 96 54 Z" fill={dark} />
          <path d="M 16 74 L 22 86 M 104 74 L 98 86" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'hair_hime':
      return (
        <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M 20 46 C 14 70, 14 94, 18 108 L 102 108 C 106 94, 106 70, 100 46 Z" fill={dark} />
          <path d="M 26 52 L 24 106 M 94 52 L 96 106" stroke={color} strokeWidth="2.4" opacity="0.55" />
        </g>
      );
    case 'hair_twintail_long':
      return (
        <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Kuncir kiri panjang mengalir */}
          <path d="M 26 42 C 6 42, -2 72, 6 106 C 11 98, 12 108, 17 110 C 16 86, 20 66, 28 54 Z" fill={color} />
          <path d="M 22 46 C 9 54, 5 76, 10 100" fill="none" stroke={dark} strokeWidth="2.2" opacity="0.55" strokeLinecap="round" />
          <path d="M 17 48 C 10 56, 8 68, 9 76" fill="none" stroke={light} strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
          {/* Kuncir kanan panjang mengalir */}
          <path d="M 94 42 C 114 42, 122 72, 114 106 C 109 98, 108 108, 103 110 C 104 86, 100 66, 92 54 Z" fill={color} />
          <path d="M 98 46 C 111 54, 115 76, 110 100" fill="none" stroke={dark} strokeWidth="2.2" opacity="0.55" strokeLinecap="round" />
          <path d="M 103 48 C 110 56, 112 68, 111 76" fill="none" stroke={light} strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
        </g>
      );
    case 'hair_samurai':
      return (
        <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Ponytail tinggi bergelombang */}
          <path d="M 60 18 C 76 4, 102 10, 106 34 C 98 28, 100 40, 92 46 C 92 32, 82 22, 68 24 Z" fill={color} />
          <path d="M 68 18 C 84 12, 96 18, 98 34" fill="none" stroke={dark} strokeWidth="1.8" opacity="0.5" strokeLinecap="round" />
          <path d="M 66 14 C 78 9, 88 11, 93 18" fill="none" stroke={light} strokeWidth="1.5" opacity="0.75" strokeLinecap="round" />
          {/* Ikat pita berkibar */}
          <path d="M 64 21 L 78 30 M 64 23 L 72 34" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'hair_braid':
      return (
        <g stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Kepang panjang sisi kiri */}
          <ellipse cx="19" cy="60" rx="6.5" ry="6" fill={color} />
          <ellipse cx="17" cy="69" rx="6" ry="5.5" fill={dark} />
          <ellipse cx="16" cy="78" rx="5.5" ry="5.2" fill={color} />
          <ellipse cx="15" cy="86" rx="5" ry="4.8" fill={dark} />
          <ellipse cx="15" cy="94" rx="4.4" ry="4.5" fill={color} />
          <path d="M 11 100 L 15 110 L 19 100 Z" fill={color} />
          <rect x="11" y="96" width="8" height="3.2" rx="1.5" fill={accent} />
        </g>
      );
    case 'hair_pigtail':
      return (
        <g stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M 27 42 C 12 46, 8 68, 17 82 C 25 80, 29 66, 29 52 Z" fill={dark} />
          <path d="M 93 42 C 108 46, 112 68, 103 82 C 95 80, 91 66, 91 52 Z" fill={dark} />
          <path d="M 20 50 C 14 58, 14 68, 17 75" fill="none" stroke={light} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
          <path d="M 100 50 C 106 58, 106 68, 103 75" fill="none" stroke={light} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
        </g>
      );
    case 'hair_bob':
      return (
        <path d="M 21 50 C 15 66, 16 82, 24 90 L 96 90 C 104 82, 105 66, 99 50 Z" fill={dark} stroke={INK} strokeWidth="1.2" />
      );
    case 'hair_shonen_flame':
      return (
        <path d="M 22 52 L 10 66 L 18 70 L 12 84 L 28 80 L 92 80 L 108 84 L 102 70 L 110 66 L 98 52 Z" fill={dark} stroke={INK} strokeWidth="1.15" strokeLinejoin="round" />
      );
    case 'ninja_band':
      return (
        <g stroke={INK} strokeWidth="1" strokeLinejoin="round">
          {/* Dua ekor pita berkibar di belakang kanan */}
          <path d="M 88 42 Q 108 36 117 48 Q 104 46 92 48 Z" fill={color} />
          <path d="M 89 46 Q 107 49 114 61 Q 102 56 91 51 Z" fill={dark} />
        </g>
      );
    case 'dark_hood':
      return (
        <path
          d="M 60 10 C 30 16, 12 42, 14 78 L 28 98 L 92 98 L 106 78 C 108 42, 90 16, 60 10 Z"
          fill={dark}
          stroke={INK}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'samurai_kabuto':
      return (
        <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Pelindung leher shikoro bertingkat */}
          <path d="M 24 46 L 10 72 L 26 76 L 30 56 Z" fill={dark} />
          <path d="M 96 46 L 110 72 L 94 76 L 90 56 Z" fill={dark} />
          <line x1="16" y1="60" x2="27" y2="63" stroke={accent} strokeWidth="1.4" />
          <line x1="13" y1="67" x2="26" y2="70" stroke={accent} strokeWidth="1.4" />
          <line x1="104" y1="60" x2="93" y2="63" stroke={accent} strokeWidth="1.4" />
          <line x1="107" y1="67" x2="94" y2="70" stroke={accent} strokeWidth="1.4" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Layer DEPAN kepala (39 model rambut anime, helm, topi, mahkota detail).
 */
export function HatLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#fff', accent } = item;

  switch (style) {
    // ===== RAMBUT ANIME DETAIL =====
    case 'hair_sorcerer':
      // Gojo-inspired dramatic swept-up silver/colored spiky hair with rich strands
      return (
        <g transform="translate(60, 38)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Layer belakang gelap untuk kedalaman */}
          <path d="M -37 14 L -40 -4 L -26 -2 L -28 -22 L -12 -12 L -2 -30 L 8 -14 L 22 -26 L 24 -8 L 40 -10 L 37 14 Z" fill={dark} />
          {/* Helai utama naik penuh volume */}
          <path
            d="M -36 16 C -39 4, -36 -8, -24 -12 L -31 -22 C -19 -20, -13 -12, -10 -12 L -14 -30 C -2 -24, 3 -14, 5 -13 L 10 -31 C 17 -21, 18 -13, 19 -11 L 32 -21 C 32 -10, 27 -4, 27 -2 L 38 -5 C 39 6, 36 14, 34 18
               L 26 6 L 20 14 L 13 3 L 4 12 L -3 1 L -12 13 L -19 4 L -27 14 Z"
            fill={color}
          />
          {/* Bayangan dalam helai */}
          <path d="M -18 -6 L -12 8 M 2 -10 L 4 8 M 19 -6 L 16 7" fill="none" stroke={dark} strokeWidth="1.3" opacity="0.55" strokeLinecap="round" />
          {/* Kilau anime hair-shine */}
          <path d="M -22 -11 Q -14 -17 -7 -10 M -2 -18 Q 5 -22 10 -14 M 16 -12 Q 23 -15 26 -8" fill="none" stroke={light} strokeWidth="2.1" opacity="0.88" strokeLinecap="round" />
        </g>
      );

    case 'hair_wolfcut':
      // Layered messy wolf-cut with curtain bangs & wispy tips
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -39 18 C -41 -6, -24 -20, 0 -20 C 24 -20, 41 -6, 39 18
               L 33 28 L 28 12 L 22 17 L 17 2 L 10 15 L 4 1 L 0 11 L -5 1 L -11 15 L -17 2 L -22 17 L -28 12 L -33 28 Z"
            fill={color}
          />
          {/* Ahoge kecil messy */}
          <path d="M 0 -20 Q 6 -29 14 -24 Q 7 -22 4 -19" fill={color} />
          {/* Highlight tips */}
          <path d="M -24 -8 Q -12 -14 -2 -10 M 6 -11 Q 18 -13 26 -6" fill="none" stroke={light} strokeWidth="2.1" opacity="0.78" strokeLinecap="round" />
          <path d="M -32 22 L -33 28 M 32 22 L 33 28 M -11 10 L -11 15 M 10 10 L 10 15" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
        </g>
      );

    case 'hair_super':
      // Towering flame-like Super Saiyan anime spikes
      return (
        <g transform="translate(60, 36)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Spike belakang raksasa */}
          <polygon points="-38,14 -44,-10 -26,-2 -32,-26 -14,-14 -8,-38 4,-18 16,-36 20,-14 36,-24 28,-2 44,-8 36,14" fill={dark} />
          {/* Spike depan utama */}
          <path
            d="M -34 15 L -36 -4 L -22 3 L -22 -24 L -8 -8 L 0 -36 L 10 -10 L 24 -25 L 22 1 L 36 -4 L 32 15
               L 21 5 L 13 17 L 5 4 L 0 19 L -6 4 L -15 16 L -22 5 Z"
            fill={color}
          />
          {/* Core shine terang */}
          <path d="M -18 -15 L -11 -2 M 0 -29 L 1 -5 M 18 -16 L 13 -2 M -28 0 L -23 7 M 28 0 L 23 7" fill="none" stroke={light} strokeWidth="2.2" strokeLinecap="round" opacity="0.92" />
        </g>
      );

    case 'hair_curtain':
      // Ikemen / E-boy parted center-bangs with glossy halo
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -38 18 C -40 -10, -20 -20, 0 -17 C 20 -20, 40 -10, 38 18
               C 31 12, 26 2, 20 12 C 17 0, 10 -5, 0 -7 C -10 -5, -17 0, -20 12 C -26 2, -31 12, -38 18 Z"
            fill={color}
          />
          {/* Lipatan belahan tengah */}
          <path d="M 0 -17 Q -8 -4 -20 12 M 0 -17 Q 8 -4 20 12" fill="none" stroke={dark} strokeWidth="1.2" opacity="0.5" />
          {/* Anime glossy halo */}
          <path d="M -27 -4 Q -16 -12 -6 -9 M 6 -9 Q 16 -12 27 -4" fill="none" stroke={light} strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
          <circle cx="-2" cy="-9" r="1.2" fill={light} stroke="none" opacity="0.85" />
          <circle cx="2" cy="-9" r="1.2" fill={light} stroke="none" opacity="0.85" />
        </g>
      );

    case 'hair_hime':
      // Classic Japanese Hime cut: blunt bangs + razor cheek locks + ornament
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Dome & poni lurus */}
          <path d="M -38 14 C -38 -15, 38 -15, 38 14 L 38 35 L 26 35 L 26 9 L -26 9 L -26 35 L -38 35 Z" fill={color} />
          {/* Belahan tipis poni */}
          <path d="M -14 1 L -14 9 M 0 2 L 0 9 M 14 1 L 14 9" stroke={dark} strokeWidth="1.1" opacity="0.5" />
          {/* Halo shine khas anime */}
          <path d="M -26 -2 Q -12 -7 0 -5 Q 12 -7 26 -2" fill="none" stroke={light} strokeWidth="2.6" opacity="0.82" strokeLinecap="round" />
          <rect x="-35" y="18" width="6" height="2" rx="1" fill={light} stroke="none" opacity="0.6" />
          <rect x="29" y="18" width="6" height="2" rx="1" fill={light} stroke="none" opacity="0.6" />
          {/* Jepit bunga/hiasan samping */}
          <circle cx="26" cy="-3" r="4.5" fill={accent} stroke={dark} strokeWidth="0.9" />
          <circle cx="26" cy="-3" r="1.6" fill="#fff" stroke="none" />
        </g>
      );

    case 'hair_samurai':
      // Swept-back warrior hair + topknot sash
      return (
        <g transform="translate(60, 38)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -36 17 C -36 -10, -18 -18, 0 -18 C 18 -18, 36 -10, 36 17 L 28 8 L 22 14 L 16 1 C 6 -2, -6 -2, -16 1 L -22 14 L -28 8 Z" fill={color} />
          {/* Satu helai poni jatuh keren */}
          <path d="M -3 -4 Q -10 10 -4 19 Q 2 10 2 -4 Z" fill={color} />
          {/* Pangkal kuncir tinggi & tali */}
          <ellipse cx="3" cy="-18" rx="8" ry="5" fill={dark} />
          <rect x="-4" y="-21" width="14" height="4.5" rx="2" fill={accent} />
          <path d="M -22 -6 Q 0 -13 22 -6" fill="none" stroke={light} strokeWidth="2" opacity="0.72" strokeLinecap="round" />
        </g>
      );

    case 'hair_twintail_long':
      // Idol twin-tails front crown + square cyber hair-clips
      return (
        <g transform="translate(60, 41)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -36 16 C -38 -12, 38 -12, 36 16 L 28 8 L 21 14 L 15 3 L 7 12 L 0 2 L -7 12 L -15 3 L -21 14 L -28 8 Z"
            fill={color}
          />
          <path d="M -22 -4 Q 0 -10 22 -4" fill="none" stroke={light} strokeWidth="2.5" opacity="0.85" strokeLinecap="round" />
          {/* Jepit kotak ala vocaloid/cyber idol */}
          <rect x="-36" y="-4" width="9" height="9" rx="2" transform="rotate(-14 -31 0)" fill="#18181b" stroke={accent} strokeWidth="1.8" />
          <rect x="27" y="-4" width="9" height="9" rx="2" transform="rotate(14 31 0)" fill="#18181b" stroke={accent} strokeWidth="1.8" />
        </g>
      );

    case 'hair_shonen_flame':
      // Demon-slayer inspired layered hair with bold colored accent tips
      return (
        <g transform="translate(60, 40)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -38 14 L -34 -6 L -22 -14 L -14 -21 L -2 -16 L 10 -22 L 22 -13 L 34 -7 L 38 14
               L 30 22 L 24 8 L 16 18 L 9 4 L 0 16 L -9 4 L -16 18 L -24 8 L -30 22 Z"
            fill={color}
          />
          {/* Ujung rambut menyala 2-warna */}
          <polygon points="-33,12 -30,22 -24,8" fill={accent} stroke="none" />
          <polygon points="-19,10 -16,18 -11,8" fill={accent} stroke="none" />
          <polygon points="-4,8 0,16 4,8" fill={accent} stroke="none" />
          <polygon points="11,8 16,18 19,10" fill={accent} stroke="none" />
          <polygon points="24,8 30,22 33,12" fill={accent} stroke="none" />
          <path d="M -20 -8 Q 0 -14 20 -8" fill="none" stroke={light} strokeWidth="2.1" opacity="0.78" strokeLinecap="round" />
        </g>
      );

    case 'hair_emo_sweep':
      // Sharp asymmetrical side-swept bangs with highlight streak
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -38 18 C -39 -12, -14 -19, 6 -18 C 28 -16, 40 -2, 37 16
               L 29 6 L 20 12 L 10 0 C -2 4, -14 14, -22 28 L -26 16 L -34 26 Z"
            fill={color}
          />
          {/* Streak warna menyala */}
          <path d="M 4 -10 C -8 -2, -16 8, -21 22 C -14 10, -4 2, 8 -5 Z" fill={accent} stroke="none" opacity="0.88" />
          <path d="M -20 -8 Q 2 -14 24 -5" fill="none" stroke={light} strokeWidth="2" opacity="0.7" strokeLinecap="round" />
        </g>
      );

    case 'hair_braid':
      // Front crown + glossy bangs paired with BackHatLayer long braid
      return (
        <g transform="translate(60, 41)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M -36 16 C -37 -12, 37 -12, 36 16 C 28 7, 19 3, 12 10 C 6 2, -6 2, -12 10 C -19 3, -28 7, -36 16 Z"
            fill={color}
          />
          <path d="M -20 -4 Q 0 -10 20 -4" fill="none" stroke={light} strokeWidth="2.4" opacity="0.82" strokeLinecap="round" />
          {/* Pita permata pangkal kepang */}
          <path d="M -33 2 L -41 -2 L -39 6 Z M -33 2 L -27 -2 L -29 6 Z" fill={accent} />
          <circle cx="-33" cy="2" r="2.6" fill="#fff" />
        </g>
      );

    case 'hair_spiky':
      // Upgraded Shonen Spiky
      return (
        <g transform="translate(60, 38)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <polygon points="-34,14 -31,-8 -18,0 -10,-22 0,-4 11,-21 19,-1 32,-10 34,14 23,4 13,12 5,1 -3,11 -12,1 -22,12" fill={color} />
          <path d="M -18 -5 L -12 1 M -7 -14 L -3 -4 M 10 -13 L 12 -3 M 23 -4 L 22 4" stroke={light} strokeWidth="1.9" opacity="0.82" strokeLinecap="round" />
        </g>
      );

    case 'hair_bob':
      // Upgraded Glossy Bob
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -37 18 C -40 -14, 40 -14, 37 18 C 30 8, 20 2, 12 8 C 4 1, -4 1, -12 8 C -20 2, -30 8, -37 18 Z" fill={color} />
          <path d="M -24 -4 Q -8 -10 8 -8 Q 18 -7 25 -2" fill="none" stroke={light} strokeWidth="2.6" opacity="0.82" strokeLinecap="round" />
          <path d="M -6 2 L -5 8 M 6 2 L 5 8" stroke={dark} strokeWidth="1.1" opacity="0.45" strokeLinecap="round" />
        </g>
      );

    case 'hair_pigtail':
      // Upgraded Pigtail paired with BackHatLayer
      return (
        <g transform="translate(60, 40)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -33 10 C -33 -14, 33 -14, 33 10 Q 16 1 0 6 Q -16 1 -33 10 Z" fill={color} />
          <path d="M -20 -5 Q 0 -10 20 -5" fill="none" stroke={light} strokeWidth="2.2" opacity="0.8" strokeLinecap="round" />
          <circle cx="-30" cy="4" r="5" fill={accent} stroke={dark} strokeWidth="1.1" />
          <circle cx="30" cy="4" r="5" fill={accent} stroke={dark} strokeWidth="1.1" />
          <circle cx="-31.5" cy="2.5" r="1.4" fill="#fff" stroke="none" />
          <circle cx="28.5" cy="2.5" r="1.4" fill="#fff" stroke="none" />
        </g>
      );

    // ===== HEADGEAR KEREN / ANIME / FILM / STREETWEAR =====
    case 'ninja_band':
      return (
        <g transform="translate(60, 44)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Kain ikat kepala */}
          <path d="M -35 2 Q 0 -7 35 2 L 34 10 Q 0 2 -34 10 Z" fill={color} />
          <path d="M -34 5 Q 0 -3 34 5" fill="none" stroke={dark} strokeWidth="1.1" opacity="0.45" />
          {/* Pelat baja tengah */}
          <rect x="-15" y="-5" width="30" height="11" rx="2.5" fill="#cbd5e1" stroke="#334155" strokeWidth="1.3" />
          <rect x="-13.5" y="-3.5" width="27" height="3.5" rx="1" fill="#f8fafc" stroke="none" opacity="0.7" />
          {/* 6 paku keling */}
          {[-12, 12].map((x) => (
            <g key={x} fill="#475569" stroke="none">
              <circle cx={x} cy="-2.2" r="1" />
              <circle cx={x} cy="0.5" r="1" />
              <circle cx={x} cy="3.2" r="1" />
            </g>
          ))}
          {/* Ukiran simbol pusaran + goresan */}
          <path d="M -3 1 C -3 -2, 3 -2, 3 1 C 3 3.2, -1 3.2, -1 1.2" fill="none" stroke="#1e293b" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="-8" y1="0.8" x2="8" y2="0.8" stroke={accent} strokeWidth="1.2" opacity="0.85" />
        </g>
      );

    case 'straw_hat':
      return (
        <g transform="translate(60, 32)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Pinggiran lebar */}
          <ellipse cx="0" cy="6" rx="40" ry="9" fill="#eab308" />
          <ellipse cx="0" cy="5" rx="34" ry="6.2" fill="none" stroke="#ca8a04" strokeWidth="0.9" strokeDasharray="3 2" />
          {/* Kubah topi jerami */}
          <path d="M -22 5 C -21 -16, 21 -16, 22 5 Z" fill="#facc15" />
          {/* Tekstur anyaman */}
          <path d="M -16 -3 Q 0 -6 16 -3 M -12 -9 Q 0 -11 12 -9" fill="none" stroke="#ca8a04" strokeWidth="0.9" opacity="0.7" />
          <path d="M -10 -12 Q -4 -14 4 -12" fill="none" stroke="#fef9c3" strokeWidth="1.8" opacity="0.8" strokeLinecap="round" />
          {/* Pita ikonik */}
          <path d="M -22 1 Q 0 6 22 1 L 22 6 Q 0 11 -22 6 Z" fill={color} />
        </g>
      );

    case 'samurai_kabuto':
      return (
        <g transform="translate(60, 33)" stroke={INK} strokeWidth="1.25" strokeLinejoin="round">
          {/* Kubah helm */}
          <path d="M -29 10 C -29 -13, 29 -13, 29 10 Z" fill={dark} />
          {/* Garis tulang helm */}
          <path d="M -14 -7 Q -12 2 -14 9 M 0 -10 L 0 9 M 14 -7 Q 12 2 14 9" fill="none" stroke={color} strokeWidth="1.3" opacity="0.8" />
          {/* Visor dahi mabizashi */}
          <path d="M -31 8 Q 0 15 31 8 L 28 14 Q 0 20 -28 14 Z" fill={color} />
          {/* Tanduk bulan sabit emas (Maedate) */}
          <path d="M 0 5 C -16 2, -28 -8, -32 -23 C -22 -12, -11 -4, 0 -2 C 11 -4, 22 -12, 32 -23 C 28 -8, 16 2, 0 5 Z" fill={accent} />
          <circle cx="0" cy="-1" r="4.5" fill={color} stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'oni_horns':
      return (
        <g transform="translate(60, 36)" stroke={INK} strokeWidth="1.25" strokeLinejoin="round">
          {/* Tanduk kiri */}
          <path d="M -16 4 C -24 -4, -30 -18, -22 -28 C -20 -16, -13 -8, -7 1 Z" fill={color} />
          <path d="M -21 -8 L -14 -6 M -23 -15 L -17 -13" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M -20 -20 Q -23 -12 -18 -3" fill="none" stroke={light} strokeWidth="1.3" opacity="0.7" strokeLinecap="round" />
          {/* Tanduk kanan */}
          <path d="M 16 4 C 24 -4, 30 -18, 22 -28 C 20 -16, 13 -8, 7 1 Z" fill={color} />
          <path d="M 21 -8 L 14 -6 M 23 -15 L 17 -13" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M 20 -20 Q 23 -12 18 -3" fill="none" stroke={light} strokeWidth="1.3" opacity="0.7" strokeLinecap="round" />
          {/* Cincin pangkal */}
          <ellipse cx="-12" cy="3" rx="6" ry="2.4" transform="rotate(-18 -12 3)" fill={accent} />
          <ellipse cx="12" cy="3" rx="6" ry="2.4" transform="rotate(18 12 3)" fill={accent} />
        </g>
      );

    case 'cyber_helm':
      return (
        <g transform="translate(60, 42)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -36 16 C -37 -16, -18 -24, 0 -24 C 18 -24, 37 -16, 36 16 L 28 8 L -28 8 Z" fill={dark} />
          <path d="M -26 -8 L -8 -18 L 8 -18 L 26 -8 L 22 4 L -22 4 Z" fill={color} />
          {/* LED strip menyala */}
          <path d="M -28 5 L -12 1 L 12 1 L 28 5" fill="none" stroke={light} strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="0,-16 -4,-7 4,-7" fill={accent} stroke="none" />
          {/* Antena ear comms */}
          <rect x="-40" y="2" width="6" height="14" rx="2" fill={color} />
          <rect x="34" y="2" width="6" height="14" rx="2" fill={color} />
          <line x1="37" y1="2" x2="40" y2="-13" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="-14" r="2.2" fill={light} stroke="none" />
        </g>
      );

    case 'knight_helm':
      return (
        <g transform="translate(60, 36)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Bulu jambul atas */}
          <path d="M 0 -16 C -6 -30, 14 -32, 22 -14 C 12 -18, 6 -14, 0 -10 Z" fill={color} />
          <path d="M 4 -24 Q 12 -24 16 -17" fill="none" stroke={light} strokeWidth="1.5" opacity="0.8" strokeLinecap="round" />
          {/* Kubah baja */}
          <path d="M -28 12 C -28 -14, 28 -14, 28 12 Z" fill="#cbd5e1" />
          <path d="M 0 -12 L 0 12" stroke="#64748b" strokeWidth="1.6" />
          <path d="M -18 -2 Q -10 -10 -4 -8" fill="none" stroke="#fff" strokeWidth="2.2" opacity="0.85" strokeLinecap="round" />
          {/* List emas & rivet */}
          <rect x="-29" y="8" width="58" height="5.5" rx="2" fill={accent} />
          {[-20, -10, 0, 10, 20].map((x) => (
            <circle key={x} cx={x} cy="10.8" r="1.2" fill={INK} stroke="none" />
          ))}
        </g>
      );

    case 'valkyrie_crown':
      return (
        <g transform="translate(60, 32)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          {/* Sayap kiri & kanan */}
          <path d="M -18 4 C -30 -4, -38 -18, -32 -22 C -28 -14, -22 -12, -29 -6 C -22 -4, -17 -2, -24 2 C -18 5, -14 5, -12 7 Z" fill={light} stroke={color} />
          <path d="M 18 4 C 30 -4, 38 -18, 32 -22 C 28 -14, 22 -12, 29 -6 C 22 -4, 17 -2, 24 2 C 18 5, 14 5, 12 7 Z" fill={light} stroke={color} />
          {/* Tiara logam */}
          <polygon points="-20,10 -14,-2 -6,3 0,-12 6,3 14,-2 20,10" fill={accent} />
          <polygon points="0,-6 3.5,2 0,7 -3.5,2" fill={color} stroke="#fff" strokeWidth="0.7" />
        </g>
      );

    case 'headphones':
      return (
        <g transform="translate(60, 56)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Band atas empuk */}
          <path d="M -37 2 C -38 -36, 38 -36, 37 2" fill="none" stroke={dark} strokeWidth="6" strokeLinecap="round" />
          <path d="M -37 2 C -38 -36, 38 -36, 37 2" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M -14 -24 Q 0 -27 14 -24" fill="none" stroke={light} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          {/* Earcup kiri */}
          <rect x="-44" y="-6" width="11" height="22" rx="5" fill={dark} />
          <rect x="-42" y="-3" width="6" height="16" rx="3" fill={color} stroke={light} strokeWidth="1" />
          {/* Earcup kanan */}
          <rect x="33" y="-6" width="11" height="22" rx="5" fill={dark} />
          <rect x="36" y="-3" width="6" height="16" rx="3" fill={color} stroke={light} strokeWidth="1" />
          {/* Mic boom */}
          <path d="M -38 14 Q -32 24 -18 22" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="-17" cy="22" r="2.6" fill={color} />
        </g>
      );

    case 'dark_hood':
      return (
        <g transform="translate(60, 40)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
          {/* Bingkai hood depan melingkari wajah */}
          <path
            d="M 0 -26 C -26 -20, -44 4, -42 36 L -34 26 C -35 2, -20 -14, 0 -10 C 20 -14, 35 2, 34 26 L 42 36 C 44 4, 26 -20, 0 -26 Z"
            fill={color}
          />
          {/* Trim bercahaya di tepi hood */}
          <path d="M -34 26 C -35 2, -20 -14, 0 -10 C 20 -14, 35 2, 34 26" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          {/* Bayangan tajam dahi */}
          <path d="M -26 -4 Q 0 6 26 -4 Q 0 -12 -26 -4 Z" fill="#090910" stroke="none" opacity="0.45" />
        </g>
      );

    case 'bucket_hat':
      return (
        <g transform="translate(60, 32)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -21 2 L -17 -12 Q 0 -16 17 -12 L 21 2 Z" fill={color} />
          <path d="M -21 2 L -35 12 Q 0 18 35 12 L 21 2 Q 0 6 -21 2 Z" fill={dark} />
          <path d="M -28 8 Q 0 13 28 8" fill="none" stroke={light} strokeWidth="0.9" strokeDasharray="2 2" opacity="0.65" />
          {/* Patch bordir depan */}
          <rect x="-7" y="-7" width="14" height="6" rx="1.5" fill={accent} stroke={dark} strokeWidth="0.8" />
          <line x1="-4" y1="-4" x2="4" y2="-4" stroke={dark} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'mecha_ears':
      return (
        <g transform="translate(60, 34)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -28 8 Q 0 -8 28 8" fill="none" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" />
          {/* Telinga mecha kiri */}
          <polygon points="-28,6 -24,-20 -6,-2" fill="#1e293b" />
          <polygon points="-24,3 -22,-13 -10,-1" fill={color} stroke={light} strokeWidth="1" />
          <line x1="-21" y1="-4" x2="-15" y2="-1" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
          {/* Telinga mecha kanan */}
          <polygon points="28,6 24,-20 6,-2" fill="#1e293b" />
          <polygon points="24,3 22,-13 10,-1" fill={color} stroke={light} strokeWidth="1" />
          <line x1="21" y1="-4" x2="15" y2="-1" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );

    case 'ushanka':
      return (
        <g transform="translate(60, 34)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -26 4 C -24 -16, 24 -16, 26 4 Z" fill={color} />
          {/* Penutup telinga menggantung */}
          <rect x="-34" y="2" width="11" height="22" rx="5" fill={dark} />
          <rect x="23" y="2" width="11" height="22" rx="5" fill={dark} />
          {/* Bulu tebal depan */}
          <rect x="-25" y="-5" width="50" height="14" rx="5.5" fill={accent} />
          <path d="M -18 -2 Q -10 -4 -2 -2 M 6 -2 Q 14 -4 20 -2" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.65" strokeLinecap="round" />
          {/* Bintang emblem */}
          <polygon points="0,-2 1.6,1.5 5,1.5 2.3,3.6 3.3,7 0,5 -3.3,7 -2.3,3.6 -5,1.5 -1.6,1.5" fill={color} stroke={INK} strokeWidth="0.7" />
        </g>
      );

    // ===== ORIGINAL 17 (UPGRADED CEL-SHADED DETAIL) =====
    case 'crown':
      return (
        <g transform="translate(60, 26)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <polygon points="-19,10 -23,-10 -9,0 0,-16 9,0 23,-10 19,10" fill={color} />
          <polygon points="-16,8 -19,-5 -9,3 0,-10 9,3 19,-5 16,8" fill={light} stroke="none" opacity="0.38" />
          <rect x="-19" y="6" width="38" height="5" rx="2.2" fill={accent} />
          <circle cx="0" cy="-16" r="3" fill={accent} />
          <circle cx="-22" cy="-10" r="2.4" fill={accent} />
          <circle cx="22" cy="-10" r="2.4" fill={accent} />
          <polygon points="0,-1 3,3 0,6 -3,3" fill="#fff" stroke={dark} strokeWidth="0.7" />
          <circle cx="-10" cy="8.5" r="1.4" fill={color} stroke="none" />
          <circle cx="10" cy="8.5" r="1.4" fill={color} stroke="none" />
        </g>
      );

    case 'beanie':
      return (
        <g transform="translate(60, 29)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -23 6 C -21 -16, 21 -16, 23 6 Z" fill={color} />
          <path d="M -13 -8 Q -6 -12 0 -8 M 5 -9 Q 12 -11 16 -6" fill="none" stroke={light} strokeWidth="1.6" opacity="0.65" strokeLinecap="round" />
          <rect x="-25" y="2" width="50" height="9" rx="4.5" fill={accent} />
          {[-16, -8, 0, 8, 16].map((x) => (
            <line key={x} x1={x} y1="3" x2={x} y2="10" stroke={dark} strokeWidth="1.1" opacity="0.45" />
          ))}
          <circle cx="0" cy="-12.5" r="5.5" fill={accent} />
          <circle cx="-1.6" cy="-14" r="1.8" fill="#fff" stroke="none" opacity="0.75" />
        </g>
      );

    case 'cap':
      return (
        <g transform="translate(60, 30)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -22 5 C -20 -13, 20 -13, 22 5 Z" fill={color} />
          <path d="M -8 -9 Q 0 0 -1 5 M 8 -9 Q 1 0 1 5" fill="none" stroke={dark} strokeWidth="1.1" opacity="0.5" />
          <circle cx="0" cy="-10.5" r="2.4" fill={accent} />
          <path d="M -22 4 L 30 5 C 30 10, 12 12, -22 8 Z" fill={accent} />
          <path d="M -6 -2 L 6 -2" stroke={light} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    case 'cat':
      return (
        <g transform="translate(60, 32)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -27 4 Q 0 -10 27 4" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
          <polygon points="-25,4 -21,-15 -7,-1" fill={color} />
          <polygon points="-22,2 -19,-9 -11,-1" fill={accent} stroke="none" />
          <polygon points="25,4 21,-15 7,-1" fill={color} />
          <polygon points="22,2 19,-9 11,-1" fill={accent} stroke="none" />
        </g>
      );

    case 'bow':
      return (
        <g transform="translate(77, 32) rotate(16)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <polygon points="0,0 -14,-8 -12,8" fill={color} />
          <polygon points="0,0 14,-8 12,8" fill={color} />
          <line x1="-9" y1="0" x2="-3" y2="0" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="9" y1="0" x2="3" y2="0" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="0" cy="0" r="4" fill={accent} />
        </g>
      );

    case 'chef':
      return (
        <g transform="translate(60, 26)" stroke="#94a3b8" strokeWidth="1.1" strokeLinejoin="round">
          <circle cx="-12" cy="-5" r="10" fill="#fff" />
          <circle cx="12" cy="-5" r="10" fill="#fff" />
          <circle cx="0" cy="-11" r="12" fill="#fff" />
          <path d="M -7 -10 Q -4 -3 -5 1 M 7 -10 Q 4 -3 5 1" fill="none" stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="-17" y="1" width="34" height="9" rx="2.5" fill={color} stroke={INK} />
          <line x1="-15" y1="4" x2="15" y2="4" stroke={accent} strokeWidth="1.4" />
        </g>
      );

    case 'beret':
      return (
        <g transform="translate(60, 29) rotate(-8)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <ellipse cx="0" cy="2" rx="24" ry="8" fill={color} />
          <path d="M -16 0 C -12 -12, 16 -12, 18 0 Z" fill={color} />
          <path d="M -13 -3 Q 0 -7 13 -3" fill="none" stroke={light} strokeWidth="1.8" opacity="0.65" strokeLinecap="round" />
          <line x1="0" y1="-9" x2="2" y2="-14.5" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );

    case 'wizard':
      return (
        <g transform="translate(60, 29)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <polygon points="-18,5 5,-25 18,5" fill={color} />
          <rect x="-15" y="0.5" width="30" height="4.5" fill={accent} />
          <rect x="-3" y="0" width="6" height="5.5" rx="1" fill="#fbbf24" />
          <ellipse cx="0" cy="5.5" rx="28" ry="5.2" fill={dark} />
          <polygon points="3,-13 4.6,-9 8.6,-9 5.3,-6.5 6.5,-3 3,-5.2 -0.5,-3 0.7,-6.5 -2.6,-9 1.4,-9" fill="#fef08a" stroke="none" />
        </g>
      );

    case 'cowboy':
      return (
        <g transform="translate(60, 30)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -30 2 Q 0 10 30 2 Q 22 -3 15 1 L 12 -12 Q 0 -7 -12 -12 L -15 1 Q -22 -3 -30 2 Z" fill={color} />
          <rect x="-14.5" y="-3" width="29" height="4" rx="1.5" fill={accent} />
          <rect x="-3.5" y="-3.8" width="7" height="5.5" rx="1" fill="#fbbf24" />
        </g>
      );

    case 'astronaut_helm':
      return (
        <g transform="translate(60, 62)">
          <circle cx="0" cy="0" r="40" fill={light} fillOpacity="0.16" stroke={color} strokeWidth="4" />
          <circle cx="0" cy="0" r="37" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
          <rect x="-44" y="-7" width="6" height="14" rx="3" fill={color} stroke={INK} strokeWidth="1" />
          <rect x="38" y="-7" width="6" height="14" rx="3" fill={color} stroke={INK} strokeWidth="1" />
          <path d="M -26 -22 Q -14 -32 -2 -28" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity="0.8" />
          <circle cx="21" cy="-26" r="2.4" fill="#fff" opacity="0.65" />
        </g>
      );

    case 'doctor_cap':
      return (
        <g transform="translate(60, 32)" stroke={INK} strokeWidth="1.1">
          <line x1="-25" y1="2" x2="25" y2="2" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="0" cy="1" r="8.6" fill="#cbd5e1" stroke={color} strokeWidth="2.2" />
          <circle cx="0" cy="1" r="4.8" fill="#f8fafc" stroke="none" />
          <path d="M -3.5 -2.5 L 3.5 4.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case 'pirate':
      return (
        <g transform="translate(60, 29)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -32 5 Q 0 -22 32 5 Q 14 2 0 4 Q -14 2 -32 5 Z" fill="#18181b" stroke={color} strokeWidth="2" />
          <path d="M -26 3 Q 0 -2 26 3" fill="none" stroke={accent} strokeWidth="1.5" />
          <circle cx="0" cy="-6" r="4.5" fill={accent} stroke="none" />
          <line x1="-6" y1="-1" x2="6" y2="-10" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="6" y1="-1" x2="-6" y2="-10" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );

    case 'grad':
      return (
        <g transform="translate(60, 28)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <polygon points="0,-12 27,-2 0,8 -27,-2" fill="#1e293b" stroke={color} strokeWidth="1.8" />
          <rect x="-13" y="2" width="26" height="7" rx="1.5" fill="#0f172a" />
          <circle cx="0" cy="-2" r="2.2" fill={accent} stroke="none" />
          <line x1="21" y1="-2" x2="24" y2="13" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="24,11 21,18 27,18" fill={accent} />
        </g>
      );

    default: // halo
      return (
        <g>
          <ellipse cx="60" cy="17" rx="22" ry="6" fill="none" stroke={color} strokeWidth="5.5" opacity="0.35" />
          <ellipse cx="60" cy="17" rx="22" ry="6" fill="none" stroke={color} strokeWidth="3.5" />
          <ellipse cx="60" cy="17" rx="22" ry="6" fill="none" stroke="#fff" strokeWidth="1.3" opacity="0.88" />
        </g>
      );
  }
}
