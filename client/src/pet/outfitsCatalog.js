// Katalog Outfit & Aksesoris SVG Detail untuk Streak Pet Nooki (144 model × 10 warna = 1.440 outfit unik)
// Murni ESM tanpa JSX agar bisa di-import langsung oleh test Node.js maupun Vite React.

export const PALETTES = [
  // 5 palet original (tetap dipertahankan untuk backward-compatibility ID lama)
  { key: 'rose', label: 'Coral', color: '#fb7185', dark: '#be123c', light: '#fecdd3', accent: '#ffe4e6', glow: '#f43f5e' },
  { key: 'amber', label: 'Emas', color: '#f59e0b', dark: '#b45309', light: '#fde68a', accent: '#fef3c7', glow: '#fbbf24' },
  { key: 'sky', label: 'Langit', color: '#38bdf8', dark: '#0369a1', light: '#bae6fd', accent: '#e0f2fe', glow: '#0ea5e9' },
  { key: 'violet', label: 'Lilac', color: '#a78bfa', dark: '#6d28d9', light: '#ddd6fe', accent: '#ede9fe', glow: '#8b5cf6' },
  { key: 'mint', label: 'Mint', color: '#34d399', dark: '#047857', light: '#a7f3d0', accent: '#d1fae5', glow: '#10b981' },
  // 5 palet baru bernuansa keren / anime / cyberpunk / royal
  { key: 'obsidian', label: 'Obsidian', color: '#1e293b', dark: '#090d16', light: '#64748b', accent: '#f59e0b', glow: '#94a3b8' },
  { key: 'crimson', label: 'Crimson', color: '#dc2626', dark: '#7f1d1d', light: '#fca5a5', accent: '#fee2e2', glow: '#ef4444' },
  { key: 'cyan', label: 'Cyber', color: '#06b6d4', dark: '#155e75', light: '#a5f3fc', accent: '#e0f2fe', glow: '#22d3ee' },
  { key: 'pearl', label: 'Perak', color: '#e2e8f0', dark: '#64748b', light: '#ffffff', accent: '#38bdf8', glow: '#bae6fd' },
  { key: 'royal', label: 'Royal', color: '#4338ca', dark: '#1e1b4b', light: '#a5b4fc', accent: '#fcd34d', glow: '#818cf8' },
];

export const PALETTE_MAP = new Map(PALETTES.map((p) => [p.key, p]));

