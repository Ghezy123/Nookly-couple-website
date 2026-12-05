import { supabase } from './supabase.js';

const KEY = 'couple-token';
export const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const setToken = (t) => {
  try {
    t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const toHex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const randomCode = () => Array.from(randomBytes(6), (b) => ALPHA[b % ALPHA.length]).join('');
const randomToken = () => toHex(randomBytes(24));
const makeRecoveryCode = () => {
  const part = () => Array.from(randomBytes(4), (b) => ALPHA[b % ALPHA.length]).join('');
  return `NKLY-${part()}-${part()}`;
};
const normRecovery = (c) => String(c || '').trim().toUpperCase();

async function pbkdf2Hex(plain, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(plain), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(saltHex), iterations: 100_000, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}

async function hashPassword(plain) {
  const salt = toHex(randomBytes(16));
  const hash = await pbkdf2Hex(plain, salt);
  return `pbkdf2:${salt}:${hash}`;
}

async function verifyPassword(plain, stored) {
  if (!stored || typeof stored !== 'string') return { ok: false, legacy: false };
  if (stored.startsWith('pbkdf2:')) {
    const [, salt, target] = stored.split(':');
    if (!salt || !target) return { ok: false, legacy: false };
    const derived = await pbkdf2Hex(plain, salt);
    return { ok: derived === target, legacy: false };
  }
  return { ok: plain === stored, legacy: true };
}

async function rpc(fn, params = {}) {
  const { data, error } = await supabase.rpc(fn, params);
  if (error) {
    const msg = error.message || 'Terjadi kesalahan';
    if (msg.includes('UNAUTHORIZED:')) {
      throw Object.assign(new Error(msg.replace('UNAUTHORIZED: ', '')), { status: 401 });
    }
    throw new Error(msg);
  }
  return data;
}

function requireToken() {
  const token = getToken();
  if (!token) throw Object.assign(new Error('Belum masuk'), { status: 401 });
  return token;
}

export const supabaseApi = {
  create: async (name, password) => {
    const cleanName = String(name || '').trim().slice(0, 20);
    if (!cleanName) throw new Error('Nama wajib diisi (maks 20 karakter)');
    const cleanPassword = String(password || '').trim();
    if (!cleanPassword || cleanPassword.length < 6) {
      throw new Error('Kata sandi minimal 6 karakter');
    }

    const recoveryCode = makeRecoveryCode();
    const [passwordHash, recoveryHash] = await Promise.all([
      hashPassword(cleanPassword),
      hashPassword(recoveryCode),
    ]);
    const res = await rpc('app_auth_create', {
      p_name: cleanName,
      p_password_hash: passwordHash,
      p_invite_code: randomCode(),
      p_token: randomToken(),
      p_now: Date.now(),
      p_recovery_hash: recoveryHash,
    });
    return { ...res, recoveryCode };
  },

  join: async (code, name, password) => {
    const cleanName = String(name || '').trim().slice(0, 20);
    if (!cleanName) throw new Error('Nama wajib diisi (maks 20 karakter)');
    const cleanCode = String(code || '').trim().toUpperCase();
    const cleanPassword = String(password || '').trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      throw new Error('Kata sandi minimal 4 karakter');
    }

    const now = Date.now();
    const step1 = await rpc('app_auth_login_step1', { p_code: cleanCode, p_name: cleanName });

    if (step1.matched_user_id) {
      if (step1.locked_until && step1.locked_until > now) {
        const mins = Math.ceil((step1.locked_until - now) / 60000);
        throw new Error(`Akun dikunci sementara. Coba lagi dalam ${mins} menit.`);
      }
      let upgradeHash = null;
      if (step1.password_hash) {
        const check = await verifyPassword(cleanPassword, step1.password_hash);
        if (!check.ok) {
          const failRes = await rpc('app_auth_record_failure', { p_user_id: step1.matched_user_id, p_now: now });
          throw new Error(
            failRes.failed_attempts >= 5
              ? 'Terlalu banyak percobaan salah. Akun dikunci 15 menit.'
              : 'Kata sandi salah. Silakan periksa kembali kata sandimu.'
          );
        }
        if (check.legacy) upgradeHash = await hashPassword(cleanPassword);
      } else {
        upgradeHash = await hashPassword(cleanPassword);
      }

      return rpc('app_auth_login_step2', {
        p_couple_id: step1.couple_id,
        p_matched_user_id: step1.matched_user_id,
        p_expected_hash: step1.password_hash,
        p_name: cleanName,
        p_password_hash: upgradeHash,
        p_token: null,
        p_now: now,
      });
    }

    if (cleanPassword.length < 6) {
      throw new Error('Kata sandi akun baru minimal 6 karakter');
    }
    if (step1.user_count >= 2) {
      throw new Error('Ruang ini sudah penuh. Masukkan nama panggilan dan kata sandi akunmu yang terdaftar.');
    }

    const recoveryCode = makeRecoveryCode();
    const [newHash, recoveryHash] = await Promise.all([
      hashPassword(cleanPassword),
      hashPassword(recoveryCode),
    ]);
    const res = await rpc('app_auth_login_step2', {
      p_couple_id: step1.couple_id,
      p_matched_user_id: null,
      p_expected_hash: null,
      p_name: cleanName,
      p_password_hash: newHash,
      p_token: randomToken(),
      p_now: now,
      p_recovery_hash: recoveryHash,
    });
    return { ...res, recoveryCode };
  },

  resetPassword: async (code, name, recoveryCode, newPassword) => {
    const cleanName = String(name || '').trim().slice(0, 20);
    const cleanCode = String(code || '').trim().toUpperCase();
    const cleanRec = normRecovery(recoveryCode);
    const cleanNew = String(newPassword || '').trim();
    if (!cleanName || !cleanCode || !cleanRec || cleanNew.length < 6) {
      throw new Error('Lengkapi semua kolom (sandi baru min. 6 karakter)');
    }

    const now = Date.now();
    const step1 = await rpc('app_auth_login_step1', { p_code: cleanCode, p_name: cleanName });
    if (!step1.matched_user_id) throw new Error('Akun tidak ditemukan di ruang ini');
    if (step1.locked_until && step1.locked_until > now) {
      const mins = Math.ceil((step1.locked_until - now) / 60000);
      throw new Error(`Akun dikunci sementara. Coba lagi dalam ${mins} menit.`);
    }
    if (!step1.recovery_hash) {
      throw new Error('Akun ini belum memiliki kode pemulihan. Buat di Pengaturan saat login.');
    }

    const recCheck = await verifyPassword(cleanRec, step1.recovery_hash);
    if (!recCheck.ok) {
      const failRes = await rpc('app_auth_record_failure', { p_user_id: step1.matched_user_id, p_now: now });
      throw new Error(
        failRes.failed_attempts >= 5
          ? 'Terlalu banyak percobaan salah. Akun dikunci 15 menit.'
          : 'Kode pemulihan salah.'
      );
    }

    const nextRecovery = makeRecoveryCode();
    const [newPassHash, nextRecHash] = await Promise.all([
      hashPassword(cleanNew),
      hashPassword(nextRecovery),
    ]);
    const res = await rpc('app_auth_reset_password', {
      p_couple_id: step1.couple_id,
      p_user_id: step1.matched_user_id,
      p_expected_recovery_hash: step1.recovery_hash,
      p_new_password_hash: newPassHash,
      p_new_token: randomToken(),
      p_new_recovery_hash: nextRecHash,
      p_now: now,
    });
    return { ...res, recoveryCode: nextRecovery };
  },

  generateRecoveryCode: async () => {
    const recoveryCode = makeRecoveryCode();
    const recoveryHash = await hashPassword(recoveryCode);
    await rpc('app_user_set_recovery', { p_token: requireToken(), p_recovery_hash: recoveryHash });
    return { recoveryCode };
  },

  me: async () => rpc('app_me', { p_token: requireToken() }),

  setMood: async (mood) =>
    rpc('app_set_mood', { p_token: requireToken(), p_mood: mood, p_now: Date.now() }),

  setName: async (name) => {
    const cleanName = String(name || '').trim().slice(0, 20);
    if (!cleanName) throw new Error('Nama wajib diisi (maks 20 karakter)');
    return rpc('app_set_name', { p_token: requireToken(), p_name: cleanName });
  },

  setPassword: async (password) => {
    const cleanPassword = String(password || '').trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      throw new Error('Kata sandi minimal 4 karakter');
    }
    const passwordHash = await hashPassword(cleanPassword);
    return rpc('app_set_password', { p_token: requireToken(), p_password_hash: passwordHash });
  },

  stories: async () => rpc('app_stories', { p_token: requireToken() }),

  addStory: async ({ body, category, mood, visibility = 'private' }) => {
    const cleanBody = String(body || '').trim();
    if (!cleanBody) throw new Error('Cerita tidak boleh kosong');
    return rpc('app_add_story', {
      p_token: requireToken(),
      p_body: cleanBody,
      p_category: category || null,
      p_mood: mood || null,
      p_visibility: visibility,
      p_now: Date.now(),
    });
  },

  editStory: async (id, patch) =>
    rpc('app_edit_story', {
      p_token: requireToken(),
      p_id: Number(id),
      p_patch: patch || {},
      p_now: Date.now(),
    }),

  delStory: async (id) =>
    rpc('app_del_story', { p_token: requireToken(), p_id: Number(id) }),

  addReply: async (storyId, { body, mood }) => {
    const cleanBody = String(body || '').trim();
    if (!cleanBody) throw new Error('Balasan tidak boleh kosong');
    return rpc('app_add_reply', {
      p_token: requireToken(),
      p_story_id: Number(storyId),
      p_body: cleanBody,
      p_mood: mood || null,
      p_now: Date.now(),
    });
  },

  delReply: async (_storyId, replyId) =>
    rpc('app_del_reply', { p_token: requireToken(), p_reply_id: Number(replyId) }),

  react: async (storyId, mood) =>
    rpc('app_react', { p_token: requireToken(), p_story_id: Number(storyId), p_mood: mood || null }),

  memories: async () => rpc('app_memories', { p_token: requireToken() }),

  addMemory: async (input) =>
    rpc('app_add_memory', {
      p_token: requireToken(),
      p_event_date: input.eventDate,
      p_title: input.title,
      p_description: input.description || '',
      p_category: input.category || 'other',
      p_images: input.images || [],
      p_visibility: input.visibility || 'private',
      p_now: Date.now(),
    }),

  editMemory: async (id, patch) =>
    rpc('app_edit_memory', {
      p_token: requireToken(),
      p_id: Number(id),
      p_patch: patch || {},
      p_now: Date.now(),
    }),

  delMemory: async (id) =>
    rpc('app_del_memory', { p_token: requireToken(), p_id: Number(id) }),

  getScrapbook: async () => {
    try {
      return await rpc('app_get_scrapbook', { p_token: requireToken() });
    } catch (e) {
      if (e.status === 401) throw e;
      return { state: null };
    }
  },

  saveScrapbook: async (state) =>
    rpc('app_save_scrapbook', { p_token: requireToken(), p_state: state, p_now: Date.now() }),

  chatList: async () => rpc('app_chat_list', { p_token: requireToken() }),

  chatSend: async (body, msgType = 'text') =>
    rpc('app_chat_send', {
      p_token: requireToken(),
      p_body: body,
      p_msg_type: msgType,
      p_now: Date.now(),
    }),

  getPet: async () => rpc('app_pet_get', { p_token: requireToken(), p_now: Date.now() }),

  claimQuest: async (questId) =>
    rpc('app_pet_claim_quest', { p_token: requireToken(), p_quest_id: questId, p_now: Date.now() }),

  buyOutfit: async (itemId, price) =>
    rpc('app_pet_buy_item', {
      p_token: requireToken(),
      p_item_id: itemId,
      p_price: Number(price),
      p_now: Date.now(),
    }),

  equipOutfit: async (slot, itemId) =>
    rpc('app_pet_equip', {
      p_token: requireToken(),
      p_slot: slot,
      p_item_id: itemId || null,
      p_now: Date.now(),
    }),

  renamePet: async (petName) =>
    rpc('app_pet_rename', { p_token: requireToken(), p_pet_name: petName, p_now: Date.now() }),

  recoverStreak: async () =>
    rpc('app_pet_recover_streak', { p_token: requireToken(), p_now: Date.now() }),
};
