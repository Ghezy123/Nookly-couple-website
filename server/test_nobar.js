import test from 'node:test';
import assert from 'node:assert/strict';
import { attachNobar } from './nobar.js';
import {
  applySenderTuning,
  buildIceServers,
  getTargetBitrates,
  mungeSdpBitrate,
  orderVideoCodecs,
} from '../client/src/nobar/webrtcUtils.js';
import {
  estimateRemoteTime,
  parseNobarLink,
  shouldSeekDrift,
} from '../client/src/nobar/linkParser.js';

function createMockIo() {
  const connectionHandlers = [];
  const rooms = new Map();

  const io = {
    on(event, handler) {
      if (event === 'connection') connectionHandlers.push(handler);
    },
    to(roomCode) {
      return {
        emit(event, data) {
          const s = rooms.get(roomCode);
          if (s) {
            for (const socket of s) socket._client._receive(event, data);
          }
        },
      };
    },
  };

  attachNobar(io);

  function createClientSocket(id) {
    const listeners = new Map();
    const client = {
      id,
      on(ev, fn) {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      _receive(ev, data) {
        (listeners.get(ev) || []).forEach((f) => f(data));
      },
    };

    const serverSide = {
      id,
      data: {},
      join(roomCode) {
        if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
        rooms.get(roomCode).add(serverSide);
      },
      leave(roomCode) {
        rooms.get(roomCode)?.delete(serverSide);
      },
      to(roomCode) {
        return {
          emit(event, data) {
            const s = rooms.get(roomCode);
            if (s) {
              for (const socket of s) {
                if (socket.id !== id) socket._client._receive(event, data);
              }
            }
          },
        };
      },
      _listeners: new Map(),
      on(ev, fn) {
        if (!this._listeners.has(ev)) this._listeners.set(ev, []);
        this._listeners.get(ev).push(fn);
      },
      _client: client,
    };

    client.emit = (ev, data) => {
      (serverSide._listeners.get(ev) || []).forEach((f) => f(data));
    };

    connectionHandlers.forEach((h) => h(serverSide));
    return client;
  }

  return { createClientSocket };
}

test('Nobar Case 1: Presence sync when both partners join room', () => {
  const { createClientSocket } = createMockIo();
  const a = createClientSocket('userA');
  const b = createClientSocket('userB');

  let presenceA = [];
  let presenceB = [];
  a.on('nobar:presence', (p) => { presenceA = p; });
  b.on('nobar:presence', (p) => { presenceB = p; });

  a.emit('nobar:join', { room: 'LOVE99', name: 'Ghezy' });
  assert.equal(presenceA.length, 1);

  b.emit('nobar:join', { room: 'LOVE99', name: 'Pasangan' });
  assert.equal(presenceA.length, 2);
  assert.equal(presenceB.length, 2);
});

test('Nobar Case 2: WebRTC offer/answer/ICE relay only to partner', () => {
  const { createClientSocket } = createMockIo();
  const host = createClientSocket('host');
  const viewer = createClientSocket('viewer');

  host.emit('nobar:join', { room: 'LOVE99', name: 'Host' });
  viewer.emit('nobar:join', { room: 'LOVE99', name: 'Viewer' });

  let hostReceived = null;
  let viewerReceived = null;
  host.on('nobar:signal', (d) => { hostReceived = d; });
  viewer.on('nobar:signal', (d) => { viewerReceived = d; });

  host.emit('nobar:signal', { type: 'offer', sdp: { type: 'offer', sdp: 'v=0...' } });
  assert.equal(hostReceived, null);
  assert.equal(viewerReceived.type, 'offer');
  assert.equal(viewerReceived.from, 'host');

  viewer.emit('nobar:signal', { type: 'answer', sdp: { type: 'answer', sdp: 'v=0...' } });
  assert.equal(hostReceived.type, 'answer');
  assert.equal(hostReceived.from, 'viewer');
});

test('Nobar Case 3: Reactions & leave notification', () => {
  const { createClientSocket } = createMockIo();
  const a = createClientSocket('userA');
  const b = createClientSocket('userB');

  a.emit('nobar:join', { room: 'LOVE99', name: 'A' });
  b.emit('nobar:join', { room: 'LOVE99', name: 'B' });

  let reactA = null;
  let leftB = null;
  a.on('nobar:react', (r) => { reactA = r; });
  b.on('nobar:peer_left', (p) => { leftB = p; });

  b.emit('nobar:react', { emote: '❤️' });
  assert.equal(reactA.emote, '❤️');

  a.emit('nobar:leave');
  assert.equal(leftB.id, 'userA');
});

test('Nobar Case 4: buildIceServers adds optional TURN from env cleanly', () => {
  const base = buildIceServers({});
  assert.ok(base.length >= 2);
  assert.ok(base.every((s) => String(s.urls).startsWith('stun:')));

  const withTurn = buildIceServers({
    VITE_TURN_URL: 'turn:relay.example.com:3478, turns:relay.example.com:5349',
    VITE_TURN_USER: 'demo',
    VITE_TURN_PASS: 'secret',
  });
  const turn = withTurn[withTurn.length - 1];
  assert.deepEqual(turn.urls, ['turn:relay.example.com:3478', 'turns:relay.example.com:5349']);
  assert.equal(turn.username, 'demo');
  assert.equal(turn.credential, 'secret');
});

test('Nobar Case 5: mungeSdpBitrate sets video x-google bitrates, b=AS/TIAS, and stereo Opus without breaking RTX or CRLF', () => {
  const sampleSdp = [
    'v=0',
    'o=- 1 2 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'm=audio 9 UDP/TLS/RTP/SAVPF 111',
    'c=IN IP4 0.0.0.0',
    'a=rtpmap:111 opus/48000/2',
    'a=fmtp:111 minptime=10;useinbandfec=1',
    'm=video 9 UDP/TLS/RTP/SAVPF 96 97 98',
    'c=IN IP4 0.0.0.0',
    'b=AS:300',
    'a=rtpmap:96 H264/90000',
    'a=fmtp:96 level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=64001f',
    'a=rtpmap:97 rtx/90000',
    'a=fmtp:97 apt=96',
    'a=rtpmap:98 VP9/90000',
    '',
  ].join('\r\n');

  const out = mungeSdpBitrate(sampleSdp, { minKbps: 1500, startKbps: 3750, maxKbps: 5800, audioKbps: 256 });
  assert.ok(out.includes('\r\nb=AS:5800\r\n'));
  assert.ok(out.includes('\r\nb=TIAS:5800000\r\n'));
  assert.equal(out.includes('b=AS:300'), false);
  assert.match(out, /a=fmtp:96 .*x-google-start-bitrate=3750;x-google-max-bitrate=5800/);
  assert.match(out, /a=fmtp:98 x-google-min-bitrate=1500;x-google-start-bitrate=3750;x-google-max-bitrate=5800/);
  // RTX payload 97 tidak boleh dimodifikasi
  assert.ok(out.includes('a=fmtp:97 apt=96\r\n'));
  // Audio Opus stereo 256kbps tanpa duplikasi key useinbandfec
  const opusLine = out.split('\r\n').find((l) => l.startsWith('a=fmtp:111 '));
  assert.match(opusLine, /stereo=1/);
  assert.match(opusLine, /sprop-stereo=1/);
  assert.match(opusLine, /maxaveragebitrate=256000/);
  assert.equal(opusLine.match(/useinbandfec=/g)?.length, 1);
  assert.ok(out.endsWith('\r\n'));
});

test('Nobar Case 6: orderVideoCodecs ranks requested codec first and retains helper entries', () => {
  const sample = [
    { mimeType: 'video/VP8' },
    { mimeType: 'video/rtx', sdpFmtpLine: 'apt=96' },
    { mimeType: 'video/H264', sdpFmtpLine: 'profile-level-id=42e01f' },
    { mimeType: 'video/VP9' },
    { mimeType: 'video/H264', sdpFmtpLine: 'profile-level-id=64001f' },
    { mimeType: 'video/AV1' },
  ];
  const autoOrdered = orderVideoCodecs(sample, 'auto');
  assert.equal(autoOrdered[0].mimeType, 'video/H264');
  assert.match(autoOrdered[0].sdpFmtpLine, /64001f/);
  assert.equal(autoOrdered.length, sample.length);

  const vp9Ordered = orderVideoCodecs(sample, 'vp9');
  assert.equal(vp9Ordered[0].mimeType, 'video/VP9');

  const av1Ordered = orderVideoCodecs(sample, 'av1');
  assert.equal(av1Ordered[0].mimeType, 'video/AV1');
});

test('Nobar Case 7: getTargetBitrates boosts headroom for 60fps & applySenderTuning falls back gracefully', async () => {
  const b30 = getTargetBitrates('720p', 30);
  const b60 = getTargetBitrates('720p', 60);
  assert.ok(b60.maxKbps > b30.maxKbps);

  let calls = 0;
  let finalParams = null;
  const mockPc = {
    getSenders: () => [
      {
        track: { kind: 'video' },
        getParameters: () => ({ encodings: [{}] }),
        setParameters: async (p) => {
          calls += 1;
          if (calls === 1) throw new Error('networkPriority unsupported');
          finalParams = p;
        },
      },
    ],
  };
  await applySenderTuning(mockPc, { maxKbps: 5800, fps: 60, degradation: 'balanced' });
  assert.equal(calls, 2);
  assert.equal(finalParams.encodings[0].maxBitrate, 5_800_000);
  assert.equal(finalParams.encodings[0].maxFramerate, 60);
  assert.equal(finalParams.encodings[0].scaleResolutionDownBy, 1);
});

test('Nobar Case 8: parseNobarLink supports official platforms and blocks unsafe/DRM/unofficial URLs', () => {
  const yt = parseNobarLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s');
  assert.equal(yt.ok, true);
  assert.equal(yt.provider, 'youtube');
  assert.equal(yt.id, 'dQw4w9WgXcQ');
  assert.equal(yt.startAt, 90);
  assert.equal(yt.syncMode, 'full');

  const ytShort = parseNobarLink('youtu.be/dQw4w9WgXcQ?t=45');
  assert.equal(ytShort.ok, true);
  assert.equal(ytShort.id, 'dQw4w9WgXcQ');
  assert.equal(ytShort.startAt, 45);

  const shorts = parseNobarLink('https://youtube.com/shorts/dQw4w9WgXcQ');
  assert.equal(shorts.ok, true);
  assert.equal(shorts.isVertical, true);

  const vimeo = parseNobarLink('https://vimeo.com/76979871');
  assert.equal(vimeo.ok, true);
  assert.equal(vimeo.provider, 'vimeo');
  assert.equal(vimeo.syncMode, 'full');

  const mp4 = parseNobarLink('https://example.com/movies/our%20trip.mp4');
  assert.equal(mp4.ok, true);
  assert.equal(mp4.provider, 'direct');
  assert.equal(mp4.syncMode, 'full');

  const tt = parseNobarLink('https://www.tiktok.com/@user/video/7234567890123456789');
  assert.equal(tt.ok, true);
  assert.equal(tt.provider, 'tiktok');
  assert.equal(tt.syncMode, 'embed');
  assert.equal(tt.isVertical, true);

  const ttShort = parseNobarLink('https://vt.tiktok.com/ZSNabcdef/');
  assert.equal(ttShort.ok, false);

  const gdrive = parseNobarLink('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view');
  assert.equal(gdrive.ok, true);
  assert.equal(gdrive.provider, 'gdrive');

  const dm = parseNobarLink('https://www.dailymotion.com/video/x8abcde');
  assert.equal(dm.ok, true);
  assert.equal(dm.provider, 'dailymotion');

  // Tolak DRM, situs tidak resmi, & XSS
  assert.equal(parseNobarLink('https://www.netflix.com/watch/12345').ok, false);
  assert.equal(parseNobarLink('https://tv1.idlixplus.net/movie/test').ok, false);
  assert.equal(parseNobarLink('javascript:alert(1)').ok, false);
  assert.equal(parseNobarLink('data:text/html,<script>alert(1)</script>').ok, false);
});

test('Nobar Case 9: estimateRemoteTime clamps clock skew and shouldSeekDrift prevents micro-stutter', () => {
  const now = 100_000;
  // Normal 400ms latency saat playing
  assert.equal(estimateRemoteTime(10, true, now - 400, 1, now), 10.4);
  // Jam HP pasangan meleset 60 detik -> dibatasi max 1.5s agar tidak loncat jauh
  assert.equal(estimateRemoteTime(10, true, now - 60_000, 1, now), 11.5);
  // Jam HP pasangan lebih cepat -> tidak mundur
  assert.equal(estimateRemoteTime(10, true, now + 30_000, 1, now), 10);
  // Saat pause -> tidak ditambah lag
  assert.equal(estimateRemoteTime(10, false, now - 500, 1, now), 10);

  assert.equal(shouldSeekDrift(10.0, 11.2, 1.8), false);
  assert.equal(shouldSeekDrift(10.0, 12.1, 1.8), true);
});
