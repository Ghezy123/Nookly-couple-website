// Parser & validator resmi untuk Nobar via Link (tanpa scraping / bypass DRM).
// Hanya mengizinkan protokol http/https dan ID resmi per platform agar aman dari XSS.

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{6,12}$/;
const VIMEO_HASH_RE = /^[A-Fa-f0-9]{6,20}$/;
const TIKTOK_ID_RE = /^\d{10,25}$/;
const GDRIVE_ID_RE = /^[A-Za-z0-9_-]{15,80}$/;
const DAILYMOTION_ID_RE = /^[A-Za-z0-9]{5,12}$/;
const DIRECT_VIDEO_EXT_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i;

const DRM_DOMAINS = [
  'netflix.com',
  'disneyplus.com',
  'hotstar.com',
  'primevideo.com',
  'tv.apple.com',
  'hbomax.com',
  'max.com',
  'viu.com',
  'iq.com',
  'wetv.vip',
  'vidio.com',
  'catchplay.com',
  'crunchyroll.com',
  'bilibili.tv',
];

const UNOFFICIAL_KEYWORDS = ['idlix', 'lk21', 'layarkaca', 'indoxxi', 'rebahin', 'filmapik', 'dutafilm'];

function parseTimestamp(raw) {
  if (!raw) return 0;
  const s = String(raw).trim().toLowerCase();
  if (/^\d+$/.test(s)) return Math.min(86400, Number(s));
  let total = 0;
  const h = s.match(/(\d+)h/);
  const m = s.match(/(\d+)m/);
  const sec = s.match(/(\d+)s/);
  if (h) total += Number(h[1]) * 3600;
  if (m) total += Number(m[1]) * 60;
  if (sec) total += Number(sec[1]);
  return Math.min(86400, total);
}

