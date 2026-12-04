// Nobar 1v1 WebRTC signaling (Socket.io) — hanya untuk mode server lokal (non-Supabase)
export function attachNobar(io) {
  const rooms = new Map(); // roomCode -> Map<socketId, { id, name }>

  const broadcastPresence = (roomCode) => {
    const members = rooms.get(roomCode);
    if (!members) return;
    io.to(roomCode).emit('nobar:presence', Array.from(members.values()));
  };

  const leaveRoom = (s) => {
    const roomCode = s.data?.nobarRoom;
    if (!roomCode) return;
    s.leave(roomCode);
    s.data.nobarRoom = null;
    const members = rooms.get(roomCode);
    if (members) {
      members.delete(s.id);
      if (members.size === 0) {
        rooms.delete(roomCode);
      } else {
        s.to(roomCode).emit('nobar:peer_left', { id: s.id });
        broadcastPresence(roomCode);
      }
    }
  };

  io.on('connection', (s) => {
    s.on('nobar:join', ({ room, name }) => {
      const roomCode = String(room || '').trim().toUpperCase();
      if (!roomCode) return;
      leaveRoom(s);
      if (!rooms.has(roomCode)) rooms.set(roomCode, new Map());
      rooms.get(roomCode).set(s.id, { id: s.id, name: String(name || 'Pasangan').slice(0, 20) });
      s.join(roomCode);
      s.data = s.data || {};
      s.data.nobarRoom = roomCode;
      broadcastPresence(roomCode);
    });

    s.on('nobar:signal', (payload) => {
      const roomCode = s.data?.nobarRoom;
      if (!roomCode) return;
      s.to(roomCode).emit('nobar:signal', { ...payload, from: s.id });
    });

    s.on('nobar:state', (payload) => {
      const roomCode = s.data?.nobarRoom;
      if (!roomCode) return;
      s.to(roomCode).emit('nobar:state', { ...payload, from: s.id });
    });

    s.on('nobar:react', (payload) => {
      const roomCode = s.data?.nobarRoom;
      if (!roomCode) return;
      io.to(roomCode).emit('nobar:react', {
        emote: String(payload?.emote || '❤️').slice(0, 4),
        from: s.id,
      });
    });

    s.on('nobar:leave', () => leaveRoom(s));
    s.on('disconnect', () => leaveRoom(s));
  });
}
