import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nookly-sec-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');

const { db } = await import('./db.js');
const { hashPassword, verifyPassword, mountCouple } = await import('./couple.js');

const app = express();
app.use(express.json());
mountCouple(app);

function api(method, urlPath, { token, body, ip = '10.0.2.1' } = {}) {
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

test('Security Case 1: scrypt hashing never stores plaintext and produces unique salts', () => {
  const h1 = hashPassword('rahasia123');
  const h2 = hashPassword('rahasia123');
  assert.ok(h1.startsWith('scrypt:'));
  assert.notEqual(h1, h2);
  assert.equal(h1.includes('rahasia123'), false);
});

test('Security Case 2: verifyPassword accepts valid password and rejects wrong password', () => {
  const stored = hashPassword('kopi-susu-2026');
  assert.deepEqual(verifyPassword('kopi-susu-2026', stored), { ok: true, legacy: false });
  assert.deepEqual(verifyPassword('salah-password', stored), { ok: false, legacy: false });
});

test('Security Case 3: legacy plaintext password verifies and flags legacy=true for auto-upgrade', () => {
  assert.deepEqual(verifyPassword('oldpass', 'oldpass'), { ok: true, legacy: true });
  assert.deepEqual(verifyPassword('wrong', 'oldpass'), { ok: false, legacy: true });
});

test('Security Case 4: Recovery code reset rotates token and invalidates old recovery code', async () => {
  const c = await api('POST', '/api/auth/create', { body: { name: 'Ghezy', password: 'StrongPass1!' }, ip: '10.0.2.2' });
  assert.equal(c.status, 201);
  assert.ok(c.data.recoveryCode.startsWith('NKLY-'));
  const oldToken = c.data.token;
  const oldRecovery = c.data.recoveryCode;
  const code = c.data.inviteCode;

  // Salah recovery code ditolak
  const badReset = await api('POST', '/api/auth/reset-password', {
    body: { code, name: 'Ghezy', recoveryCode: 'NKLY-0000-0000', newPassword: 'NewPass2!' },
    ip: '10.0.2.3',
  });
  assert.equal(badReset.status, 401);

  // Recovery code benar -> reset berhasil, token lama langsung hangus, kode pemulihan baru terbit
  const okReset = await api('POST', '/api/auth/reset-password', {
    body: { code, name: 'Ghezy', recoveryCode: oldRecovery, newPassword: 'NewPass2!' },
    ip: '10.0.2.4',
  });
  assert.equal(okReset.status, 200);
  assert.notEqual(okReset.data.token, oldToken);
  assert.notEqual(okReset.data.recoveryCode, oldRecovery);

  // Token lama tidak bisa dipakai lagi (401)
  assert.equal((await api('GET', '/api/me', { token: oldToken })).status, 401);
  // Token baru valid (200)
  assert.equal((await api('GET', '/api/me', { token: okReset.data.token })).status, 200);

  // Kode pemulihan lama tidak bisa dipakai ulang
  const reuse = await api('POST', '/api/auth/reset-password', {
    body: { code, name: 'Ghezy', recoveryCode: oldRecovery, newPassword: 'HackedPass!' },
    ip: '10.0.2.5',
  });
  assert.equal(reuse.status, 401);
});

test('Security Case 5: Account locks for 15 minutes after 5 failed password attempts', async () => {
  const c = await api('POST', '/api/auth/create', { body: { name: 'Anna', password: 'CorrectPass!' }, ip: '10.0.2.6' });
  const code = c.data.inviteCode;

  for (let i = 1; i <= 5; i++) {
    const fail = await api('POST', '/api/auth/join', {
      body: { code, name: 'Anna', password: 'WrongPassword' },
      ip: `10.0.2.${10 + i}`,
    });
    assert.equal(fail.status, 401);
  }

  // Percobaan ke-6 bahkan dengan password BENAR harus terkunci (429)!
  const locked = await api('POST', '/api/auth/join', {
    body: { code, name: 'Anna', password: 'CorrectPass!' },
    ip: '10.0.2.20',
  });
  assert.equal(locked.status, 429);
});