function matchesDomain(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

/**
 * Mengurai & memvalidasi URL video untuk Nobar via Link.
 * Mengembalikan `{ ok: true, provider, label, syncMode: 'full' | 'embed', ... }`
 * atau `{ ok: false, error }`.
 */
export function parseNobarLink(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Masukkan link video terlebih dahulu.' };
  }

  // Tolak eksplisit skema berbahaya sebelum auto-prepend https://
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { ok: false, error: 'Hanya link http:// atau https:// yang diperbolehkan.' };
  }

  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let u;
  try {
    u = new URL(withProto);
  } catch {
    return { ok: false, error: 'Format link tidak valid. Periksa kembali URL yang ditempel.' };
  }

  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    return { ok: false, error: 'Hanya link http:// atau https:// yang diperbolehkan.' };
  }

  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const parts = u.pathname.split('/').filter(Boolean);

  // 1. Tolak dengan pesan ramah untuk situs DRM / berbayar resmi
  if (DRM_DOMAINS.some((d) => matchesDomain(host, d))) {
    return {
      ok: false,
      error: 'Platform ini dilindungi DRM sehingga tidak bisa diputar via link embed. Gunakan Share Screen dari laptop/PC.',
    };
  }

  // 2. Tolak situs streaming tidak resmi (seperti IDLIX, LK21, dll.)
  if (UNOFFICIAL_KEYWORDS.some((kw) => host.includes(kw))) {
    return {
      ok: false,
      error: 'Situs streaming tidak resmi tidak didukung via link. Gunakan sumber resmi (YouTube, Vimeo, TikTok, Google Drive, atau file .mp4).',
    };
  }

  // 3. Instagram (memblokir kontrol embed sinkron)
  if (matchesDomain(host, 'instagram.com') || host === 'instagr.am') {
    return {
      ok: false,
      error: 'Instagram tidak mendukung embed nobar sinkron. Gunakan YouTube, TikTok (link panjang), Vimeo, atau Share Screen dari PC.',
    };
  }

  // 4. YouTube (Official IFrame Player API — FULL SYNC!)
  if (
    host === 'youtu.be' ||
    matchesDomain(host, 'youtube.com') ||
    matchesDomain(host, 'youtube-nocookie.com')
  ) {
    let id = '';
    let isVertical = false;
    if (host === 'youtu.be') {
      id = parts[0] || '';
    } else if (u.searchParams.get('v')) {
      id = u.searchParams.get('v') || '';
    } else if (['shorts', 'live', 'embed', 'v'].includes(parts[0])) {
      id = parts[1] || '';
      isVertical = parts[0] === 'shorts';
    }

    if (!YOUTUBE_ID_RE.test(id)) {
      return { ok: false, error: 'ID video YouTube tidak ditemukan. Tempel link video / Shorts / youtu.be yang valid.' };
    }

    const startAt = parseTimestamp(u.searchParams.get('t') || u.searchParams.get('start'));
    return {
      ok: true,
      provider: 'youtube',
      label: isVertical ? 'YouTube Shorts' : 'YouTube',
      id,
      url: isVertical ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
      startAt,
      syncMode: 'full',
      isVertical,
    };
  }

  // 5. Vimeo (Official postMessage Player API — FULL SYNC!)
  if (matchesDomain(host, 'vimeo.com')) {
    let id = '';
    let hash = u.searchParams.get('h') || '';
    if (host === 'player.vimeo.com' && parts[0] === 'video') {
      id = parts[1] || '';
    } else {
      const idx = parts.findIndex((p) => VIMEO_ID_RE.test(p));
      if (idx >= 0) {
        id = parts[idx];
        if (!hash && parts[idx + 1] && VIMEO_HASH_RE.test(parts[idx + 1])) {
          hash = parts[idx + 1];
        }
      }
    }
    if (!VIMEO_ID_RE.test(id)) {
      return { ok: false, error: 'ID video Vimeo tidak valid.' };
    }
    const qs = new URLSearchParams({
      api: '1',
      playsinline: '1',
      title: '0',
      byline: '0',
      portrait: '0',
    });
    if (hash && VIMEO_HASH_RE.test(hash)) qs.set('h', hash);
    return {
      ok: true,
      provider: 'vimeo',
      label: 'Vimeo',
      id,
      url: hash && VIMEO_HASH_RE.test(hash) ? `https://vimeo.com/${id}/${hash}` : `https://vimeo.com/${id}`,
      embedUrl: `https://player.vimeo.com/video/${id}?${qs.toString()}`,
      startAt: 0,
      syncMode: 'full',
      isVertical: false,
    };
  }

  // 6. Direct HTML5 Video (.mp4, .webm, .ogg, .mov, .m4v — FULL SYNC!)
  if (DIRECT_VIDEO_EXT_RE.test(u.pathname)) {
    const rawName = parts[parts.length - 1] || 'Video';
    let fileTitle = rawName;
    try {
      fileTitle = decodeURIComponent(rawName);
    } catch { /* biarkan nama asli bila encoding URL tidak standar */ }
    fileTitle = fileTitle.slice(0, 60);
    return {
      ok: true,
      provider: 'direct',
      label: fileTitle || 'Video Langsung',
      id: u.href,
      url: u.href,
      startAt: 0,
      syncMode: 'full',
      isVertical: false,
    };
  }

  // 7. TikTok (Official Embed v2 — Tampil Bareng)
  if (host === 'vt.tiktok.com' || host === 'vm.tiktok.com') {
    return {
      ok: false,
      error: 'Link pendek TikTok (vt.tiktok.com) tidak bisa langsung di-embed. Buka dulu di browser lalu salin link panjang yang ada /video/angka.',
    };
  }
  if (matchesDomain(host, 'tiktok.com')) {
    let id = '';
    const vIdx = parts.findIndex((p) => p === 'video' || p === 'v');
    if (vIdx >= 0 && parts[vIdx + 1]) {
      id = parts[vIdx + 1].replace(/\.html$/i, '');
    }
    if (!TIKTOK_ID_RE.test(id)) {
      return {
        ok: false,
        error: 'ID video TikTok tidak ditemukan. Gunakan link panjang berbentuk tiktok.com/@user/video/123456...',
      };
    }
    return {
      ok: true,
      provider: 'tiktok',
      label: 'TikTok',
      id,
      url: `https://www.tiktok.com/video/${id}`,
      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
      startAt: 0,
      syncMode: 'embed',
      isVertical: true,
    };
  }

  // 8. Google Drive publik (/preview — Tampil Bareng)
  if (host === 'drive.google.com') {
    let id = u.searchParams.get('id') || '';
    const dIdx = parts.indexOf('d');
    if (!id && dIdx >= 0 && parts[dIdx + 1]) id = parts[dIdx + 1];
    if (!GDRIVE_ID_RE.test(id)) {
      return { ok: false, error: 'Link Google Drive tidak valid. Pastikan memakai link file publik (/file/d/ID/view).' };
    }
    return {
      ok: true,
      provider: 'gdrive',
      label: 'Google Drive',
      id,
      url: `https://drive.google.com/file/d/${id}/view`,
      embedUrl: `https://drive.google.com/file/d/${id}/preview`,
      startAt: 0,
      syncMode: 'embed',
      isVertical: false,
    };
  }

  // 9. Dailymotion (Official Embed — Tampil Bareng)
  if (host === 'dai.ly' || matchesDomain(host, 'dailymotion.com')) {
    let id = '';
    if (host === 'dai.ly') id = parts[0] || '';
    else if (parts[0] === 'video' && parts[1]) id = parts[1].split('_')[0];
    else if (parts[0] === 'embed' && parts[1] === 'video' && parts[2]) id = parts[2];
    if (!DAILYMOTION_ID_RE.test(id)) {
      return { ok: false, error: 'ID video Dailymotion tidak valid.' };
    }
    return {
      ok: true,
      provider: 'dailymotion',
      label: 'Dailymotion',
      id,
      url: `https://www.dailymotion.com/video/${id}`,
      embedUrl: `https://geo.dailymotion.com/player.html?video=${id}`,
      startAt: 0,
      syncMode: 'embed',
      isVertical: false,
    };
  }

  return {
    ok: false,
    error: 'Link belum didukung. Gunakan YouTube, Vimeo, link video langsung (.mp4/.webm), TikTok (link panjang), Google Drive publik, atau Dailymotion.',
  };
}

/**
 * Mengestimasi detik target saat menerima sinyal sync dari pasangan.
 * Kompensasi latensi jaringan dibatasi 0..1.5 detik agar perbedaan jam antar HP tidak bikin video loncat jauh.
 */
export function estimateRemoteTime(time, playing, sentAt, rate = 1, now = Date.now()) {
  const base = Math.max(0, Number(time) || 0);
  if (!playing) return base;
  const speed = Number(rate) > 0 && Number(rate) <= 4 ? Number(rate) : 1;
  const rawLagSec = typeof sentAt === 'number' ? (now - sentAt) / 1000 : 0;
  const clampedLagSec = Math.max(0, Math.min(1.5, rawLagSec));
  return base + clampedLagSec * speed;
}

/**
 * Hanya koreksi (seek) bila selisih waktu melebihi ambang (default 1.8 detik)
 * supaya video tetap mulus dan tidak buffering berulang-ulang.
 */
export function shouldSeekDrift(localTime, targetTime, thresholdSec = 1.8) {
  const a = Number(localTime);
  const b = Number(targetTime);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) > thresholdSec;
}