// Format entry: [styleKey, baseName, basePrice, vibe, tags]
// vibe: 'anime' | 'cool' | 'street' | 'cute'
const STYLES = {
  hat: [
    // Original 17 (hat_beanie_rose tetap indeks 0 dengan harga 40)
    ['beanie', 'Beanie Rajut', 40, 'street', 'topi hangat rajut'],
    ['cap', 'Topi Baseball', 50, 'street', 'topi kasual cap'],
    ['crown', 'Mahkota Raja', 120, 'cool', 'raja emas royal'],
    ['cat', 'Bando Kucing', 75, 'cute', 'neko telinga imut'],
    ['bow', 'Pita Manis', 45, 'cute', 'ribbon lucuu'],
    ['chef', 'Topi Koki', 65, 'cute', 'masak profesi'],
    ['beret', 'Topi Beret', 70, 'street', 'seniman paris'],
    ['wizard', 'Topi Penyihir', 110, 'cool', 'magic fantasi'],
    ['cowboy', 'Topi Koboi', 95, 'cool', 'western film'],
    ['halo', 'Halo Bercahaya', 150, 'cool', 'malaikat angel'],
    ['hair_bob', 'Rambut Bob', 80, 'cute', 'rambut anime pendek'],
    ['hair_spiky', 'Rambut Spiky Shonen', 85, 'anime', 'rambut anime keren'],
    ['hair_pigtail', 'Rambut Kuncir Dua', 95, 'cute', 'rambut anime twintail'],
    ['astronaut_helm', 'Helm Astronot', 160, 'cool', 'antariksa scifi'],
    ['doctor_cap', 'Cermin Dokter', 105, 'cute', 'profesi medis'],
    ['pirate', 'Topi Bajak Laut', 125, 'cool', 'kapten film'],
    ['grad', 'Topi Wisuda', 115, 'street', 'toga kuliah'],
    // Baru 22: Rambut Anime Detail + Headgear Keren/Film/Streetwear
    ['hair_sorcerer', 'Rambut Sorcerer', 145, 'anime', 'rambut gojo putih naik spiky'],
    ['hair_wolfcut', 'Rambut Wolf Cut', 135, 'anime', 'rambut mullet messy edgy'],
    ['hair_super', 'Rambut Super Surge', 180, 'anime', 'rambut saiyan goku energi'],
    ['hair_curtain', 'Rambut Curtain', 120, 'anime', 'rambut belah tengah ikemen eboy'],
    ['hair_hime', 'Rambut Hime Cut', 135, 'anime', 'rambut panjang jepang poni'],
    ['hair_samurai', 'Rambut Samurai', 140, 'anime', 'rambut kuncir tinggi ronin'],
    ['hair_twintail_long', 'Rambut Idol Panjang', 150, 'anime', 'rambut miku twintail panjang'],
    ['hair_shonen_flame', 'Rambut Flame Slayer', 145, 'anime', 'rambut ujung warna tanjiro rengoku'],
    ['hair_emo_sweep', 'Rambut Side-Sweep', 125, 'anime', 'rambut poni samping keren'],
    ['hair_braid', 'Rambut Kepang', 130, 'anime', 'rambut kepang panjang'],
    ['ninja_band', 'Ikat Kepala Ninja', 130, 'anime', 'headband shinobi naruto'],
    ['straw_hat', 'Topi Jerami', 125, 'anime', 'bajak laut luffy'],
    ['samurai_kabuto', 'Helm Kabuto', 195, 'cool', 'armor samurai shogun jepang'],
    ['oni_horns', 'Tanduk Oni', 170, 'anime', 'iblis demon jepang'],
    ['cyber_helm', 'Helm Cyber Mecha', 210, 'cool', 'futuristik scifi robot'],
    ['knight_helm', 'Helm Ksatria', 185, 'cool', 'medieval zirah fantasi'],
    ['valkyrie_crown', 'Mahkota Valkyrie', 200, 'cool', 'sayap dewi perang'],
    ['headphones', 'Headphone Gaming', 115, 'street', 'musik rgb headset'],
    ['dark_hood', 'Hood Assassin', 165, 'cool', 'jubah gelap bayangan'],
    ['bucket_hat', 'Bucket Hat Street', 75, 'street', 'topi santai korea'],
    ['mecha_ears', 'Telinga Mecha', 155, 'cool', 'cyber neko hologram'],
    ['ushanka', 'Topi Ushanka', 90, 'street', 'musim dingin bulu'],
  ],
  face: [
    // Original 9
    ['shades', 'Kacamata Hitam', 60, 'street', 'sunglasses keren'],
    ['round', 'Kacamata Bulat', 50, 'cute', 'glasses retro'],
    ['star', 'Kacamata Bintang', 90, 'cute', 'pesta unik'],
    ['heart', 'Kacamata Hati', 95, 'cute', 'cinta imut'],
    ['blush', 'Pipi Merona', 35, 'cute', 'malu kawaii'],
    ['mustache', 'Kumis Klasik', 55, 'cute', 'gentleman retro'],
    ['bandaid', 'Plester Imut', 30, 'cute', 'luka anime'],
    ['monocle', 'Monocle Elegan', 100, 'cool', 'detektif bangsawan'],
    ['mask', 'Masker Tidur', 70, 'cute', 'santai lucu'],
    // Baru 14: Mata Anime, Topeng & Kacamata Keren
    ['blindfold', 'Penutup Mata Sorcerer', 145, 'anime', 'gojo jjk kain hitam'],
    ['crimson_eye', 'Mata Crimson Wheel', 190, 'anime', 'sharingan mata merah ninja'],
    ['void_eye', 'Mata Infinity', 205, 'anime', 'six eyes menyala biru'],
    ['kitsune_mask', 'Topeng Kitsune', 165, 'anime', 'rubah jepang festival'],
    ['oni_mask', 'Topeng Half-Oni', 175, 'anime', 'taring samurai ghoul'],
    ['cyber_visor', 'Visor Cyber Neon', 180, 'cool', 'futuristik scifi hologram'],
    ['scouter', 'Scouter Energi', 155, 'anime', 'lensa dragon radar'],
    ['tech_mask', 'Masker Techwear', 115, 'street', 'masker gelap stealth'],
    ['eyepatch_scar', 'Eyepatch & Luka', 140, 'cool', 'bajak laut bekas luka'],
    ['anime_glint', 'Kacamata Glint', 125, 'anime', 'kacamata silau cerdas'],
    ['aviator', 'Kacamata Aviator', 110, 'street', 'pilot film klasik'],
    ['y2k_speed', 'Kacamata Y2K Speed', 120, 'street', 'sporty futuristic'],
    ['phantom_mask', 'Topeng Phantom', 150, 'anime', 'joker pesta topeng'],
    ['curse_mark', 'Tato Kutukan', 160, 'anime', 'sukuna segel wajah'],
  ],
  body: [
    // Original 14
    ['scarf', 'Syal Hangat', 55, 'cute', 'winter nyaman'],
    ['bowtie', 'Dasi Kupu-kupu', 60, 'cute', 'formal rapi'],
    ['tie', 'Dasi Rapi', 65, 'street', 'kantor sekolah'],
    ['necklace', 'Kalung Hati', 85, 'cute', 'aksesoris cinta'],
    ['hoodie', 'Hoodie Street', 110, 'street', 'jaket kasual'],
    ['cape', 'Jubah Raja', 140, 'cool', 'royal bangsawan'],
    ['vest', 'Rompi Rajut', 80, 'street', 'preppy rapi'],
    ['sweater', 'Sweater Garis', 90, 'cute', 'hangat santai'],
    ['apron', 'Apron Koki', 75, 'cute', 'masak kafe'],
    ['doctor_coat', 'Jas Dokter', 135, 'cute', 'profesi medis'],
    ['astronaut_suit', 'Baju Astronot', 170, 'cool', 'scifi angkasa'],
    ['detective', 'Jas Detektif', 130, 'cool', 'misteri sherlock'],
    ['kimono', 'Kimono Tradisional', 145, 'anime', 'jepang yukata'],
    ['leather', 'Jaket Kulit Biker', 140, 'street', 'rock motor keren'],
    // Baru 16: Kostum Anime, Armor, Film & Streetwear Dunia Nyata
    ['cloud_cloak', 'Jubah Awan Gelap', 195, 'anime', 'akatsuki shinobi mantel'],
    ['haori_flame', 'Haori Motif Api', 175, 'anime', 'demon slayer rengoku jepang'],
    ['haori_check', 'Haori Kotak-Kotak', 165, 'anime', 'demon slayer tanjiro jepang'],
    ['samurai_armor', 'Armor Samurai', 210, 'cool', 'yoroi zirah shogun'],
    ['cyber_armor', 'Armor Cyber Mecha', 220, 'cool', 'iron robot scifi exo'],
    ['techwear', 'Jaket Techwear', 165, 'street', 'tactical gelap futuristik'],
    ['trench_hunter', 'Trench Coat Hunter', 185, 'cool', 'mantel panjang detektif solo'],
    ['mafia_suit', 'Suit Noir Elegan', 175, 'cool', 'tuksedo john wick jas'],
    ['knight_plate', 'Armor Ksatria', 200, 'cool', 'zirah besi medieval'],
    ['scout_cloak', 'Jubah Wing Corps', 170, 'anime', 'aot survey corps mantel'],
    ['varsity', 'Jaket Varsity', 135, 'street', 'bomber kampus retro'],
    ['puffer', 'Jaket Puffer', 145, 'street', 'streetwear musim dingin'],
    ['denim', 'Jaket Denim', 130, 'street', 'jeans kasual klasik'],
    ['vampire_coat', 'Jubah Vampir', 190, 'cool', 'gotik dracula kerah tinggi'],
    ['sorcerer_uniform', 'Seragam Sorcerer', 160, 'anime', 'jjk seragam gelap'],
    ['jersey', 'Jersey Pro', 115, 'street', 'olahraga esports'],
  ],
  hand: [
    // Original 13
    ['wand', 'Tongkat Bintang', 95, 'cute', 'sihir magical'],
    ['balloon', 'Balon Hati', 60, 'cute', 'pesta lucu'],
    ['boba', 'Minuman Boba', 70, 'cute', 'kopi teh minuman'],
    ['rose', 'Bunga Mawar', 65, 'cute', 'romantis bunga'],
    ['umbrella', 'Payung Mini', 85, 'cute', 'hujan santai'],
    ['guitar', 'Gitar Akustik', 125, 'street', 'musik lagu'],
    ['camera', 'Kamera Retro', 115, 'street', 'foto vintage'],
    ['lantern', 'Lampion', 100, 'anime', 'lampu festival'],
    ['sword', 'Pedang Ksatria', 150, 'cool', 'senjata besi'],
    ['lightsaber', 'Lightsaber', 180, 'cool', 'pedang laser star wars'],
    ['skateboard', 'Skateboard', 135, 'street', 'papan skate'],
    ['icecream', 'Es Krim Cone', 55, 'cute', 'dessert manis'],
    ['basketball', 'Bola Basket', 75, 'street', 'olahraga'],
    // Baru 17: Pedang, Senjata Anime/Film & Properti Keren
    ['katana', 'Katana Nichirin', 185, 'anime', 'pedang samurai jepang'],
    ['katana_dual', 'Katana Kembar', 225, 'anime', 'dual blade pedang zoro kirito'],
    ['buster_sword', 'Pedang Buster', 215, 'anime', 'pedang besar greatsword cloud guts'],
    ['flame_blade', 'Pedang Api Kuno', 230, 'cool', 'senjata api menyala'],
    ['frost_blade', 'Pedang Kristal Es', 215, 'cool', 'senjata es salju'],
    ['scythe', 'Sabit Bayangan', 220, 'cool', 'reaper sabit gelap'],
    ['double_saber', 'Lightsaber Ganda', 235, 'cool', 'pedang laser maul scifi'],
    ['shadow_dagger', 'Belati Bayangan', 195, 'anime', 'dagger assassin solo leveling'],
    ['thunder_hammer', 'Palu Petir', 210, 'cool', 'mjolnir thor film'],
    ['trident', 'Trisula Dewa', 205, 'cool', 'tombak poseidon'],
    ['aegis_shield', 'Perisai Aegis', 175, 'cool', 'shield tameng ksatria'],
    ['kunai_chain', 'Kunai Rantai', 155, 'anime', 'ninja shinobi pisau'],
    ['shuriken', 'Shuriken Raksasa', 165, 'anime', 'bintang ninja fuma'],
    ['grimoire', 'Grimoire Sihir', 180, 'anime', 'buku mantra black clover'],
    ['spirit_orb', 'Bola Energi', 190, 'anime', 'rasengan bola cahaya'],
    ['electric_guitar', 'Gitar Listrik V', 165, 'street', 'rock metal musik'],
    ['controller', 'Stik Esports', 120, 'street', 'game konsol gamepad'],
  ],
  aura: [
    // Original 8 (semua di-upgrade animasi khusus!)
    ['hearts', 'Hati Melayang', 120, 'cute', 'cinta romantis'],
    ['stars', 'Bintang Berkilau', 130, 'cute', 'cahaya sparkle'],
    ['rainbow', 'Pelangi Prisma', 180, 'cute', 'warna cerah'],
    ['bluefire', 'Api Biru', 200, 'cool', 'api nyala plasma'],
    ['sakura', 'Kelopak Sakura', 150, 'anime', 'bunga jepang'],
    ['firefly', 'Kunang-kunang', 140, 'cute', 'malam hangat'],
    ['bubbles', 'Gelembung', 110, 'cute', 'air lucu'],
    ['spark', 'Petir Dewa', 175, 'cool', 'listrik kilat thunder'],
    // Baru 14: Aura Beranimasi Keren / Anime / Fantasi
    ['inferno', 'Api Inferno', 240, 'cool', 'api berkobar naga panas'],
    ['super_surge', 'Aura Super Surge', 260, 'anime', 'saiyan ki energi goku'],
    ['domain_void', 'Domain Void', 275, 'anime', 'gojo jjk ruang gelap'],
    ['shadow_arise', 'Bayangan Arise', 265, 'anime', 'solo leveling monarch gelap'],
    ['blood_moon', 'Gerhana Merah', 250, 'cool', 'bulan gerhana kelelawar'],
    ['angel_wings', 'Sayap Seraphim', 280, 'cool', 'sayap malaikat bulu'],
    ['dragon_wings', 'Sayap Naga', 280, 'cool', 'sayap iblis demon'],
    ['floating_swords', 'Pedang Melayang', 270, 'anime', 'pedang orbit gilgamesh'],
    ['magic_circle', 'Segel Sihir', 235, 'anime', 'lingkaran mantra rune'],
    ['frost_shards', 'Badai Kristal Es', 225, 'cool', 'es salju beku'],
    ['cyber_hud', 'Matrix Cyber HUD', 230, 'cool', 'futuristik radar hologram'],
    ['galaxy_orbit', 'Orbit Galaksi', 255, 'cool', 'planet saturnus kosmik'],
    ['crimson_slash', 'Tebasan Katana', 245, 'anime', 'slash pedang angin'],
    ['speed_lines', 'Garis Aksi Anime', 195, 'anime', 'manga efek kecepatan'],
  ],
};

