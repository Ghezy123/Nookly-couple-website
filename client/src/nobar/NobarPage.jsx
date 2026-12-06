import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Film,
  HelpCircle,
  Link2,
  Maximize,
  Minimize,
  Monitor,
  Play,
  Radio,
  RefreshCw,
  Square,
  Tv,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import LinkSyncPlayer from './LinkSyncPlayer.jsx';
import { parseNobarLink } from './linkParser.js';
import { createNobarSignaling } from './nobarSignaling.js';
import {
  applySenderTuning,
  buildIceServers,
  CODEC_OPTIONS,
  getTargetBitrates,
  mungeSdpBitrate,
  orderVideoCodecs,
  PRESETS,
  PRIORITY_MODES,
} from './webrtcUtils.js';

const REACTIONS = ['❤️', '😂', '😱', '😭', '🔥', '👏'];
const MAX_ICE_RETRIES = 3;
const isIOSDevice = () =>
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

function applyPreferredCodec(pc, preferredCodec) {
  try {
    const caps = RTCRtpSender.getCapabilities?.('video');
    if (!caps?.codecs?.length) return;
    const ordered = orderVideoCodecs(caps.codecs, preferredCodec);
    pc.getTransceivers().forEach((tr) => {
      if (tr.sender?.track?.kind === 'video' && typeof tr.setCodecPreferences === 'function') {
        try {
          tr.setCodecPreferences(ordered);
        } catch {
          /* abaikan bila browser menolak kombinasi codec tertentu */
        }
      }
    });
  } catch {
    /* fallback ke codec bawaan browser */
  }
}

