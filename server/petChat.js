import { q } from './db.js';
import { auth, bad } from './common.js';
import { now } from './couple.js';

// Tanggal WIB (UTC+7) format YYYY-MM-DD dan YYYY-MM
const wibDate = (ts = now()) => {
  const d = new Date(ts + 7 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
};
const wibYesterday = (ts = now()) => wibDate(ts - 86400000);
const wibMonth = (ts = now()) => wibDate(ts).slice(0, 7);

export const QUEST_REWARDS = {
  chat: { coins: 25, growth: 20 },
  photo: { coins: 30, growth: 25 },
  mood: { coins: 20, growth: 15 },
  play: { coins: 25, growth: 20 },
  duo: { coins: 20, growth: 15 },
};

function loadOrInitPet(coupleId) {
  q.initPet.run(coupleId, now());
  const row = q.getPet.get(coupleId);
  const today = wibDate();
  const yest = wibYesterday();
  const month = wibMonth();

  let streak = row.streak_days;
  let brokenStreak = 0;
  // Jika streak terakhir bukan hari ini dan bukan kemarin, berarti streak sempat putus
  if (row.last_streak_date && row.last_streak_date !== today && row.last_streak_date !== yest && streak > 0) {
    brokenStreak = streak;
  }

  const recoverUsed = row.recover_month === month ? row.recover_used : 0;
  return {
    row,
    today,
    yest,
    month,
    brokenStreak,
    recoverUsed,
    owned: JSON.parse(row.owned_items || '[]'),
    equipped: JSON.parse(row.equipped || '{}'),
    claims: JSON.parse(row.daily_claims || '{}'),
  };
}

function shapePet(p, slot) {
  const { row, today, brokenStreak, recoverUsed, owned, equipped, claims } = p;
  const aDone = row.active_a_date === today;
  const bDone = row.active_b_date === today;
  return {
    petName: row.pet_name,
    streakDays: brokenStreak > 0 ? 0 : row.streak_days,
    brokenStreak,
    growthPoints: row.growth_points,
    level: row.level,
    coins: row.coins,
    todayActiveA: aDone,
    todayActiveB: bDone,
    mySlot: slot,
    recoverLimit: 3,
    recoverUsed,
    recoverRemaining: Math.max(0, 3 - recoverUsed),
    ownedItems: owned,
    equipped,
    todayClaims: claims[today] || {},
  };
}

function savePetState(coupleId, p, overrides = {}) {
  const r = p.row;
  const petName = overrides.petName ?? r.pet_name;
  const streakDays = overrides.streakDays ?? r.streak_days;
  const growthPoints = overrides.growthPoints ?? r.growth_points;
  const level = overrides.level ?? r.level;
  const coins = overrides.coins ?? r.coins;
  const lastStreakDate = overrides.lastStreakDate !== undefined ? overrides.lastStreakDate : r.last_streak_date;
  const activeADate = overrides.activeADate !== undefined ? overrides.activeADate : r.active_a_date;
  const activeBDate = overrides.activeBDate !== undefined ? overrides.activeBDate : r.active_b_date;
  const recoverMonth = overrides.recoverMonth ?? p.month;
  const recoverUsed = overrides.recoverUsed ?? p.recoverUsed;
  const owned = overrides.owned ?? p.owned;
  const equipped = overrides.equipped ?? p.equipped;
  const claims = overrides.claims ?? p.claims;

  q.savePet.run(
    petName,
    streakDays,
    growthPoints,
    level,
    coins,
    lastStreakDate,
    activeADate,
    activeBDate,
    recoverMonth,
    recoverUsed,
    JSON.stringify(owned),
    JSON.stringify(equipped),
    JSON.stringify(claims),
    now(),
    coupleId
  );
}

function getSlot(coupleId, userId) {
  const users = q.usersOfCouple.all(coupleId);
  return users[0]?.id === userId ? 'A' : 'B';
}

export function mountPetChat(app) {
  // ---------- Chat Berdua ----------
  app.get('/api/chat', auth, (req, res) => {
    const rows = q.chatList.all(req.user.couple_id).reverse();
    res.json({
      messages: rows.map((m) => ({
        id: m.id,
        senderId: m.sender_id,
        senderName: m.sender_name,
        body: m.body,
        msgType: m.msg_type,
        createdAt: m.created_at,
      })),
    });
  });

  app.post('/api/chat', auth, (req, res) => {
    const msgType = req.body?.msgType === 'image' ? 'image' : 'text';
    const rawBody = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!rawBody) return bad(res, 'Pesan tidak boleh kosong');
    if (msgType === 'text' && rawBody.length > 2000) return bad(res, 'Pesan maksimal 2000 karakter');
    if (msgType === 'image' && (!rawBody.startsWith('data:image/') || rawBody.length > 900000)) {
      return bad(res, 'Gambar tidak valid atau terlalu besar');
    }

    const t = now();
    const id = q.chatSend.run(req.user.couple_id, req.user.id, rawBody, msgType, t).lastInsertRowid;

    // Otomatis catat keaktifan chat hari ini untuk Couple Streak!
    const slot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    let activeA = p.row.active_a_date;
    let activeB = p.row.active_b_date;
    if (slot === 'A') activeA = p.today;
    else activeB = p.today;

    let streakDays = p.brokenStreak > 0 ? 0 : p.row.streak_days;
    let lastStreakDate = p.row.last_streak_date;
    if (activeA === p.today && activeB === p.today && lastStreakDate !== p.today) {
      streakDays += 1;
      lastStreakDate = p.today;
    }

    savePetState(req.user.couple_id, p, {
      streakDays,
      lastStreakDate,
      activeADate: activeA,
      activeBDate: activeB,
    });

    res.status(201).json({
      message: {
        id,
        senderId: req.user.id,
        senderName: req.user.name,
        body: rawBody,
        msgType,
        createdAt: t,
      },
    });
  });

  // ---------- Streak Pet, Quest & Outfits ----------
  app.get('/api/pet', auth, (req, res) => {
    const slot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    res.json({ pet: shapePet(p, slot) });
  });

  app.post('/api/pet/claim', auth, (req, res) => {
    const questId = String(req.body?.questId || '');
    const reward = QUEST_REWARDS[questId];
    if (!reward) return bad(res, 'Quest tidak valid');

    const slot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    if ((questId === 'chat' || questId === 'duo') && (p.row.active_a_date !== p.today || p.row.active_b_date !== p.today)) {
      return bad(res, 'Kalian berdua harus sama-sama chat hari ini terlebih dahulu');
    }
    const todayClaims = { ...(p.claims[p.today] || {}) };
    const claimKey = questId; // Quest bersama 2 arah (shared per couple)
    if (todayClaims[claimKey]) return bad(res, 'Quest bersama sudah diklaim hari ini');

    todayClaims[claimKey] = true;
    const nextClaims = { [p.today]: todayClaims }; // simpan hari ini agar JSON tetap ringkas

    let growth = p.row.growth_points + reward.growth;
    let level = p.row.level;
    while (growth >= 100) {
      growth -= 100;
      level += 1;
    }

    savePetState(req.user.couple_id, p, {
      coins: p.row.coins + reward.coins,
      growthPoints: growth,
      level,
      claims: nextClaims,
    });

    res.json({ pet: shapePet(loadOrInitPet(req.user.couple_id), slot) });
  });

  app.post('/api/pet/buy', auth, (req, res) => {
    const itemId = String(req.body?.itemId || '').trim();
    const price = Number(req.body?.price);
    if (!itemId || !Number.isFinite(price) || price < 0) return bad(res, 'Item tidak valid');

    const slot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    if (p.owned.includes(itemId)) return bad(res, 'Outfit sudah dimiliki');
    if (p.row.coins < price) return bad(res, 'Koin belum cukup');

    savePetState(req.user.couple_id, p, {
      coins: p.row.coins - price,
      owned: [...p.owned, itemId],
    });
    res.json({ pet: shapePet(loadOrInitPet(req.user.couple_id), slot) });
  });

  app.put('/api/pet/equip', auth, (req, res) => {
    const slotName = String(req.body?.slot || '');
    const itemId = req.body?.itemId ? String(req.body.itemId) : null;
    if (!['hat', 'face', 'body', 'hand', 'aura'].includes(slotName)) return bad(res, 'Slot tidak valid');

    const userSlot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    if (itemId && !p.owned.includes(itemId)) return bad(res, 'Outfit belum dibeli');

    const nextEquipped = { ...p.equipped, [slotName]: itemId };
    savePetState(req.user.couple_id, p, { equipped: nextEquipped });
    res.json({ pet: shapePet(loadOrInitPet(req.user.couple_id), userSlot) });
  });

  app.put('/api/pet/name', auth, (req, res) => {
    const petName = typeof req.body?.petName === 'string' ? req.body.petName.trim().slice(0, 18) : '';
    if (!petName) return bad(res, 'Nama pet wajib diisi');
    const userSlot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    savePetState(req.user.couple_id, p, { petName });
    res.json({ pet: shapePet(loadOrInitPet(req.user.couple_id), userSlot) });
  });

  app.post('/api/pet/recover', auth, (req, res) => {
    const userSlot = getSlot(req.user.couple_id, req.user.id);
    const p = loadOrInitPet(req.user.couple_id);
    if (p.brokenStreak <= 0) return bad(res, 'Streak masih aktif, tidak perlu dipulihkan');
    if (p.recoverUsed >= 3) return bad(res, 'Kuota pemulihan bulan ini sudah habis (maks 3x/bulan)');

    savePetState(req.user.couple_id, p, {
      streakDays: p.brokenStreak,
      lastStreakDate: p.yest,
      recoverMonth: p.month,
      recoverUsed: p.recoverUsed + 1,
    });
    res.json({ pet: shapePet(loadOrInitPet(req.user.couple_id), userSlot) });
  });
}
