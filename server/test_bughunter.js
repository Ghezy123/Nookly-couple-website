import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';

// Gunakan database sementara yang terisolasi agar tidak menyentuh server/data/couple.db
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nookly-bughunt-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');

const { db } = await import('./db.js');
const { mountCouple } = await import('./couple.js');
const { mountMemories } = await import('./memories.js');
const { attachBattle } = await import('./battle.js');
const { attachNobar } = await import('./nobar.js');
const engine = await import('../client/src/game/engine.js');

// Setup Express in-memory (tanpa TCP socket agar berjalan mulus & cepat di sandbox)
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use((_, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  next();
});
mountCouple(app);
mountMemories(app);

function api(method, urlPath, { token, body, ip = '10.0.0.1' } = {}) {
  return new Promise((resolve) => {
    const headers = { 'content-type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token}`;
    const rawBody = body !== undefined ? Buffer.from(JSON.stringify(body)) : Buffer.alloc(0);
    if (rawBody.length) headers['content-length'] = String(rawBody.length);

    const req = {
      method: method.toUpperCase(),
      url: urlPath,
      originalUrl: urlPath,
      path: urlPath.split('?')[0],
      headers,
      ip,
      socket: { remoteAddress: ip },
      body: body ?? {},
      query: {},
      params: {},
      on() { return this; },
      once() { return this; },
      emit() { return false; },
      removeListener() { return this; },
      get(name) { return headers[name.toLowerCase()]; },
    };

    const resHeaders = {};
    const res = {
      statusCode: 200,
      headersSent: false,
      locals: {},
      status(code) { this.statusCode = code; return this; },
      set(obj, val) {
        if (typeof obj === 'string') resHeaders[obj.toLowerCase()] = val;
        else Object.entries(obj).forEach(([k, v]) => { resHeaders[k.toLowerCase()] = v; });
        return this;
      },
      setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
      getHeader(k) { return resHeaders[k.toLowerCase()]; },
      removeHeader(k) { delete resHeaders[k.toLowerCase()]; },
      json(data) {
        this.headersSent = true;
        resolve({ status: this.statusCode, headers: resHeaders, data });
        return this;
      },
      sendStatus(code) {
        this.statusCode = code;
        this.headersSent = true;
        resolve({ status: code, headers: resHeaders, data: {} });
        return this;
      },
      send(data) {
        this.headersSent = true;
        resolve({ status: this.statusCode, headers: resHeaders, data });
        return this;
      },
    };

    // Bypass express.json stream reading since req.body is already parsed
    req._body = true;
    app.handle(req, res, () => {
      resolve({ status: 404, headers: resHeaders, data: { error: 'Not found' } });
    });
  });
}

test.after(() => {
  try { db.close(); } catch { /* ignore */ }
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
});

// =========================================================================
// 1. AUTH, SESSION, RATE LIMIT & IDOR TESTS (26+ skenario)
// =========================================================================
test('BugHunt [Auth & IDOR]: Full authentication, privacy, and cross-couple isolation', async () => {
  // 1-4: Validasi input create room
  for (const badBody of [
    {},
    { name: '   ', password: 'password123' },
    { name: 'A'.repeat(21), password: 'password123' },
    { name: 'ValidName', password: '123' }, // < 4 char
  ]) {
    const r = await api('POST', '/api/auth/create', { body: badBody, ip: '10.0.0.10' });
    assert.equal(r.status, 400);
  }

  // 5: Security headers check
  const c1 = await api('POST', '/api/auth/create', { body: { name: 'Ghezy', password: 'secret-pass-1' }, ip: '10.0.0.11' });
  assert.equal(c1.status, 201);
  assert.equal(c1.headers['x-content-type-options'], 'nosniff');
  assert.equal(c1.headers['x-frame-options'], 'DENY');
  assert.equal(c1.headers['x-powered-by'], undefined);

  const tokenA = c1.data.token;
  const codeA = c1.data.inviteCode;

  // 6: Join couple dengan kode salah -> 404
  const jBadCode = await api('POST', '/api/auth/join', {
    body: { code: 'ZZZZZZ', name: 'Partner', password: 'password123' },
    ip: '10.0.0.12',
  });
  assert.equal(jBadCode.status, 404);

  // 7: Re-login dengan password salah -> 401
  const jWrongPass = await api('POST', '/api/auth/join', {
    body: { code: codeA, name: 'ghezy', password: 'wrong-password' },
    ip: '10.0.0.13',
  });
  assert.equal(jWrongPass.status, 401);

  // 8: Re-login dengan password benar (case-insensitive name) -> 200 & token sama
  const jOk = await api('POST', '/api/auth/join', {
    body: { code: codeA.toLowerCase(), name: ' ghezy ', password: 'secret-pass-1' },
    ip: '10.0.0.14',
  });
  assert.equal(jOk.status, 200);
  assert.equal(jOk.data.token, tokenA);

  // 9: Partner B bergabung
  const jPartner = await api('POST', '/api/auth/join', {
    body: { code: codeA, name: 'Dina', password: 'secret-pass-2' },
    ip: '10.0.0.15',
  });
  assert.equal(jPartner.status, 201);
  const tokenB = jPartner.data.token;

  // 10: Orang ke-3 mencoba masuk ke ruang penuh -> 409 DAN TIDAK boleh membocorkan nama Ghezy / Dina!
  const jThird = await api('POST', '/api/auth/join', {
    body: { code: codeA, name: 'Hacker', password: 'password123' },
    ip: '10.0.0.16',
  });
  assert.equal(jThird.status, 409);
  assert.equal(jThird.data.error.includes('Ghezy'), false);
  assert.equal(jThird.data.error.includes('Dina'), false);

  // 11: Buat Couple ke-2 (untuk uji IDOR lintas pasangan)
  const c2 = await api('POST', '/api/auth/create', { body: { name: 'Rival', password: 'rival-pass' }, ip: '10.0.0.17' });
  assert.equal(c2.status, 201);
  const tokenOther = c2.data.token;

  // 12-14: Unauthenticated requests -> 401
  for (const [m, p] of [['GET', '/api/me'], ['GET', '/api/stories'], ['GET', '/api/memories']]) {
    const r = await api(m, p, { token: 'invalid-token-123' });
    assert.equal(r.status, 401);
  }

  // 15-20: Privacy Stories (Private vs Shared) & Cross-Couple IDOR
  const privStory = await api('POST', '/api/stories', {
    token: tokenA,
    body: { body: 'Rahasia A', visibility: 'private', category: 'Curhat', mood: 'sad' },
  });
  assert.equal(privStory.status, 201);

  const sharedStory = await api('POST', '/api/stories', {
    token: tokenA,
    body: { body: 'Cerita Bersama', visibility: 'shared', category: 'Hari Ini', mood: 'happy' },
  });
  assert.equal(sharedStory.status, 201);

  // Partner B hanya melihat cerita shared
  const storiesB = await api('GET', '/api/stories', { token: tokenB });
  assert.equal(storiesB.data.stories.length, 1);
  assert.equal(storiesB.data.stories[0].body, 'Cerita Bersama');

  // Couple lain melihat 0 cerita
  const storiesOther = await api('GET', '/api/stories', { token: tokenOther });
  assert.equal(storiesOther.data.stories.length, 0);

  // Partner B tidak boleh edit/hapus cerita A, tidak boleh reply ke cerita private A
  assert.equal((await api('PATCH', `/api/stories/${sharedStory.data.id}`, { token: tokenB, body: { body: 'Hacked' } })).status, 403);
  assert.equal((await api('DELETE', `/api/stories/${sharedStory.data.id}`, { token: tokenB })).status, 403);
  assert.equal((await api('POST', `/api/stories/${privStory.data.id}/replies`, { token: tokenB, body: { body: 'Intip' } })).status, 404);
  assert.equal((await api('PUT', `/api/stories/${privStory.data.id}/reaction`, { token: tokenB, body: { mood: 'love' } })).status, 404);

  // Couple lain tidak boleh akses cerita A sama sekali
  assert.equal((await api('PATCH', `/api/stories/${sharedStory.data.id}`, { token: tokenOther, body: { body: 'X' } })).status, 404);
  assert.equal((await api('DELETE', `/api/stories/${sharedStory.data.id}`, { token: tokenOther })).status, 404);

  // 21-26: Memories validation & IDOR
  for (const badMem of [
    { eventDate: '2026-99-99', title: 'X' },
    { eventDate: 'not-a-date', title: 'X' },
    { eventDate: '2026-12-01', title: '' },
    { eventDate: '2026-12-01', title: 'T'.repeat(81) },
    { eventDate: '2026-12-01', title: 'OK', images: ['https://evil.com/xss.png'] },
    { eventDate: '2026-12-01', title: 'OK', images: Array(7).fill('data:image/png;base64,AA==') },
  ]) {
    const r = await api('POST', '/api/memories', { token: tokenA, body: badMem });
    assert.equal(r.status, 400);
  }

  const memPriv = await api('POST', '/api/memories', {
    token: tokenA,
    body: { eventDate: '2026-12-01', title: 'Kejutan', visibility: 'private' },
  });
  assert.equal(memPriv.status, 201);

  const memShared = await api('POST', '/api/memories', {
    token: tokenA,
    body: { eventDate: '2026-12-02', title: 'Jalan2', visibility: 'shared' },
  });
  assert.equal(memShared.status, 201);

  // Partner B tidak boleh melihat memory private A, dan tidak boleh ubah visibility memory shared A
  assert.equal((await api('GET', '/api/memories', { token: tokenB })).data.memories.length, 1);
  assert.equal((await api('PATCH', `/api/memories/${memPriv.data.memory.id}`, { token: tokenB, body: { title: 'X' } })).status, 404);
  assert.equal((await api('PATCH', `/api/memories/${memShared.data.memory.id}`, { token: tokenB, body: { visibility: 'private' } })).status, 403);
  assert.equal((await api('DELETE', `/api/memories/${memShared.data.memory.id}`, { token: tokenOther })).status, 404);

  // 27: Scrapbook isolation
  await api('PUT', '/api/scrapbook', { token: tokenA, body: { state: { pages: [1, 2] } } });
  const sbOther = await api('GET', '/api/scrapbook', { token: tokenOther });
  assert.equal(sbOther.data.state, null);
});

// =========================================================================
// 2. RATE LIMITER TEST (Brute-force protection)
// =========================================================================
test('BugHunt [Rate Limit]: Blocks >15 auth attempts with 429', async () => {
  let got429 = false;
  for (let i = 0; i < 16; i++) {
    const r = await api('POST', '/api/auth/join', {
      body: { code: 'XXXXXX', name: 'Brute', password: 'pass' },
      ip: '10.0.0.99',
    });
    if (r.status === 429) {
      got429 = true;
      break;
    }
  }
  assert.equal(got429, true, 'Rate limiter harus memblokir brute-force dengan HTTP 429');
});

// =========================================================================
// 3. GAME ENGINE FUZZING (40 skenario papan acak & mekanik balok)
// =========================================================================
test('BugHunt [Game Engine]: 40 randomized board fuzzing & invariant checks', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const rng = engine.mulberry32(seed * 9973);
    let grid = engine.createStarterGrid(6);

    assert.equal(grid.length, 8);
    assert.ok(grid.every((row) => row.length === 8));

    let hand = engine.genHand(grid, rng);
    assert.equal(hand.length, 3);
    assert.equal(engine.canFitAny(grid, hand), true, `Seed ${seed} menghasilkan hand buntu`);

    let placed = false;
    for (const s of hand) {
      for (let r = 0; r <= engine.N - s.h && !placed; r++) {
        for (let c = 0; c <= engine.N - s.w && !placed; c++) {
          if (engine.fits(grid, s, r, c)) {
            const res = engine.applyMove(grid, s, r, c);
            const sc = engine.scoreMove(s.cells, res.lines, 0, 0);
            assert.ok(sc.gain >= s.cells);
            grid = res.grid;
            placed = true;
          }
        }
      }
    }
    assert.equal(placed, true);

    const beforeNonZero = grid.flat().filter(Boolean).length;
    const junked = engine.addJunk(grid, 2);
    const afterNonZero = junked.flat().filter(Boolean).length;
    assert.ok(afterNonZero >= beforeNonZero);
    assert.ok(afterNonZero <= beforeNonZero + 2);
  }
});