export default function NobarPage({ info, onActiveChange }) {
  const roomCode = info?.inviteCode || 'COUPLE';
  const myName = info?.user?.name || 'Kamu';
  const partnerName = info?.partner?.name || 'Pasangan';

  const iceServers = useMemo(() => buildIceServers(import.meta.env), []);

  const [members, setMembers] = useState([]);
  const [quality, setQuality] = useState('720p');
  const [fps, setFps] = useState(60);
  const [priority, setPriority] = useState('balanced');
  const [codec, setCodec] = useState('auto');
  const [mode, setMode] = useState('idle'); // 'idle' | 'hosting-screen' | 'hosting-file' | 'watching' | 'link-sync'
  const [hasAudio, setHasAudio] = useState(true);
  const [hidePreview, setHidePreview] = useState(false);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [showLinkBox, setShowLinkBox] = useState(
    () => typeof navigator !== 'undefined' && !navigator.mediaDevices?.getDisplayMedia
  );
  const [linkMedia, setLinkMedia] = useState(null);
  const [linkInitialSync, setLinkInitialSync] = useState(null);
  const [linkIsLeader, setLinkIsLeader] = useState(false);
  const [connState, setConnState] = useState('idle'); // 'idle' | 'connecting' | 'reconnecting' | 'connected' | 'failed'
  const [liveStats, setLiveStats] = useState(null);
  const [volume, setVolume] = useState(100); // 0 - 300%
  const [audioLocked, setAudioLocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [err, setErr] = useState('');
  const [floats, setFloats] = useState([]);

  const sigRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const pendingIceRef = useRef([]);
  const iceRetryTimerRef = useRef(null);
  const iceRetryCountRef = useRef(0);
  const makingOfferRef = useRef(false);
  const prevBytesRef = useRef({ bytes: 0, ts: 0 });
  const attachedAudioTrackIdRef = useRef(null);
  const fileUrlRef = useRef(null);
  fileUrlRef.current = fileUrl;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const linkMediaRef = useRef(linkMedia);
  linkMediaRef.current = linkMedia;
  const linkSyncApiRef = useRef(null);
  const linkInputRef = useRef(null);

  const settingsRef = useRef({ quality, fps, priority, codec });
  settingsRef.current = { quality, fps, priority, codec };

  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const hostVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const audioPullRef = useRef(null);
  const playerBoxRef = useRef(null);
  const fileInputRef = useRef(null);

  // Web Audio API refs: Source -> GainNode (0-300%) -> Limiter/Compressor -> Destination
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodeRef = useRef(null);

  const partnerOnline = members.some((m) => m.id !== sigRef.current?.myId);

  // Beri tahu App agar background polling berat dijeda selama Nobar aktif
  useEffect(() => {
    onActiveChange?.(mode !== 'idle');
    return () => onActiveChange?.(false);
  }, [mode, onActiveChange]);

  const clearIceRetryTimer = useCallback(() => {
    if (iceRetryTimerRef.current) {
      clearTimeout(iceRetryTimerRef.current);
      iceRetryTimerRef.current = null;
    }
  }, []);

  const cleanupPeer = useCallback(({ keepPendingIce = false } = {}) => {
    clearIceRetryTimer();
    if (!keepPendingIce) pendingIceRef.current = [];
    prevBytesRef.current = { bytes: 0, ts: 0 };
    attachedAudioTrackIdRef.current = null;
    makingOfferRef.current = false;
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.oniceconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    setLiveStats(null);
  }, [clearIceRetryTimer]);

  const cleanupAudioGraph = useCallback(() => {
    attachedAudioTrackIdRef.current = null;
    try {
      sourceNodeRef.current?.disconnect();
    } catch { /* ignore */ }
    sourceNodeRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    gainNodeRef.current = null;
    setAudioLocked(false);
  }, []);

  const stopAll = useCallback((notify = true) => {
    cleanupPeer();
    cleanupAudioGraph();
    iceRetryCountRef.current = 0;
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((t) => t.stop());
      remoteStreamRef.current = null;
    }
    if (hostVideoRef.current) hostVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (audioPullRef.current) audioPullRef.current.srcObject = null;
    if (fileUrlRef.current) {
      URL.revokeObjectURL(fileUrlRef.current);
      fileUrlRef.current = null;
    }
    setFileUrl(null);
    setFileName('');
    setHidePreview(false);
    setLinkMedia(null);
    setLinkInitialSync(null);
    setLinkIsLeader(false);
    setMode('idle');
    setConnState('idle');
    setHasAudio(true);
    if (notify) sigRef.current?.sendState({ active: false });
  }, [cleanupAudioGraph, cleanupPeer]);

  // Setup AudioContext: Gain (boost dulu) -> DynamicsCompressor (brickwall limiter anti-pecah!)
  // Di iOS/iPadOS Safari, WebRTC MediaStreamSource sering bisu bila <video> di-mute, jadi pakai audio <video> langsung.
  const setupAudioBooster = useCallback((stream) => {
    const audioTrack = stream?.getAudioTracks?.()[0];
    if (!audioTrack) return;
    if (isIOSDevice()) {
      const v = remoteVideoRef.current;
      if (v) {
        v.muted = false;
        v.volume = Math.min(1, volumeRef.current / 100);
        v.play().catch(() => setAudioLocked(true));
      }
      return;
    }
    if (attachedAudioTrackIdRef.current === audioTrack.id && audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      return; // Hindari reset ganda saat ontrack terpanggil untuk video + audio
    }
    cleanupAudioGraph();
    attachedAudioTrackIdRef.current = audioTrack.id;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC({ latencyHint: 'playback' });
      const src = ctx.createMediaStreamSource(stream);

      const gain = ctx.createGain();
      gain.gain.value = volumeRef.current / 100;

      // Limiter setelah gain: dialog pelan ikut terangkat besar, tapi ledakan tidak clipping/pecah
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.1;

      src.connect(gain).connect(limiter).connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainNodeRef.current = gain;
      sourceNodeRef.current = src;

      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (ctx.state === 'suspended') setAudioLocked(true);
        }).catch(() => setAudioLocked(true));
      }
    } catch {
      if (remoteVideoRef.current) remoteVideoRef.current.muted = false;
    }
  }, [cleanupAudioGraph]);

  // Update gain secara real-time saat slider volume digeser (tanpa recreate AudioContext)
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(volume / 100, audioCtxRef.current.currentTime, 0.03);
    } else if (isIOSDevice() && remoteVideoRef.current) {
      remoteVideoRef.current.muted = volume === 0;
      remoteVideoRef.current.volume = Math.min(1, volume / 100);
    }
  }, [volume]);

  const sendOfferRef = useRef(null);

  // Buat offer WebRTC ke pasangan (Host) — mendukung negosiasi baru maupun ICE restart mulus
  const sendOffer = useCallback(async (stream, { iceRestart = false } = {}) => {
    if (!stream || !sigRef.current || makingOfferRef.current) return;
    makingOfferRef.current = true;

    try {
      const { quality: q, fps: f, priority: pr, codec: cd } = settingsRef.current;
      const pMode = PRIORITY_MODES[pr] || PRIORITY_MODES.balanced;
      const bitrates = getTargetBitrates(q, f);

      let pc = pcRef.current;
      const canRestartExisting = iceRestart && pc && pc.signalingState !== 'closed';
      let offerDispatched = canRestartExisting;
      const queuedLocalIce = [];

      const flushLocalIce = (targetPc) => {
        offerDispatched = true;
        queuedLocalIce.splice(0).forEach((cand, idx) => {
          const send = () => {
            if (pcRef.current === targetPc) {
              sigRef.current?.sendSignal({ type: 'ice', candidate: cand });
            }
          };
          if (idx < 4) send();
          else setTimeout(send, (idx - 3) * 40);
        });
      };

      if (!canRestartExisting) {
        cleanupPeer();
        makingOfferRef.current = true;
        setConnState('connecting');

        pc = new RTCPeerConnection({ iceServers });
        pcRef.current = pc;

        stream.getTracks().forEach((track) => {
          if (track.kind === 'audio' && 'contentHint' in track) {
            track.contentHint = 'music';
          } else if (track.kind === 'video' && 'contentHint' in track) {
            track.contentHint = pMode.contentHint;
          }
          pc.addTrack(track, stream);
        });

        pc.onicecandidate = (e) => {
          if (!e.candidate) return;
          const payload = typeof e.candidate.toJSON === 'function' ? e.candidate.toJSON() : e.candidate;
          // Tahan kandidat ICE sampai 'offer' benar-benar terkirim lebih dulu
          if (!offerDispatched) {
            queuedLocalIce.push(payload);
          } else {
            sigRef.current?.sendSignal({ type: 'ice', candidate: payload });
          }
        };

        const scheduleRestart = () => {
          if (iceRetryTimerRef.current || !localStreamRef.current) return;
          if (iceRetryCountRef.current >= MAX_ICE_RETRIES) {
            setConnState('failed');
            return;
          }
          setConnState('reconnecting');
          iceRetryTimerRef.current = setTimeout(() => {
            iceRetryTimerRef.current = null;
            const cur = pcRef.current;
            if (!cur || ['disconnected', 'failed'].includes(cur.connectionState) || ['disconnected', 'failed'].includes(cur.iceConnectionState)) {
              iceRetryCountRef.current += 1;
              sendOfferRef.current?.(localStreamRef.current, { iceRestart: true });
            }
          }, 2500);
        };

        pc.onconnectionstatechange = () => {
          const st = pc.connectionState;
          if (st === 'connected') {
            clearIceRetryTimer();
            iceRetryCountRef.current = 0;
            setConnState('connected');
          } else if (st === 'disconnected' || st === 'failed') {
            scheduleRestart();
          }
        };

        applyPreferredCodec(pc, cd);
      } else {
        setConnState('reconnecting');
        pc.restartIce?.();
      }

      const rawOffer = await pc.createOffer(canRestartExisting ? { iceRestart: true } : undefined);
      const tunedSdp = mungeSdpBitrate(rawOffer.sdp, { ...bitrates, audioKbps: 256 });
      try {
        await pc.setLocalDescription({ type: rawOffer.type, sdp: tunedSdp });
      } catch {
        await pc.setLocalDescription(rawOffer);
      }

      // Kirim offer LEBIH DULU sebelum kandidat ICE & sender tuning agar tidak balapan
      sigRef.current.sendSignal({
        type: 'offer',
        sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
        bufferMs: pMode.bufferMs,
        quality: q,
        fps: f,
      });
      sigRef.current.sendState({
        active: true,
        quality: q,
        fps: f,
        priority: pr,
        hasAudio: stream.getAudioTracks().length > 0,
      });
      flushLocalIce(pc);

      await applySenderTuning(pc, {
        maxKbps: bitrates.maxKbps,
        fps: f,
        degradation: pMode.degradation,
        audioKbps: 256,
      });
    } catch (e) {
      console.error('sendOffer error:', e);
      setConnState('failed');
    } finally {
      makingOfferRef.current = false;
    }
  }, [cleanupPeer, clearIceRetryTimer, iceServers]);

  sendOfferRef.current = sendOffer;

  const stopAllRef = useRef(stopAll);
  stopAllRef.current = stopAll;

  const setupAudioBoosterRef = useRef(setupAudioBooster);
  setupAudioBoosterRef.current = setupAudioBooster;

  // Signaling lifecycle (menggunakan refs agar tidak kena stale closure maupun reset koneksi)
  useEffect(() => {
    const sig = createNobarSignaling({
      roomCode,
      userId: info?.user?.id,
      userName: myName,
    });
    sigRef.current = sig;

    const unsubConnected = sig.on('connected', () => {
      // Jika penonton baru bergabung saat host sudah live, minta offer dengan sopan
      if (modeRef.current === 'idle') {
        sig.sendSignal({ type: 'request_offer' });
      }
    });

    const unsubPresence = sig.on('presence', (list) => {
      setMembers(list);
      const hasPartner = list.some((m) => m.id !== sig.myId);
      const pc = pcRef.current;
      const needsOffer = !pc || ['closed', 'failed'].includes(pc.connectionState);
      // HANYA kirim offer bila belum ada koneksi aktif (tidak memutus stream yang sedang jalan!)
      if (hasPartner && localStreamRef.current && modeRef.current.startsWith('hosting') && needsOffer) {
        sendOfferRef.current?.(localStreamRef.current);
      }
    });

    const unsubState = sig.on('state', (st) => {
      if (st.active === false && (modeRef.current === 'watching' || modeRef.current === 'link-sync')) {
        stopAllRef.current?.(false);
      } else if (typeof st.hasAudio === 'boolean') {
        setHasAudio(st.hasAudio);
      }
    });

    const unsubPeerLeft = sig.on('peer_left', () => {
      if (modeRef.current === 'watching') {
        stopAllRef.current?.(false);
      } else if (modeRef.current.startsWith('hosting')) {
        cleanupPeer();
        setConnState('idle');
      }
    });

    const unsubReact = sig.on('react', ({ emote }) => {
      const id = Math.random().toString(36).slice(2);
      const left = 15 + Math.random() * 70;
      setFloats((f) => [...f, { id, emote, left }]);
      setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 2400);
    });

    const unsubSignal = sig.on('signal', async (msg) => {
      try {
        if (msg.type === 'request_offer') {
          if (localStreamRef.current && modeRef.current.startsWith('hosting')) {
            const pc = pcRef.current;
            if (!pc || pc.connectionState !== 'connected') {
              sendOfferRef.current?.(localStreamRef.current);
            }
          } else if (modeRef.current === 'link-sync' && linkMediaRef.current) {
            const snap = linkSyncApiRef.current?.getSnapshot?.() || {
              time: linkMediaRef.current.startAt || 0,
              playing: false,
              rate: 1,
              sentAt: Date.now(),
            };
            sig.sendSignal({
              type: 'link_open',
              url: linkMediaRef.current.url,
              sync: snap,
            });
          }
          return;
        }

        if (msg.type === 'link_open' && msg.url) {
          // Validasi ulang URL di sisi penerima agar aman dari payload berbahaya
          const parsed = parseNobarLink(msg.url);
          if (!parsed.ok) return;
          cleanupPeer();
          cleanupAudioGraph();
          setErr('');
          const cur = linkMediaRef.current;
          if (modeRef.current === 'link-sync' && cur && cur.provider === parsed.provider && cur.id === parsed.id) {
            if (msg.sync) linkSyncApiRef.current?.applyRemote?.({ ...msg.sync, action: 'force' });
          } else {
            setLinkMedia(parsed);
            setLinkInitialSync(msg.sync || { time: parsed.startAt || 0, playing: false, rate: 1, sentAt: Date.now() });
            setLinkIsLeader(false);
            setMode('link-sync');
            setConnState('idle');
          }
          return;
        }

        if (msg.type === 'link_sync') {
          if (modeRef.current === 'link-sync') {
            linkSyncApiRef.current?.applyRemote?.(msg);
          }
          return;
        }

        if (msg.type === 'link_request') {
          if (modeRef.current === 'link-sync' && linkMediaRef.current) {
            const snap = linkSyncApiRef.current?.getSnapshot?.();
            if (snap) {
              sig.sendSignal({ type: 'link_sync', action: 'force', ...snap });
            }
          }
          return;
        }

        if (msg.type === 'offer') {
          const bufferMs = Number(msg.bufferMs) || 250;
          const bitrates = getTargetBitrates(msg.quality || '720p', msg.fps || 60);

          let pc = pcRef.current;
          const isRestartOnSamePeer = modeRef.current === 'watching' && pc && pc.signalingState !== 'closed';
          let answerDispatched = isRestartOnSamePeer;
          const queuedViewerIce = [];

          if (!isRestartOnSamePeer) {
            // Pertahankan kandidat ICE yang keburu datang sedikit lebih awal dari offer
            cleanupPeer({ keepPendingIce: true });
            setMode('watching');
            setConnState('connecting');

            pc = new RTCPeerConnection({ iceServers });
            pcRef.current = pc;

            pc.onicecandidate = (e) => {
              if (!e.candidate) return;
              const payload = typeof e.candidate.toJSON === 'function' ? e.candidate.toJSON() : e.candidate;
              if (!answerDispatched) {
                queuedViewerIce.push(payload);
              } else {
                sig.sendSignal({ type: 'ice', candidate: payload });
              }
            };

            pc.onconnectionstatechange = () => {
              const st = pc.connectionState;
              if (st === 'connected') setConnState('connected');
              else if (st === 'disconnected') setConnState('reconnecting');
              else if (st === 'failed') setConnState('failed');
            };

            pc.ontrack = (ev) => {
              // Buffer kecil (250-400ms) meredam jitter Wi-Fi agar gerakan film mulus
              try {
                if (ev.receiver) {
                  if ('playoutDelayHint' in ev.receiver) ev.receiver.playoutDelayHint = bufferMs / 1000;
                  if ('jitterBufferTarget' in ev.receiver) ev.receiver.jitterBufferTarget = bufferMs;
                }
              } catch { /* ignore */ }

              const stream = ev.streams?.[0] || remoteStreamRef.current || new MediaStream();
              if (!stream.getTracks().includes(ev.track)) stream.addTrack(ev.track);
              remoteStreamRef.current = stream;

              if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
                remoteVideoRef.current.srcObject = stream;
                remoteVideoRef.current.muted = true; // Audio lewat GainNode + Limiter
                remoteVideoRef.current.play().catch(() => {});
              }
              if (ev.track.kind === 'audio') {
                if (audioPullRef.current && audioPullRef.current.srcObject !== stream) {
                  audioPullRef.current.srcObject = stream;
                  audioPullRef.current.play().catch(() => {});
                }
                setHasAudio(true);
                setupAudioBoosterRef.current?.(stream);
              }
            };
          } else {
            setConnState('reconnecting');
          }

          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          for (const c of pendingIceRef.current) {
            await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
          }
          pendingIceRef.current = [];

          const rawAnswer = await pc.createAnswer();
          const tunedAnswerSdp = mungeSdpBitrate(rawAnswer.sdp, { ...bitrates, audioKbps: 256 });
          try {
            await pc.setLocalDescription({ type: rawAnswer.type, sdp: tunedAnswerSdp });
          } catch {
            await pc.setLocalDescription(rawAnswer);
          }
          sig.sendSignal({
            type: 'answer',
            sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
          });
          answerDispatched = true;
          const curPc = pc;
          queuedViewerIce.splice(0).forEach((cand, idx) => {
            const send = () => {
              if (pcRef.current === curPc) sig.sendSignal({ type: 'ice', candidate: cand });
            };
            if (idx < 4) send();
            else setTimeout(send, (idx - 3) * 40);
          });
        } else if (msg.type === 'answer' && pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          for (const c of pendingIceRef.current) {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
          }
          pendingIceRef.current = [];

          // Terapkan ulang sender parameters setelah negosiasi selesai agar Chrome tidak meresetnya
          const { quality: q, fps: f, priority: pr } = settingsRef.current;
          const pMode = PRIORITY_MODES[pr] || PRIORITY_MODES.balanced;
          const bitrates = getTargetBitrates(q, f);
          await applySenderTuning(pcRef.current, {
            maxKbps: bitrates.maxKbps,
            fps: f,
            degradation: pMode.degradation,
            audioKbps: 256,
          });
        } else if (msg.type === 'ice' && msg.candidate) {
          if (pcRef.current?.remoteDescription) {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.candidate)).catch(() => {});
          } else {
            pendingIceRef.current.push(msg.candidate);
          }
        }
      } catch (e) {
        console.error('WebRTC signaling error:', e);
      }
    });

    return () => {
      unsubConnected();
      unsubPresence();
      unsubState();
      unsubPeerLeft();
      unsubReact();
      unsubSignal();
      stopAllRef.current?.(false);
      sig.destroy();
    };
  }, [cleanupPeer, iceServers, info?.user?.id, myName, roomCode]);

  // Polling HUD diagnosa tiap 1 detik: resolusi, FPS, bitrate Mbps, codec, ping RTT, & qualityLimitationReason
  useEffect(() => {
    if (connState !== 'connected' || !pcRef.current) return undefined;
    prevBytesRef.current = { bytes: 0, ts: 0 };

    const t = setInterval(async () => {
      const pc = pcRef.current;
      if (!pc) return;
      try {
        const stats = await pc.getStats();
        let videoReport = null;
        let rttMs = null;
        const codecsById = new Map();

        stats.forEach((r) => {
          if (r.type === 'codec') codecsById.set(r.id, r);
          if (r.type === 'candidate-pair' && r.state === 'succeeded' && typeof r.currentRoundTripTime === 'number') {
            rttMs = Math.round(r.currentRoundTripTime * 1000);
          }
          const isWatch = modeRef.current === 'watching' && r.type === 'inbound-rtp' && r.kind === 'video';
          const isHost = modeRef.current.startsWith('hosting') && r.type === 'outbound-rtp' && r.kind === 'video';
          if ((isWatch || isHost) && r.frameWidth && r.frameHeight) {
            videoReport = r;
          }
        });

        if (videoReport) {
          const totalBytes = videoReport.bytesSent ?? videoReport.bytesReceived ?? 0;
          const nowTs = videoReport.timestamp || performance.now();
          let mbps = null;
          if (prevBytesRef.current.ts > 0 && nowTs > prevBytesRef.current.ts && totalBytes >= prevBytesRef.current.bytes) {
            const bits = (totalBytes - prevBytesRef.current.bytes) * 8;
            const secs = (nowTs - prevBytesRef.current.ts) / 1000;
            mbps = (bits / secs / 1_000_000).toFixed(1);
          }
          prevBytesRef.current = { bytes: totalBytes, ts: nowTs };

          const codecInfo = videoReport.codecId ? codecsById.get(videoReport.codecId) : null;
          const codecName = codecInfo?.mimeType ? codecInfo.mimeType.split('/')[1]?.toUpperCase() : null;
          const limit = videoReport.qualityLimitationReason && videoReport.qualityLimitationReason !== 'none'
            ? videoReport.qualityLimitationReason
            : null;

          setLiveStats({
            w: videoReport.frameWidth,
            h: videoReport.frameHeight,
            fps: Math.round(videoReport.framesPerSecond || 0),
            mbps,
            codec: codecName,
            rttMs,
            limit,
          });
        }
      } catch { /* ignore */ }
    }, 1000);
    return () => clearInterval(t);
  }, [connState]);

  // Opsi A: Share Screen
  const startScreenShare = async () => {
    setErr('');
    try {
      const preset = PRESETS[quality] || PRESETS['720p'];
      const pMode = PRIORITY_MODES[priority] || PRIORITY_MODES.balanced;
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: preset.width },
          height: { ideal: preset.height },
          frameRate: { ideal: fps, max: 60 },
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 2,
          sampleRate: 48000,
          suppressLocalAudioPlayback: false,
        },
      });

      localStreamRef.current = stream;
      setMode('hosting-screen');
      setHasAudio(stream.getAudioTracks().length > 0);

      const vTrack = stream.getVideoTracks()[0];
      if (vTrack) {
        if ('contentHint' in vTrack) vTrack.contentHint = pMode.contentHint;
        vTrack.onended = () => stopAll(true);
      }

      if (partnerOnline) await sendOffer(stream);
    } catch (e) {
      if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') {
        setErr('Gagal memulai Share Screen.');
      }
    }
  };

  // Opsi B: Putar File Video Lokal (tanpa download ke pasangan)
  const onPickFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr('');
    if (fileUrlRef.current) URL.revokeObjectURL(fileUrlRef.current);
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    setFileName(file.name);
    setMode('hosting-file');
  };

  const onHostFilePlay = async () => {
    const el = hostVideoRef.current;
    if (!el || localStreamRef.current) return;
    const capture = el.captureStream || el.mozCaptureStream;
    if (!capture) {
      setErr('Browser tidak mendukung stream file langsung. Gunakan Share Screen.');
      return;
    }
    const stream = capture.call(el);
    localStreamRef.current = stream;
    setHasAudio(stream.getAudioTracks().length > 0);
    if (partnerOnline) await sendOffer(stream);
  };

  // Opsi C: Nobar via Link Video Resmi (YouTube, Vimeo, .mp4/.webm, TikTok, Google Drive, Dailymotion)
  const startLinkSync = useCallback(
    (rawUrl) => {
      const parsed = parseNobarLink(rawUrl);
      if (!parsed.ok) {
        setErr(parsed.error);
        return false;
      }
      setErr('');
      cleanupPeer();
      cleanupAudioGraph();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      const initial = {
        time: parsed.startAt || 0,
        playing: true,
        rate: 1,
        sentAt: Date.now(),
      };
      setLinkMedia(parsed);
      setLinkInitialSync(initial);
      setLinkIsLeader(true);
      setMode('link-sync');
      setConnState('idle');
      setLinkInput('');
      sigRef.current?.sendSignal({
        type: 'link_open',
        url: parsed.url,
        sync: initial,
      });
      return true;
    },
    [cleanupAudioGraph, cleanupPeer]
  );

  const toggleFullscreen = (customVideo) => {
    const el = playerBoxRef.current;
    const vid =
      customVideo && typeof customVideo.webkitEnterFullscreen === 'function'
        ? customVideo
        : mode === 'watching'
          ? remoteVideoRef.current
          : hostVideoRef.current;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl) {
      if (el?.requestFullscreen) {
        el.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {
          vid?.webkitEnterFullscreen?.();
        });
      } else if (el?.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (vid?.webkitEnterFullscreen) {
        // Fallback resmi iPhone / iPad Safari
        vid.webkitEnterFullscreen();
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, []);

  // Pasang localStream/remoteStream ke elemen <video> saat mode/hidePreview berubah
  useEffect(() => {
    if (mode === 'hosting-screen' && hostVideoRef.current) {
      if (hidePreview) {
        hostVideoRef.current.pause();
        hostVideoRef.current.srcObject = null;
      } else if (localStreamRef.current) {
        hostVideoRef.current.srcObject = localStreamRef.current;
        hostVideoRef.current.muted = true;
        hostVideoRef.current.play().catch(() => {});
      }
    }
    if (mode === 'watching' && remoteStreamRef.current) {
      if (remoteVideoRef.current) {
        if (remoteVideoRef.current.srcObject !== remoteStreamRef.current) {
          remoteVideoRef.current.srcObject = remoteStreamRef.current;
        }
        remoteVideoRef.current.muted = !isIOSDevice() || volumeRef.current === 0;
        if (isIOSDevice()) {
          remoteVideoRef.current.volume = Math.min(1, volumeRef.current / 100);
        }
        remoteVideoRef.current.play().catch(() => {
          if (isIOSDevice()) setAudioLocked(true);
        });
      }
      if (!isIOSDevice() && audioPullRef.current && remoteStreamRef.current.getAudioTracks().length > 0) {
        if (audioPullRef.current.srcObject !== remoteStreamRef.current) {
          audioPullRef.current.srcObject = remoteStreamRef.current;
        }
        audioPullRef.current.play().catch(() => {});
      }
    }
  }, [mode, hidePreview]);

  const unlockAudio = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.resume().then(() => setAudioLocked(false)).catch(() => {});
    }
    if (remoteVideoRef.current) {
      if (isIOSDevice()) {
        remoteVideoRef.current.muted = volumeRef.current === 0;
        remoteVideoRef.current.volume = Math.min(1, volumeRef.current / 100);
      }
      remoteVideoRef.current.play().then(() => setAudioLocked(false)).catch(() => {});
    }
    audioPullRef.current?.play?.().catch(() => {});
  };

  const handleManualReconnect = () => {
    iceRetryCountRef.current = 0;
    if (mode.startsWith('hosting') && localStreamRef.current) {
      sendOffer(localStreamRef.current, { iceRestart: false });
    } else if (mode === 'watching') {
      sigRef.current?.sendSignal({ type: 'request_offer' });
      setConnState('connecting');
    }
  };

  useEffect(() => {
    if (!showHelp) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setShowHelp(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showHelp]);

  const canScreenShare = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getDisplayMedia);
  const canStreamFile =
    typeof HTMLVideoElement !== 'undefined' &&
    Boolean(HTMLVideoElement.prototype.captureStream || HTMLVideoElement.prototype.mozCaptureStream);

  return (
    <div className="max-w-4xl mx-auto px-2.5 sm:px-3 pt-2 lg:pt-0 pb-4 lg:pb-10 space-y-3.5 sm:space-y-4">
      {/* Header status ringkas */}
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl badge flex items-center justify-center shrink-0">
            <Tv size={20} />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight">Nobar</h1>
            <div className="flex items-center gap-1.5 text-xs opacity-75">
              <span className={`w-2 h-2 rounded-full ${partnerOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`} />
              <span>{partnerOnline ? `${partnerName} online` : `Menunggu ${partnerName}…`}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
          {liveStats && (
            <span className="chip text-[11px] sm:text-xs tabular-nums flex-wrap max-w-full">
              <Radio size={13} className="text-emerald-400 shrink-0" />
              {liveStats.h}p • {liveStats.fps}fps
              {liveStats.mbps ? ` • ${liveStats.mbps} Mbps` : ''}
              {liveStats.codec ? ` • ${liveStats.codec}` : ''}
              {liveStats.rttMs !== null ? ` • ${liveStats.rttMs}ms` : ''}
            </span>
          )}
          {liveStats?.limit && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-1">
              <AlertTriangle size={12} />
              {liveStats.limit === 'bandwidth' ? 'Jaringan' : liveStats.limit === 'cpu' ? 'CPU' : liveStats.limit}
            </span>
          )}
          {mode !== 'idle' && (
            <button type="button" className="btn-soft text-xs text-rose-500" onClick={() => stopAll(true)}>
              <Square size={14} /> Stop
            </button>
          )}
          <button
            type="button"
            className="btn-soft !p-2 !rounded-full"
            onClick={() => setShowHelp(true)}
            aria-label="Panduan Nobar"
            title="Panduan & dukungan perangkat"
          >
            <HelpCircle size={17} />
          </button>
        </div>
      </div>

      {err && (
        <div className="card !py-3 flex items-center justify-between text-sm text-rose-400 font-semibold">
          <span>⚠ {err}</span>
          <button type="button" className="chip text-xs" onClick={() => setErr('')}>Tutup</button>
        </div>
      )}

      {/* Mode Idle: Pilihan Sumber & Kualitas */}
      {mode === 'idle' && (
        <div className="card space-y-4">
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3">
              <span className="text-xs sm:text-sm font-bold opacity-80 sm:shrink-0">Kualitas</span>
              <div className="flex flex-wrap sm:justify-end gap-1.5">
                {Object.entries(PRESETS).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setQuality(k)}
                    className={`chip !text-xs !py-1.5 !px-2.5 sm:!px-3 flex-1 sm:flex-none min-w-fit justify-center whitespace-nowrap ${quality === k ? 'chip-on' : ''}`}
                  >
                    {v.label}
                  </button>
                ))}
                {[30, 60].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFps(f)}
                    className={`chip !text-xs !py-1.5 !px-2.5 sm:!px-3 flex-1 sm:flex-none min-w-fit justify-center whitespace-nowrap ${fps === f ? 'chip-on' : ''}`}
                  >
                    {f} FPS
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3">
              <span className="text-xs sm:text-sm font-bold opacity-80 sm:shrink-0">Prioritas</span>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-end gap-1.5">
                {Object.entries(PRIORITY_MODES).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPriority(k)}
                    className={`chip !text-xs !py-1.5 !px-3 justify-center whitespace-nowrap ${priority === k ? 'chip-on' : ''}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3">
              <span className="text-xs sm:text-sm font-bold opacity-80 sm:shrink-0">Codec</span>
              <div className="grid grid-cols-4 sm:flex sm:flex-wrap sm:justify-end gap-1.5">
                {CODEC_OPTIONS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setCodec(c.key)}
                    className={`chip !text-xs !py-1.5 !px-2 sm:!px-3 justify-center whitespace-nowrap ${codec === c.key ? 'chip-on' : ''}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowLinkBox(true);
                setTimeout(() => linkInputRef.current?.focus(), 40);
              }}
              className={`${!canScreenShare ? 'btn-warm' : 'btn-soft border'} py-4 flex-col !gap-1.5 text-center`}
              style={canScreenShare ? { borderColor: 'color-mix(in srgb, var(--accent) 42%, transparent)' } : undefined}
            >
              <Link2 size={24} className={canScreenShare ? 'text-accent' : ''} />
              <span className="text-base">Tonton via Link</span>
              <span className={`text-xs font-normal ${!canScreenShare ? 'opacity-90' : 'opacity-75'}`}>
                Semua perangkat • resmi & anti-lag
              </span>
            </button>

            <button
              type="button"
              onClick={startScreenShare}
              disabled={!canScreenShare}
              className="btn-warm py-4 flex-col !gap-1.5 text-center"
            >
              <Monitor size={24} />
              <span className="text-base">Share Screen</span>
              <span className="text-xs font-normal opacity-85">
                {canScreenShare ? 'Pilih tab browser + centang audio' : 'Khusus browser PC/laptop (HP tetap bisa nonton)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={!canStreamFile}
              className="btn-soft py-4 flex-col !gap-1.5 text-center border border-white/10 disabled:opacity-50"
            >
              <Upload size={24} />
              <span className="text-base">Putar File Video</span>
              <span className="text-xs font-normal opacity-70">
                {canStreamFile ? 'MP4 / WebM / MKV tanpa upload' : 'Belum didukung Safari iPhone/iPad (tetap bisa nonton)'}
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,.mp4,.webm,.mkv"
              className="hidden"
              onChange={onPickFile}
            />
          </div>

          {showLinkBox && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                startLinkSync(linkInput);
              }}
              className="rounded-2xl p-3 sm:p-3.5 bg-black/10 border border-[var(--border)] space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  ref={linkInputRef}
                  type="text"
                  inputMode="url"
                  className="field !py-2.5 text-base sm:text-sm flex-1 min-w-0"
                  placeholder="Tempel link video di sini…"
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!linkInput.trim()}
                  className="btn-warm !py-2.5 !px-5 text-sm shrink-0"
                >
                  <Play size={16} className="fill-current" /> Putar Bareng
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] opacity-75">
                <span>YouTube, Shorts, Vimeo, .mp4, TikTok, Google Drive</span>
                <button
                  type="button"
                  onClick={() => setShowHelp(true)}
                  className="text-accent font-bold hover:underline"
                >
                  Cara kerja & detail ?
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Player Area: Mode Link Sync (HP, Tablet, & Laptop — tanpa WebRTC encode) */}
      {mode === 'link-sync' && linkMedia && (
        <LinkSyncPlayer
          media={linkMedia}
          initialSync={linkInitialSync}
          isLeader={linkIsLeader}
          partnerName={partnerName}
          partnerOnline={partnerOnline}
          floats={floats}
          reactions={REACTIONS}
          isFullscreen={isFullscreen}
          playerBoxRef={playerBoxRef}
          syncApiRef={linkSyncApiRef}
          onSendSync={(payload) => sigRef.current?.sendSignal({ type: 'link_sync', ...payload })}
          onRequestSync={() => sigRef.current?.sendSignal({ type: 'link_request' })}
          onSendReact={(em) => sigRef.current?.sendReact(em)}
          onChangeLink={(url) => startLinkSync(url)}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {/* Player Area: WebRTC (Host Share Screen / File atau Viewer) */}
      {mode !== 'idle' && mode !== 'link-sync' && (
        <div ref={playerBoxRef} className="card !p-3 space-y-3 relative overflow-hidden">
          {/* Status Audio & Koneksi */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold min-w-0 max-w-full">
              <span className="badge px-2.5 py-1 rounded-full flex items-center gap-1.5 max-w-[68vw] sm:max-w-xs">
                <Film size={13} className="shrink-0" />
                <span className="truncate">
                  {mode === 'watching' ? `Menonton ${partnerName}` : mode === 'hosting-file' ? fileName : 'Share Screen'}
                </span>
              </span>
              {!hasAudio && (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 flex items-center gap-1">
                  <AlertTriangle size={13} /> Tanpa Audio
                </span>
              )}
              {connState === 'connecting' && <span className="opacity-70">Menghubungkan…</span>}
              {connState === 'reconnecting' && <span className="text-amber-300">Menyambung ulang…</span>}
              {connState === 'failed' && (
                <button type="button" onClick={handleManualReconnect} className="chip !py-0.5 text-xs text-rose-300">
                  <RefreshCw size={12} /> Sambung Ulang
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {mode === 'hosting-screen' && (
                <button
                  type="button"
                  className="chip text-xs"
                  onClick={() => setHidePreview((h) => !h)}
                  title="Sembunyikan preview untuk hemat GPU"
                >
                  {hidePreview ? <Eye size={14} /> : <EyeOff size={14} />}
                  {hidePreview ? 'Tampilkan' : 'Hemat GPU'}
                </button>
              )}
              <button type="button" className="chip text-xs" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
                {isFullscreen ? 'Keluar' : 'Layar Penuh'}
              </button>
            </div>
          </div>

          {/* Video Box */}
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center">
            {mode === 'watching' ? (
              <>
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-contain" />
                <audio ref={audioPullRef} muted playsInline className="hidden" />
                {audioLocked && (
                  <button
                    type="button"
                    onClick={unlockAudio}
                    className="btn-warm absolute z-20 px-5 py-3 shadow-2xl"
                  >
                    <Volume2 size={18} /> Aktifkan Audio
                  </button>
                )}
              </>
            ) : (
              <>
                <video
                  ref={hostVideoRef}
                  src={mode === 'hosting-file' ? fileUrl : undefined}
                  controls={mode === 'hosting-file'}
                  autoPlay={mode === 'hosting-screen' && !hidePreview}
                  playsInline
                  onPlay={mode === 'hosting-file' ? onHostFilePlay : undefined}
                  className={`w-full h-full object-contain ${hidePreview && mode === 'hosting-screen' ? 'hidden' : ''}`}
                />
                {hidePreview && mode === 'hosting-screen' && (
                  <div className="text-center text-white/70 space-y-2 p-4">
                    <EyeOff size={28} className="mx-auto opacity-75" />
                    <div className="text-sm font-bold">Preview dijeda (hemat GPU)</div>
                    <div className="text-xs opacity-70">Stream tetap berjalan lancar ke {partnerName}</div>
                  </div>
                )}
              </>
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

          {/* Controls Bar: Audio Booster 3x + Limiter (Viewer) + Reaksi */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            {mode === 'watching' ? (
              <div className="flex items-center gap-2.5 flex-1 min-w-[160px] w-full sm:w-auto sm:max-w-xs">
                <button
                  type="button"
                  className="btn-soft !p-2"
                  onClick={() => setVolume((v) => (v === 0 ? 100 : 0))}
                  title={volume === 0 ? 'Unmute' : 'Mute'}
                >
                  {volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={300}
                  step={5}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="flex-1 accent-[var(--accent)] cursor-pointer"
                  aria-label="Volume Booster"
                />
                <span className={`text-xs font-extrabold tabular-nums w-12 text-right ${volume > 100 ? 'text-accent' : ''}`}>
                  {volume}%
                </span>
              </div>
            ) : (
              <div className="text-xs opacity-70 font-semibold">
                {partnerOnline ? `Streaming ke ${partnerName}` : `Menunggu ${partnerName} membuka Nobar…`}
              </div>
            )}

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full pb-0.5">
              {REACTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => sigRef.current?.sendReact(em)}
                  className="chip !px-2.5 !py-1 text-base hover:scale-110 shrink-0"
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Panduan Nobar (hanya muncul saat tombol ? diklik) */}
      {showHelp && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setShowHelp(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Panduan Nobar"
            onClick={(e) => e.stopPropagation()}
            className="card w-full sm:max-w-lg max-h-[88dvh] flex flex-col p-4 sm:p-6 safe-pb sm:pb-6 space-y-4 rounded-t-3xl rounded-b-none sm:rounded-3xl shadow-2xl border border-[var(--border)] overflow-hidden"
            style={{ background: 'var(--surface)' }}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)] shrink-0">
              <div className="flex items-center gap-2">
                <HelpCircle size={19} className="text-accent" />
                <h2 className="font-display text-base sm:text-lg font-bold">Panduan Nobar</h2>
              </div>
              <button
                type="button"
                className="btn-soft !p-1.5 !rounded-xl"
                onClick={() => setShowHelp(false)}
                aria-label="Tutup panduan"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-2 pb-2 space-y-4 text-xs leading-relaxed">
              {/* 3 Cara Nobar */}
              <div className="space-y-2">
                <div className="font-extrabold uppercase tracking-wider text-[10px] opacity-65">
                  3 Cara Nonton Bareng
                </div>
                <div className="p-3 rounded-2xl bg-[var(--chip)] space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-accent">
                    <Link2 size={14} /> 1. Tonton via Link (Paling Ringan)
                  </div>
                  <p className="opacity-85">
                    Cukup <strong>1 orang</strong> tempel link video — layar pasangan otomatis ikut kebuka tanpa perlu upload/download ulang. Paling jernih, hemat kuota, anti-lag, dan <strong>jalan di semua HP, tablet, & laptop</strong>.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[var(--chip)] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Monitor size={14} className="text-accent" /> 2. Share Screen (Khusus Laptop/PC)
                  </div>
                  <p className="opacity-85">
                    Menyiarkan layar/tab laptop kamu secara live ke pasangan (cocok untuk Netflix, Disney+, dll.). Saat memilih tab, pastikan <strong>centang &ldquo;Bagikan audio tab&rdquo;</strong>.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[var(--chip)] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Upload size={14} className="text-accent" /> 3. Putar File Video (Siaran Live)
                  </div>
                  <p className="opacity-85">
                    Cukup <strong>1 orang</strong> pilih file MP4/WebM/MKV dari perangkatnya — file tidak di-upload ke server, melainkan disiarkan live ke pasangan. <em>Bisa jadi host dari Laptop & Android Chrome.</em>
                  </p>
                </div>
              </div>

              {/* Dukungan Perangkat */}
              <div className="space-y-2">
                <div className="font-extrabold uppercase tracking-wider text-[10px] opacity-65">
                  Dukungan Perangkat
                </div>
                <div className="rounded-2xl border border-[var(--border)] overflow-hidden text-[11px]">
                  <div className="grid grid-cols-4 gap-1 px-3 py-2 bg-[var(--chip)] font-extrabold">
                    <span>Mode</span>
                    <span className="text-center">Laptop</span>
                    <span className="text-center">Android</span>
                    <span className="text-center">iOS/iPad</span>
                  </div>
                  {[
                    ['Nonton (Viewer)', '✅', '✅', '✅'],
                    ['Via Link', '✅', '✅', '✅'],
                    ['Host File Video', '✅', '✅', '❌*'],
                    ['Host Share Screen', '✅', '❌*', '❌*'],
                  ].map(([label, pc, andro, ios]) => (
                    <div key={label} className="grid grid-cols-4 gap-1 px-3 py-1.5 border-t border-[var(--border)]">
                      <span className="font-semibold">{label}</span>
                      <span className="text-center">{pc}</span>
                      <span className="text-center">{andro}</span>
                      <span className="text-center">{ios}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] opacity-70">
                  *Dibatasi sistem browser Android & Apple (bukan error Nookly). Kamu tetap selalu bisa <strong>nonton</strong> dari HP/iPad saat pasangan jadi host.
                </p>
              </div>

              {/* Link yang Didukung */}
              <div className="space-y-1.5">
                <div className="font-extrabold uppercase tracking-wider text-[10px] opacity-65">
                  Link yang Bisa Diputar
                </div>
                <ul className="space-y-1 opacity-90">
                  <li>
                    <strong className="text-emerald-500">● Sinkron otomatis</strong> (play, pause, & detik ikut bareng): <strong>YouTube</strong>, <strong>Shorts</strong>, <strong>Vimeo</strong>, link langsung <code>.mp4/.webm</code>.
                  </li>
                  <li>
                    <strong className="text-amber-500">● Buka bareng</strong> (play/pause manual): <strong>TikTok</strong> <em>(pakai link panjang <code>/video/angka</code>, bukan <code>vt.tiktok</code>)</em>, <strong>Google Drive</strong> publik, <strong>Dailymotion</strong>.
                  </li>
                  <li>
                    <strong className="text-rose-500">● Tidak bisa via link:</strong> Netflix, Disney+, Prime, Viu, Vidio, Instagram, & situs streaming tidak resmi.
                  </li>
                </ul>
              </div>

              {/* Tips Video Galeri / Google Drive & YouTube Unlisted */}
              <div
                className="p-3.5 rounded-2xl border space-y-2 text-[11px]"
                style={{
                  background: 'var(--accent-soft)',
                  borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                }}
              >
                <div className="font-bold text-accent">💡 Cara Nobar Video Galeri (khusus iPhone & iPad)</div>
                <p className="opacity-90">
                  <strong>Cukup 1 orang saja</strong> yang upload — pasangan tidak perlu ikut upload atau download:
                </p>
                <ol className="list-decimal pl-4 space-y-1 opacity-90">
                  <li>
                    Upload video ke <strong>Google Drive</strong> → <em>Bagikan</em> → ubah akses ke <strong>&ldquo;Siapa saja yang memiliki link&rdquo;</strong> (Pelihat).
                  </li>
                  <li>
                    Tunggu Drive selesai memproses video (biasanya 1–10 menit tergantung ukuran).
                  </li>
                  <li>
                    Salin link lalu tempel di <strong>Tonton via Link</strong>. Video otomatis kebuka di layar pasangan, lalu tekan <strong>Play barengan</strong> (play/pause Drive masih manual).
                  </li>
                </ol>
                <p className="opacity-80 pt-1 border-t border-[var(--border)]">
                  <strong>Pro tip:</strong> Mau video pribadi yang <strong>play/pause &amp; detiknya sinkron otomatis</strong>? Upload ke <strong>YouTube</strong> dengan visibilitas <strong>Unlisted (Tidak Publik)</strong> — aman tidak muncul di pencarian, cuma kalian yang punya link yang bisa nonton.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn-warm w-full py-2.5 text-xs font-bold shrink-0"
              onClick={() => setShowHelp(false)}
            >
              Oke, Paham ✓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
