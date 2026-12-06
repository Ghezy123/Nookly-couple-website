// 122 Aset Dekorasi Vektor Canvas 2D untuk Buku Kenangan 3D Nookly
// Murni vektor ringan (tanpa file gambar eksternal), support ganti warna bebas & preview thumbnail cached.

export type StickerCategory =
  | 'tape'
  | 'garland'
  | 'love'
  | 'sky'
  | 'nature'
  | 'cute'
  | 'food'
  | 'vibe'
  | 'doodle';

export interface BuiltinStickerDef {
  id: string;
  label: string;
  color: string;
  cat: StickerCategory;
  w?: number;
  h?: number;
  tags?: string;
}

export const STICKER_CATEGORIES: { id: 'all' | StickerCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'tape', label: 'Tape & Pin' },
  { id: 'garland', label: 'Tali & Kertas' },
  { id: 'love', label: 'Cinta' },
  { id: 'sky', label: 'Langit' },
  { id: 'nature', label: 'Bunga' },
  { id: 'cute', label: 'Imut' },
  { id: 'food', label: 'Kafe' },
  { id: 'vibe', label: 'Travel & Musik' },
  { id: 'doodle', label: 'Doodle' },
];

export const STICKER_SWATCHES = [
  '#ff6b8b', '#f4a6b8', '#e11d48', '#f59e0b', '#ffd24c',
  '#5c966c', '#34d399', '#4e92c9', '#8b6ac7', '#c49a6c',
  '#4a3b34', '#1f2937', '#f8fafc',
];

