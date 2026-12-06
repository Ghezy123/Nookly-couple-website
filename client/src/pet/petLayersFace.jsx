const INK = '#1f1629';

/**
 * Layer Wajah, Mata Anime, Topeng & Kacamata (23 model detail).
 * Posisi mata Nooki: kiri (46, 62), kanan (74, 62), hidung (60, 69), mulut (60, 74).
 */
export function FaceLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#fff', accent, glow = color } = item;

  switch (style) {
    // ===== MATA ANIME, TOPENG & VISOR KEREN =====
    case 'blindfold':
      // Gojo-style folded fabric blindfold wrapped cleanly across eyes
      return (
        <g transform="translate(60, 62)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -36 -8 Q 0 -13 36 -8 L 35 8 Q 0 13 -35 8 Z" fill={dark} />
          <path d="M -35 -5 Q 0 -9 35 -5 L 34 4 Q 0 8 -34 4 Z" fill={color} opacity="0.85" stroke="none" />
          {/* Lipatan kain realistis */}
          <path d="M -28 -2 Q -8 2 18 -3 M -22 4 Q 4 7 26 2" fill="none" stroke={light} strokeWidth="1" opacity="0.45" strokeLinecap="round" />
          {/* Kilau energi samar di balik penutup mata */}
          <circle cx="-14" cy="0" r="2.6" fill={accent} stroke="none" opacity="0.35" />
          <circle cx="14" cy="0" r="2.6" fill={accent} stroke="none" opacity="0.35" />
        </g>
      );

    case 'crimson_eye':
      // Sharingan-inspired 3-tomoe glowing anime eyes
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <circle cx={x} cy="0" r="8.2" fill={glow} opacity="0.3" />
              <circle cx={x} cy="0" r="6.8" fill={color} stroke="#09090b" strokeWidth="1.3" />
              <circle cx={x} cy="0" r="4.1" fill="none" stroke="#09090b" strokeWidth="0.95" />
              <circle cx={x} cy="0" r="1.8" fill="#09090b" />
              {/* 3 tomoe dots */}
              <circle cx={x} cy="-4.1" r="1.25" fill="#09090b" />
              <circle cx={x + 3.5} cy="2.1" r="1.25" fill="#09090b" />
              <circle cx={x - 3.5} cy="2.1" r="1.25" fill="#09090b" />
              {/* Refleksi glossy */}
              <circle cx={x + 2.2} cy="-2.4" r="1.3" fill="#fff" opacity="0.85" />
            </g>
          ))}
        </g>
      );

    case 'void_eye':
      // Six-Eyes / Infinity luminous multi-ring mystic eyes
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <circle cx={x} cy="0" r="9.5" fill={glow} opacity="0.35" />
              <circle cx={x} cy="0" r="7" fill={dark} stroke={light} strokeWidth="1.1" />
              <circle cx={x} cy="0" r="5.3" fill={color} />
              <circle cx={x} cy="0" r="3.4" fill={light} />
              <circle cx={x} cy="0" r="1.5" fill="#fff" />
              {/* Starlight flare */}
              <path d={`M ${x - 8} 0 L ${x + 8} 0 M ${x} -8 L ${x} 8`} stroke="#fff" strokeWidth="0.7" opacity="0.7" />
              <circle cx={x + 2.4} cy="-2.2" r="1.5" fill="#fff" />
            </g>
          ))}
        </g>
      );

    case 'kitsune_mask':
      // Ornate Japanese fox mask tilted cleanly or worn across face
      return (
        <g transform="translate(60, 63)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -24 -12 L -20 -23 L -9 -14 Q 0 -17 9 -14 L 20 -23 L 24 -12 C 28 2, 16 18, 0 21 C -16 18, -28 2, -24 -12 Z" fill="#f8fafc" />
          {/* Telinga dalam */}
          <polygon points="-20,-13 -18,-19 -12,-14" fill={color} stroke="none" />
          <polygon points="20,-13 18,-19 12,-14" fill={color} stroke="none" />
          {/* Ukiran merah/warna kitsune */}
          <path d="M 0 -12 L -3 -5 L 0 -1 L 3 -5 Z" fill={color} stroke="none" />
          <path d="M -19 4 Q -12 8 -8 12 M 19 4 Q 12 8 8 12" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          {/* Celah mata tajam */}
          <path d="M -18 -2 Q -11 -7 -5 -1 Q -11 2 -18 -2 Z" fill="#0f172a" />
          <path d="M 18 -2 Q 11 -7 5 -1 Q 11 2 18 -2 Z" fill="#0f172a" />
          <path d="M -19 -2 L -23 -4 M 19 -2 L 23 -4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          {/* Hidung & senyum */}
          <polygon points="0,7 -2.5,5 2.5,5" fill="#0f172a" stroke="none" />
          <path d="M -5 12 Q 0 15 5 12" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
          {/* Rumbai samping */}
          <line x1="25" y1="-2" x2="29" y2="11" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'oni_mask':
      // Badass lower-face samurai fanged half-mask (Menpo / Ghoul vibe)
      return (
        <g transform="translate(60, 75)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          {/* Tali masker */}
          <line x1="-34" y1="-4" x2="-22" y2="-2" stroke={dark} strokeWidth="2.4" />
          <line x1="34" y1="-4" x2="22" y2="-2" stroke={dark} strokeWidth="2.4" />
          {/* Badan topeng bawah */}
          <path d="M -24 -5 Q 0 -12 24 -5 L 20 9 Q 0 18 -20 9 Z" fill="#18181b" stroke={color} strokeWidth="1.6" />
          {/* Mulut menyeringai + taring tajam */}
          <path d="M -16 1 Q 0 9 16 1 Q 0 4 -16 1 Z" fill={color} stroke="none" />
          <polygon points="-13,1 -10,-4 -7,2" fill="#f8fafc" stroke={INK} strokeWidth="0.7" />
          <polygon points="13,1 10,-4 7,2" fill="#f8fafc" stroke={INK} strokeWidth="0.7" />
          <polygon points="-4,3 -2,-1 0,3" fill="#f8fafc" stroke={INK} strokeWidth="0.6" />
          <polygon points="4,3 2,-1 0,3" fill="#f8fafc" stroke={INK} strokeWidth="0.6" />
          {/* Garis pelindung pipi */}
          <path d="M -18 -2 L -14 6 M 18 -2 L 14 6" stroke={accent} strokeWidth="1" opacity="0.75" />
        </g>
      );

    case 'cyber_visor':
      // Sleek glowing wraparound sci-fi hologram visor
      return (
        <g transform="translate(60, 62)">
          <path d="M -31 -7 L 31 -7 L 26 7 L 8 7 L 0 3 L -8 7 L -26 7 Z" fill={color} fillOpacity="0.65" stroke={light} strokeWidth="2" strokeLinejoin="round" />
          <path d="M -27 -4 L 27 -4 L 23 4 L 7 4 L 0 1 L -7 4 L -23 4 Z" fill={glow} fillOpacity="0.35" />
          {/* Target HUD garis */}
          <line x1="-22" y1="-1" x2="-8" y2="-1" stroke="#fff" strokeWidth="1.5" opacity="0.9" strokeLinecap="round" />
          <line x1="12" y1="1" x2="21" y2="1" stroke="#fff" strokeWidth="1.2" opacity="0.75" strokeLinecap="round" />
          <circle cx="15" cy="-1.5" r="1.4" fill="#fff" />
          {/* Modul samping */}
          <rect x="-35" y="-6" width="5" height="10" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1" />
          <rect x="30" y="-6" width="5" height="10" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1" />
        </g>
      );

    case 'scouter':
      // One-eye Dragon-style energy power-level scouter
      return (
        <g transform="translate(60, 62)">
          <path d="M 3 -8 L 28 -8 L 28 7 L 6 7 L 1 2 Z" fill={color} fillOpacity="0.6" stroke={light} strokeWidth="1.6" strokeLinejoin="round" />
          {/* Readout digital */}
          <polygon points="14,-3 18,0 14,3 10,0" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.9" />
          <line x1="20" y1="-4" x2="25" y2="-4" stroke="#fff" strokeWidth="1" opacity="0.85" />
          <line x1="21" y1="-1" x2="25" y2="-1" stroke="#fff" strokeWidth="1" opacity="0.85" />
          <line x1="19" y1="2" x2="25" y2="2" stroke="#fff" strokeWidth="1" opacity="0.85" />
          {/* Earpiece putih/metal */}
          <rect x="27" y="-7" width="9" height="14" rx="3" fill="#e2e8f0" stroke={INK} strokeWidth="1.2" />
          <circle cx="31.5" cy="0" r="2.2" fill={color} />
        </g>
      );

    case 'tech_mask':
      // Structured stealth streetwear half-mask with twin filter vents
      return (
        <g transform="translate(60, 76)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -35 -6 L -20 -1 M 35 -6 L 20 -1" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M -21 -4 L 0 -10 L 21 -4 L 18 9 L 0 15 L -18 9 Z" fill="#18181b" stroke={color} strokeWidth="1.4" />
          <line x1="0" y1="-9" x2="0" y2="14" stroke="#334155" strokeWidth="1.2" />
          {/* Twin filter vents */}
          <circle cx="-10" cy="3" r="4.2" fill="#0f172a" stroke={color} strokeWidth="1.2" />
          <circle cx="10" cy="3" r="4.2" fill="#0f172a" stroke={color} strokeWidth="1.2" />
          <line x1="-12" y1="3" x2="-8" y2="3" stroke={accent} strokeWidth="1.2" />
          <line x1="8" y1="3" x2="12" y2="3" stroke={accent} strokeWidth="1.2" />
        </g>
      );

    case 'eyepatch_scar':
      // Warrior eyepatch + diagonal battle scar across other eye
      return (
        <g transform="translate(60, 62)">
          {/* Tali diagonal */}
          <line x1="-32" y1="-12" x2="32" y2="6" stroke="#18181b" strokeWidth="2.5" />
          {/* Eyepatch kiri */}
          <path d="M -24 -6 Q -14 -11 -4 -5 Q -5 9 -14 10 Q -24 8 -24 -6 Z" fill="#18181b" stroke={color} strokeWidth="1.7" />
          <path d="M -18 -2 L -10 3" stroke={accent} strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
          {/* Luka goresan keren di mata kanan */}
          <path d="M 10 -12 L 18 11" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 10 -12 L 18 11" stroke={light} strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
          <line x1="10" y1="-5" x2="14" y2="-6" stroke={dark} strokeWidth="1.1" strokeLinecap="round" />
          <line x1="14" y1="5" x2="18" y2="4" stroke={dark} strokeWidth="1.1" strokeLinecap="round" />
        </g>
      );

    case 'anime_glint':
      // Smart anime protagonist glasses with dramatic opaque white light glint
      return (
        <g transform="translate(60, 62)" stroke={INK} strokeWidth="1.15">
          {[-14, 14].map((x) => (
            <g key={x}>
              <rect x={x - 10} y="-6.5" width="20" height="12" rx="2.5" fill="#f8fafc" fillOpacity="0.9" stroke={color} strokeWidth="2.2" />
              <polygon points={`${x - 8},-5 ${x - 2},-5 ${x - 9},4`} fill={light} stroke="none" />
              <line x1={x - 10} y1="-5.5" x2={x + 10} y2="-5.5" stroke={dark} strokeWidth="2.8" />
            </g>
          ))}
          <line x1="-4" y1="-3" x2="4" y2="-3" stroke={dark} strokeWidth="2.2" />
          {/* Kilau bintang dramatis di sudut kiri */}
          <path d="M -24 -7 L -22.2 -2.2 L -17 -1 L -22.2 0.2 L -24 5 L -25.8 0.2 L -31 -1 L -25.8 -2.2 Z" fill="#fff" stroke={color} strokeWidth="0.7" />
        </g>
      );

    case 'aviator':
      // Classic metallic teardrop pilot sunglasses
      return (
        <g transform="translate(60, 63)">
          <path d="M -25 -6 L -4 -6 Q -3 8 -14 9 Q -26 8 -25 -6 Z" fill="#0f172a" fillOpacity="0.9" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          <path d="M 4 -6 L 25 -6 Q 26 8 14 9 Q 3 8 4 -6 Z" fill="#0f172a" fillOpacity="0.9" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          {/* Double bridge */}
          <line x1="-5" y1="-6" x2="5" y2="-6" stroke={accent} strokeWidth="1.8" />
          <line x1="-4" y1="-2.5" x2="4" y2="-2.5" stroke={accent} strokeWidth="1.5" />
          {/* Tinted sheen */}
          <path d="M -22 -4 L -9 -4 L -18 5 Z" fill={color} opacity="0.45" />
          <path d="M 7 -4 L 20 -4 L 11 5 Z" fill={color} opacity="0.45" />
        </g>
      );

    case 'y2k_speed':
      // Sharp aerodynamic futuristic wraparound shades
      return (
        <g transform="translate(60, 62)">
          <path d="M -32 -4 Q -16 -9 -2 -3 L 2 -3 Q 16 -9 32 -4 L 27 5 Q 15 9 3 2 L -3 2 Q -15 9 -27 5 Z" fill="#18181b" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M -26 -2 Q -15 -6 -6 -2" fill="none" stroke={light} strokeWidth="2" opacity="0.75" strokeLinecap="round" />
          <path d="M 6 -2 Q 15 -6 26 -2" fill="none" stroke={light} strokeWidth="2" opacity="0.75" strokeLinecap="round" />
        </g>
      );

    case 'phantom_mask':
      // Jagged masquerade half-mask ala phantom thief
      return (
        <g transform="translate(60, 61)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M -31 -6 L -18 -11 L -6 -4 L 0 -10 L 6 -4 L 18 -11 L 31 -6 L 25 7 L 10 8 L 0 2 L -10 8 L -25 7 Z" fill={color} />
          {/* Lubang mata tajam */}
          <path d="M -21 -1 Q -14 -6 -7 0 Q -14 4 -21 -1 Z" fill="#fff" />
          <path d="M 21 -1 Q 14 -6 7 0 Q 14 4 21 -1 Z" fill="#fff" />
          <circle cx="-14" cy="-0.5" r="2.1" fill="#0f172a" stroke="none" />
          <circle cx="14" cy="-0.5" r="2.1" fill="#0f172a" stroke="none" />
          <path d="M -28 -5 L -18 -9 M 28 -5 L 18 -9" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );

    case 'curse_mark':
      // Symmetrical sharp cursed anime facial tattoos
      return (
        <g transform="translate(60, 62)" fill={color} stroke={dark} strokeWidth="0.5" opacity="0.92">
          {/* Segel dahi */}
          <path d="M 0 -22 L -6 -16 L 0 -13 L 6 -16 Z" />
          <path d="M -16 -17 L -8 -14 L -12 -11 Z M 16 -17 L 8 -14 L 12 -11 Z" />
          {/* Garis pipi tajam */}
          <path d="M -30 4 L -20 7 L -26 11 Z M -27 12 L -18 14 L -23 17 Z" />
          <path d="M 30 4 L 20 7 L 26 11 Z M 27 12 L 18 14 L 23 17 Z" />
          {/* Garis batang hidung */}
          <rect x="-5" y="4" width="10" height="2.2" rx="1" />
        </g>
      );

    // ===== ORIGINAL 9 (UPGRADED) =====
    case 'shades':
      return (
        <g transform="translate(60, 62)">
          <rect x="-25" y="-8" width="21" height="14" rx="4.5" fill="#18181b" stroke={color} strokeWidth="2.3" />
          <rect x="4" y="-8" width="21" height="14" rx="4.5" fill="#18181b" stroke={color} strokeWidth="2.3" />
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={color} strokeWidth="2.4" />
          <line x1="-20" y1="-4" x2="-13" y2="3" stroke="#fff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
          <line x1="9" y1="-4" x2="16" y2="3" stroke="#fff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
        </g>
      );

    case 'round':
      return (
        <g transform="translate(60, 62)">
          <circle cx="-14" cy="0" r="10.2" fill={light} fillOpacity="0.22" stroke={color} strokeWidth="2.4" />
          <circle cx="14" cy="0" r="10.2" fill={light} fillOpacity="0.22" stroke={color} strokeWidth="2.4" />
          <line x1="-3.8" y1="0" x2="3.8" y2="0" stroke={color} strokeWidth="2.2" />
          <path d="M -18 -4 Q -15 -6.5 -12 -4" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.75" strokeLinecap="round" />
          <path d="M 10 -4 Q 13 -6.5 16 -4" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.75" strokeLinecap="round" />
        </g>
      );

    case 'star':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <polygon points={`${x},-11 ${x + 3.4},-3.2 ${x + 11},-3.2 ${x + 4.8},2 ${x + 6.8},10 ${x},5.2 ${x - 6.8},10 ${x - 4.8},2 ${x - 11},-3.2 ${x - 3.4},-3.2`} fill={color} fillOpacity="0.86" stroke={accent} strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx={x - 2} cy="-2" r="1.5" fill="#fff" opacity="0.8" />
            </g>
          ))}
          <line x1="-4" y1="-1" x2="4" y2="-1" stroke={accent} strokeWidth="2.2" />
        </g>
      );

    case 'heart':
      return (
        <g transform="translate(60, 62)">
          {[-14, 14].map((x) => (
            <g key={x}>
              <path d={`M ${x} 8 C ${x - 13} -1 ${x - 8.5} -11 ${x} -4 C ${x + 8.5} -11 ${x + 13} -1 ${x} 8 Z`} fill={color} fillOpacity="0.88" stroke={accent} strokeWidth="1.5" />
              <circle cx={x - 3} cy="-3" r="1.6" fill="#fff" opacity="0.75" />
            </g>
          ))}
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke={accent} strokeWidth="2.2" />
        </g>
      );

    case 'blush':
      return (
        <g transform="translate(60, 74)">
          <ellipse cx="-23" cy="0" rx="9" ry="5" fill={color} opacity="0.85" />
          <ellipse cx="23" cy="0" rx="9" ry="5" fill={color} opacity="0.85" />
          <path d="M -27 -1 L -25 2 M -23 -1 L -21 2 M 21 -1 L 23 2 M 25 -1 L 27 2" stroke="#fff" strokeWidth="1.2" opacity="0.7" strokeLinecap="round" />
        </g>
      );

    case 'mustache':
      return (
        <g>
          <path d="M 42 76 Q 51 68 60 75 Q 69 68 78 76 Q 69 82 60 77 Q 51 82 42 76 Z" fill={color} stroke={INK} strokeWidth="1" />
          <path d="M 47 74.5 Q 53 71.5 58 74.5" fill="none" stroke={light} strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
        </g>
      );

    case 'monocle':
      return (
        <g transform="translate(74, 62)">
          <circle cx="0" cy="0" r="10.2" fill={light} fillOpacity="0.24" stroke={color} strokeWidth="2.4" />
          <path d="M -4 -4 Q 0 -6.5 4 -4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.8" strokeLinecap="round" />
          <path d="M 9 4 Q 14 14 11 24" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="2 1.5" />
        </g>
      );

    case 'mask':
      return (
        <g transform="translate(60, 62)" stroke={INK} strokeWidth="1.1">
          <rect x="-26" y="-8.5" width="52" height="16.5" rx="8.2" fill={color} />
          <path d="M -17 0 Q -11.5 4 -6 0 M 6 0 Q 11.5 4 17 0" stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );

    default: // bandaid
      return (
        <g transform="translate(80, 71) rotate(-20)" stroke={INK} strokeWidth="0.9">
          <rect x="-8" y="-3.8" width="16" height="7.6" rx="3.2" fill={color} />
          <rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill={accent} stroke="none" opacity="0.9" />
          <circle cx="-1.2" cy="-1.1" r="0.65" fill={dark} stroke="none" />
          <circle cx="1.2" cy="1.1" r="0.65" fill={dark} stroke="none" />
        </g>
      );
  }
}