export const SLOT_LABELS = {
  hat: 'Kepala',
  face: 'Wajah',
  body: 'Baju',
  hand: 'Tangan',
  aura: 'Aura',
};

export const VIBE_LABELS = {
  all: 'Semua',
  anime: 'Anime',
  cool: 'Keren',
  street: 'Street',
  cute: 'Lucu',
};

export const RARITY_COLOR = {
  Common: 'opacity-65',
  Rare: 'text-sky-500',
  Epic: 'text-violet-500',
  Legend: 'text-amber-500',
  Mythic: 'text-rose-500',
};

function computeRarity(price) {
  if (price >= 245) return 'Mythic';
  if (price >= 175) return 'Legend';
  if (price >= 120) return 'Epic';
  if (price >= 70) return 'Rare';
  return 'Common';
}

export const STYLE_GROUPS = Object.entries(STYLES).flatMap(([slot, list]) =>
  list.map(([style, baseName, basePrice, vibe, tags], sIdx) => {
    const items = PALETTES.map((pal, pIdx) => {
      // Harga 5 palet pertama identik dengan versi sebelumnya (pIdx * 10)
      const price = pIdx < 5 ? basePrice + pIdx * 10 : basePrice + (pIdx - 5) * 10 + 15;
      const rarity = computeRarity(price);
      return {
        id: `${slot}_${style}_${pal.key}`,
        slot,
        style,
        paletteKey: pal.key,
        paletteLabel: pal.label,
        baseName,
        name: `${baseName} ${pal.label}`,
        color: pal.color,
        dark: pal.dark,
        light: pal.light,
        accent: pal.accent,
        glow: pal.glow,
        vibe,
        searchText: `${baseName} ${pal.label} ${vibe} ${tags} ${rarity}`.toLowerCase(),
        price,
        rarity,
        order: sIdx * PALETTES.length + pIdx,
      };
    });

    return {
      key: `${slot}_${style}`,
      slot,
      style,
      baseName,
      basePrice,
      vibe,
      rarity: computeRarity(basePrice),
      searchText: `${baseName} ${vibe} ${tags} ${PALETTES.map((p) => p.label).join(' ')}`.toLowerCase(),
      items,
      order: sIdx,
    };
  })
);

export const OUTFITS = STYLE_GROUPS.flatMap((g) => g.items);

export const OUTFIT_MAP = new Map(OUTFITS.map((o) => [o.id, o]));

export const TOTAL_STYLE_COUNT = STYLE_GROUPS.length;
