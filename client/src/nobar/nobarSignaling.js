import { io } from 'socket.io-client';
import { isSupabaseConfigured, supabase } from '../supabase.js';

/**
 * Adapter signaling WebRTC untuk fitur Nobar.
 * Otomatis memakai Supabase Realtime Broadcast (tanpa menyentuh tabel/schema DB)
 * jika Supabase dikonfigurasi, atau Socket.io jika memakai server Node.js lokal.
 */
export function createNobarSignaling({ roomCode, userId, userName }) {
  const myId = String(userId || `nb_${Math.random().toString(36).slice(2, 9)}`);
  const room = String(roomCode || 'DEFAULT').trim().toUpperCase();
  const listeners = new Map();
  let destroyed = false;

  const emitLocal = (ev, data) => {
    (listeners.get(ev) || []).forEach((fn) => {
      try {
        fn(data);
      } catch (e) {
        console.error('Nobar listener error:', e);
      }
    });
  };

  const on = (ev, fn) => {
    const arr = listeners.get(ev) || [];
    arr.push(fn);
    listeners.set(ev, arr);
    return () => {
      listeners.set(ev, (listeners.get(ev) || []).filter((h) => h !== fn));
    };
  };

  if (isSupabaseConfigured && supabase) {
    const channel = supabase.channel(`nobar-${room}`, {
      config: {
        broadcast: { self: false },
        presence: { key: myId },
      },
    });

    const syncPresence = () => {
      const state = channel.presenceState();
      const members = Object.entries(state).map(([key, metas]) => ({
        id: key,
        name: metas?.[0]?.name || 'Pasangan',
      }));
      emitLocal('presence', members);
    };

    channel
      .on('presence', { event: 'sync' }, syncPresence)
      .on('presence', { event: 'leave' }, ({ key }) => {
        if (key && key !== myId) emitLocal('peer_left', { id: key });
      })
      .on('broadcast', { event: 'signal' }, ({ payload }) => {
        if (payload?.from !== myId) emitLocal('signal', payload);
      })
      .on('broadcast', { event: 'state' }, ({ payload }) => {
        if (payload?.from !== myId) emitLocal('state', payload);
      })
      .on('broadcast', { event: 'react' }, ({ payload }) => {
        emitLocal('react', payload);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && !destroyed) {
          await channel.track({ name: userName || 'Pasangan', joinedAt: Date.now() });
          emitLocal('connected', true);
        }
      });

    return {
      myId,
      on,
      sendSignal: (data) =>
        channel.send({ type: 'broadcast', event: 'signal', payload: { ...data, from: myId } }),
      sendState: (data) =>
        channel.send({ type: 'broadcast', event: 'state', payload: { ...data, from: myId } }),
      sendReact: (emote) => {
        const payload = { emote, from: myId };
        emitLocal('react', payload);
        channel.send({ type: 'broadcast', event: 'react', payload });
      },
      destroy: () => {
        destroyed = true;
        supabase.removeChannel(channel);
        listeners.clear();
      },
    };
  }

  // Fallback: Socket.io ke server lokal
  const socket = io(import.meta.env.VITE_SERVER_URL || undefined);
  socket.on('connect', () => {
    if (destroyed) return;
    socket.emit('nobar:join', { room, name: userName });
    emitLocal('connected', true);
  });
  socket.on('nobar:presence', (members) => emitLocal('presence', members));
  socket.on('nobar:peer_left', (p) => emitLocal('peer_left', p));
  socket.on('nobar:signal', (p) => emitLocal('signal', p));
  socket.on('nobar:state', (p) => emitLocal('state', p));
  socket.on('nobar:react', (p) => emitLocal('react', p));

  return {
    myId,
    on,
    sendSignal: (data) => socket.emit('nobar:signal', data),
    sendState: (data) => socket.emit('nobar:state', data),
    sendReact: (emote) => socket.emit('nobar:react', { emote }),
    destroy: () => {
      destroyed = true;
      socket.emit('nobar:leave');
      socket.disconnect();
      listeners.clear();
    },
  };
}
