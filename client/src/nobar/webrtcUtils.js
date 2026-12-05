// Utilitas WebRTC untuk Nobar: ICE/TURN, SDP bitrate boost, Opus stereo, dan codec preference.

export const PRESETS = {
  '720p': {
    width: 1280,
    height: 720,
    minKbps: 1500,
    startKbps: 3000,
    maxKbps: 4500,
    maxKbps60: 5800,
    label: '720p HD',
  },
  '1080p': {
    width: 1920,
    height: 1080,
    minKbps: 2500,
    startKbps: 5000,
    maxKbps: 8000,
    maxKbps60: 10500,
    label: '1080p FHD',
  },
};

export const PRIORITY_MODES = {
  balanced: { label: 'Seimbang', degradation: 'balanced', contentHint: 'motion', bufferMs: 250 },
  smooth: { label: 'Halus (FPS)', degradation: 'maintain-framerate', contentHint: 'motion', bufferMs: 350 },
  sharp: { label: 'Tajam (HD)', degradation: 'maintain-resolution', contentHint: 'detail', bufferMs: 250 },
  lock: { label: 'Kunci Max', degradation: 'disabled', contentHint: 'motion', bufferMs: 400 },
};

export const CODEC_OPTIONS = [
  { key: 'auto', label: 'Auto' },
  { key: 'h264', label: 'H.264' },
  { key: 'vp9', label: 'VP9' },
  { key: 'av1', label: 'AV1' },
];

export function getTargetBitrates(quality = '720p', fps = 30) {
  const p = PRESETS[quality] || PRESETS['720p'];
  const is60 = Number(fps) >= 50;
  const maxKbps = is60 ? p.maxKbps60 : p.maxKbps;
  const startKbps = is60 ? Math.min(maxKbps, Math.round(p.startKbps * 1.25)) : p.startKbps;
  return { minKbps: p.minKbps, startKbps, maxKbps };
}

/**
 * Bangun daftar ICE servers (STUN publik + TURN opsional dari environment variables).
 * Env opsional: VITE_TURN_URL (boleh dipisah koma), VITE_TURN_USER, VITE_TURN_PASS
 */
export function buildIceServers(env = {}) {
  const servers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
  ];
  const rawTurn = String(env?.VITE_TURN_URL || '').trim();
  if (rawTurn) {
    const urls = rawTurn
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length > 0) {
      const entry = { urls: urls.length === 1 ? urls[0] : urls };
      if (env?.VITE_TURN_USER) entry.username = String(env.VITE_TURN_USER);
      if (env?.VITE_TURN_PASS) entry.credential = String(env.VITE_TURN_PASS);
      servers.push(entry);
    }
  }
  return servers;
}

/**
 * Urutkan codec video dengan tetap menyertakan paket helper (rtx/red/ulpfec)
 * agar setCodecPreferences tidak gagal lintas browser.
 */
export function orderVideoCodecs(codecs = [], preferred = 'auto') {
  if (!Array.isArray(codecs) || codecs.length === 0) return [];
  const rankMap = {
    auto: ['video/h264', 'video/vp9', 'video/av1', 'video/vp8'],
    h264: ['video/h264', 'video/vp9', 'video/av1', 'video/vp8'],
    vp9: ['video/vp9', 'video/av1', 'video/h264', 'video/vp8'],
    av1: ['video/av1', 'video/vp9', 'video/h264', 'video/vp8'],
  };
  const order = rankMap[preferred] || rankMap.auto;
  const score = (c) => {
    const mime = String(c?.mimeType || '').toLowerCase();
    const idx = order.indexOf(mime);
    if (idx === -1) return 100;
    let sub = 0;
    if (mime === 'video/h264') {
      const fmtp = String(c?.sdpFmtpLine || '').toLowerCase();
      // Prioritaskan High Profile (6400) & Constrained Baseline (42e0) yang didukung hardware GPU
      if (fmtp.includes('profile-level-id=6400')) sub = 0;
      else if (fmtp.includes('profile-level-id=42e0')) sub = 1;
      else sub = 2;
    }
    return idx * 10 + sub;
  };
  return [...codecs].sort((a, b) => score(a) - score(b));
}

function mergeFmtpParams(existing, additions) {
  const map = new Map();
  const order = [];
  const parts = String(existing || '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const p of parts) {
    const eq = p.indexOf('=');
    const k = eq >= 0 ? p.slice(0, eq).trim() : p;
    const v = eq >= 0 ? p.slice(eq + 1).trim() : null;
    if (!map.has(k)) order.push(k);
    map.set(k, v);
  }
  for (const [k, v] of Object.entries(additions)) {
    if (!map.has(k)) order.push(k);
    map.set(k, String(v));
  }
  return order.map((k) => (map.get(k) === null ? k : `${k}=${map.get(k)}`)).join(';');
}

function updateSectionFmtp(lines, payloadTypes, additions) {
  const handled = new Set();
  const out = lines.map((line) => {
    const m = /^a=fmtp:(\d+)\s+(.*)$/.exec(line);
    if (m && payloadTypes.has(m[1])) {
      handled.add(m[1]);
      return `a=fmtp:${m[1]} ${mergeFmtpParams(m[2], additions)}`;
    }
    return line;
  });

  // Jika codec belum punya baris a=fmtp, sisipkan tepat setelah a=rtpmap:<pt>
  const withAdded = [];
  for (const line of out) {
    withAdded.push(line);
    const rm = /^a=rtpmap:(\d+)\s+/.exec(line);
    if (rm && payloadTypes.has(rm[1]) && !handled.has(rm[1])) {
      withAdded.push(`a=fmtp:${rm[1]} ${mergeFmtpParams('', additions)}`);
    }
  }
  return withAdded;
}