export const BUILTIN_STICKERS: BuiltinStickerDef[] = [
  // 1. Tape & Pin (14)
  { id: 'washi', label: 'Washi Garis', color: '#f4a6b8', cat: 'tape', w: 190, h: 46, tags: 'selotip isolasi strip' },
  { id: 'washi_dots', label: 'Washi Polka', color: '#9cc7e8', cat: 'tape', w: 190, h: 46, tags: 'selotip titik' },
  { id: 'washi_check', label: 'Washi Gingham', color: '#f6bd60', cat: 'tape', w: 190, h: 46, tags: 'selotip kotak' },
  { id: 'washi_hearts', label: 'Washi Hati', color: '#ff8fab', cat: 'tape', w: 190, h: 46, tags: 'selotip love' },
  { id: 'washi_stars', label: 'Washi Bintang', color: '#b79ced', cat: 'tape', w: 190, h: 46, tags: 'selotip star' },
  { id: 'washi_lace', label: 'Pita Renda', color: '#fff5f7', cat: 'tape', w: 220, h: 42, tags: 'lace vintage' },
  { id: 'scotch_tape', label: 'Selotip Bening', color: '#f5efe6', cat: 'tape', w: 170, h: 44, tags: 'transparan tape' },
  { id: 'kraft_tape', label: 'Lakban Kraft', color: '#c49a6c', cat: 'tape', w: 190, h: 48, tags: 'coklat vintage kertas' },
  { id: 'pushpin', label: 'Pin Kertas', color: '#ea4335', cat: 'tape', w: 68, h: 68, tags: 'paku mading' },
  { id: 'paperclip', label: 'Klip Kertas', color: '#d4a359', cat: 'tape', w: 58, h: 110, tags: 'penjepit besi emas' },
  { id: 'binder_clip', label: 'Klip Binder', color: '#3b3236', cat: 'tape', w: 78, h: 86, tags: 'penjepit hitam' },
  { id: 'safety_pin', label: 'Peniti Emas', color: '#d4a359', cat: 'tape', w: 115, h: 52, tags: 'pin vintage' },
  { id: 'photo_corner', label: 'Sudut Foto', color: '#4a3b34', cat: 'tape', w: 76, h: 76, tags: 'corner album' },
  { id: 'wax_seal', label: 'Segel Lilin', color: '#b8324c', cat: 'tape', w: 86, h: 86, tags: 'surat stempel klasik' },

  // 2. Tali, Pita & Kertas (12)
  { id: 'ribbon', label: 'Pita Klasik', color: '#f07897', cat: 'garland', w: 96, h: 96, tags: 'bow tali' },
  { id: 'bow_coquette', label: 'Pita Coquette', color: '#ff8fab', cat: 'garland', w: 130, h: 100, tags: 'pita manis viral' },
  { id: 'bunting_flags', label: 'Tali Bendera', color: '#f48fb1', cat: 'garland', w: 280, h: 68, tags: 'tali pesta banner' },
  { id: 'fairy_lights', label: 'Lampu Tumblr', color: '#ffd966', cat: 'garland', w: 300, h: 66, tags: 'tali lampu aesthetic' },
  { id: 'heart_garland', label: 'Tali Hati', color: '#ff6b8b', cat: 'garland', w: 280, h: 62, tags: 'gantungan love' },
  { id: 'star_garland', label: 'Tali Bintang', color: '#ffd24c', cat: 'garland', w: 280, h: 62, tags: 'gantungan star' },
  { id: 'vine_branch', label: 'Tali Daun', color: '#5c966c', cat: 'garland', w: 260, h: 64, tags: 'sulur tanaman hijau' },
  { id: 'pearl_chain', label: 'Untaian Mutiara', color: '#fdf8f3', cat: 'garland', w: 260, h: 54, tags: 'kalung elegan' },
  { id: 'ticket_stub', label: 'Tiket Bioskop', color: '#f4c68d', cat: 'garland', w: 190, h: 92, tags: 'kupon nonton date' },
  { id: 'postage_stamp', label: 'Prangko', color: '#d9657b', cat: 'garland', w: 106, h: 122, tags: 'pos surat vintage' },
  { id: 'torn_note', label: 'Sobekan Kertas', color: '#fbf4e6', cat: 'garland', w: 210, h: 130, tags: 'memo note estetik' },
  { id: 'sticky_note', label: 'Sticky Note', color: '#fff3a8', cat: 'garland', w: 135, h: 135, tags: 'catatan tempel' },

  // 3. Cinta & Couple (13)
  { id: 'heart', label: 'Hati', color: '#ff6b8b', cat: 'love', w: 92, h: 92, tags: 'love romantis' },
  { id: 'double_heart', label: 'Hati Kembar', color: '#ff5c8a', cat: 'love', w: 112, h: 96, tags: 'couple love dua' },
  { id: 'heart_pixel', label: 'Hati Pixel', color: '#ef4444', cat: 'love', w: 94, h: 86, tags: '8bit game retro' },
  { id: 'heart_wings', label: 'Hati Sayap', color: '#ff7aa2', cat: 'love', w: 150, h: 84, tags: 'malaikat angel' },
  { id: 'heart_arrow', label: 'Panah Cupid', color: '#e11d48', cat: 'love', w: 132, h: 96, tags: 'love asmara' },
  { id: 'heart_outline', label: 'Garis Hati', color: '#d9657b', cat: 'love', w: 96, h: 96, tags: 'minimalis doodle' },
  { id: 'kiss_mark', label: 'Kiss Mark', color: '#e11d48', cat: 'love', w: 104, h: 74, tags: 'bibir lipstik' },
  { id: 'ring_box', label: 'Cincin', color: '#f59e0b', cat: 'love', w: 90, h: 96, tags: 'berlian nikah tunangan' },
  { id: 'love_lock', label: 'Gembok Cinta', color: '#f472b6', cat: 'love', w: 84, h: 100, tags: 'kunci janji' },
  { id: 'envelope_mini', label: 'Amplop Cinta', color: '#ffe4ea', cat: 'love', w: 120, h: 86, tags: 'surat pesan' },
  { id: 'love_potion', label: 'Ramuan Cinta', color: '#ff7096', cat: 'love', w: 84, h: 104, tags: 'botol magic' },
  { id: 'couple_bandaid', label: 'Plester Lucu', color: '#f7b2bd', cat: 'love', w: 126, h: 52, tags: 'bandaid imut' },
  { id: 'infinity_love', label: 'Infinity', color: '#d9657b', cat: 'love', w: 136, h: 66, tags: 'selamanya forever' },

  // 4. Langit & Kosmik (13)
  { id: 'star', label: 'Bintang', color: '#ffd24c', cat: 'sky', w: 90, h: 90, tags: 'star kuning' },
  { id: 'sparkle', label: 'Kilau', color: '#ffbe53', cat: 'sky', w: 92, h: 92, tags: 'glitter bintang kecil' },
  { id: 'cloud', label: 'Awan', color: '#c4e0f9', cat: 'sky', w: 132, h: 84, tags: 'langit lembut' },
  { id: 'moon', label: 'Bulan Sabit', color: '#ffd875', cat: 'sky', w: 92, h: 92, tags: 'malam crescent' },
  { id: 'sun', label: 'Matahari', color: '#ffb703', cat: 'sky', w: 102, h: 102, tags: 'cerah pagi' },
  { id: 'rainbow', label: 'Pelangi', color: '#ff8fab', cat: 'sky', w: 150, h: 90, tags: 'warna cerah' },
  { id: 'shooting_star', label: 'Bintang Jatuh', color: '#ffd166', cat: 'sky', w: 156, h: 80, tags: 'meteor harapan' },
  { id: 'saturn', label: 'Saturnus', color: '#a78bfa', cat: 'sky', w: 142, h: 92, tags: 'planet galaksi' },
  { id: 'constellation', label: 'Rasi Bintang', color: '#e9c46a', cat: 'sky', w: 156, h: 96, tags: 'zodiak garis' },
  { id: 'lightning', label: 'Petir', color: '#facc15', cat: 'sky', w: 72, h: 108, tags: 'kilat keren' },
  { id: 'raindrop', label: 'Tetes Hujan', color: '#60a5fa', cat: 'sky', w: 72, h: 96, tags: 'air mendung' },
  { id: 'snowflake', label: 'Salju', color: '#93c5fd', cat: 'sky', w: 96, h: 96, tags: 'winter es' },
  { id: 'moon_phase', label: 'Fase Bulan', color: '#f6d58e', cat: 'sky', w: 230, h: 52, tags: 'estetik malam' },

  // 5. Bunga & Alam (14)
  { id: 'flower', label: 'Bunga', color: '#ff8fab', cat: 'nature', w: 92, h: 92, tags: 'kelopak taman' },
  { id: 'daisy', label: 'Daisy', color: '#ffffff', cat: 'nature', w: 96, h: 96, tags: 'bunga putih' },
  { id: 'tulip', label: 'Tulip', color: '#fb7185', cat: 'nature', w: 78, h: 118, tags: 'bunga romantis' },
  { id: 'rose', label: 'Mawar', color: '#e11d48', cat: 'nature', w: 86, h: 116, tags: 'bunga cinta' },
  { id: 'sakura', label: 'Sakura', color: '#ffb3c6', cat: 'nature', w: 96, h: 96, tags: 'jepang cherry blossom' },
  { id: 'sunflower', label: 'Bunga Matahari', color: '#fbbf24', cat: 'nature', w: 104, h: 104, tags: 'cerah kuning' },
  { id: 'lavender', label: 'Lavender', color: '#a78bfa', cat: 'nature', w: 72, h: 132, tags: 'ungu tangkai' },
  { id: 'clover', label: 'Semanggi 4', color: '#4ade80', cat: 'nature', w: 92, h: 98, tags: 'beruntung lucky' },
  { id: 'leaf_monstera', label: 'Monstera', color: '#4d8b65', cat: 'nature', w: 100, h: 110, tags: 'daun tropis' },
  { id: 'leaf_maple', label: 'Daun Maple', color: '#e76f51', cat: 'nature', w: 98, h: 104, tags: 'autumn gugur' },
  { id: 'branch_berry', label: 'Ranting Berry', color: '#d94862', cat: 'nature', w: 116, h: 120, tags: 'daun natal' },
  { id: 'mushroom', label: 'Jamur Imut', color: '#ef5b5b', cat: 'nature', w: 92, h: 98, tags: 'cottagecore hutan' },
  { id: 'cactus', label: 'Kaktus Mini', color: '#52b788', cat: 'nature', w: 82, h: 112, tags: 'pot tanaman' },
  { id: 'butterfly', label: 'Kupu-kupu', color: '#c084fc', cat: 'nature', w: 112, h: 92, tags: 'sayap estetik' },

  // 6. Imut & Hewan (12)
  { id: 'cat_face', label: 'Kucing', color: '#fde2c4', cat: 'cute', w: 100, h: 94, tags: 'neko meong' },
  { id: 'bear_face', label: 'Beruang', color: '#c89b74', cat: 'cute', w: 102, h: 94, tags: 'teddy gemes' },
  { id: 'bunny_face', label: 'Kelinci', color: '#fff7f8', cat: 'cute', w: 92, h: 118, tags: 'rabbit lucu' },
  { id: 'paw_print', label: 'Jejak Kaki', color: '#f4a6b8', cat: 'cute', w: 86, h: 86, tags: 'paw kucing' },
  { id: 'ghost_cute', label: 'Hantu Gemes', color: '#f8fafc', cat: 'cute', w: 88, h: 100, tags: 'boo lucu' },
  { id: 'duck_cute', label: 'Bebek', color: '#fde047', cat: 'cute', w: 96, h: 94, tags: 'kuning imut' },
  { id: 'frog_cute', label: 'Katak', color: '#86efac', cat: 'cute', w: 100, h: 88, tags: 'hijau keroppi' },
  { id: 'bee_cute', label: 'Lebah', color: '#facc15', cat: 'cute', w: 100, h: 84, tags: 'madu honey' },
  { id: 'whale_cute', label: 'Paus Mini', color: '#7dd3fc', cat: 'cute', w: 122, h: 82, tags: 'laut biru' },
  { id: 'chick_egg', label: 'Ayam Telur', color: '#fef08a', cat: 'cute', w: 86, h: 98, tags: 'kawaii' },
  { id: 'smiley', label: 'Smiley Retro', color: '#ffd24c', cat: 'cute', w: 92, h: 92, tags: 'senyum y2k' },
  { id: 'crown_mini', label: 'Mahkota', color: '#f5b82e', cat: 'cute', w: 104, h: 78, tags: 'raja ratu queen king' },

  // 7. Makanan & Kafe (12)
  { id: 'coffee_cup', label: 'Kopi Kafe', color: '#b07d56', cat: 'food', w: 92, h: 96, tags: 'latte nongkrong' },
  { id: 'boba_tea', label: 'Boba Tea', color: '#e6be9a', cat: 'food', w: 80, h: 114, tags: 'minuman susu' },
  { id: 'strawberry', label: 'Stroberi', color: '#fb4d6a', cat: 'food', w: 84, h: 98, tags: 'buah manis' },
  { id: 'cherry', label: 'Ceri Kembar', color: '#dc2626', cat: 'food', w: 96, h: 98, tags: 'buah retro' },
  { id: 'peach', label: 'Buah Persik', color: '#ff9e8a', cat: 'food', w: 92, h: 94, tags: 'buah pink' },
  { id: 'cake_slice', label: 'Kue Tart', color: '#ffccd5', cat: 'food', w: 108, h: 94, tags: 'ulang tahun birthday' },
  { id: 'cupcake', label: 'Cupcake', color: '#f9a8d4', cat: 'food', w: 88, h: 104, tags: 'dessert manis' },
  { id: 'donut', label: 'Donat', color: '#f472b6', cat: 'food', w: 94, h: 94, tags: 'snack meses' },
  { id: 'ice_cream', label: 'Es Krim', color: '#fda4af', cat: 'food', w: 76, h: 118, tags: 'cone musim panas' },
  { id: 'croissant', label: 'Croissant', color: '#d9964a', cat: 'food', w: 116, h: 74, tags: 'roti bakery paris' },
  { id: 'macaron', label: 'Macaron', color: '#c4b5fd', cat: 'food', w: 100, h: 74, tags: 'kue pastel' },
  { id: 'lollipop', label: 'Lolipop', color: '#fb7185', cat: 'food', w: 76, h: 118, tags: 'permen spiral' },

  // 8. Keren, Musik & Travel (14)
  { id: 'camera_retro', label: 'Kamera Retro', color: '#4a4e69', cat: 'vibe', w: 118, h: 90, tags: 'foto polaroid' },
  { id: 'film_strip', label: 'Roll Film', color: '#27272a', cat: 'vibe', w: 230, h: 68, tags: 'bioskop analog' },
  { id: 'vinyl_record', label: 'Piringan Hitam', color: '#18181b', cat: 'vibe', w: 108, h: 108, tags: 'musik lagu retro' },
  { id: 'cassette', label: 'Kaset Tape', color: '#fb7185', cat: 'vibe', w: 136, h: 88, tags: 'musik 90an mixtape' },
  { id: 'music_note', label: 'Not Musik', color: '#6366f1', cat: 'vibe', w: 84, h: 96, tags: 'lagu nada' },
  { id: 'headphones', label: 'Headphone', color: '#38bdf8', cat: 'vibe', w: 108, h: 100, tags: 'musik gaming' },
  { id: 'airplane', label: 'Pesawat', color: '#64748b', cat: 'vibe', w: 118, h: 96, tags: 'liburan jalan travel' },
  { id: 'paper_plane', label: 'Pesawat Kertas', color: '#e2e8f0', cat: 'vibe', w: 118, h: 84, tags: 'surat terbang' },
  { id: 'compass', label: 'Kompas', color: '#c49a6c', cat: 'vibe', w: 98, h: 98, tags: 'petualangan arah' },
  { id: 'map_pin', label: 'Pin Lokasi', color: '#ef4444', cat: 'vibe', w: 74, h: 102, tags: 'tempat date maps' },
  { id: 'passport_stamp', label: 'Cap Paspor', color: '#3b6fa8', cat: 'vibe', w: 116, h: 116, tags: 'stempel travel' },
  { id: 'sunglasses', label: 'Kacamata', color: '#18181b', cat: 'vibe', w: 136, h: 58, tags: 'pantai summer keren' },
  { id: 'katana_mini', label: 'Katana', color: '#dc2626', cat: 'vibe', w: 180, h: 48, tags: 'pedang anime keren' },
  { id: 'flame_cool', label: 'Api Menyala', color: '#f97316', cat: 'vibe', w: 82, h: 108, tags: 'fire streak keren' },

  // 9. Bentuk, Label & Doodle (18)
  { id: 'arrow_curve', label: 'Panah Lengkung', color: '#4a3b34', cat: 'doodle', w: 120, h: 86, tags: 'tunjuk coret' },
  { id: 'arrow_doodle', label: 'Panah Lurus', color: '#4a3b34', cat: 'doodle', w: 165, h: 44, tags: 'arah garis' },
  { id: 'arrow_heart', label: 'Panah Hati', color: '#e11d48', cat: 'doodle', w: 175, h: 48, tags: 'divider pemisah' },
  { id: 'swirl_line', label: 'Garis Gelombang', color: '#d9657b', cat: 'doodle', w: 220, h: 36, tags: 'pembatas divider' },
  { id: 'underline_wave', label: 'Garis Bawah', color: '#f59e0b', cat: 'doodle', w: 200, h: 30, tags: 'stabilo coret' },
  { id: 'bracket_corner', label: 'Siku Bingkai', color: '#4a3b34', cat: 'doodle', w: 100, h: 100, tags: 'frame sudut' },
  { id: 'speech_bubble', label: 'Balon Kata', color: '#ffffff', cat: 'doodle', w: 160, h: 112, tags: 'komik dialog chat' },
  { id: 'thought_bubble', label: 'Balon Pikir', color: '#ffffff', cat: 'doodle', w: 160, h: 114, tags: 'awan pikiran' },
  { id: 'banner_ribbon', label: 'Pita Banner', color: '#f4a6b8', cat: 'doodle', w: 240, h: 66, tags: 'judul header' },
  { id: 'circle_doodle', label: 'Lingkaran Coret', color: '#e11d48', cat: 'doodle', w: 140, h: 100, tags: 'highlight lingkar' },
  { id: 'burst_badge', label: 'Badge Bintang', color: '#fbbf24', cat: 'doodle', w: 108, h: 108, tags: 'stiker segel promo' },
  { id: 'blob_organic', label: 'Blob Estetik', color: '#f6d5c9', cat: 'doodle', w: 170, h: 140, tags: 'bentuk latar shape' },
  { id: 'arch_shape', label: 'Arch Estetik', color: '#e9d8c8', cat: 'doodle', w: 150, h: 200, tags: 'lengkung bohemia' },
  { id: 'tag_label', label: 'Label Tag', color: '#f5e6cc', cat: 'doodle', w: 156, h: 72, tags: 'hangtag nama' },
  { id: 'calendar_mini', label: 'Kalender', color: '#fb7185', cat: 'doodle', w: 98, h: 104, tags: 'tanggal jadian' },
  { id: 'polaroid_frame', label: 'Bingkai Mini', color: '#fffdf8', cat: 'doodle', w: 120, h: 142, tags: 'frame kosong' },
  { id: 'barcode_tag', label: 'Barcode', color: '#27272a', cat: 'doodle', w: 170, h: 62, tags: 'streetwear estetik' },
  { id: 'check_stamp', label: 'Cap Verified', color: '#d9657b', cat: 'doodle', w: 108, h: 108, tags: 'stempel love ok' },
];

