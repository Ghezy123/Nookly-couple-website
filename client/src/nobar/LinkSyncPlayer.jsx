import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Link2,
  Maximize,
  Minimize,
  Play,
  RefreshCw,
} from 'lucide-react';
import { estimateRemoteTime, shouldSeekDrift } from './linkParser.js';

let ytApiPromise = null;
function loadYouTubeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timeout = setTimeout(() => {
      ytApiPromise = null;
      reject(new Error('Gagal memuat YouTube Player. Periksa koneksi internet.'));
    }, 12000);

    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevReady === 'function') {
        try { prevReady(); } catch { /* ignore */ }
      }
      resolve(window.YT);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => {
        clearTimeout(timeout);
        ytApiPromise = null;
        reject(new Error('Script YouTube Player diblokir atau offline.'));
      };
      document.head.appendChild(s);
    }
  });
  return ytApiPromise;
}

const fmtSec = (s) => {
  const n = Math.max(0, Math.floor(Number(s) || 0));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const sec = n % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
};

export default function LinkSyncPlayer({
  media,
  initialSync,
  isLeader,
  partnerName,
  partnerOnline,
  floats,
  reactions,
  isFullscreen,
  playerBoxRef,
  syncApiRef,
  onSendSync,
  onRequestSync,
  onSendReact,
  onChangeLink,
  onToggleFullscreen,
}) {
  const [statusNote, setStatusNote] = useState(
    media.syncMode === 'full' ? 'Sinkron siap ✓' : 'Mode tampil bareng'
  );
  const [playerErr, setPlayerErr] = useState('');
  const [needsTap, setNeedsTap] = useState(false);
  const [ytReady, setYtReady] = useState(false);
  const [showChangeBar, setShowChangeBar] = useState(false);
  const [nextUrl, setNextUrl] = useState('');

  const ytHostRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const directVideoRef = useRef(null);
  const vimeoFrameRef = useRef(null);

  const suppressUntilRef = useRef(0);
  const pendingRemoteRef = useRef(initialSync || null);
  const lastSnapRef = useRef({
    time: Number(initialSync?.time ?? media.startAt ?? 0),
    playing: Boolean(initialSync?.playing),
    rate: Number(initialSync?.rate || 1),
    sentAt: Number(initialSync?.sentAt || Date.now()),
  });
  const ytTrackRef = useRef({ lastTime: 0, lastWall: 0 });
  const vimeoStateRef = useRef({ time: 0, playing: false, ready: false });
  const noteTimerRef = useRef(null);

  const onSendSyncRef = useRef(onSendSync);
  onSendSyncRef.current = onSendSync;
  const isLeaderRef = useRef(isLeader);
  isLeaderRef.current = isLeader;

  const flashNote = useCallback((msg) => {
    setStatusNote(msg);
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    noteTimerRef.current = setTimeout(() => {
      setStatusNote(media.syncMode === 'full' ? 'Sinkron ✓' : 'Mode tampil bareng');
    }, 2600);
  }, [media.syncMode]);

  useEffect(() => () => {
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
  }, []);

  const suppress = (ms = 900) => {
    suppressUntilRef.current = performance.now() + ms;
  };
  const isSuppressed = () => performance.now() < suppressUntilRef.current;

  const postVimeo = (method, value) => {
    const win = vimeoFrameRef.current?.contentWindow;
    if (!win) return;
    const msg = value === undefined ? { method } : { method, value };
    win.postMessage(JSON.stringify(msg), 'https://player.vimeo.com');
  };

  // Baca snapshot posisi video saat ini (untuk heartbeat & late-join pasangan)
  const getSnapshot = useCallback(() => {
    if (media.provider === 'youtube' && ytPlayerRef.current) {
      try {
        const st = ytPlayerRef.current.getPlayerState?.();
        const t = Number(ytPlayerRef.current.getCurrentTime?.() || 0);
        const rate = Number(ytPlayerRef.current.getPlaybackRate?.() || 1);
        return { time: t, playing: st === 1, rate, sentAt: Date.now() };
      } catch {
        return { ...lastSnapRef.current, sentAt: Date.now() };
      }
    }
    if (media.provider === 'direct' && directVideoRef.current) {
      const v = directVideoRef.current;
      return {
        time: Number(v.currentTime || 0),
        playing: !v.paused && !v.ended,
        rate: Number(v.playbackRate || 1),
        sentAt: Date.now(),
      };
    }
    if (media.provider === 'vimeo') {
      return {
        time: vimeoStateRef.current.time,
        playing: vimeoStateRef.current.playing,
        rate: 1,
        sentAt: Date.now(),
      };
    }
    return { time: 0, playing: false, rate: 1, sentAt: Date.now() };
  }, [media.provider]);

  // Terapkan perintah sync dari pasangan (dengan toleransi drift 1.8s agar anti buffering/stutter!)
  const applyRemote = useCallback(
    (msg) => {
      if (!msg || media.syncMode !== 'full') return;
      const targetRate = Number(msg.rate) > 0 && Number(msg.rate) <= 4 ? Number(msg.rate) : 1;
      const targetTime = estimateRemoteTime(msg.time, msg.playing, msg.sentAt, targetRate);
      lastSnapRef.current = {
        time: targetTime,
        playing: Boolean(msg.playing),
        rate: targetRate,
        sentAt: Date.now(),
      };

      const isHeartbeat = msg.action === 'heartbeat';
      const isForce = msg.action === 'seek' || msg.action === 'force';
      const driftLimit = isForce ? 0.5 : 1.8;

      if (media.provider === 'youtube') {
        const p = ytPlayerRef.current;
        if (!p || typeof p.getPlayerState !== 'function') {
          pendingRemoteRef.current = msg;
          return;
        }
        try {
          const curTime = Number(p.getCurrentTime?.() || 0);
          const curState = p.getPlayerState?.();
          const curRate = Number(p.getPlaybackRate?.() || 1);

          if (Math.abs(curRate - targetRate) > 0.05 && typeof p.setPlaybackRate === 'function') {
            suppress(850);
            p.setPlaybackRate(targetRate);
          }

          if (shouldSeekDrift(curTime, targetTime, driftLimit)) {
            suppress(1000);
            p.seekTo(targetTime, true);
            ytTrackRef.current = { lastTime: targetTime, lastWall: performance.now() };
            if (!isHeartbeat) flashNote(`${partnerName} ke ${fmtSec(targetTime)}`);
            else flashNote('Detik disamakan ✓');
          }

          if (msg.playing && curState !== 1 && curState !== 3) {
            suppress(1000);
            p.playVideo();
            if (!isHeartbeat) flashNote(`${partnerName} memutar ▶`);
            // Cek jika browser HP memblokir autoplay bersuara
            setTimeout(() => {
              try {
                const stAfter = ytPlayerRef.current?.getPlayerState?.();
                if (lastSnapRef.current.playing && stAfter !== 1 && stAfter !== 3) {
                  setNeedsTap(true);
                }
              } catch { /* ignore */ }
            }, 850);
          } else if (!msg.playing && curState === 1) {
            suppress(900);
            p.pauseVideo();
            setNeedsTap(false);
            if (!isHeartbeat) flashNote(`${partnerName} jeda ⏸`);
          }
        } catch { /* ignore player transition errors */ }
        return;
      }

      if (media.provider === 'direct') {
        const v = directVideoRef.current;
        if (!v) {
          pendingRemoteRef.current = msg;
          return;
        }
        if (Math.abs(v.playbackRate - targetRate) > 0.05) {
          suppress(700);
          v.playbackRate = targetRate;
        }
        if (shouldSeekDrift(v.currentTime, targetTime, driftLimit)) {
          suppress(900);
          try {
            v.currentTime = targetTime;
          } catch { /* ignore before metadata */ }
          if (!isHeartbeat) flashNote(`${partnerName} ke ${fmtSec(targetTime)}`);
          else flashNote('Detik disamakan ✓');
        }
        if (msg.playing && v.paused) {
          suppress(900);
          v.play()
            .then(() => {
              setNeedsTap(false);
              if (!isHeartbeat) flashNote(`${partnerName} memutar ▶`);
            })
            .catch(() => setNeedsTap(true));
        } else if (!msg.playing && !v.paused) {
          suppress(800);
          v.pause();
          setNeedsTap(false);
          if (!isHeartbeat) flashNote(`${partnerName} jeda ⏸`);
        }
        return;
      }

      if (media.provider === 'vimeo') {
        if (!vimeoStateRef.current.ready) {
          pendingRemoteRef.current = msg;
          return;
        }
        if (shouldSeekDrift(vimeoStateRef.current.time, targetTime, driftLimit)) {
          suppress(1000);
          postVimeo('setCurrentTime', targetTime);
          vimeoStateRef.current.time = targetTime;
          if (!isHeartbeat) flashNote(`${partnerName} ke ${fmtSec(targetTime)}`);
        }
        if (msg.playing && !vimeoStateRef.current.playing) {
          suppress(1000);
          postVimeo('play');
          if (!isHeartbeat) flashNote(`${partnerName} memutar ▶`);
        } else if (!msg.playing && vimeoStateRef.current.playing) {
          suppress(900);
          postVimeo('pause');
          if (!isHeartbeat) flashNote(`${partnerName} jeda ⏸`);
        }
      }
    },
    [flashNote, media.provider, media.syncMode, partnerName]
  );

  // Daftarkan API imperative ke NobarPage
  useEffect(() => {
    if (!syncApiRef) return undefined;
    syncApiRef.current = { applyRemote, getSnapshot };
    return () => {
      syncApiRef.current = null;
    };
  }, [applyRemote, getSnapshot, syncApiRef]);

  // Reset pesan error saat ganti video
  useEffect(() => {
    setPlayerErr('');
    setNeedsTap(false);
    setYtReady(false);
    pendingRemoteRef.current = initialSync || null;
  }, [media.id, media.provider]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lifecycle 1: YouTube Official IFrame Player API
  useEffect(() => {
    if (media.provider !== 'youtube') return undefined;
    let cancelled = false;
    let seekWatchTimer = null;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !ytHostRef.current) return;
        ytHostRef.current.innerHTML = '';
        const mountNode = document.createElement('div');
        mountNode.style.width = '100%';
        mountNode.style.height = '100%';
        ytHostRef.current.appendChild(mountNode);

        const startSec = Math.floor(
          pendingRemoteRef.current?.time ?? media.startAt ?? 0
        );

        const player = new YT.Player(mountNode, {
          width: '100%',
          height: '100%',
          videoId: media.id,
          playerVars: {
            autoplay: isLeaderRef.current ? 1 : 0,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            start: startSec > 0 ? startSec : undefined,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              ytPlayerRef.current = player;
              setYtReady(true);
              if (pendingRemoteRef.current) {
                const pending = pendingRemoteRef.current;
                pendingRemoteRef.current = null;
                applyRemote({ ...pending, action: 'force' });
              }
            },
            onStateChange: (ev) => {
              if (cancelled || isSuppressed()) return;
              const t = Number(player.getCurrentTime?.() || 0);
              const rate = Number(player.getPlaybackRate?.() || 1);
              if (ev.data === 1) {
                setNeedsTap(false);
                ytTrackRef.current = { lastTime: t, lastWall: performance.now() };
                onSendSyncRef.current?.({ action: 'play', time: t, playing: true, rate, sentAt: Date.now() });
              } else if (ev.data === 2) {
                onSendSyncRef.current?.({ action: 'pause', time: t, playing: false, rate, sentAt: Date.now() });
              }
            },
            onPlaybackRateChange: (ev) => {
              if (cancelled || isSuppressed()) return;
              const t = Number(player.getCurrentTime?.() || 0);
              const st = player.getPlayerState?.();
              onSendSyncRef.current?.({
                action: 'rate',
                time: t,
                playing: st === 1,
                rate: Number(ev.data || 1),
                sentAt: Date.now(),
              });
            },
            onError: (ev) => {
              if (cancelled) return;
              if (ev.data === 101 || ev.data === 150) {
                setPlayerErr('Pemilik video YouTube ini menonaktifkan embed di luar YouTube.');
              } else if (ev.data === 100) {
                setPlayerErr('Video YouTube tidak ditemukan atau bersifat private.');
              } else {
                setPlayerErr('Video YouTube tidak bisa diputar di browser ini.');
              }
            },
          },
        });
        ytPlayerRef.current = player;

        // Deteksi user menggeser seekbar saat video sedang berjalan (ringan: 1×/detik)
        seekWatchTimer = setInterval(() => {
          if (cancelled || isSuppressed()) return;
          try {
            const p = ytPlayerRef.current;
            if (!p || p.getPlayerState?.() !== 1) return;
            const nowWall = performance.now();
            const cur = Number(p.getCurrentTime?.() || 0);
            const rate = Number(p.getPlaybackRate?.() || 1);
            const prev = ytTrackRef.current;
            if (prev.lastWall > 0) {
              const expected = prev.lastTime + ((nowWall - prev.lastWall) / 1000) * rate;
              if (Math.abs(cur - expected) > 2.3) {
                onSendSyncRef.current?.({
                  action: 'seek',
                  time: cur,
                  playing: true,
                  rate,
                  sentAt: Date.now(),
                });
              }
            }
            ytTrackRef.current = { lastTime: cur, lastWall: nowWall };
          } catch { /* ignore */ }
        }, 1000);
      })
      .catch((e) => {
        if (!cancelled) setPlayerErr(e?.message || 'Gagal memuat YouTube Player.');
      });

    return () => {
      cancelled = true;
      if (seekWatchTimer) clearInterval(seekWatchTimer);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch { /* ignore */ }
      ytPlayerRef.current = null;
    };
  }, [media.id, media.provider]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lifecycle 2: Vimeo Official postMessage API
  useEffect(() => {
    if (media.provider !== 'vimeo') return undefined;
    vimeoStateRef.current = { time: 0, playing: false, ready: false };

    const onMsg = (e) => {
      if (e.origin !== 'https://player.vimeo.com') return;
      let data = e.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch { return; }
      }
      if (!data || typeof data !== 'object') return;

      if (data.event === 'ready') {
        vimeoStateRef.current.ready = true;
        postVimeo('addEventListener', 'play');
        postVimeo('addEventListener', 'pause');
        postVimeo('addEventListener', 'seeked');
        postVimeo('addEventListener', 'timeupdate');
        if (pendingRemoteRef.current) {
          const pending = pendingRemoteRef.current;
          pendingRemoteRef.current = null;
          applyRemote({ ...pending, action: 'force' });
        }
      } else if (data.event === 'timeupdate' && typeof data.data?.seconds === 'number') {
        vimeoStateRef.current.time = data.data.seconds;
      } else if (data.event === 'play') {
        const t = Number(data.data?.seconds ?? vimeoStateRef.current.time ?? 0);
        vimeoStateRef.current.playing = true;
        vimeoStateRef.current.time = t;
        setNeedsTap(false);
        if (!isSuppressed()) {
          onSendSyncRef.current?.({ action: 'play', time: t, playing: true, rate: 1, sentAt: Date.now() });
        }
      } else if (data.event === 'pause') {
        const t = Number(data.data?.seconds ?? vimeoStateRef.current.time ?? 0);
        vimeoStateRef.current.playing = false;
        vimeoStateRef.current.time = t;
        if (!isSuppressed()) {
          onSendSyncRef.current?.({ action: 'pause', time: t, playing: false, rate: 1, sentAt: Date.now() });
        }
      } else if (data.event === 'seeked') {
        const t = Number(data.data?.seconds ?? vimeoStateRef.current.time ?? 0);
        vimeoStateRef.current.time = t;
        if (!isSuppressed()) {
          onSendSyncRef.current?.({
            action: 'seek',
            time: t,
            playing: vimeoStateRef.current.playing,
            rate: 1,
            sentAt: Date.now(),
          });
        }
      }
    };

    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [applyRemote, media.id, media.provider]);

  // Heartbeat ringan setiap 5 detik (hanya dari leader saat video diputar, ~80 byte JSON)
  useEffect(() => {
    if (media.syncMode !== 'full') return undefined;
    const t = setInterval(() => {
      if (!isLeaderRef.current || !partnerOnline || document.hidden) return;
      const snap = getSnapshot();
      if (snap.playing) {
        onSendSyncRef.current?.({ action: 'heartbeat', ...snap });
      }
    }, 5000);
    return () => clearInterval(t);
  }, [getSnapshot, media.syncMode, partnerOnline]);

  // Tap manual saat browser HP memblokir autoplay bersuara
  const handleUnlockPlay = () => {
    setNeedsTap(false);
    const snap = lastSnapRef.current;
    const target = estimateRemoteTime(snap.time, snap.playing, snap.sentAt, snap.rate);
    if (media.provider === 'youtube' && ytPlayerRef.current) {
      suppress(1000);
      try {
        ytPlayerRef.current.unMute?.();
        ytPlayerRef.current.seekTo?.(target, true);
        ytPlayerRef.current.playVideo?.();
      } catch { /* ignore */ }
    } else if (media.provider === 'direct' && directVideoRef.current) {
      suppress(900);
      try {
        directVideoRef.current.muted = false;
        directVideoRef.current.currentTime = target;
        directVideoRef.current.play?.().catch(() => {});
      } catch { /* ignore */ }
    }
    onRequestSync?.();
  };

  const handleManualSync = () => {
    if (isLeader) {
      const snap = getSnapshot();
      onSendSync?.({ action: 'force', ...snap });
      flashNote(`Kirim detik ${fmtSec(snap.time)} ✓`);
    } else {
      onRequestSync?.();
      flashNote('Menyamakan detik…');
    }
  };

  const submitNewLink = (e) => {
    e.preventDefault();
    if (!nextUrl.trim()) return;
    onChangeLink?.(nextUrl.trim());
    setNextUrl('');
    setShowChangeBar(false);
  };

  return (
    <div ref={playerBoxRef} className="card !p-2.5 sm:!p-3 space-y-2.5 sm:space-y-3 relative overflow-hidden">
      {/* Header Player */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-bold min-w-0 max-w-full">
          <span className="badge px-2.5 py-1 rounded-full flex items-center gap-1.5 max-w-[60vw] sm:max-w-xs">
            <Link2 size={13} className="shrink-0" />
            <span className="truncate">{media.label}</span>
          </span>
          <span className="text-[11px] opacity-75 font-semibold truncate max-w-[180px]">
            {statusNote}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {media.syncMode === 'full' && (
            <button
              type="button"
              className="chip !text-xs"
              onClick={handleManualSync}
              title={isLeader ? 'Samakan posisi pasangan ke detik kamu' : 'Ikuti detik pasangan'}
            >
              <RefreshCw size={13} />
              <span>{isLeader ? 'Sync Pasangan' : 'Samakan'}</span>
            </button>
          )}
          <button
            type="button"
            className="chip !text-xs"
            onClick={() => setShowChangeBar((s) => !s)}
          >
            <Link2 size={13} />
            <span>Ganti Link</span>
          </button>
          <a
            href={media.url}
            target="_blank"
            rel="noopener noreferrer"
            className="chip !text-xs !px-2"
            title="Buka di situs asli"
          >
            <ExternalLink size={13} />
          </a>
          <button
            type="button"
            className="chip !text-xs"
            onClick={() => onToggleFullscreen?.(directVideoRef.current)}
          >
            {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
            <span className="hidden sm:inline">{isFullscreen ? 'Keluar' : 'Layar Penuh'}</span>
          </button>
        </div>
      </div>

      {/* Inline bar ganti link cepat */}
      {showChangeBar && (
        <form onSubmit={submitNewLink} className="flex flex-col sm:flex-row gap-2 px-1">
          <input
            type="text"
            inputMode="url"
            className="field !py-2 text-base sm:text-xs flex-1 min-w-0"
            placeholder="Tempel link YouTube, Vimeo, .mp4, TikTok, Drive…"
            value={nextUrl}
            onChange={(e) => setNextUrl(e.target.value)}
            autoFocus
          />
          <div className="flex gap-1.5 shrink-0">
            <button type="submit" className="btn-warm !py-2 !px-3.5 text-xs flex-1 sm:flex-none">
              Ganti Video
            </button>
            <button type="button" className="btn-soft !py-2 !px-3 text-xs" onClick={() => setShowChangeBar(false)}>
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Info tipis untuk mode embed-only (TikTok / Google Drive / Dailymotion) */}
      {media.syncMode === 'embed' && (
        <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] font-medium opacity-90">
          💡 <strong>{media.label}</strong> memakai mode tampil bareng (video langsung terbuka di layar pasangan, tekan Play/Pause bersama ya).
        </div>
      )}

      {/* Video Box */}
      <div
        className={`relative rounded-2xl overflow-hidden bg-black flex items-center justify-center ${
          media.isVertical
            ? 'w-full max-w-[340px] mx-auto aspect-[9/16] max-h-[68dvh]'
            : 'w-full aspect-video'
        }`}
      >
        {playerErr ? (
          <div className="p-5 text-center text-white space-y-3 max-w-sm">
            <AlertTriangle size={28} className="mx-auto text-amber-400" />
            <p className="text-sm font-bold">{playerErr}</p>
            <a
              href={media.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-warm text-xs inline-flex"
            >
              <ExternalLink size={14} /> Buka di {media.label}
            </a>
          </div>
        ) : media.provider === 'youtube' ? (
          <>
            <div ref={ytHostRef} className="w-full h-full" />
            {!ytReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white/75 text-xs font-semibold pointer-events-none">
                Memuat YouTube Player…
              </div>
            )}
          </>
        ) : media.provider === 'direct' ? (
          <video
            ref={directVideoRef}
            src={media.url}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
            onLoadedMetadata={() => {
              if (pendingRemoteRef.current) {
                const pending = pendingRemoteRef.current;
                pendingRemoteRef.current = null;
                applyRemote({ ...pending, action: 'force' });
              }
            }}
            onPlay={(e) => {
              setNeedsTap(false);
              if (isSuppressed()) return;
              const v = e.currentTarget;
              onSendSync?.({
                action: 'play',
                time: v.currentTime,
                playing: true,
                rate: v.playbackRate,
                sentAt: Date.now(),
              });
            }}
            onPause={(e) => {
              if (isSuppressed()) return;
              const v = e.currentTarget;
              onSendSync?.({
                action: 'pause',
                time: v.currentTime,
                playing: false,
                rate: v.playbackRate,
                sentAt: Date.now(),
              });
            }}
            onSeeked={(e) => {
              if (isSuppressed()) return;
              const v = e.currentTarget;
              onSendSync?.({
                action: 'seek',
                time: v.currentTime,
                playing: !v.paused && !v.ended,
                rate: v.playbackRate,
                sentAt: Date.now(),
              });
            }}
            onRateChange={(e) => {
              if (isSuppressed()) return;
              const v = e.currentTarget;
              onSendSync?.({
                action: 'rate',
                time: v.currentTime,
                playing: !v.paused && !v.ended,
                rate: v.playbackRate,
                sentAt: Date.now(),
              });
            }}
            onError={() => setPlayerErr('Gagal memuat file video. Pastikan link publik & format MP4/WebM.')}
          />
        ) : media.provider === 'vimeo' ? (
          <iframe
            ref={vimeoFrameRef}
            src={media.embedUrl}
            title="Vimeo Nobar Player"
            className="w-full h-full border-0"
            allow="autoplay; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <iframe
            src={media.embedUrl}
            title={`${media.label} Nobar Player`}
            className="w-full h-full border-0"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}

        {/* Tombol 1-tap jika browser HP memblokir autoplay bersuara */}
        {needsTap && !playerErr && (
          <button
            type="button"
            onClick={handleUnlockPlay}
            className="btn-warm absolute z-20 px-5 py-3 shadow-2xl text-sm"
          >
            <Play size={17} className="fill-current" /> Tap untuk Play & Sinkron
          </button>
        )}

        {/* Floating Reactions */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {floats.map((f) => (
            <div
              key={f.id}
              className="absolute bottom-4 text-3xl animate-float-bubble"
              style={{ left: `${f.left}%` }}
            >
              {f.emote}
            </div>
          ))}
        </div>
      </div>

      {/* Footer: info koneksi + reaksi emoji */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
        <div className="text-[11px] sm:text-xs opacity-70 font-semibold">
          {partnerOnline
            ? media.syncMode === 'full'
              ? `Nonton bareng ${partnerName} • hemat kuota (stream langsung)`
              : `Terbuka bersama ${partnerName}`
            : `Menunggu ${partnerName} membuka Nobar…`}
        </div>
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full pb-0.5">
          {reactions.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onSendReact?.(em)}
              className="chip !px-2.5 !py-1 text-base hover:scale-110 shrink-0"
            >
              {em}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
