import test from 'node:test';
import assert from 'node:assert/strict';
import { attachNobar } from './nobar.js';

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