const TAU = Math.PI * 2;

function roundBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function miniHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.65);
  ctx.bezierCurveTo(cx - s, cy + s * 0.05, cx - s, cy - s * 0.65, cx - s * 0.45, cy - s * 0.72);
  ctx.bezierCurveTo(cx - s * 0.15, cy - s * 0.76, cx, cy - s * 0.42, cx, cy - s * 0.28);
  ctx.bezierCurveTo(cx, cy - s * 0.42, cx + s * 0.15, cy - s * 0.76, cx + s * 0.45, cy - s * 0.72);
  ctx.bezierCurveTo(cx + s, cy - s * 0.65, cx + s, cy + s * 0.05, cx, cy + s * 0.65);
  ctx.closePath();
}

function miniStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner = outer * 0.46) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function tornTapePath(ctx: CanvasRenderingContext2D, w: number, h: number, tooth = 6) {
  const hw = w / 2;
  const hh = h / 2;
  const steps = Math.max(4, Math.round(h / 8));
  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  for (let i = 1; i <= steps; i++) {
    const y = -hh + (h * i) / steps;
    ctx.lineTo(-hw + (i % 2 ? tooth : 0), y);
  }
  ctx.lineTo(hw, hh);
  for (let i = steps - 1; i >= 0; i--) {
    const y = -hh + (h * i) / steps;
    ctx.lineTo(hw - (i % 2 ? tooth : 0), y);
  }
  ctx.closePath();
}

/**
 * Menggambar salah satu dari 122 dekorasi vektor pada titik pusat (0, 0) dengan ukuran (w × h).
 */
