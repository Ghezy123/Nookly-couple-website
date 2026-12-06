const INK = '#1f1629';

/**
 * Layer Tangan: Pedang, Senjata Anime/Film & Properti Dunia Nyata (30 model detail).
 */
export function HandLayer({ item }) {
  if (!item) return null;
  const { style, color, dark = color, light = '#fff', accent, glow = color } = item;

  switch (style) {
    // ===== SENJATA ANIME, FILM & PEDANG BARU =====
    case 'katana':
      // Sleek curved Nichirin katana with wavy hamon edge, ornate tsuba & diamond tsuka wrap
      return (
        <g transform="translate(105, 73) rotate(24)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          {/* Glow halus bilah */}
          <path d="M -1 6 Q -3 -16 2 -34 Q 5 -22 3 6 Z" fill={glow} stroke="none" opacity="0.28" />
          {/* Bilah melengkung */}
          <path d="M -1.4 5 Q -2.6 -16 1.5 -32 L 3.8 -28 Q 1.2 -14 2 5 Z" fill="#f1f5f9" />
          {/* Sisi warna Nichirin + hamon bergelombang */}
          <path d="M -1.2 5 Q -2.3 -15 1.4 -31 L 2.2 -29 Q -0.4 -14 0.4 5 Z" fill={color} stroke="none" opacity="0.88" />
          {/* Tsuba (pelindung tangan) */}
          <ellipse cx="0.5" cy="5.5" rx="6.5" ry="2.2" fill={accent} />
          <ellipse cx="0.5" cy="5.5" rx="3" ry="1" fill={dark} stroke="none" />
          {/* Gagang tsuka dibalut berlian */}
          <rect x="-1.6" y="7" width="4" height="12" rx="1" fill="#18181b" />
          <path d="M -1.4 9 L 2.2 11.5 L -1.4 14 L 2.2 16.5" fill="none" stroke={color} strokeWidth="1" />
          <rect x="-1.8" y="18.2" width="4.4" height="2" rx="0.8" fill={accent} />
        </g>
      );

    case 'katana_dual':
      // Crossed twin razor katanas emitting energy glow
      return (
        <g transform="translate(104, 72)" stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          {[-26, 26].map((rot, i) => (
            <g key={rot} transform={`rotate(${rot})`}>
              <path d="M -1.5 6 Q -2.2 -14 1.2 -28 L 3.4 -24 Q 1 -12 1.8 6 Z" fill={i === 0 ? '#f8fafc' : light} />
              <path d="M -1.3 6 Q -2 -13 1.2 -27 L 2 -25 Q -0.2 -12 0.4 6 Z" fill={i === 0 ? color : dark} stroke="none" />
              <rect x="-5.2" y="5" width="11" height="2.4" rx="1.1" fill={accent} />
              <rect x="-1.4" y="7.4" width="3.4" height="9.5" rx="0.8" fill="#18181b" />
              <line x1="-1.2" y1="10" x2="1.8" y2="12" stroke={color} strokeWidth="0.9" />
              <line x1="-1.2" y1="13" x2="1.8" y2="15" stroke={color} strokeWidth="0.9" />
            </g>
          ))}
        </g>
      );

    case 'buster_sword':
      // Colossal broad greatsword (Cloud / Guts style) with twin glowing materia slots
      return (
        <g transform="translate(106, 72) rotate(22)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          {/* Bilah raksasa */}
          <polygon points="-5.5,6 -5.5,-24 0,-33 5.5,-20 5.5,6" fill="#475569" />
          {/* Sisi tajam perak */}
          <polygon points="2.2,6 2.2,-27 5.5,-20 5.5,6" fill="#e2e8f0" stroke="none" />
          {/* 2 slot materia bercahaya */}
          <circle cx="-1.8" cy="-1" r="2.1" fill={color} stroke={light} strokeWidth="0.8" />
          <circle cx="-1.8" cy="-7" r="2.1" fill={accent} stroke="#fff" strokeWidth="0.8" />
          {/* Garis baut guard */}
          <rect x="-8" y="5.5" width="16" height="3.8" rx="1.2" fill="#1e293b" />
          <rect x="-2" y="9.3" width="4" height="10.5" rx="1" fill="#78350f" />
          <line x1="-1.8" y1="12" x2="1.8" y2="13.5" stroke="#e2e8f0" strokeWidth="0.9" />
          <line x1="-1.8" y1="15.5" x2="1.8" y2="17" stroke="#e2e8f0" strokeWidth="0.9" />
        </g>
      );

    case 'flame_blade':
      // Ancient dark greatsword wreathed in sharp stylized flames
      return (
        <g transform="translate(105, 72) rotate(20)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          {/* Lidah api menyelimuti bilah */}
          <path d="M -7 2 Q -11 -10 -4 -18 Q -9 -24 0 -35 Q 9 -24 5 -16 Q 11 -8 6 3 Z" fill={glow} stroke="none" opacity="0.55" />
          <path d="M -5 4 Q -8 -8 -2 -16 Q -5 -22 0 -31 Q 6 -20 3 -12 Q 8 -5 4 4 Z" fill={color} stroke="none" opacity="0.85" />
          {/* Bilah gelap bergerigi */}
          <polygon points="-2.5,5 -3.5,-6 -1.8,-10 -3,-19 0,-27 3,-19 1.8,-10 3.5,-6 2.5,5" fill="#1e1b2e" stroke="#fef08a" strokeWidth="0.8" />
          <line x1="0" y1="-24" x2="0" y2="4" stroke="#fef08a" strokeWidth="1.2" />
          {/* Guard sayap api */}
          <polygon points="-8.5,3 -4,7 4,7 8.5,3 5,9 -5,9" fill={accent} />
          <rect x="-1.8" y="8" width="3.6" height="9" rx="1" fill={dark} />
          <circle cx="0" cy="18" r="2.4" fill="#fef08a" />
        </g>
      );

    case 'frost_blade':
      // Faceted crystalline translucent ice blade with runes
      return (
        <g transform="translate(105, 72) rotate(20)" stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          <polygon points="-3.8,5 -5,-12 0,-32 5,-12 3.8,5" fill={color} opacity="0.92" />
          <polygon points="0,-32 5,-12 3.8,5 0,5" fill={light} stroke="none" opacity="0.72" />
          <polygon points="0,-24 -2.2,-10 0,-2 2.2,-10" fill="#fff" stroke="none" opacity="0.75" />
          {/* Guard kristal es */}
          <polygon points="-9,5 -4,2 0,6 4,2 9,5 4,9 0,7 -4,9" fill={light} stroke={dark} strokeWidth="0.9" />
          <rect x="-1.6" y="7.5" width="3.2" height="9.5" rx="1" fill={dark} />
          <polygon points="0,16 2.8,19 0,22 -2.8,19" fill={light} />
        </g>
      );

    case 'scythe':
      // Tall curved reaper crescent scythe with glowing razor edge
      return (
        <g transform="translate(106, 74) rotate(14)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          {/* Gagang panjang */}
          <rect x="-1.6" y="-22" width="3.2" height="44" rx="1.4" fill="#18181b" />
          <line x1="-1.6" y1="4" x2="1.6" y2="6" stroke={color} strokeWidth="1.1" />
          <line x1="-1.6" y1="8" x2="1.6" y2="10" stroke={color} strokeWidth="1.1" />
          {/* Bilah sabit raksasa */}
          <path d="M 1 -20 C -14 -26, -26 -16, -24 2 C -20 -9, -11 -13, 1 -10 Z" fill="#334155" />
          {/* Sisi tajam menyala */}
          <path d="M 0 -10 C -11 -13, -20 -9, -24 2 C -21 -6, -12 -10, 0 -8 Z" fill={color} stroke={light} strokeWidth="0.6" />
          {/* Ujung tombak atas */}
          <polygon points="0,-28 4,-19 -2,-19" fill={accent} />
          <circle cx="0" cy="-16" r="2.6" fill={glow} stroke="#fff" strokeWidth="0.7" />
        </g>
      );

    case 'double_saber':
      // Dual-ended glowing plasma lightsaber staff
      return (
        <g transform="translate(105, 72) rotate(28)">
          {/* Bilah atas */}
          <rect x="-3.4" y="-31" width="6.8" height="25" rx="3.4" fill={glow} opacity="0.48" />
          <rect x="-1.7" y="-30" width="3.4" height="24" rx="1.7" fill="#fff" stroke={color} strokeWidth="0.9" />
          {/* Bilah bawah */}
          <rect x="-3.4" y="8" width="6.8" height="25" rx="3.4" fill={glow} opacity="0.48" />
          <rect x="-1.7" y="8" width="3.4" height="24" rx="1.7" fill="#fff" stroke={color} strokeWidth="0.9" />
          {/* Hilt ganda metalik */}
          <rect x="-2.8" y="-7" width="5.6" height="16" rx="1.4" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
          <line x1="-2.5" y1="-3" x2="2.5" y2="-3" stroke={accent} strokeWidth="1.4" />
          <line x1="-2.5" y1="5" x2="2.5" y2="5" stroke={accent} strokeWidth="1.4" />
          <circle cx="0" cy="1" r="1.4" fill={color} />
        </g>
      );

    case 'shadow_dagger':
      // Solo-Leveling inspired curved jagged assassin fang dagger
      return (
        <g transform="translate(105, 74) rotate(24)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          <path d="M -2 5 C -7 -4, -3 -16, 4 -24 C 3 -13, 6 -4, 3 5 Z" fill={dark} />
          <path d="M 0 4 C -3 -4, -1 -14, 4 -24 C 4 -14, 2 -4, 2 4 Z" fill={color} stroke={light} strokeWidth="0.6" />
          {/* Lekukan taring */}
          <polygon points="-3,-4 -6,-7 -2,-10" fill={light} stroke="none" />
          {/* Guard & grip melingkar */}
          <path d="M -6 5 Q 0 1 6 5 L 3 8 L -3 8 Z" fill={accent} />
          <rect x="-1.8" y="7.5" width="3.6" height="9" rx="1" fill="#f8fafc" />
          <circle cx="0" cy="18.5" r="2.6" fill="none" stroke={accent} strokeWidth="1.6" />
        </g>
      );

    case 'thunder_hammer':
      // Engraved rectangular warhammer (Mjolnir vibe) with lightning crackle
      return (
        <g transform="translate(105, 73) rotate(18)" stroke={INK} strokeWidth="1.05" strokeLinejoin="round">
          {/* Gagang kulit */}
          <rect x="-2" y="-2" width="4" height="18" rx="1.2" fill="#78350f" />
          <path d="M 0 16 Q -4 21 2 22 Q 5 20 1 16" fill="none" stroke="#92400e" strokeWidth="1.5" />
          {/* Kepala palu logam */}
          <path d="M -11 -16 L 11 -16 L 13 -12 L 13 -4 L 11 0 L -11 0 L -13 -4 L -13 -12 Z" fill="#94a3b8" />
          <rect x="-10" y="-14" width="20" height="4" fill="#e2e8f0" stroke="none" opacity="0.6" />
          {/* Ukiran rune & petir */}
          <rect x="-8" y="-12" width="16" height="8" rx="1" fill="none" stroke={color} strokeWidth="1.2" />
          <polyline points="-13,-14 -7,-8 -10,-6 -4,-1" fill="none" stroke={glow} strokeWidth="1.8" strokeLinecap="round" />
          <polyline points="12,-14 7,-9 10,-6 5,-1" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'trident':
      // Regal three-pronged god trident
      return (
        <g transform="translate(105, 72) rotate(16)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          <rect x="-1.5" y="-12" width="3" height="34" rx="1" fill={dark} />
          {/* 3 ujung trisula */}
          <path d="M -9 -15 C -9 -6, 9 -6, 9 -15" fill="none" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="-9,-24 -12,-14 -6,-14" fill={color} />
          <polygon points="9,-24 6,-14 12,-14" fill={color} />
          <polygon points="0,-31 -3.8,-14 3.8,-14" fill={light} stroke={color} strokeWidth="1" />
          <circle cx="0" cy="-10" r="2.6" fill={accent} />
        </g>
      );

    case 'aegis_shield':
      // Beveled kite shield with metallic rim & glowing crest
      return (
        <g transform="translate(103, 78) rotate(-8)" stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <path d="M -11 -12 L 0 -15 L 11 -12 L 10 2 Q 7 12 0 16 Q -7 12 -10 2 Z" fill={accent} />
          <path d="M -8.5 -9.5 L 0 -12 L 8.5 -9.5 L 7.8 1 Q 5.2 9 0 12.5 Q -5.2 9 -7.8 1 Z" fill={color} />
          <path d="M 0 -12 L 8.5 -9.5 L 7.8 1 Q 5.2 9 0 12.5 Z" fill={dark} stroke="none" opacity="0.35" />
          {/* Bintang / permata tengah */}
          <polygon points="0,-6 3.5,0 0,6 -3.5,0" fill={light} stroke="#fff" strokeWidth="0.7" />
        </g>
      );

    case 'kunai_chain':
      // Shinobi kunai with fluttering red/colored paper bomb tag
      return (
        <g transform="translate(104, 73) rotate(26)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          <polygon points="0,-21 5.5,-5 0,2 -5.5,-5" fill="#475569" />
          <polygon points="0,-21 5.5,-5 0,2" fill="#cbd5e1" stroke="none" />
          <rect x="-1.6" y="2" width="3.2" height="9" fill="#f8fafc" />
          <line x1="-1.6" y1="5" x2="1.6" y2="6.5" stroke={dark} strokeWidth="0.9" />
          <line x1="-1.6" y1="8" x2="1.6" y2="9.5" stroke={dark} strokeWidth="0.9" />
          <circle cx="0" cy="14" r="3.4" fill="none" stroke="#64748b" strokeWidth="1.8" />
          {/* Kertas jimat berkibar */}
          <path d="M 2 5 L 10 8 L 8 18 L 0 14 Z" fill={color} stroke={accent} strokeWidth="0.8" />
          <line x1="4" y1="10" x2="7" y2="11" stroke="#fff" strokeWidth="0.9" />
          <line x1="3" y1="13" x2="6" y2="14" stroke="#fff" strokeWidth="0.9" />
        </g>
      );

    case 'shuriken':
      // Giant 4-blade Fuma cyclone shuriken
      return (
        <g transform="translate(105, 74) rotate(18)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d="M -3 -3 L -1 -17 L 7 -9 L 3 -3 Z" fill="#334155" />
              <path d="M -1 -17 L 7 -9 L 2 -8 Z" fill={color} stroke="none" />
            </g>
          ))}
          <circle cx="0" cy="0" r="4.5" fill={accent} />
          <circle cx="0" cy="0" r="2.2" fill="#0f172a" stroke="none" />
        </g>
      );

    case 'grimoire':
      // Floating open ancient spellbook with glowing magic emblem
      return (
        <g transform="translate(104, 72) rotate(-10)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          {/* Aura sihir */}
          <circle cx="0" cy="-2" r="14" fill={glow} stroke="none" opacity="0.22" />
          {/* Sampul kiri & kanan */}
          <path d="M -13 -8 Q -6 -10 0 -6 Q 6 -10 13 -8 L 12 9 Q 6 7 0 11 Q -6 7 -12 9 Z" fill={color} />
          {/* Halaman putih */}
          <path d="M -11 -6 Q -5 -8 0 -4 Q 5 -8 11 -6 L 10 7 Q 5 5 0 9 Q -5 5 -10 7 Z" fill="#fef9c3" />
          <line x1="0" y1="-4" x2="0" y2="9" stroke={dark} strokeWidth="1.1" />
          {/* Garis mantra */}
          <line x1="-8" y1="-2" x2="-3" y2="-1" stroke={color} strokeWidth="1" />
          <line x1="-8" y1="2" x2="-3" y2="3" stroke={color} strokeWidth="1" />
          <line x1="3" y1="-1" x2="8" y2="-2" stroke={color} strokeWidth="1" />
          {/* Bintang mantra melayang di atas buku */}
          <polygon points="0,-16 1.8,-11.5 6,-11.5 2.5,-8.8 3.8,-4.5 0,-7 -3.8,-4.5 -2.5,-8.8 -6,-11.5 -1.8,-11.5" fill={accent} stroke="#fff" strokeWidth="0.6" />
        </g>
      );

    case 'spirit_orb':
      // Rasengan / swirling plasma vortex sphere
      return (
        <g transform="translate(106, 72)">
          <circle cx="0" cy="0" r="13.5" fill={glow} opacity="0.28" />
          <circle cx="0" cy="0" r="10.2" fill={color} opacity="0.88" stroke={light} strokeWidth="1.3" />
          <ellipse cx="0" cy="0" rx="9.5" ry="3.5" transform="rotate(-35)" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.85" />
          <ellipse cx="0" cy="0" rx="9.5" ry="3.5" transform="rotate(35)" fill="none" stroke={light} strokeWidth="1.2" opacity="0.85" />
          <ellipse cx="0" cy="0" rx="8" ry="2.8" transform="rotate(90)" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.7" />
          <circle cx="0" cy="0" r="4.2" fill="#fff" opacity="0.95" />
        </g>
      );

    case 'electric_guitar':
      // Rock/Metal Flying-V electric guitar
      return (
        <g transform="translate(104, 75) rotate(-26)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <polygon points="0,-6 12,14 6,16 0,6 -6,16 -12,14" fill={color} />
          <polygon points="0,-3 7,10 4,11 0,4 -4,11 -7,10" fill={accent} stroke="none" opacity="0.85" />
          {/* Pickup chrome */}
          <rect x="-3.5" y="0" width="7" height="2.4" rx="0.6" fill="#e2e8f0" />
          <rect x="-3" y="-4" width="6" height="2" rx="0.6" fill="#18181b" />
          {/* Neck + headstock lancip */}
          <rect x="-1.6" y="-21" width="3.2" height="16" fill="#18181b" />
          <polygon points="-2,-21 2,-21 4,-27 -1,-26" fill={color} />
          <line x1="0" y1="-23" x2="0" y2="5" stroke="#fff" strokeWidth="0.7" opacity="0.8" />
        </g>
      );

    case 'controller':
      // Sleek modern wireless esports gamepad
      return (
        <g transform="translate(104, 78) rotate(-12)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <path d="M -9 -6 L 9 -6 Q 13 -6 14 2 Q 14 9 10 9 Q 7 9 5 4 L -5 4 Q -7 9 -10 9 Q -14 9 -14 2 Q -13 -6 -9 -6 Z" fill="#1e293b" stroke={color} strokeWidth="1.4" />
          {/* D-pad kiri */}
          <path d="M -8 -2 L -8 2 M -10 0 L -6 0" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
          {/* Thumbsticks */}
          <circle cx="-3.5" cy="1.5" r="2" fill={color} stroke="none" />
          <circle cx="3.5" cy="1.5" r="2" fill={color} stroke="none" />
          {/* Tombol ABXY neon */}
          <circle cx="8" cy="-2.2" r="1" fill="#34d399" stroke="none" />
          <circle cx="10.2" cy="0" r="1" fill="#fb7185" stroke="none" />
          <circle cx="8" cy="2.2" r="1" fill="#38bdf8" stroke="none" />
          <circle cx="5.8" cy="0" r="1" fill="#fbbf24" stroke="none" />
        </g>
      );

    // ===== ORIGINAL 13 (UPGRADED DETAIL) =====
    case 'wand':
      return (
        <g transform="translate(103, 74) rotate(18)" stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          <rect x="-1.8" y="-12" width="3.6" height="25" rx="1.8" fill={accent} />
          <polygon points="0,-24 3.6,-15 12,-15 5,-10 7.2,-1.5 0,-6.5 -7.2,-1.5 -5,-10 -12,-15 -3.6,-15" fill={color} stroke="#fff" strokeWidth="1" />
          <circle cx="0" cy="-12" r="2.4" fill="#fff" stroke="none" opacity="0.9" />
        </g>
      );

    case 'boba':
      return (
        <g transform="translate(103, 76)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <rect x="-7" y="-7" width="14" height="18" rx="3.2" fill={accent} stroke={color} strokeWidth="1.8" />
          <rect x="-8" y="-10" width="16" height="3.8" rx="1.6" fill={color} />
          <line x1="2.2" y1="-17" x2="0" y2="-7" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="-3.2" cy="6.5" r="1.7" fill="#18181b" stroke="none" />
          <circle cx="0" cy="7.5" r="1.7" fill="#18181b" stroke="none" />
          <circle cx="3.2" cy="6.5" r="1.7" fill="#18181b" stroke="none" />
          <line x1="-4.2" y1="-3" x2="-4.2" y2="3" stroke="#fff" strokeWidth="1.3" opacity="0.7" strokeLinecap="round" />
        </g>
      );

    case 'balloon':
      return (
        <g transform="translate(105, 56)">
          <path d="M 0 12 Q -4 19 -5 28" fill="none" stroke="#fff" strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="9.5" ry="12" fill={color} stroke={INK} strokeWidth="1" />
          <ellipse cx="-3.2" cy="-4.5" rx="2.6" ry="4" transform="rotate(-20 -3.2 -4.5)" fill="#fff" opacity="0.6" />
        </g>
      );

    case 'rose':
      return (
        <g transform="translate(103, 74) rotate(15)">
          <line x1="0" y1="0" x2="0" y2="18" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="-4.2" cy="9.5" rx="3.8" ry="2" transform="rotate(-25 -4.2 9.5)" fill="#22c55e" stroke={INK} strokeWidth="0.6" />
          <circle cx="0" cy="-2" r="7" fill={color} stroke={INK} strokeWidth="0.9" />
          <path d="M -3.4 -3.2 Q 0 -6.5 3.4 -3.2 Q 2.4 1.4 -2.2 0.2" fill="none" stroke={light} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );

    case 'umbrella':
      return (
        <g transform="translate(104, 70) rotate(12)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          <path d="M -14 0 A 14 11.5 0 0 1 14 0 Z" fill={color} />
          <path d="M -6 -9.5 Q -3 -4 -4 0 M 6 -9.5 Q 3 -4 4 0" fill="none" stroke={light} strokeWidth="1.1" opacity="0.7" />
          <path d="M 0 0 L 0 16 Q 0 19 3.5 18" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'guitar':
      return (
        <g transform="translate(102, 76) rotate(-20)" stroke={INK} strokeWidth="0.95" strokeLinejoin="round">
          <ellipse cx="0" cy="5.5" rx="8" ry="9.5" fill={color} />
          <ellipse cx="0" cy="-1" rx="5.8" ry="5.2" fill={color} />
          <rect x="-1.7" y="-16" width="3.4" height="16" fill={accent} />
          <circle cx="0" cy="4.5" r="2.8" fill={INK} stroke={light} strokeWidth="0.6" />
          <line x1="0" y1="-14" x2="0" y2="7" stroke="#fff" strokeWidth="0.8" opacity="0.8" />
        </g>
      );

    case 'camera':
      return (
        <g transform="translate(103, 77)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <rect x="-4.5" y="-9" width="7" height="3.4" rx="1" fill={accent} />
          <rect x="-9" y="-6" width="18" height="13" rx="3" fill={color} />
          <circle cx="0" cy="0.5" r="4.6" fill="#0f172a" stroke={accent} strokeWidth="1.6" />
          <circle cx="-1.3" cy="-0.8" r="1.4" fill="#fff" stroke="none" opacity="0.85" />
          <circle cx="5.8" cy="-3.5" r="1.1" fill="#fef08a" stroke="none" />
        </g>
      );

    case 'sword':
      return (
        <g transform="translate(104, 72) rotate(22)" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <polygon points="-3.2,4 -3.2,-19 0,-26 3.2,-19 3.2,4" fill="#f1f5f9" />
          <polygon points="0,-26 3.2,-19 3.2,4 0,4" fill="#cbd5e1" stroke="none" />
          <line x1="0" y1="-21" x2="0" y2="3" stroke={color} strokeWidth="1.1" />
          <rect x="-7.5" y="4" width="15" height="3.5" rx="1.6" fill={color} />
          <rect x="-1.8" y="7.5" width="3.6" height="8" rx="1" fill={dark} />
          <circle cx="0" cy="16" r="2.6" fill={accent} />
        </g>
      );

    case 'lightsaber':
      return (
        <g transform="translate(104, 72) rotate(20)">
          <rect x="-4" y="-26" width="8" height="31" rx="4" fill={glow} opacity="0.45" />
          <rect x="-1.9" y="-25" width="3.8" height="29" rx="1.9" fill="#fff" stroke={color} strokeWidth="1" />
          <rect x="-3.2" y="4" width="6.4" height="11" rx="1.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
          <line x1="-2.8" y1="8.5" x2="2.8" y2="8.5" stroke={color} strokeWidth="1.5" />
          <circle cx="0" cy="11.8" r="1.1" fill={accent} />
        </g>
      );

    case 'skateboard':
      return (
        <g transform="translate(102, 86) rotate(-24)" stroke={INK} strokeWidth="1">
          <rect x="-16" y="-4.5" width="32" height="8" rx="4" fill={color} />
          <line x1="-10" y1="-0.5" x2="10" y2="-0.5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="-9" cy="5.2" r="3" fill="#18181b" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="9" cy="5.2" r="3" fill="#18181b" stroke="#94a3b8" strokeWidth="1" />
        </g>
      );

    case 'icecream':
      return (
        <g transform="translate(103, 76)" stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          <polygon points="-6,0 6,0 0,15" fill="#f59e0b" />
          <line x1="-3.2" y1="3" x2="2.2" y2="8.5" stroke="#b45309" strokeWidth="0.8" />
          <line x1="3.2" y1="3" x2="-2.2" y2="8.5" stroke="#b45309" strokeWidth="0.8" />
          <circle cx="0" cy="-3.8" r="7" fill={color} />
          <circle cx="-2.2" cy="-6" r="2.2" fill="#fff" stroke="none" opacity="0.6" />
          <circle cx="0" cy="-10.5" r="2.2" fill="#ef4444" />
        </g>
      );

    case 'basketball':
      return (
        <g transform="translate(104, 78)">
          <circle cx="0" cy="0" r="9" fill={color} stroke={INK} strokeWidth="1.3" />
          <path d="M -8.5 0 L 8.5 0 M 0 -8.5 L 0 8.5 M -5.5 -6.5 Q 0 0 -5.5 6.5 M 5.5 -6.5 Q 0 0 5.5 6.5" fill="none" stroke={INK} strokeWidth="1" />
          <circle cx="-3.2" cy="-3.2" r="2.2" fill="#fff" opacity="0.38" />
        </g>
      );

    default: // lantern
      return (
        <g transform="translate(104, 76)" stroke={INK} strokeWidth="0.95">
          <line x1="0" y1="-13" x2="0" y2="-6" stroke={accent} strokeWidth="2" />
          <ellipse cx="0" cy="1" rx="8" ry="9.5" fill={color} />
          <ellipse cx="0" cy="1" rx="3.8" ry="9" fill="none" stroke={accent} strokeWidth="1.1" opacity="0.75" />
          <circle cx="0" cy="1" r="2.8" fill="#fef08a" stroke="none" opacity="0.95" />
          <rect x="-4" y="-8.5" width="8" height="2.4" rx="1" fill="#18181b" />
          <rect x="-4" y="8.8" width="8" height="2.4" rx="1" fill="#18181b" />
        </g>
      );
  }
}

