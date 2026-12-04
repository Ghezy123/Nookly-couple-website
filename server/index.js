import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { mountCouple } from './couple.js';
import { mountMemories } from './memories.js';
import { mountPetChat } from './petChat.js';
import { attachBattle } from './battle.js';
import { attachNobar } from './nobar.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' })); // foto kenangan dikirim sebagai data URL terkompres
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.get('/health', (_, res) => res.json({ ok: true }));
mountCouple(app);    // akun pasangan, mood, cerita, balasan
mountMemories(app);  // linimasa kenangan
mountPetChat(app);   // chat berdua, streak pet, quest & outfits

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html'))); }

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: corsOrigin } });
attachBattle(io);    // game battle 1v1
attachNobar(io);     // nobar WebRTC signaling

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Couple Hub server on :${PORT}`));