export function drawBuiltinSticker(
  ctx: CanvasRenderingContext2D,
  name: string,
  w: number,
  h: number,
  color = '#ff6b8b'
) {
  const ink = 'rgba(35,22,28,0.28)';
  const strongInk = '#3b2531';
  const hw = w / 2;
  const hh = h / 2;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // === KELOMPOK A: Aspect-Preserving Wide/Custom Stickers (digambar dalam px asli w×h) ===
  switch (name) {
    case 'washi':
    case 'washi_dots':
    case 'washi_check':
    case 'washi_hearts':
    case 'washi_stars':
    case 'kraft_tape': {
      ctx.save();
      tornTapePath(ctx, w, h, Math.min(7, w * 0.04));
      ctx.globalAlpha = name === 'kraft_tape' ? 0.94 : 0.86;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.clip();
      ctx.globalAlpha = 1;

      if (name === 'washi') {
        ctx.strokeStyle = 'rgba(255,255,255,0.52)';
        ctx.lineWidth = Math.max(4, h * 0.14);
        for (let x = -hw - h; x < hw + h; x += Math.max(14, h * 0.42)) {
          ctx.beginPath();
          ctx.moveTo(x, hh);
          ctx.lineTo(x + h, -hh);
          ctx.stroke();
        }
      } else if (name === 'washi_dots') {
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        const gap = Math.max(14, h * 0.44);
        const r = Math.max(2.5, h * 0.1);
        for (let row = 0, y = -hh + gap * 0.4; y < hh + gap; y += gap * 0.7, row++) {
          for (let x = -hw + (row % 2 ? gap / 2 : 0); x < hw + gap; x += gap) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TAU);
            ctx.fill();
          }
        }
      } else if (name === 'washi_check') {
        const s = Math.max(10, h * 0.34);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        for (let x = -hw; x < hw; x += s * 2) ctx.fillRect(x, -hh, s, h);
        for (let y = -hh; y < hh; y += s * 2) ctx.fillRect(-hw, y, w, s);
      } else if (name === 'washi_hearts') {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        const step = Math.max(22, h * 0.65);
        for (let x = -hw + step * 0.5; x < hw; x += step) {
          miniHeart(ctx, x, 0, h * 0.24);
          ctx.fill();
        }
      } else if (name === 'washi_stars') {
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        const step = Math.max(22, h * 0.65);
        for (let i = 0, x = -hw + step * 0.5; x < hw; x += step, i++) {
          miniStar(ctx, x, i % 2 ? -h * 0.08 : h * 0.08, h * 0.24);
          ctx.fill();
        }
      } else if (name === 'kraft_tape') {
        ctx.strokeStyle = 'rgba(70,45,20,0.12)';
        ctx.lineWidth = 1.2;
        for (let y = -hh + 4; y < hh; y += 5) {
          ctx.beginPath();
          ctx.moveTo(-hw, y);
          ctx.lineTo(hw, y + ((y % 2) ? 1.5 : -1.5));
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    case 'scotch_tape': {
      tornTapePath(ctx, w, h, Math.min(6, w * 0.035));
      ctx.fillStyle = 'rgba(255,252,245,0.46)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(180,170,155,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.45, -hh);
      ctx.lineTo(-hw * 0.15, -hh);
      ctx.lineTo(-hw * 0.35, hh);
      ctx.lineTo(-hw * 0.65, hh);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    case 'washi_lace': {
      ctx.fillStyle = color;
      ctx.strokeStyle = 'rgba(150,120,130,0.35)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-hw, -hh * 0.65, w, h * 0.65);
      const r = Math.max(6, h * 0.24);
      const step = r * 1.75;
      ctx.beginPath();
      for (let x = -hw + r; x <= hw - r; x += step) {
        ctx.moveTo(x + r, -hh * 0.65);
        ctx.arc(x, -hh * 0.65, r, Math.PI, 0);
        ctx.moveTo(x + r, hh * 0.65);
        ctx.arc(x, hh * 0.65, r, 0, Math.PI);
      }
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,90,100,0.22)';
      for (let x = -hw + r; x <= hw - r; x += step) {
        ctx.beginPath();
        ctx.arc(x, 0, r * 0.34, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    case 'bunting_flags': {
      const sag = hh * 0.45;
      ctx.strokeStyle = '#6b5344';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw + 4, -hh * 0.55);
      ctx.quadraticCurveTo(0, sag, hw - 4, -hh * 0.55);
      ctx.stroke();
      const palette = [color, '#ffd24c', '#a5d8ff', '#b2f2bb', '#f3c4fb'];
      const count = Math.max(4, Math.min(9, Math.round(w / 38)));
      for (let i = 0; i < count; i++) {
        const t1 = (i + 0.12) / count;
        const t2 = (i + 0.88) / count;
        const tm = (t1 + t2) / 2;
        const px = (t: number) => -hw + 4 + (w - 8) * t;
        const py = (t: number) => (1 - t) * (1 - t) * (-hh * 0.55) + 2 * (1 - t) * t * sag + t * t * (-hh * 0.55);
        ctx.fillStyle = palette[i % palette.length];
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px(t1), py(t1));
        ctx.lineTo(px(t2), py(t2));
        ctx.lineTo(px(tm), py(tm) + h * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case 'fairy_lights': {
      const sag = hh * 0.45;
      ctx.strokeStyle = '#4a3b34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw + 4, -hh * 0.5);
      ctx.quadraticCurveTo(0, sag, hw - 4, -hh * 0.5);
      ctx.stroke();
      const count = Math.max(4, Math.min(9, Math.round(w / 42)));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = -hw + 4 + (w - 8) * t;
        const y = (1 - t) * (1 - t) * (-hh * 0.5) + 2 * (1 - t) * t * sag + t * t * (-hh * 0.5);
        const by = y + h * 0.24;
        const r = Math.min(10, h * 0.18);
        ctx.strokeStyle = '#4a3b34';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, by - r * 0.8);
        ctx.stroke();
        // Halo cahaya lembut
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.26;
        ctx.beginPath();
        ctx.arc(x, by, r * 2.1, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(x, by, r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(x - r * 0.25, by - r * 0.25, r * 0.36, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#5c4d44';
        ctx.fillRect(x - r * 0.4, by - r * 1.15, r * 0.8, r * 0.45);
      }
      ctx.restore();
      return;
    }

    case 'heart_garland':
    case 'star_garland': {
      const sag = hh * 0.38;
      ctx.strokeStyle = '#8b6f5c';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(-hw + 4, -hh * 0.45);
      ctx.quadraticCurveTo(0, sag, hw - 4, -hh * 0.45);
      ctx.stroke();
      ctx.setLineDash([]);
      const count = Math.max(4, Math.min(8, Math.round(w / 42)));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = -hw + 4 + (w - 8) * t;
        const y = (1 - t) * (1 - t) * (-hh * 0.45) + 2 * (1 - t) * t * sag + t * t * (-hh * 0.45);
        ctx.fillStyle = i % 2 === 0 ? color : '#fff1f2';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        if (name === 'heart_garland') miniHeart(ctx, x, y + h * 0.16, Math.min(13, h * 0.24));
        else miniStar(ctx, x, y + h * 0.16, Math.min(14, h * 0.25));
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case 'vine_branch': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-hw + 6, 0);
      ctx.bezierCurveTo(-hw * 0.35, -hh * 0.55, hw * 0.35, hh * 0.55, hw - 6, 0);
      ctx.stroke();
      const count = Math.max(5, Math.round(w / 32));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = -hw + 12 + (w - 24) * t;
        const y = Math.sin(t * Math.PI * 2) * (-hh * 0.24);
        const dir = i % 2 === 0 ? -1 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(dir * 0.72);
        ctx.fillStyle = i % 3 === 0 ? '#74c69d' : color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, dir * Math.min(13, h * 0.22), Math.min(6.5, h * 0.11), Math.min(13, h * 0.22), 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    case 'pearl_chain': {
      const sag = hh * 0.48;
      const count = Math.max(8, Math.round(w / 18));
      const r = Math.min(7.5, h * 0.17);
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = -hw + r + (w - r * 2) * t;
        const y = (1 - t) * (1 - t) * (-hh * 0.45) + 2 * (1 - t) * t * sag + t * t * (-hh * 0.45);
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(130,115,105,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    case 'ticket_stub': {
      const notch = Math.min(12, h * 0.17);
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-hw + 6, -hh);
      ctx.lineTo(hw - 6, -hh);
      ctx.arc(hw, -hh, 0, 0, 0);
      ctx.lineTo(hw, -notch);
      ctx.arc(hw, 0, notch, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(hw, hh);
      ctx.lineTo(-hw, hh);
      ctx.lineTo(-hw, notch);
      ctx.arc(-hw, 0, notch, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(-hw, -hh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,40,30,0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      roundBox(ctx, -hw + 9, -hh + 8, w - 18, h - 16, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hw * 0.42, -hh + 6);
      ctx.lineTo(hw * 0.42, hh - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(60,35,28,0.8)';
      ctx.font = `800 ${Math.max(10, h * 0.22)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ADMIT TWO', -hw * 0.18, -h * 0.08);
      ctx.font = `600 ${Math.max(8, h * 0.13)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('★ SPECIAL DATE ★', -hw * 0.18, h * 0.18);
      ctx.fillStyle = 'rgba(180,50,70,0.85)';
      miniHeart(ctx, hw * 0.7, 0, Math.min(11, h * 0.16));
      ctx.fill();
      ctx.restore();
      return;
    }

    case 'torn_note': {
      ctx.fillStyle = color;
      ctx.strokeStyle = 'rgba(120,95,70,0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-hw, -hh);
      ctx.lineTo(hw, -hh);
      const steps = Math.max(8, Math.round(h / 11));
      for (let i = 1; i <= steps; i++) {
        ctx.lineTo(hw - (i % 2 ? 5 : 0), -hh + (h * i) / steps);
      }
      const bSteps = Math.max(12, Math.round(w / 14));
      for (let i = bSteps - 1; i >= 0; i--) {
        ctx.lineTo(-hw + (w * i) / bSteps, hh - (i % 2 ? 6 : 1));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(140,120,100,0.28)';
      ctx.lineWidth = 1;
      for (let y = -hh + 24; y < hh - 14; y += 20) {
        ctx.beginPath();
        ctx.moveTo(-hw + 14, y);
        ctx.lineTo(hw - 14, y);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case 'film_strip': {
      ctx.fillStyle = color;
      roundBox(ctx, -hw, -hh, w, h, 4);
      ctx.fill();
      const holeH = Math.max(5, h * 0.12);
      const holeW = Math.max(7, h * 0.16);
      ctx.fillStyle = '#f8fafc';
      for (let x = -hw + 8; x < hw - holeW - 4; x += holeW + 7) {
        roundBox(ctx, x, -hh + 4, holeW, holeH, 1.5);
        ctx.fill();
        roundBox(ctx, x, hh - holeH - 4, holeW, holeH, 1.5);
        ctx.fill();
      }
      const frames = Math.max(3, Math.round(w / (h * 0.85)));
      const fw = (w - 18 - (frames - 1) * 7) / frames;
      const fh = h - holeH * 2 - 16;
      for (let i = 0; i < frames; i++) {
        const fx = -hw + 9 + i * (fw + 7);
        ctx.fillStyle = i % 2 ? '#e2e8f0' : '#f1f5f9';
        ctx.fillRect(fx, -fh / 2, fw, fh);
        ctx.fillStyle = '#fb7185';
        miniHeart(ctx, fx + fw / 2, 0, Math.min(fw, fh) * 0.24);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    case 'moon_phase': {
      const r = Math.min(h * 0.36, w / 14);
      const xs = [-0.8, -0.4, 0, 0.4, 0.8].map((k) => k * (hw - r - 6));
      xs.forEach((x, idx) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, 0, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
        if (idx !== 2) {
          ctx.fillStyle = '#3b2e47';
          ctx.beginPath();
          const off = idx === 0 ? r * 0.45 : idx === 1 ? r * 0.95 : idx === 3 ? -r * 0.95 : -r * 0.45;
          ctx.arc(x + off, 0, r * 0.96, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      });
      ctx.restore();
      return;
    }

    case 'swirl_line':
    case 'underline_wave': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, h * (name === 'underline_wave' ? 0.22 : 0.14));
      ctx.beginPath();
      const cycles = name === 'underline_wave' ? 5 : 7;
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const x = -hw + 6 + (w - 12) * t;
        const y = Math.sin(t * Math.PI * cycles) * (hh * 0.5);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    case 'arrow_doodle':
    case 'arrow_heart': {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = Math.max(2.6, h * 0.09);
      ctx.beginPath();
      ctx.moveTo(-hw + 12, 0);
      ctx.lineTo(hw - 12, 0);
      ctx.stroke();
      // Ujung panah kanan
      ctx.beginPath();
      ctx.moveTo(hw - 22, -hh * 0.45);
      ctx.lineTo(hw - 6, 0);
      ctx.lineTo(hw - 22, hh * 0.45);
      ctx.stroke();
      // Bulu ekor kiri
      ctx.beginPath();
      ctx.moveTo(-hw + 4, -hh * 0.35);
      ctx.lineTo(-hw + 16, 0);
      ctx.lineTo(-hw + 4, hh * 0.35);
      ctx.moveTo(-hw + 14, -hh * 0.35);
      ctx.lineTo(-hw + 26, 0);
      ctx.lineTo(-hw + 14, hh * 0.35);
      ctx.stroke();
      if (name === 'arrow_heart') {
        miniHeart(ctx, 0, 0, Math.min(16, hh * 0.65));
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    case 'banner_ribbon': {
      const bw = w * 0.72;
      const bh = h * 0.62;
      // Ekor kiri & kanan
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 8, -bh * 0.25);
      ctx.lineTo(-hw + 2, -bh * 0.25);
      ctx.lineTo(-hw + 16, bh * 0.22);
      ctx.lineTo(-hw + 2, bh * 0.68);
      ctx.lineTo(-bw / 2 + 8, bh * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bw / 2 - 8, -bh * 0.25);
      ctx.lineTo(hw - 2, -bh * 0.25);
      ctx.lineTo(hw - 16, bh * 0.22);
      ctx.lineTo(hw - 2, bh * 0.68);
      ctx.lineTo(bw / 2 - 8, bh * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lipatan bayangan
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.moveTo(-bw / 2, bh * 0.38);
      ctx.lineTo(-bw / 2 + 12, bh * 0.68);
      ctx.lineTo(-bw / 2 + 12, bh * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bw / 2, bh * 0.38);
      ctx.lineTo(bw / 2 - 12, bh * 0.68);
      ctx.lineTo(bw / 2 - 12, bh * 0.38);
      ctx.closePath();
      ctx.fill();
      // Pita utama
      ctx.fillStyle = color;
      roundBox(ctx, -bw / 2, -bh * 0.62, bw, bh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.setLineDash([5, 4]);
      roundBox(ctx, -bw / 2 + 6, -bh * 0.62 + 5, bw - 12, bh - 10, 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    case 'barcode_tag': {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      roundBox(ctx, -hw, -hh, w, h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      const pattern = [2, 1, 3, 1, 2, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2];
      const total = pattern.reduce((a, b) => a + b + 1, 0);
      const unit = (w - 20) / total;
      let cx = -hw + 10;
      for (const p of pattern) {
        ctx.fillRect(cx, -hh + 8, p * unit, h - 22);
        cx += (p + 1) * unit;
      }
      ctx.font = `700 ${Math.max(8, h * 0.16)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('NOOKLY · OUR STORY', 0, hh - 5);
      ctx.restore();
      return;
    }

    case 'katana_mini': {
      // Bilah melengkung horizontal tajam
      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.35, -h * 0.11);
      ctx.quadraticCurveTo(hw * 0.35, -h * 0.2, hw - 4, -h * 0.08);
      ctx.lineTo(hw - 14, h * 0.1);
      ctx.quadraticCurveTo(hw * 0.3, h * 0.04, -hw * 0.35, h * 0.09);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sisi warna nichirin
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.34, -h * 0.09);
      ctx.quadraticCurveTo(hw * 0.35, -h * 0.17, hw - 7, -h * 0.07);
      ctx.lineTo(hw - 10, 0);
      ctx.quadraticCurveTo(hw * 0.35, -h * 0.07, -hw * 0.34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      // Tsuba
      ctx.fillStyle = '#f59e0b';
      roundBox(ctx, -hw * 0.4, -h * 0.32, Math.max(6, w * 0.045), h * 0.64, 3);
      ctx.fill();
      ctx.stroke();
      // Gagang tsuka
      ctx.fillStyle = '#18181b';
      roundBox(ctx, -hw + 6, -h * 0.13, hw * 0.6, h * 0.26, 3);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      for (let x = -hw + 12; x < -hw * 0.45; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, -h * 0.1);
        ctx.lineTo(x + 5, h * 0.1);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    default:
      break;
  }

  // === KELOMPOK B: Normalized 0..100 × 0..100 Vector Stickers ===
  ctx.scale(w / 100, h / 100);
  ctx.translate(-50, -50);

  switch (name) {
    // --- Legacy & Core ---
    case 'star': {
      miniStar(ctx, 50, 52, 46, 21);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(42, 36, 8, 4, -0.6, 0, TAU);
      ctx.fill();
      break;
    }
    case 'heart': {
      miniHeart(ctx, 50, 52, 46);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath();
      ctx.ellipse(31, 31, 7.5, 4, -0.7, 0, TAU);
      ctx.fill();
      break;
    }
    case 'sparkle': {
      const sp = (cx: number, cy: number, s: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(0, -46);
        ctx.quadraticCurveTo(6, -6, 46, 0);
        ctx.quadraticCurveTo(6, 6, 0, 46);
        ctx.quadraticCurveTo(-6, 6, -46, 0);
        ctx.quadraticCurveTo(-6, -6, 0, -46);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6 / s;
        ctx.stroke();
        ctx.restore();
      };
      sp(46, 54, 1);
      sp(80, 20, 0.38);
      sp(20, 82, 0.3);
      break;
    }
    case 'flower': {
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(50, 50);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, -24, 13, 22, 0, 0, TAU);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#f8d56b';
      ctx.beginPath();
      ctx.arc(50, 50, 13, 0, TAU);
      ctx.fill();
      break;
    }
    case 'pushpin': {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(58, 92, 16, 4, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(50, 60);
      ctx.lineTo(50, 94);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      roundBox(ctx, 34, 46, 32, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50, 32, 24, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(42, 24, 6, 0, TAU);
      ctx.fill();
      break;
    }
    case 'ribbon': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, 54); ctx.lineTo(30, 94); ctx.lineTo(42, 86); ctx.lineTo(52, 96); ctx.lineTo(54, 58); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(54, 54); ctx.lineTo(70, 94); ctx.lineTo(58, 86); ctx.lineTo(48, 96); ctx.lineTo(46, 58); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(32, 42, 20, 14, -0.35, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(68, 42, 20, 14, 0.35, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(50, 46, 11, 0, TAU);
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'moon': {
      ctx.beginPath();
      ctx.arc(50, 50, 42, 0, TAU);
      ctx.arc(66, 40, 35, 0, TAU, true);
      ctx.fillStyle = color;
      ctx.fill('evenodd');
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case 'cloud': {
      ctx.beginPath();
      ctx.arc(30, 62, 20, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(48, 44, 24, Math.PI, Math.PI * 1.92);
      ctx.arc(72, 58, 19, Math.PI * 1.45, Math.PI * 0.5);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,150,190,0.48)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      break;
    }

    // --- Tape & Pin Extras ---
    case 'paperclip': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(34, 72);
      ctx.lineTo(34, 26);
      ctx.arc(50, 26, 16, Math.PI, 0);
      ctx.lineTo(66, 74);
      ctx.arc(53, 74, 13, 0, Math.PI);
      ctx.lineTo(40, 34);
      ctx.arc(49, 34, 9, Math.PI, 0);
      ctx.lineTo(58, 66);
      ctx.stroke();
      break;
    }
    case 'binder_clip': {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(38, 46); ctx.bezierCurveTo(18, 12, 50, 4, 50, 22);
      ctx.moveTo(62, 46); ctx.bezierCurveTo(82, 12, 50, 4, 50, 22);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, 46); ctx.lineTo(78, 46); ctx.lineTo(86, 86); ctx.lineTo(14, 86); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(22, 74, 56, 7);
      break;
    }
    case 'safety_pin': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(20, 50, 11, 0, TAU);
      ctx.moveTo(30, 44); ctx.lineTo(78, 40);
      ctx.moveTo(30, 56); ctx.lineTo(78, 60);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      roundBox(ctx, 72, 33, 22, 34, 11);
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'photo_corner': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 10); ctx.lineTo(90, 10); ctx.lineTo(10, 90); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(16, 72); ctx.lineTo(72, 16);
      ctx.stroke();
      break;
    }
    case 'wax_seal': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16;
        const r = 42 + (i % 3 === 0 ? 4 : i % 2 === 0 ? -3 : 2);
        const x = 50 + Math.cos(a) * r;
        const y = 50 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(50, 50, 31, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      miniHeart(ctx, 50, 52, 16);
      ctx.fill();
      break;
    }

    // --- Garland & Paper ---
    case 'bow_coquette': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      // Dua pita panjang menggantung melengkung
      ctx.beginPath();
      ctx.moveTo(46, 46); ctx.quadraticCurveTo(32, 72, 20, 94); ctx.lineTo(30, 88); ctx.lineTo(36, 96); ctx.quadraticCurveTo(44, 72, 50, 50); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(54, 46); ctx.quadraticCurveTo(68, 72, 80, 94); ctx.lineTo(70, 88); ctx.lineTo(64, 96); ctx.quadraticCurveTo(56, 72, 50, 50); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Dua loop pita lebar
      ctx.beginPath();
      ctx.moveTo(48, 42); ctx.bezierCurveTo(10, 6, 2, 52, 46, 48); ctx.closePath();
      ctx.moveTo(52, 42); ctx.bezierCurveTo(90, 6, 98, 52, 54, 48); ctx.closePath();
      ctx.fill(); ctx.stroke();
      roundBox(ctx, 42, 36, 16, 16, 6);
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'postage_stamp': {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.fillRect(10, 10, 80, 80);
      ctx.strokeRect(10, 10, 80, 80);
      // Lubang perforasi pinggir
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      for (let i = 14; i <= 86; i += 10) {
        ctx.beginPath();
        ctx.arc(i, 10, 3, 0, TAU);
        ctx.arc(i, 90, 3, 0, TAU);
        ctx.arc(10, i, 3, 0, TAU);
        ctx.arc(90, i, 3, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = color;
      ctx.fillRect(19, 19, 62, 62);
      ctx.fillStyle = '#fff7f8';
      miniHeart(ctx, 50, 50, 18);
      ctx.fill();
      ctx.font = '700 8px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('25¢', 77, 76);
      break;
    }
    case 'sticky_note': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(10, 10); ctx.lineTo(90, 10); ctx.lineTo(90, 72); ctx.lineTo(72, 90); ctx.lineTo(10, 90); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Ujung terlipat
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.moveTo(72, 72); ctx.lineTo(90, 72); ctx.lineTo(72, 90); ctx.closePath();
      ctx.fill();
      // Strip lem atas
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(10, 10, 80, 14);
      break;
    }

    // --- Cinta & Couple ---
    case 'double_heart': {
      ctx.save();
      ctx.translate(62, 56); ctx.rotate(0.2);
      miniHeart(ctx, 0, 0, 30);
      ctx.fillStyle = '#ffb3c6'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(38, 44); ctx.rotate(-0.18);
      miniHeart(ctx, 0, 0, 32);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
      break;
    }
    case 'heart_pixel': {
      const grid = [
        '011000110',
        '111101111',
        '111111111',
        '111111111',
        '011111110',
        '001111100',
        '000111000',
        '000010000',
      ];
      const cell = 9;
      const ox = (100 - 9 * cell) / 2;
      const oy = (100 - 8 * cell) / 2;
      ctx.fillStyle = color;
      grid.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '1') ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.3, cell + 0.3);
        }
      });
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(ox + 2 * cell, oy + 2 * cell, cell, cell);
      break;
    }
    case 'heart_wings': {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, 48); ctx.quadraticCurveTo(4, 16, 4, 42); ctx.quadraticCurveTo(10, 52, 8, 60); ctx.quadraticCurveTo(20, 68, 34, 58); ctx.closePath();
      ctx.moveTo(68, 48); ctx.quadraticCurveTo(96, 16, 96, 42); ctx.quadraticCurveTo(90, 52, 92, 60); ctx.quadraticCurveTo(80, 68, 66, 58); ctx.closePath();
      ctx.fill(); ctx.stroke();
      miniHeart(ctx, 50, 52, 27);
      ctx.fillStyle = color; ctx.fill(); ctx.stroke();
      break;
    }
    case 'heart_arrow': {
      ctx.strokeStyle = '#6b4c3b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, 86); ctx.lineTo(88, 14);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      miniHeart(ctx, 50, 52, 32);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(88, 14); ctx.lineTo(74, 16); ctx.lineTo(84, 28); ctx.closePath();
      ctx.fill();
      break;
    }
    case 'heart_outline': {
      miniHeart(ctx, 50, 52, 40);
      ctx.strokeStyle = color;
      ctx.lineWidth = 6.5;
      ctx.stroke();
      break;
    }
    case 'kiss_mark': {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(12, 48);
      ctx.bezierCurveTo(28, 22, 44, 28, 50, 38);
      ctx.bezierCurveTo(56, 28, 72, 22, 88, 48);
      ctx.quadraticCurveTo(50, 44, 12, 48);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(15, 54);
      ctx.quadraticCurveTo(50, 52, 85, 54);
      ctx.bezierCurveTo(74, 80, 26, 80, 15, 54);
      ctx.fill();
      break;
    }
    case 'ring_box': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(50, 60, 28, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(50, 36); ctx.lineTo(30, 20); ctx.lineTo(39, 10); ctx.lineTo(61, 10); ctx.lineTo(70, 20); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'love_lock': {
      ctx.strokeStyle = '#d4a359';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(50, 36, 18, Math.PI, 0);
      ctx.lineTo(68, 48);
      ctx.moveTo(32, 36); ctx.lineTo(32, 48);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      roundBox(ctx, 20, 44, 60, 46, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff7f8';
      miniHeart(ctx, 50, 67, 13);
      ctx.fill();
      break;
    }
    case 'envelope_mini': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      roundBox(ctx, 8, 18, 84, 64, 7);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 22); ctx.lineTo(50, 55); ctx.lineTo(90, 22);
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      miniHeart(ctx, 50, 53, 12);
      ctx.fill();
      break;
    }
    case 'love_potion': {
      ctx.fillStyle = '#c49a6c';
      roundBox(ctx, 39, 10, 22, 14, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      roundBox(ctx, 36, 22, 28, 14, 5);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(50, 62, 30, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(50, 62, 25, 0.15, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      miniHeart(ctx, 50, 68, 11);
      ctx.fill();
      break;
    }
    case 'couple_bandaid': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      roundBox(ctx, 6, 20, 88, 60, 28);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      roundBox(ctx, 34, 24, 32, 52, 6);
      ctx.fill();
      ctx.fillStyle = '#e11d48';
      miniHeart(ctx, 50, 50, 12);
      ctx.fill();
      break;
    }
    case 'infinity_love': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(50, 50);
      ctx.bezierCurveTo(32, 16, 6, 22, 10, 50);
      ctx.bezierCurveTo(14, 78, 34, 82, 50, 50);
      ctx.bezierCurveTo(66, 18, 86, 22, 90, 50);
      ctx.bezierCurveTo(94, 78, 68, 84, 50, 50);
      ctx.stroke();
      break;
    }

    // --- Langit & Kosmik ---
    case 'sun': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        ctx.beginPath();
        ctx.moveTo(50 + Math.cos(a) * 30, 50 + Math.sin(a) * 30);
        ctx.lineTo(50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(50, 50, 24, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(43, 42, 7, 0, TAU);
      ctx.fill();
      break;
    }
    case 'rainbow': {
      const bands = [color, '#fbbf24', '#34d399', '#60a5fa', '#c084fc'];
      bands.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(50, 82, 42 - i * 7.2, Math.PI, 0);
        ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      [14, 86].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx - 7, 82, 9, 0, TAU);
        ctx.arc(cx, 76, 11, 0, TAU);
        ctx.arc(cx + 7, 82, 9, 0, TAU);
        ctx.fill();
      });
      break;
    }
    case 'shooting_star': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(8, 78); ctx.quadraticCurveTo(38, 66, 68, 42);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, 62); ctx.quadraticCurveTo(40, 52, 62, 34);
      ctx.moveTo(24, 86); ctx.quadraticCurveTo(48, 76, 72, 54);
      ctx.stroke();
      ctx.globalAlpha = 1;
      miniStar(ctx, 74, 34, 22);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
      break;
    }
    case 'saturn': {
      ctx.save();
      ctx.translate(50, 50);
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.rotate(-0.36);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 45, 13, 0, -0.3, Math.PI + 0.3);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'constellation': {
      const pts: [number, number][] = [[12, 68], [30, 36], [52, 48], [70, 22], [88, 56]];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      pts.forEach(([x, y], i) => {
        miniStar(ctx, x, y, i === 3 ? 11 : 8);
        ctx.fill();
      });
      break;
    }
    case 'lightning': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(58, 6); ctx.lineTo(22, 54); ctx.lineTo(48, 54);
      ctx.lineTo(38, 94); ctx.lineTo(78, 42); ctx.lineTo(52, 42);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'raindrop': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(50, 8);
      ctx.bezierCurveTo(82, 46, 86, 86, 50, 90);
      ctx.bezierCurveTo(14, 86, 18, 46, 50, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(37, 62, 5, 12, -0.25, 0, TAU);
      ctx.fill();
      break;
    }
    case 'snowflake': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(50, 50);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -40);
        ctx.moveTo(0, -24); ctx.lineTo(-10, -32);
        ctx.moveTo(0, -24); ctx.lineTo(10, -32);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(50, 50, 7, 0, TAU);
      ctx.fill();
      break;
    }

    // --- Bunga & Alam ---
    case 'daisy': {
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.translate(50, 50);
        ctx.rotate((i * TAU) / 10);
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(120,110,100,0.3)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -27, 9, 19, 0, 0, TAU);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(50, 50, 14, 0, TAU);
      ctx.fill();
      break;
    }
    case 'tulip': {
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(50, 48); ctx.lineTo(50, 92);
      ctx.stroke();
      ctx.fillStyle = '#52b788';
      ctx.beginPath();
      ctx.ellipse(36, 76, 16, 7, -0.7, 0, TAU);
      ctx.ellipse(64, 76, 16, 7, 0.7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, 20); ctx.lineTo(40, 32); ctx.lineTo(50, 12); ctx.lineTo(60, 32); ctx.lineTo(74, 20);
      ctx.bezierCurveTo(78, 54, 22, 54, 26, 20);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case 'rose': {
      ctx.strokeStyle = '#40916c';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(50, 48); ctx.lineTo(50, 92);
      ctx.stroke();
      ctx.fillStyle = '#40916c';
      ctx.beginPath();
      ctx.ellipse(37, 72, 13, 6, -0.5, 0, TAU);
      ctx.ellipse(63, 78, 13, 6, 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(50, 34, 24, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.52)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(50, 34, 14, 0.2, Math.PI * 1.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(50, 34, 7, 1.8, Math.PI * 2.5); ctx.stroke();
      break;
    }
    case 'sakura': {
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(50, 50);
        ctx.rotate((i * TAU) / 5);
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(-18, -14, -18, -40, -5, -45);
        ctx.lineTo(0, -37);
        ctx.lineTo(5, -45);
        ctx.bezierCurveTo(18, -40, 18, -14, 0, -6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(50, 50, 8, 0, TAU);
      ctx.fill();
      break;
    }
    case 'sunflower': {
      for (let i = 0; i < 14; i++) {
        ctx.save();
        ctx.translate(50, 50);
        ctx.rotate((i * TAU) / 14);
        ctx.fillStyle = i % 2 ? '#f59e0b' : color;
        ctx.beginPath();
        ctx.ellipse(0, -30, 8, 17, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#5c3a21';
      ctx.beginPath();
      ctx.arc(50, 50, 20, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8d5b36';
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        ctx.beginPath();
        ctx.arc(50 + Math.cos(a) * 10, 50 + Math.sin(a) * 10, 2.2, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'lavender': {
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(50, 94); ctx.lineTo(50, 18);
      ctx.stroke();
      ctx.fillStyle = color;
      for (let y = 20; y <= 62; y += 9) {
        ctx.beginPath();
        ctx.ellipse(42, y, 7, 4.5, -0.5, 0, TAU);
        ctx.ellipse(58, y + 3, 7, 4.5, 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(50, 14, 5, 8, 0, 0, TAU);
      ctx.fill();
      break;
    }
    case 'clover': {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(50, 52); ctx.quadraticCurveTo(52, 82, 64, 92);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(50, 48);
        ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        miniHeart(ctx, 0, -21, 18);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'leaf_monstera': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(50, 12);
      ctx.bezierCurveTo(88, 18, 92, 68, 50, 82);
      ctx.bezierCurveTo(8, 68, 12, 18, 50, 12);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(50, 18); ctx.lineTo(50, 94);
      ctx.moveTo(50, 34); ctx.lineTo(24, 28);
      ctx.moveTo(50, 50); ctx.lineTo(20, 48);
      ctx.moveTo(50, 34); ctx.lineTo(76, 28);
      ctx.moveTo(50, 50); ctx.lineTo(80, 48);
      ctx.stroke();
      break;
    }
    case 'leaf_maple': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(50, 8); ctx.lineTo(60, 30); ctx.lineTo(84, 24); ctx.lineTo(72, 46);
      ctx.lineTo(90, 60); ctx.lineTo(64, 66); ctx.lineTo(66, 78); ctx.lineTo(50, 72);
      ctx.lineTo(34, 78); ctx.lineTo(36, 66); ctx.lineTo(10, 60); ctx.lineTo(28, 46);
      ctx.lineTo(16, 24); ctx.lineTo(40, 30); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(50, 72); ctx.lineTo(50, 94); ctx.stroke();
      break;
    }
    case 'branch_berry': {
      ctx.strokeStyle = '#5c4033'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(16, 86); ctx.quadraticCurveTo(48, 54, 82, 16); ctx.stroke();
      ctx.fillStyle = '#5c966c';
      [[34, 60, -0.7], [60, 38, -0.5], [52, 64, 0.8]].forEach(([x, y, r]) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(r);
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, TAU); ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = color;
      [[42, 42], [58, 22], [74, 34], [28, 72], [66, 52]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 7.5, 0, TAU); ctx.fill();
      });
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundBox(ctx, 36, 52, 28, 38, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(50, 56, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      [[34, 38, 7], [58, 30, 6], [68, 46, 5.5], [46, 46, 4.5]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      });
      break;
    }
    case 'cactus': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundBox(ctx, 36, 16, 28, 52, 14); ctx.fill(); ctx.stroke();
      roundBox(ctx, 18, 32, 18, 22, 9); ctx.fill(); ctx.stroke();
      roundBox(ctx, 64, 26, 18, 24, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c87d55';
      ctx.beginPath(); ctx.moveTo(26, 62); ctx.lineTo(74, 62); ctx.lineTo(66, 92); ctx.lineTo(34, 92); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff6b8b';
      ctx.beginPath(); ctx.arc(50, 14, 6.5, 0, TAU); ctx.fill();
      break;
    }
    case 'butterfly': {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      [[28, 36, 22, 18, -0.4], [72, 36, 22, 18, 0.4], [32, 66, 16, 14, 0.4], [68, 66, 16, 14, -0.4]].forEach(([x, y, rx, ry, rot]) => {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(26, 35, 7, 0, TAU); ctx.arc(74, 35, 7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = strongInk;
      roundBox(ctx, 46, 26, 8, 52, 4); ctx.fill();
      ctx.strokeStyle = strongInk; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(48, 28); ctx.quadraticCurveTo(38, 12, 32, 14); ctx.moveTo(52, 28); ctx.quadraticCurveTo(62, 12, 68, 14); ctx.stroke();
      break;
    }

    // --- Imut & Hewan ---
    case 'cat_face': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(22, 42); ctx.lineTo(18, 14); ctx.lineTo(42, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(78, 42); ctx.lineTo(82, 14); ctx.lineTo(58, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(50, 56, 36, 30, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(37, 54, 4.2, 0, TAU); ctx.arc(63, 54, 4.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath(); ctx.ellipse(27, 62, 6, 3.5, 0, 0, TAU); ctx.ellipse(73, 62, 6, 3.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(44, 62); ctx.quadraticCurveTo(47, 67, 50, 62); ctx.quadraticCurveTo(53, 67, 56, 62); ctx.stroke();
      break;
    }
    case 'bear_face': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(24, 28, 14, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(76, 28, 14, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(50, 56, 36, 31, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff4e6';
      ctx.beginPath(); ctx.ellipse(50, 64, 15, 11, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(36, 52, 4, 0, TAU); ctx.arc(64, 52, 4, 0, TAU); ctx.ellipse(50, 60, 5, 3.5, 0, 0, TAU); ctx.fill();
      break;
    }
    case 'bunny_face': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(36, 26, 9, 22, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(64, 26, 9, 22, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb3c6';
      ctx.beginPath(); ctx.ellipse(36, 28, 4.5, 14, -0.1, 0, TAU); ctx.ellipse(64, 28, 4.5, 14, 0.1, 0, TAU); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(50, 64, 32, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(39, 62, 3.8, 0, TAU); ctx.arc(61, 62, 3.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath(); ctx.arc(50, 68, 3, 0, TAU); ctx.fill();
      break;
    }
    case 'paw_print': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(50, 64, 24, 19, 0, 0, TAU); ctx.fill(); ctx.stroke();
      [[24, 42, -0.35], [40, 28, -0.12], [60, 28, 0.12], [76, 42, 0.35]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.ellipse(x, y, 9, 12, r, 0, TAU); ctx.fill(); ctx.stroke();
      });
      break;
    }
    case 'ghost_cute': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(50, 44, 32, Math.PI, 0);
      ctx.lineTo(82, 86); ctx.quadraticCurveTo(72, 74, 62, 86); ctx.quadraticCurveTo(50, 74, 38, 86); ctx.quadraticCurveTo(28, 74, 18, 86);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(39, 48, 4.5, 0, TAU); ctx.arc(61, 48, 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath(); ctx.ellipse(30, 56, 5.5, 3, 0, 0, TAU); ctx.ellipse(70, 56, 5.5, 3, 0, 0, TAU); ctx.fill();
      break;
    }
    case 'duck_cute': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(50, 62, 34, 28, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(50, 62, 13, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(36, 52, 4.2, 0, TAU); ctx.arc(64, 52, 4.2, 0, TAU); ctx.fill();
      break;
    }
    case 'frog_cute': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(30, 32, 13, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(70, 32, 13, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(50, 58, 38, 28, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(30, 32, 5, 0, TAU); ctx.arc(70, 32, 5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(50, 56, 15, 0.15, Math.PI - 0.15); ctx.stroke();
      break;
    }
    case 'bee_cute': {
      ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(42, 32, 12, 18, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(60, 32, 12, 18, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(50, 58, 34, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.fillRect(42, 35, 9, 46); ctx.fillRect(58, 37, 8, 42);
      ctx.beginPath(); ctx.arc(28, 54, 4, 0, TAU); ctx.fill();
      break;
    }
    case 'whale_cute': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(44, 58, 34, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(74, 60); ctx.lineTo(94, 44); ctx.lineTo(92, 68); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(36, 68, 18, 0, Math.PI); ctx.fill();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(26, 56, 4, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(42, 34); ctx.quadraticCurveTo(36, 14, 26, 18); ctx.moveTo(42, 34); ctx.quadraticCurveTo(48, 14, 58, 18); ctx.stroke();
      break;
    }
    case 'chick_egg': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(50, 44, 26, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath(); ctx.moveTo(20, 54); ctx.lineTo(34, 64); ctx.lineTo(50, 52); ctx.lineTo(66, 64); ctx.lineTo(80, 54); ctx.arc(50, 58, 30, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.arc(40, 40, 3.8, 0, TAU); ctx.arc(60, 40, 3.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(45, 45); ctx.lineTo(55, 45); ctx.lineTo(50, 52); ctx.closePath(); ctx.fill();
      break;
    }
    case 'smiley': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(50, 50, 40, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      ctx.beginPath(); ctx.ellipse(36, 40, 4.5, 7, 0, 0, TAU); ctx.ellipse(64, 40, 4.5, 7, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(50, 52, 22, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case 'crown_mini': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(14, 78); ctx.lineTo(8, 30); ctx.lineTo(32, 50); ctx.lineTo(50, 18);
      ctx.lineTo(68, 50); ctx.lineTo(92, 30); ctx.lineTo(86, 78); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath(); ctx.arc(50, 16, 5.5, 0, TAU); ctx.arc(8, 28, 4.5, 0, TAU); ctx.arc(92, 28, 4.5, 0, TAU); ctx.fill();
      break;
    }

    // --- Makanan & Kafe ---
    case 'coffee_cup': {
      ctx.strokeStyle = strongInk; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(72, 58, 13, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = '#fffdf8'; ctx.lineWidth = 2.4;
      roundBox(ctx, 20, 36, 54, 48, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundBox(ctx, 26, 42, 42, 16, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(130,100,80,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(38, 28); ctx.quadraticCurveTo(33, 18, 40, 10); ctx.moveTo(54, 28); ctx.quadraticCurveTo(49, 18, 56, 10); ctx.stroke();
      break;
    }
    case 'boba_tea': {
      ctx.strokeStyle = strongInk; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(54, 8); ctx.lineTo(48, 32); ctx.stroke();
      ctx.fillStyle = color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(26, 30); ctx.lineTo(74, 30); ctx.lineTo(66, 90); ctx.lineTo(34, 90); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fab';
      roundBox(ctx, 22, 24, 56, 11, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = strongInk;
      [[40, 80], [50, 82], [60, 80], [45, 72], [55, 72]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
      });
      break;
    }
    case 'strawberry': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(50, 90); ctx.bezierCurveTo(10, 62, 14, 24, 50, 26); ctx.bezierCurveTo(86, 24, 90, 62, 50, 90); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.moveTo(26, 26); ctx.lineTo(40, 14); ctx.lineTo(50, 22); ctx.lineTo(60, 14); ctx.lineTo(74, 26); ctx.lineTo(50, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      [[38, 46], [52, 42], [64, 48], [44, 62], [58, 62], [50, 74]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.ellipse(x, y, 2.2, 3.2, 0, 0, TAU); ctx.fill();
      });
      break;
    }
    case 'cherry': {
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(32, 64); ctx.quadraticCurveTo(40, 24, 60, 14); ctx.moveTo(68, 68); ctx.quadraticCurveTo(64, 30, 60, 14); ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(46, 18, 12, 6, -0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(32, 70, 18, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(68, 72, 18, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(26, 64, 4.5, 0, TAU); ctx.arc(62, 66, 4.5, 0, TAU); ctx.fill();
      break;
    }
    case 'peach': {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(64, 22, 16, 8, -0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(50, 88); ctx.bezierCurveTo(8, 72, 10, 26, 42, 26); ctx.quadraticCurveTo(50, 32, 58, 26); ctx.bezierCurveTo(90, 26, 92, 72, 50, 88); ctx.fill(); ctx.stroke();
      break;
    }
    case 'cake_slice': {
      ctx.fillStyle = '#fff7ed'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, 46); ctx.lineTo(86, 46); ctx.lineTo(86, 84); ctx.lineTo(14, 84); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(14, 46); ctx.lineTo(52, 20); ctx.lineTo(86, 46); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(14, 62, 72, 8);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(54, 22, 9, 0, TAU); ctx.fill();
      break;
    }
    case 'cupcake': {
      ctx.fillStyle = '#f3d5b5'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(22, 52); ctx.lineTo(78, 52); ctx.lineTo(68, 90); ctx.lineTo(32, 90); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      [[34, 46, 16], [66, 46, 16], [50, 34, 20]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
      });
      [[34, 46, 16], [66, 46, 16], [50, 34, 20]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      });
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(50, 14, 7.5, 0, TAU); ctx.fill();
      break;
    }
    case 'donut': {
      ctx.fillStyle = '#e6b88a'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(50, 50, 40, 0, TAU); ctx.moveTo(64, 50); ctx.arc(50, 50, 14, 0, TAU, true); ctx.fill('evenodd');
      ctx.beginPath(); ctx.arc(50, 50, 40, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(50, 50, 14, 0, TAU); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(50, 48, 34, 0, TAU); ctx.moveTo(64, 50); ctx.arc(50, 50, 14, 0, TAU, true); ctx.fill('evenodd');
      ctx.fillStyle = '#fef08a';
      [[34, 30], [64, 32], [72, 58], [28, 58], [50, 74]].forEach(([x, y]) => ctx.fillRect(x, y, 7, 3));
      break;
    }
    case 'ice_cream': {
      ctx.fillStyle = '#e6a85c'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, 48); ctx.lineTo(72, 48); ctx.lineTo(50, 94); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(50, 36, 24, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(50, 12, 7, 0, TAU); ctx.fill();
      break;
    }
    case 'croissant': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(50, 52, 40, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,45,15,0.45)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(32, 34); ctx.quadraticCurveTo(38, 52, 30, 70); ctx.moveTo(68, 34); ctx.quadraticCurveTo(62, 52, 70, 70); ctx.stroke();
      break;
    }
    case 'macaron': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundBox(ctx, 12, 24, 76, 22, 16); ctx.fill(); ctx.stroke();
      roundBox(ctx, 12, 54, 76, 22, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff7ed';
      roundBox(ctx, 16, 44, 68, 12, 6); ctx.fill();
      break;
    }
    case 'lollipop': {
      ctx.strokeStyle = '#fffdf8'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(50, 56); ctx.lineTo(50, 94); ctx.stroke();
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(50, 36, 26, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(50, 36, 17, 0, Math.PI * 1.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(50, 36, 8, 1, Math.PI * 2.5); ctx.stroke();
      break;
    }

    // --- Keren, Musik & Travel ---
    case 'camera_retro': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      roundBox(ctx, 26, 16, 28, 14, 4); ctx.fill(); ctx.stroke();
      roundBox(ctx, 10, 26, 80, 58, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(50, 55, 20, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(50, 55, 13, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(45, 50, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(76, 38, 4.5, 0, TAU); ctx.fill();
      break;
    }
    case 'vinyl_record': {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(50, 50, 44, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5;
      [34, 28, 22].forEach((r) => { ctx.beginPath(); ctx.arc(50, 50, r, 0, TAU); ctx.stroke(); });
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(50, 50, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(50, 50, 4, 0, TAU); ctx.fill();
      break;
    }
    case 'cassette': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      roundBox(ctx, 8, 16, 84, 68, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      roundBox(ctx, 16, 24, 68, 36, 4); ctx.fill();
      ctx.fillStyle = '#1e293b';
      roundBox(ctx, 26, 36, 48, 16, 8); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(36, 44, 5, 0, TAU); ctx.arc(64, 44, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.moveTo(24, 84); ctx.lineTo(30, 68); ctx.lineTo(70, 68); ctx.lineTo(76, 84); ctx.closePath(); ctx.fill();
      break;
    }
    case 'music_note': {
      ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(36, 72); ctx.lineTo(36, 24); ctx.lineTo(78, 16); ctx.lineTo(78, 64); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(27, 74, 13, 10, -0.3, 0, TAU); ctx.ellipse(69, 66, 13, 10, -0.3, 0, TAU); ctx.fill();
      break;
    }
    case 'headphones': {
      ctx.strokeStyle = color; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(50, 56, 34, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = color; ctx.lineWidth = 3;
      roundBox(ctx, 10, 50, 18, 34, 8); ctx.fill(); ctx.stroke();
      roundBox(ctx, 72, 50, 18, 34, 8); ctx.fill(); ctx.stroke();
      break;
    }
    case 'airplane': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.save(); ctx.translate(50, 50); ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.moveTo(42, 0); ctx.lineTo(14, -6); ctx.lineTo(-10, -38); ctx.lineTo(-20, -36);
      ctx.lineTo(-6, -6); ctx.lineTo(-30, -4); ctx.lineTo(-40, -16); ctx.lineTo(-44, -14);
      ctx.lineTo(-38, 0); ctx.lineTo(-44, 14); ctx.lineTo(-40, 16); ctx.lineTo(-30, 4);
      ctx.lineTo(-6, 6); ctx.lineTo(-20, 36); ctx.lineTo(-10, 38); ctx.lineTo(14, 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'paper_plane': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(8, 48); ctx.lineTo(92, 16); ctx.lineTo(68, 84); ctx.lineTo(44, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(92, 16); ctx.lineTo(44, 60); ctx.lineTo(44, 82); ctx.lineTo(56, 68); ctx.stroke();
      break;
    }
    case 'compass': {
      ctx.fillStyle = '#fff7e8'; ctx.strokeStyle = color; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(50, 50, 38, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(50, 20); ctx.lineTo(59, 50); ctx.lineTo(41, 50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(50, 80); ctx.lineTo(59, 50); ctx.lineTo(41, 50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(50, 50, 4, 0, TAU); ctx.fill();
      break;
    }
    case 'map_pin': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(50, 38, 28, Math.PI * 0.85, Math.PI * 0.15);
      ctx.lineTo(50, 92); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(50, 38, 11, 0, TAU); ctx.fill();
      break;
    }
    case 'passport_stamp': {
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(50, 50, 40, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.arc(50, 50, 32, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MEMORIES', 50, 44);
      ctx.font = '700 9px sans-serif';
      ctx.fillText('★ APPROVED ★', 50, 59);
      ctx.restore();
      break;
    }
    case 'sunglasses': {
      ctx.fillStyle = color; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
      roundBox(ctx, 8, 28, 36, 40, 12); ctx.fill(); ctx.stroke();
      roundBox(ctx, 56, 28, 36, 40, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(42, 42); ctx.lineTo(58, 42); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(16, 38); ctx.lineTo(28, 56); ctx.moveTo(64, 38); ctx.lineTo(76, 56); ctx.stroke();
      break;
    }
    case 'flame_cool': {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(50, 8);
      ctx.bezierCurveTo(84, 38, 86, 86, 50, 92);
      ctx.bezierCurveTo(14, 86, 16, 44, 34, 28);
      ctx.quadraticCurveTo(34, 44, 42, 40);
      ctx.quadraticCurveTo(40, 22, 50, 8);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(50, 44);
      ctx.bezierCurveTo(68, 60, 68, 84, 50, 86);
      ctx.bezierCurveTo(32, 84, 32, 60, 50, 44);
      ctx.fill();
      break;
    }

    // --- Bentuk, Label & Doodle ---
    case 'arrow_curve': {
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(16, 78); ctx.quadraticCurveTo(22, 18, 82, 32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(66, 18); ctx.lineTo(84, 32); ctx.lineTo(66, 46); ctx.stroke();
      break;
    }
    case 'bracket_corner': {
      ctx.strokeStyle = color; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(12, 38); ctx.lineTo(12, 12); ctx.lineTo(38, 12);
      ctx.moveTo(62, 12); ctx.lineTo(88, 12); ctx.lineTo(88, 38);
      ctx.moveTo(88, 62); ctx.lineTo(88, 88); ctx.lineTo(62, 88);
      ctx.moveTo(38, 88); ctx.lineTo(12, 88); ctx.lineTo(12, 62);
      ctx.stroke();
      break;
    }
    case 'speech_bubble': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.8;
      roundBox(ctx, 10, 12, 80, 58, 18); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, 68); ctx.lineTo(22, 88); ctx.lineTo(50, 68); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(31, 64, 20, 6);
      break;
    }
    case 'thought_bubble': {
      ctx.fillStyle = color; ctx.strokeStyle = strongInk; ctx.lineWidth = 2.6;
      const puffs: [number, number, number][] = [[28, 44, 18], [48, 32, 20], [70, 44, 18], [58, 56, 16], [38, 56, 16]];
      ctx.lineWidth = 5;
      puffs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); });
      puffs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(30, 76, 6, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(20, 86, 3.8, 0, TAU); ctx.fill(); ctx.stroke();
      break;
    }
    case 'circle_doodle': {
      ctx.strokeStyle = color; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.ellipse(50, 50, 42, 34, -0.06, 0.1, TAU + 0.35);
      ctx.stroke();
      break;
    }
    case 'burst_badge': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24;
        const r = i % 2 ? 36 : 46;
        const x = 50 + Math.cos(a) * r;
        const y = 50 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      miniStar(ctx, 50, 50, 14); ctx.fill();
      break;
    }
    case 'blob_organic': {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(26, 20);
      ctx.bezierCurveTo(64, 2, 96, 26, 88, 60);
      ctx.bezierCurveTo(82, 92, 42, 98, 18, 76);
      ctx.bezierCurveTo(2, 58, 4, 30, 26, 20);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'arch_shape': {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(50, 44, 38, Math.PI, 0);
      ctx.lineTo(88, 92); ctx.lineTo(12, 92); ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'tag_label': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 50); ctx.lineTo(28, 22); ctx.lineTo(90, 22); ctx.lineTo(90, 78); ctx.lineTo(28, 78); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(28, 50, 6.5, 0, TAU); ctx.fill(); ctx.stroke();
      break;
    }
    case 'calendar_mini': {
      ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundBox(ctx, 12, 18, 76, 72, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundBox(ctx, 12, 18, 76, 24, 10); ctx.fill();
      ctx.fillRect(12, 32, 76, 10);
      ctx.fillStyle = '#64748b';
      roundBox(ctx, 28, 10, 8, 16, 4); ctx.fill();
      roundBox(ctx, 64, 10, 8, 16, 4); ctx.fill();
      ctx.fillStyle = color;
      miniHeart(ctx, 50, 64, 15); ctx.fill();
      break;
    }
    case 'polaroid_frame': {
      ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      roundBox(ctx, 10, 8, 80, 84, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(18, 16, 64, 54);
      break;
    }
    case 'check_stamp': {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(50, 50, 38, 0, TAU); ctx.stroke();
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(31, 52); ctx.lineTo(44, 65); ctx.lineTo(70, 36); ctx.stroke();
      ctx.restore();
      break;
    }
    default: {
      ctx.fillStyle = color;
      roundBox(ctx, 20, 20, 60, 60, 10);
      ctx.fill();
    }
  }

  ctx.restore();
}

// Cache dataURL thumbnail kecil untuk picker di EditorPanel (1× render, 60fps scroll!)
const thumbCache = new Map<string, string>();

export function getStickerThumbUrl(def: BuiltinStickerDef, overrideColor?: string): string {
  const c = overrideColor || def.color;
  const key = `${def.id}|${c}`;
  const hit = thumbCache.get(key);
  if (hit) return hit;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const dw = def.w || 100;
  const dh = def.h || 100;
  const fit = Math.min((size - 10) / dw, (size - 10) / dh);
  ctx.translate(size / 2, size / 2);
  drawBuiltinSticker(ctx, def.id, dw * fit, dh * fit, c);

  const url = canvas.toDataURL('image/png');
  if (thumbCache.size > 400) {
    const oldest = thumbCache.keys().next().value;
    if (oldest) thumbCache.delete(oldest);
  }
  thumbCache.set(key, url);
  return url;
}
