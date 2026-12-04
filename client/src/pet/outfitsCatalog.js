// Katalog Outfit & Aksesoris Kreatif SVG untuk Streak Pet Nooki (300+ items)
const PALETTES = [
  { key: 'rose', label: 'Coral', color: '#fb7185', accent: '#ffe4e6' },
  { key: 'amber', label: 'Emas', color: '#f59e0b', accent: '#fef3c7' },
  { key: 'sky', label: 'Langit', color: '#38bdf8', accent: '#e0f2fe' },
  { key: 'violet', label: 'Lilac', color: '#a78bfa', accent: '#ede9fe' },
  { key: 'mint', label: 'Mint', color: '#34d399', accent: '#d1fae5' },
];

const STYLES = {
  hat: [
    ['beanie', 'Beanie Rajut', 40],
    ['cap', 'Topi Baseball', 50],
    ['crown', 'Mahkota', 120],
    ['cat', 'Bando Kucing', 75],
    ['bow', 'Pita Manis', 45],
    ['chef', 'Topi Koki', 65],
    ['beret', 'Topi Beret', 70],
    ['wizard', 'Topi Penyihir', 110],
    ['cowboy', 'Topi Koboi', 95],
    ['halo', 'Halo Bercahaya', 150],
    ['hair_bob', 'Rambut Bob', 80],
    ['hair_spiky', 'Rambut Spiky', 85],
    ['hair_pigtail', 'Rambut Kuncir Dua', 95],
    ['astronaut_helm', 'Helm Astronot', 160],
    ['doctor_cap', 'Cermin Dokter', 105],
    ['pirate', 'Topi Bajak Laut', 125],
    ['grad', 'Topi Wisuda', 115],
  ],
  face: [
    ['shades', 'Kacamata Hitam', 60],
    ['round', 'Kacamata Bulat', 50],
    ['star', 'Kacamata Bintang', 90],
    ['heart', 'Kacamata Hati', 95],
    ['blush', 'Pipi Merona', 35],
    ['mustache', 'Kumis Klasik', 55],
    ['bandaid', 'Plester Imut', 30],
    ['monocle', 'Monocle Elegan', 100],
    ['mask', 'Masker Tidur', 70],
  ],
  body: [
    ['scarf', 'Syal Hangat', 55],
    ['bowtie', 'Dasi Kupu-kupu', 60],
    ['tie', 'Dasi Rapi', 65],
    ['necklace', 'Kalung Hati', 85],
    ['hoodie', 'Hoodie Mini', 110],
    ['cape', 'Jubah Raja', 140],
    ['vest', 'Rompi Lucu', 80],
    ['sweater', 'Sweater Garis', 90],
    ['apron', 'Apron Koki', 75],
    ['doctor_coat', 'Jas Dokter', 135],
    ['astronaut_suit', 'Baju Astronot', 170],
    ['detective', 'Jas Detektif', 130],
    ['kimono', 'Kimono Tradisional', 145],
    ['leather', 'Jaket Kulit', 140],
  ],
  hand: [
    ['wand', 'Tongkat Bintang', 95],
    ['balloon', 'Balon Hati', 60],
    ['boba', 'Minuman Boba', 70],
    ['rose', 'Bunga Mawar', 65],
    ['umbrella', 'Payung Mini', 85],
    ['guitar', 'Gitar Mini', 125],
    ['camera', 'Kamera Retro', 115],
    ['lantern', 'Lampion', 100],
    ['sword', 'Pedang Ksatria', 150],
    ['lightsaber', 'Pedang Laser', 180],
    ['skateboard', 'Skateboard', 135],
    ['icecream', 'Es Krim Cone', 55],
    ['basketball', 'Bola Basket', 75],
  ],
  aura: [
    ['hearts', 'Hati Melayang', 120],
    ['stars', 'Bintang Berkilau', 130],
    ['rainbow', 'Pelangi', 180],
    ['bluefire', 'Api Biru', 200],
    ['sakura', 'Kelopak Sakura', 150],
    ['firefly', 'Kunang-kunang', 140],
    ['bubbles', 'Gelembung', 110],
    ['spark', 'Percikan Petir', 160],
  ],
};

export const SLOT_LABELS = {
  hat: 'Kepala',
  face: 'Wajah',
  body: 'Baju',
  hand: 'Tangan',
  aura: 'Aura',
};

export const OUTFITS = Object.entries(STYLES).flatMap(([slot, list]) =>
  list.flatMap(([style, baseName, basePrice], sIdx) =>
    PALETTES.map((pal, pIdx) => {
      const price = basePrice + pIdx * 10;
      const rarity = price >= 160 ? 'Legend' : price >= 105 ? 'Epic' : price >= 70 ? 'Rare' : 'Common';
      return {
        id: `${slot}_${style}_${pal.key}`,
        slot,
        style,
        name: `${baseName} ${pal.label}`,
        color: pal.color,
        accent: pal.accent,
        price,
        rarity,
        order: sIdx * 5 + pIdx,
      };
    })
  )
);

export const OUTFIT_MAP = new Map(OUTFITS.map((o) => [o.id, o]));
