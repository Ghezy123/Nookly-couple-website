import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nookly-petchat-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');

const { db } = await import('./db.js');
const { mountCouple } = await import('./couple.js');
const { mountPetChat } = await import('./petChat.js');
const { OUTFITS, OUTFIT_MAP, STYLE_GROUPS } = await import('../client/src/pet/outfitsCatalog.js');

const app = express();
app.use(express.json());
mountCouple(app);
mountPetChat(app);

function api(method, urlPath, { token, body, ip = '10.0.1.1' } = {}) {
  return new Promise((resolve) => {
    const headers = { 'content-type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token}`;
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
      _body: true,
      on() { return this; },
      once() { return this; },
      emit() { return false; },
      removeListener() { return this; },
      get(n) { return headers[n.toLowerCase()]; },
    };
    const resHeaders = {};
    const res = {
      statusCode: 200,
      headersSent: false,
      locals: {},
      status(c) { this.statusCode = c; return this; },
      set(obj, val) {
        if (typeof obj === 'string') resHeaders[obj.toLowerCase()] = val;
        else Object.entries(obj || {}).forEach(([k, v]) => { resHeaders[k.toLowerCase()] = v; });
        return this;
      },
      setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
      getHeader(k) { return resHeaders[k.toLowerCase()]; },
      removeHeader(k) { delete resHeaders[k.toLowerCase()]; },
      json(d) { this.headersSent = true; resolve({ status: this.statusCode, data: d }); return this; },
      sendStatus(c) { this.statusCode = c; this.headersSent = true; resolve({ status: c, data: {} }); return this; },
      send(d) { this.headersSent = true; resolve({ status: this.statusCode, data: d }); return this; },
    };
    app.handle(req, res, () => resolve({ status: 404, data: {} }));
  });
}

test.after(() => {
  try { db.close(); } catch { /* ignore */ }
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
});

test('Outfit Catalog has 1000+ unique items and preserves legacy IDs', () => {
  assert.ok(OUTFITS.length >= 1000, `Expected 1000+ outfits, got ${OUTFITS.length}`);
  assert.equal(STYLE_GROUPS.length, 144);
  assert.equal(OUTFITS.length, 1440);
  const ids = new Set(OUTFITS.map((o) => o.id));
  assert.equal(ids.size, OUTFITS.length);
  for (const legacyId of [
    'hat_beanie_rose',
    'hat_hair_spiky_amber',
    'face_shades_sky',
    'body_kimono_violet',
    'hand_lightsaber_mint',
    'aura_bluefire_sky',
  ]) {
    assert.ok(OUTFIT_MAP.has(legacyId), `Missing legacy outfit ID: ${legacyId}`);
  }
  assert.equal(OUTFITS[0].id, 'hat_beanie_rose');
  assert.equal(OUTFITS[0].price, 40);
});

test('Chat Streak, Quest Claims, Outfits Buy/Equip & 3x/Month Streak Recovery', async () => {
  const c = await api('POST', '/api/auth/create', { body: { name: 'Ghezy', password: 'password1' } });
  const tokenA = c.data.token;
  const code = c.data.inviteCode;
  const j = await api('POST', '/api/auth/join', { body: { code, name: 'Anna', password: 'password2' } });
  const tokenB = j.data.token;

  // 1. User A chats -> todayActiveA=true, streakDays still 0 (waiting for B)
  await api('POST', '/api/chat', { token: tokenA, body: { body: 'Halo sayang!' } });
  let petA = (await api('GET', '/api/pet', { token: tokenA })).data.pet;
  assert.equal(petA.todayActiveA, true);
  assert.equal(petA.todayActiveB, false);
  assert.equal(petA.streakDays, 0);

  // 2. User B chats -> both chatted today -> streakDays becomes 1!
  await api('POST', '/api/chat', { token: tokenB, body: { body: 'Halo juga!' } });
  petA = (await api('GET', '/api/pet', { token: tokenA })).data.pet;
  assert.equal(petA.todayActiveA, true);
  assert.equal(petA.todayActiveB, true);
  assert.equal(petA.streakDays, 1);

  // 3. Chatting again same day does NOT increment streak twice
  await api('POST', '/api/chat', { token: tokenA, body: { body: 'Lagi apa?' } });
  petA = (await api('GET', '/api/pet', { token: tokenA })).data.pet;
  assert.equal(petA.streakDays, 1);

  // 4. Claim shared 2-way quest awards coins & EXP to joint account; partner duplicate claim blocked!
  const claim1 = await api('POST', '/api/pet/claim', { token: tokenA, body: { questId: 'chat' } });
  assert.equal(claim1.status, 200);
  assert.equal(claim1.data.pet.coins, 75); // 50 initial + 25
  assert.equal(claim1.data.pet.growthPoints, 20);

  const claimDup = await api('POST', '/api/pet/claim', { token: tokenB, body: { questId: 'chat' } });
  assert.equal(claimDup.status, 400);

  // 5. Buy & equip outfit
  const item = OUTFITS[0]; // price 40
  const buy = await api('POST', '/api/pet/buy', { token: tokenA, body: { itemId: item.id, price: item.price } });
  assert.equal(buy.status, 200);
  assert.ok(buy.data.pet.ownedItems.includes(item.id));

  const eq = await api('PUT', '/api/pet/equip', { token: tokenA, body: { slot: item.slot, itemId: item.id } });
  assert.equal(eq.status, 200);
  assert.equal(eq.data.pet.equipped[item.slot], item.id);

  // 6. Simulate broken streak 3 times in a month -> 4th attempt MUST fail!
  for (let i = 1; i <= 3; i++) {
    db.prepare("UPDATE couple_pets SET streak_days = 15, last_streak_date = '2020-01-01'").run();
    const rec = await api('POST', '/api/pet/recover', { token: tokenA });
    assert.equal(rec.status, 200);
    assert.equal(rec.data.pet.recoverUsed, i);
    assert.equal(rec.data.pet.recoverRemaining, 3 - i);
  }
  db.prepare("UPDATE couple_pets SET streak_days = 15, last_streak_date = '2020-01-01'").run();
  const rec4 = await api('POST', '/api/pet/recover', { token: tokenA });
  assert.equal(rec4.status, 400);
});