function setBandwidthLines(lines, maxKbps) {
  const filtered = lines.filter((l) => !/^b=(AS|TIAS):/.test(l));
  const out = [];
  let inserted = false;
  for (const line of filtered) {
    out.push(line);
    if (!inserted && line.startsWith('c=')) {
      out.push(`b=AS:${maxKbps}`);
      out.push(`b=TIAS:${maxKbps * 1000}`);
      inserted = true;
    }
  }
  if (!inserted && out.length > 0) {
    out.splice(1, 0, `b=AS:${maxKbps}`, `b=TIAS:${maxKbps * 1000}`);
  }
  return out;
}

/**
 * Tuning SDP agar WebRTC langsung memulai di bitrate tinggi (tidak merayap dari 300 kbps)
 * dan audio Opus berjalan stereo full-band 256 kbps untuk kualitas film.
 */
export function mungeSdpBitrate(sdp, { startKbps = 3000, minKbps = 1500, maxKbps = 4500, audioKbps = 256 } = {}) {
  if (!sdp || typeof sdp !== 'string') return sdp;
  const rawLines = sdp.replace(/\r?\n/g, '\n').split('\n');
  const trailingEmpty = rawLines[rawLines.length - 1] === '';
  if (trailingEmpty) rawLines.pop();

  const sections = [];
  let cur = [];
  for (const line of rawLines) {
    if (line.startsWith('m=')) {
      sections.push(cur);
      cur = [line];
    } else {
      cur.push(line);
    }
  }
  sections.push(cur);

  const VIDEO_CODECS = new Set(['h264', 'vp8', 'vp9', 'av1']);
  const nextSections = sections.map((sec) => {
    if (sec.length === 0) return sec;
    if (sec[0].startsWith('m=video')) {
      const videoPts = new Set();
      for (const l of sec) {
        const rm = /^a=rtpmap:(\d+)\s+([A-Za-z0-9-]+)\//.exec(l);
        if (rm && VIDEO_CODECS.has(rm[2].toLowerCase())) {
          videoPts.add(rm[1]);
        }
      }
      let next = setBandwidthLines(sec, maxKbps);
      if (videoPts.size > 0) {
        next = updateSectionFmtp(next, videoPts, {
          'x-google-min-bitrate': minKbps,
          'x-google-start-bitrate': startKbps,
          'x-google-max-bitrate': maxKbps,
        });
      }
      return next;
    }
    if (sec[0].startsWith('m=audio')) {
      const opusPts = new Set();
      for (const l of sec) {
        const rm = /^a=rtpmap:(\d+)\s+opus\//i.exec(l);
        if (rm) opusPts.add(rm[1]);
      }
      if (opusPts.size > 0) {
        return updateSectionFmtp(sec, opusPts, {
          stereo: 1,
          'sprop-stereo': 1,
          maxaveragebitrate: audioKbps * 1000,
          maxplaybackrate: 48000,
          cbr: 1,
          usedtx: 0,
          useinbandfec: 1,
        });
      }
    }
    return sec;
  });

  const joined = nextSections.flat().join('\r\n');
  return trailingEmpty ? `${joined}\r\n` : joined;
}

/**
 * Terapkan parameter encoding standar WebRTC ke RTCRtpSender (panggil sebelum & sesudah answer).
 */
export async function applySenderTuning(pc, { maxKbps, fps, degradation = 'balanced', audioKbps = 256 }) {
  if (!pc) return;
  for (const sender of pc.getSenders()) {
    if (!sender.track) continue;
    try {
      const params = sender.getParameters();
      if (!params.encodings || params.encodings.length === 0) params.encodings = [{}];
      if (sender.track.kind === 'video') {
        params.encodings[0].maxBitrate = maxKbps * 1000;
        params.encodings[0].maxFramerate = Number(fps) || 30;
        params.encodings[0].scaleResolutionDownBy = 1;
        params.encodings[0].networkPriority = 'high';
        params.encodings[0].priority = 'high';
        params.degradationPreference = degradation;
      } else if (sender.track.kind === 'audio') {
        params.encodings[0].maxBitrate = audioKbps * 1000;
        params.encodings[0].networkPriority = 'high';
      }
      await sender.setParameters(params);
    } catch {
      /* fallback jika browser menolak field opsional seperti priority/degradationPreference */
      try {
        const fallback = sender.getParameters();
        if (!fallback.encodings || fallback.encodings.length === 0) fallback.encodings = [{}];
        if (sender.track.kind === 'video') {
          fallback.encodings[0].maxBitrate = maxKbps * 1000;
          fallback.encodings[0].maxFramerate = Number(fps) || 30;
          fallback.encodings[0].scaleResolutionDownBy = 1;
        } else if (sender.track.kind === 'audio') {
          fallback.encodings[0].maxBitrate = audioKbps * 1000;
        }
        await sender.setParameters(fallback);
      } catch {
        /* ignore */
      }
    }
  }
}