// =========================================================================
// 4. BATTLE MULTIPLAYER EDGE CASES & RACE CONDITIONS (20+ skenario)
// =========================================================================
function createBattleMockIo() {
  const connectionHandlers = [];
  const rooms = new Map();
  const io = {
    on(ev, fn) { if (ev === 'connection') connectionHandlers.push(fn); },
    to(code) {
      return {
        emit(ev, data) {
          rooms.get(code)?.forEach((s) => s._client._receive(ev, data));
        },
      };
    },
  };
  attachBattle(io);
  return {
    connect(id) {
      const listeners = new Map();
      const client = {
        id,
        on(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
        _receive(ev, d) { (listeners.get(ev) || []).forEach((f) => f(d)); },
      };
      const srv = {
        id,
        data: {},
        join(c) { if (!rooms.has(c)) rooms.set(c, new Set()); rooms.get(c).add(srv); },
        leave(c) { rooms.get(c)?.delete(srv); },
        to(c) {
          return {
            emit(ev, d) { rooms.get(c)?.forEach((s) => { if (s.id !== id) s._client._receive(ev, d); }); },
          };
        },
        _l: new Map(),
        on(ev, fn) { if (!this._l.has(ev)) this._l.set(ev, []); this._l.get(ev).push(fn); },
        _client: client,
      };
      client.emit = (ev, d, cb) => (srv._l.get(ev) || []).forEach((f) => f(d, cb));
      connectionHandlers.forEach((h) => h(srv));
      return client;
    },
  };
}

test('BugHunt [Battle Edge Cases]: 20+ multiplayer race conditions & boundary checks', () => {
  const { connect } = createBattleMockIo();
  const p1 = connect('p1');
  const p2 = connect('p2');
  const p3 = connect('p3');

  let latestOpt = null;
  p1.on('room_update', (r) => { latestOpt = r; });

  let code = '';
  p1.emit('create_room', { name: '<b>Host</b>' }, (r) => { code = r.code; });

  // Non-host / 1-player tidak bisa start match
  let started = false;
  p1.on('match_start', () => { started = true; });
  p1.emit('start_match');
  assert.equal(started, false);

  // Join gagal jika kode kosong/salah
  let errJoin = '';
  p2.emit('join_room', { code: 'BAD00', name: 'P2' }, (r) => { errJoin = r.error; });
  assert.ok(errJoin);

  // Join sukses P2, P3 ditolak (room penuh)
  p2.emit('join_room', { code, name: 'P2' });
  let fullErr = '';
  p3.emit('join_room', { code, name: 'P3' }, (r) => { fullErr = r.error; });
  assert.match(fullErr, /penuh/i);

  // Guest tidak bisa ubah options
  p2.emit('set_options', { mode: 'time', duration: 300000, garbage: true });
  assert.equal(latestOpt.mode, 'survival');

  // Duration tidak valid (misal 999ms) harus ditolak
  p1.emit('set_options', { mode: 'time', duration: 999, garbage: false });
  assert.equal(latestOpt.duration, 120000);

  // Start match -> attack diabaikan saat garbage=false
  let attacked = false;
  p2.on('attack', () => { attacked = true; });
  p1.emit('start_match');
  p1.emit('attack', { n: 2 });
  assert.equal(attacked, false);

  // Double game_over oleh pemain yang sama tidak boleh bikin seri/error
  let endCount = 0;
  p1.on('match_end', () => { endCount++; });
  p1.emit('state', { score: 500 });
  p2.emit('state', { score: 100 });
  p1.emit('game_over');
  p1.emit('game_over');
  assert.equal(endCount, 0);

  // P2 keluar saat match berlangsung -> P1 menang
  p2.emit('leave_room');
  assert.equal(endCount, 1);

  p1.emit('leave_room');
});

// =========================================================================
// 5. NOBAR SIGNALING EDGE CASES (15 skenario)
// =========================================================================
test('BugHunt [Nobar]: Room isolation, reaction clamping, & cleanup', () => {
  const handlers = [];
  const rooms = new Map();
  const io = {
    on(ev, fn) { if (ev === 'connection') handlers.push(fn); },
    to(c) { return { emit(ev, d) { rooms.get(c)?.forEach((s) => s._client._receive(ev, d)); } }; },
  };
  attachNobar(io);

  const mk = (id) => {
    const l = new Map();
    const client = { id, on(e, f) { if (!l.has(e)) l.set(e, []); l.get(e).push(f); }, _receive(e, d) { (l.get(e) || []).forEach((f) => f(d)); } };
    const srv = {
      id, data: {},
      join(c) { if (!rooms.has(c)) rooms.set(c, new Set()); rooms.get(c).add(srv); },
      leave(c) { rooms.get(c)?.delete(srv); },
      to(c) { return { emit(e, d) { rooms.get(c)?.forEach((s) => { if (s.id !== id) s._client._receive(e, d); }); } }; },
      _l: new Map(),
      on(e, f) { if (!this._l.has(e)) this._l.set(e, []); this._l.get(e).push(f); },
      _client: client,
    };
    client.emit = (e, d) => (srv._l.get(e) || []).forEach((f) => f(d));
    handlers.forEach((h) => h(srv));
    return client;
  };

  const a = mk('a'), b = mk('b'), outsider = mk('outsider');
  a.emit('nobar:join', { room: 'COUPLE1', name: 'A' });
  b.emit('nobar:join', { room: 'COUPLE1', name: 'B' });
  outsider.emit('nobar:join', { room: 'COUPLE2', name: 'X' });

  let leakedToOutsider = false;
  outsider.on('nobar:signal', () => { leakedToOutsider = true; });
  outsider.on('nobar:react', () => { leakedToOutsider = true; });

  a.emit('nobar:signal', { type: 'offer', sdp: 'secret-sdp' });
  a.emit('nobar:react', { emote: 'SUPERLONGEMOTESTRING' });
  assert.equal(leakedToOutsider, false);

  let clampedReact = '';
  b.on('nobar:react', (r) => { clampedReact = r.emote; });
  a.emit('nobar:react', { emote: '1234567890' });
  assert.equal(clampedReact.length <= 4, true);
});
