import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Gamepad2, Images, MessageCircleHeart, Shirt, Sparkles } from 'lucide-react';
import DuoMoodWidget from '../components/DuoMoodWidget.jsx';
import InviteCard from '../shell/InviteCard.jsx';
import InteractivePet, { getPetStage } from '../pet/InteractivePet.jsx';

const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam'; };
const SHORTCUTS = [
  ['stories', 'Cerita', 'Curhat atau bagikan unek-unek', MessageCircleHeart],
  ['memories', 'Kenangan', 'Simpan momen kecil berdua', Images],
  ['game', 'Main bareng', 'Battle blok 1v1 atau solo', Gamepad2],
];
const TIPS = [
  'Ganti mood-mu di sini, karakter kalian akan saling bereaksi.',
  'Cerita dan kenangan baru default-nya Keep Private. Bagikan kapan pun kamu siap.',
  'Warna latar bisa diganti lewat tombol roda gigi di pojok kanan atas.',
];

export default function Home({ info, pet, onChangeMood, onOpenPet, go }) {
  const [tips, setTips] = useState(() => { try { return localStorage.getItem('hub-tips-hidden') !== '1'; } catch { return true; } });
  const hideTips = () => { setTips(false); try { localStorage.setItem('hub-tips-hidden', '1'); } catch { /* ignore */ } };
  return (
    <div className="max-w-2xl mx-auto p-3 sm:p-4 pb-6 sm:pb-8 space-y-3.5 sm:space-y-4">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight break-words">{greet()}, {info.user.name}!</h2>
        <p className="text-sm sm:text-base opacity-70">Mau ngapain bareng hari ini?</p>
      </div>
      <InviteCard info={info} />
      {pet && (
        <div className="card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="shrink-0">
            <InteractivePet equipped={pet.equipped} level={pet.level} streakDays={pet.streakDays} />
          </div>
          <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-between gap-2">
              <div>
                <div className="text-xs opacity-70 font-semibold">{pet.petName} • Lv.{pet.level} ({getPetStage(pet.streakDays, pet.level).name})</div>
                <div className="text-2xl font-black flex items-center justify-center sm:justify-start gap-1">
                  <span>{pet.streakDays} Hari</span>
                  <Flame size={22} className="text-amber-400 fill-amber-400" />
                </div>
              </div>
              <span className="badge px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1">
                <Sparkles size={12} /> {pet.coins}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-accent transition-all duration-300" style={{ width: `${Math.min(100, pet.growthPoints)}%` }} />
            </div>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
              <button type="button" className="btn-warm text-xs !py-2" onClick={onOpenPet}>
                <Shirt size={14} /> Quest & Outfits
              </button>
              <button type="button" className="btn-soft text-xs !py-2" onClick={() => go('chat')}>
                💬 Chat
              </button>
            </div>
          </div>
        </div>
      )}
      <DuoMoodWidget me={info.user} partner={info.partner} onChangeMood={onChangeMood} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {SHORTCUTS.map(([k, title, cap, Icon], i) => (
          <motion.button key={k} className="card !p-3.5 sm:!p-4 text-left flex sm:block items-center gap-3.5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i }} whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }} onClick={() => go(k)}>
            <span className="inline-flex w-11 h-11 rounded-2xl items-center justify-center text-accent shrink-0" style={{ background: 'var(--accent-soft)' }}><Icon size={22} /></span>
            <div className="min-w-0 sm:mt-2">
              <div className="font-display text-base sm:text-lg font-semibold leading-tight">{title}</div>
              <div className="text-xs sm:text-sm opacity-70 leading-snug">{cap}</div>
            </div>
          </motion.button>
        ))}
      </div>
      {tips && (
        <div className="card p-4">
          <div className="font-display font-semibold mb-1">Tips singkat</div>
          <ul className="text-sm space-y-1 opacity-85 list-disc pl-5">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
          <button className="btn-soft mt-3" onClick={hideTips}>Oke, paham</button>
        </div>)}
    </div>
  );
}
