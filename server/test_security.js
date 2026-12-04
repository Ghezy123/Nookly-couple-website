import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from './couple.js';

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
