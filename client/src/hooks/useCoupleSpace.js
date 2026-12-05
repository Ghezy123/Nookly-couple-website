import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getToken, setToken } from '../api.js';
import { isSupabaseConfigured, supabase } from '../supabase.js';

// State + aksi. Polling ringan (dijeda saat Nobar aktif agar bandwidth/CPU tidak terganggu).
export function useCoupleSpace({ pausePolling = false } = {}) {
  const [status, setStatus] = useState(getToken() ? 'loading' : 'anon');
  const [info, setInfo] = useState(null);
  const [stories, setStories] = useState([]);
  const [pet, setPet] = useState(null);
  const [error, setError] = useState('');
  const [pendingRecovery, setPendingRecovery] = useState('');
  const [unreadTabs, setUnreadTabs] = useState({ home: false, chat: false, stories: false, memories: false });

  const notifyChannelRef = useRef(null);
  const prevRef = useRef({ moodAt: null, storyId: null, memId: null, chatId: null, petEq: null });

  const markUnread = useCallback((tabKey) => {
    if (!tabKey) return;
    setUnreadTabs((prev) => (prev[tabKey] ? prev : { ...prev, [tabKey]: true }));
  }, []);

  const broadcastActivity = useCallback((targetTab = 'home') => {
    notifyChannelRef.current?.send({
      type: 'broadcast',
      event: 'partner_activity',
      payload: { targetTab, senderId: info?.user?.id },
    });
  }, [info?.user?.id]);

  const refreshPet = useCallback(async () => {
    try {
      const p = await api.getPet();
      if (p?.pet) setPet(p.pet);
    } catch { /* ignore */ }
  }, []);

  const refresh = useCallback(async () => {
    try {
      // Hindari unduh ulang foto base64 memories & chat setiap polling saat mode Supabase
      // (notifikasi tab sudah dikirim instan via Supabase Realtime Broadcast).
      const pollHeavy = !isSupabaseConfigured;
      const [i, s, p, c, m] = await Promise.all([
        api.me(),
        api.stories(),
        api.getPet().catch(() => ({ pet: null })),
        pollHeavy ? api.chatList().catch(() => ({ messages: [] })) : Promise.resolve(null),
        pollHeavy ? api.memories().catch(() => ({ memories: [] })) : Promise.resolve(null),
      ]);

      const prev = prevRef.current;
      if (prev.moodAt !== null && i?.partner?.moodAt && i.partner.moodAt !== prev.moodAt) {
        markUnread('home');
      }
      const newestPartnerStory = (s.stories || []).find((st) => st.authorId !== i.user.id);
      if (prev.storyId !== null && newestPartnerStory && newestPartnerStory.id !== prev.storyId) {
        markUnread('stories');
      }
      const newestMem = m ? (m.memories || [])[0] : null;
      if (m && prev.memId !== null && newestMem && newestMem.id !== prev.memId) {
        markUnread('memories');
      }
      const lastMsg = c ? (c.messages || [])[c.messages?.length - 1] : null;
      if (c && prev.chatId !== null && lastMsg && lastMsg.id !== prev.chatId && lastMsg.senderId !== i.user.id) {
        markUnread('chat');
      }
      const eqStr = p?.pet ? JSON.stringify(p.pet.equipped) : '';
      if (prev.petEq !== null && eqStr && eqStr !== prev.petEq) {
        markUnread('home');
      }

      prevRef.current = {
        moodAt: i?.partner?.moodAt || 0,
        storyId: newestPartnerStory?.id || 0,
        memId: m ? (newestMem?.id || 0) : prev.memId,
        chatId: c ? (lastMsg?.id || 0) : prev.chatId,
        petEq: eqStr,
      };

      setInfo(i); setStories(s.stories); if (p?.pet) setPet(p.pet); setStatus('ready');
    } catch (e) {
      if (e.status === 401) { setToken(null); setStatus('anon'); } else setError(e.message);
    }
  }, [markUnread]);

  // Realtime Broadcast listener untuk menyalakan dot indikator di sidebar secara instan
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !info?.inviteCode || !info?.user?.id) return undefined;
    const ch = supabase
      .channel(`notify-${info.inviteCode}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'partner_activity' }, ({ payload }) => {
        if (!payload || payload.senderId === info.user.id) return;
        markUnread(payload.targetTab || 'home');
        refresh();
      })
      .subscribe();
    notifyChannelRef.current = ch;
    return () => {
      supabase.removeChannel(ch);
      notifyChannelRef.current = null;
    };
  }, [info?.inviteCode, info?.user?.id, markUnread, refresh]);

  useEffect(() => { if (getToken()) refresh(); }, [refresh]);
  useEffect(() => {
    if (status !== 'ready' || pausePolling) return undefined;
    const intervalMs = isSupabaseConfigured ? 20000 : 10000;
    const t = setInterval(() => { if (!document.hidden) refresh(); }, intervalMs);
    return () => clearInterval(t);
  }, [status, pausePolling, refresh]);

  const run = async (fn) => { try { setError(''); await fn(); await refresh(); return true; } catch (e) { setError(e.message); return false; } };
  const enter = async (fn) => {
    try {
      setError('');
      const r = await fn();
      setToken(r.token);
      if (r.recoveryCode) setPendingRecovery(r.recoveryCode);
      setStatus('loading');
      await refresh();
    } catch (e) {
      setError(e.message);
      setStatus('anon');
    }
  };

  const runPet = async (fn) => {
    try {
      setError('');
      const r = await fn();
      if (r?.pet) setPet(r.pet);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const actions = {
    create: (name, password) => enter(() => api.create(name, password)),
    join: (code, name, password) => enter(() => api.join(code, name, password)),
    resetPassword: (code, name, recoveryCode, newPassword) =>
      enter(() => api.resetPassword(code, name, recoveryCode, newPassword)),
    generateRecoveryCode: async () => {
      try {
        setError('');
        const r = await api.generateRecoveryCode();
        if (r?.recoveryCode) setPendingRecovery(r.recoveryCode);
        return r?.recoveryCode || null;
      } catch (e) {
        setError(e.message);
        return null;
      }
    },
    dismissRecovery: () => setPendingRecovery(''),
    logout: () => { setToken(null); setInfo(null); setStories([]); setPet(null); setPendingRecovery(''); setStatus('anon'); },
    setName: (name) => run(() => api.setName(name)),
    setPassword: (password) => run(() => api.setPassword(password)),
    setMood: async (mood) => {
      setInfo((i) => ({ ...i, user: { ...i.user, mood, moodAt: Date.now() } }));
      const ok = await run(() => api.setMood(mood));
      if (ok) broadcastActivity('home');
      return ok;
    },
    add: async (v) => {
      const ok = await run(() => api.addStory(v));
      if (ok && v?.visibility === 'shared') broadcastActivity('stories');
      return ok;
    },
    edit: (id, v) => run(() => api.editStory(id, v)),
    remove: (id) => run(() => api.delStory(id)),
    setVisibility: (id, visibility) => run(() => api.editStory(id, { visibility })),
    reply: (id, body, mood) => run(() => api.addReply(id, { body, mood })),
    delReply: (id, rid) => run(() => api.delReply(id, rid)),
    react: (id, mood) => run(() => api.react(id, mood)),
    refreshPet,
    claimQuest: (id) => runPet(() => api.claimQuest(id)),
    buyOutfit: (id, price) => runPet(() => api.buyOutfit(id, price)),
    equipOutfit: async (slot, id) => {
      const ok = await runPet(() => api.equipOutfit(slot, id));
      if (ok) broadcastActivity('home');
      return ok;
    },
    renamePet: (name) => runPet(() => api.renamePet(name)),
    recoverStreak: () => runPet(() => api.recoverStreak()),
    notifyChatSent: () => broadcastActivity('chat'),
    notifyMemoryChanged: () => broadcastActivity('memories'),
    clearUnreadTab: (tabKey) => setUnreadTabs((prev) => (prev[tabKey] ? { ...prev, [tabKey]: false } : prev)),
  };
  return { status, info, stories, pet, pendingRecovery, unreadTabs, error, setError, actions };
}
