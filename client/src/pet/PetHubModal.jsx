import { useMemo, useState } from 'react';
import { Eye, Flame, Pencil, RotateCcw, Shirt, Sparkles, X } from 'lucide-react';
import InteractivePet, { OutfitIcon } from './InteractivePet.jsx';
import { OUTFIT_MAP, OUTFITS, SLOT_LABELS } from './outfitsCatalog.js';

const QUESTS = [
  { id: 'chat', title: 'Saling Kirim Pesan Chat Hari Ini', reward: '+25 Koin • +20 EXP', requiresBothChat: true },
  { id: 'photo', title: 'Kirim Foto Chat / Tambah Kenangan', reward: '+30 Koin • +25 EXP' },
  { id: 'mood', title: 'Update Mood Hari Ini', reward: '+20 Koin • +15 EXP' },
  { id: 'play', title: 'Main Block Blast / Nobar Bareng', reward: '+25 Koin • +20 EXP' },
];

const BADGES = [3, 7, 14, 30, 60, 100];

export default function PetHubModal({ pet, info, actions, onClose }) {
  const [view, setView] = useState('pet'); // 'pet' | 'outfits'
  const [slotTab, setSlotTab] = useState('hat');
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(pet?.petName || 'Nooki');
  const [previewEquipped, setPreviewEquipped] = useState({});
  const [busy, setBusy] = useState(false);

  const ownedSet = useMemo(() => new Set(pet?.ownedItems || []), [pet?.ownedItems]);
  const filteredOutfits = useMemo(
    () =>
      OUTFITS.filter(
        (o) => o.slot === slotTab && (!onlyOwned || ownedSet.has(o.id))
      ),
    [onlyOwned, ownedSet, slotTab]
  );

  if (!pet) return null;

  const hasPreview = Object.keys(previewEquipped).length > 0;
  const displayedEquipped = hasPreview ? { ...(pet.equipped || {}), ...previewEquipped } : (pet.equipped || {});

  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const mySlot = pet.mySlot || 'A';
  const iChatted = mySlot === 'A' ? pet.todayActiveA : pet.todayActiveB;
  const partnerChatted = mySlot === 'A' ? pet.todayActiveB : pet.todayActiveA;
  const bothChatted = pet.todayActiveA && pet.todayActiveB;

  const togglePreview = (item) => {
    setPreviewEquipped((prev) => {
      if (prev[item.slot] === item.id) {
        const next = { ...prev };
        delete next[item.slot];
        return next;
      }
      return { ...prev, [item.slot]: item.id };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
      <div
        className="card w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden p-4 sm:p-5 relative"
        style={{ background: 'var(--surface)' }}
      >
        {/* Top Bar: Rekening Bersama + Nama Pet */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="badge px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1" title="Koin Bersama">
              <Sparkles size={13} /> {pet.coins} Koin
            </span>
            <span className="chip text-xs">Lv.{pet.level}</span>
          </div>

          {editingName ? (
            <form
              className="flex items-center gap-1"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await actions.renamePet(nameInput);
                  setEditingName(false);
                });
              }}
            >
              <input
                className="field !py-1 !px-2 text-xs w-28"
                value={nameInput}
                maxLength={18}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-warm !py-1 !px-2 text-xs">OK</button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(pet.petName);
                setEditingName(true);
              }}
              className="chip text-xs font-extrabold"
              title="Ubah nama pet"
            >
              <span>{pet.petName}</span>
              <Pencil size={11} />
            </button>
          )}

          <button type="button" className="btn-soft !p-1.5" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1 space-y-4">
          {/* Streak Header + Interactive Pet */}
          <div className="rounded-3xl p-4 bg-black/15 border border-white/10 text-center space-y-2 relative">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <div className="text-[11px] opacity-70 font-semibold">Streak Hari</div>
                <div className="text-3xl font-black flex items-center gap-1 tabular-nums leading-none">
                  <span>{pet.streakDays}</span>
                  <Flame size={24} className={bothChatted ? 'text-amber-400 fill-amber-400' : 'text-orange-300'} />
                </div>
              </div>
              <div className="text-right text-[11px] font-semibold">
                <div className={iChatted ? 'text-emerald-400' : 'opacity-65'}>
                  {info.user.name}: {iChatted ? '✓ Chat' : 'Belum'}
                </div>
                <div className={partnerChatted ? 'text-emerald-400' : 'opacity-65'}>
                  {info.partner?.name || 'Pasangan'}: {partnerChatted ? '✓ Chat' : 'Belum'}
                </div>
              </div>
            </div>

            {pet.brokenStreak > 0 && (
              <div className="p-2.5 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-between gap-2 text-left">
                <div className="text-xs">
                  <div className="font-bold text-rose-300">Streak {pet.brokenStreak} hari sempat putus!</div>
                  <div className="opacity-80 text-[11px]">Sisa pulihkan bulan ini: {pet.recoverRemaining}/3</div>
                </div>
                <button
                  type="button"
                  disabled={busy || pet.recoverRemaining <= 0}
                  onClick={() => run(() => actions.recoverStreak())}
                  className="btn-warm !py-1.5 !px-3 text-xs shrink-0"
                >
                  🔥 Pulihkan
                </button>
              </div>
            )}

            <InteractivePet equipped={displayedEquipped} level={pet.level} streakDays={pet.streakDays} />

            {hasPreview && (
              <div className="flex items-center justify-center gap-2">
                <span className="text-[11px] font-bold text-amber-300">Mode Preview (belum disimpan)</span>
                <button
                  type="button"
                  onClick={() => setPreviewEquipped({})}
                  className="chip !py-0.5 !px-2 text-[11px]"
                >
                  <RotateCcw size={11} /> Reset
                </button>
              </div>
            )}

            {/* Growth Bar + Outfits Toggle */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setView((v) => (v === 'pet' ? 'outfits' : 'pet'))}
                  className={view === 'outfits' ? 'btn-warm text-xs !py-1.5' : 'btn-soft text-xs !py-1.5'}
                >
                  <Shirt size={14} />
                  {view === 'outfits' ? 'Lihat Quest' : `Outfits (${OUTFITS.length})`}
                </button>
              </div>

              <div className="space-y-1">
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${Math.min(100, pet.growthPoints)}%` }}
                  />
                </div>
                <div className="text-[11px] opacity-70 font-semibold">
                  {pet.growthPoints}/100 EXP • {100 - pet.growthPoints} poin lagi ke Lv.{pet.level + 1}
                </div>
              </div>
            </div>
          </div>

          {/* View 1: Quest Bersama (2 Arah) + Badges */}
          {view === 'pet' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider opacity-70 px-1">
                  Quest Bersama (2 Arah)
                </div>
                {QUESTS.map((q) => {
                  const claimed = Boolean(pet.todayClaims?.[q.id] || pet.todayClaims?.[`${q.id}_${mySlot}`]);
                  const locked = q.requiresBothChat && !bothChatted;
                  return (
                    <div key={q.id} className="chip !rounded-2xl !p-3 w-full justify-between">
                      <div>
                        <div className="text-xs font-bold">{q.title}</div>
                        <div className="text-[11px] opacity-70">{q.reward}</div>
                      </div>
                      <button
                        type="button"
                        disabled={busy || claimed || locked}
                        onClick={() => run(() => actions.claimQuest(q.id))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          claimed ? 'bg-emerald-500/20 text-emerald-300' : 'btn-warm'
                        }`}
                      >
                        {claimed ? '✓ Klaim' : locked ? 'Tunggu Berdua' : 'Klaim'}
                      </button>
                    </div>
                  );
                })}
                <div className="chip !rounded-2xl !p-3 w-full justify-between">
                  <div>
                    <div className="text-xs font-bold">Api Kompak (Nyalakan Streak Hari Ini)</div>
                    <div className="text-[11px] opacity-70">+20 Koin • +15 EXP</div>
                  </div>
                  <button
                    type="button"
                    disabled={busy || !bothChatted || Boolean(pet.todayClaims?.duo)}
                    onClick={() => run(() => actions.claimQuest('duo'))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      pet.todayClaims?.duo ? 'bg-emerald-500/20 text-emerald-300' : 'btn-warm'
                    }`}
                  >
                    {pet.todayClaims?.duo ? '✓ Klaim' : bothChatted ? 'Klaim' : 'Belum'}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider opacity-70 px-1">
                  Streak Badges
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {BADGES.map((days) => {
                    const unlocked = pet.streakDays >= days;
                    return (
                      <div
                        key={days}
                        className={`rounded-2xl py-2 px-1 flex flex-col items-center justify-center border ${
                          unlocked
                            ? 'badge border-transparent'
                            : 'border-[var(--border)] opacity-50'
                        }`}
                        style={unlocked ? undefined : { background: 'var(--chip)' }}
                      >
                        <div className="text-sm leading-none mb-1">🔥</div>
                        <div className="text-[11px] font-black leading-none">{days}d</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* View 2: Toko & Lemari Bersama + Tombol Preview */}
          {view === 'outfits' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {Object.entries(SLOT_LABELS).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSlotTab(k)}
                      className={`chip !px-2.5 !py-1 text-xs ${slotTab === k ? 'chip-on' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setOnlyOwned((v) => !v)}
                  className={`chip !px-2.5 !py-1 text-[11px] ${onlyOwned ? 'chip-on' : ''}`}
                >
                  Dimiliki
                </button>
              </div>

              {pet.equipped?.[slotTab] && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => actions.equipOutfit(slotTab, null))}
                  className="btn-soft w-full !py-1.5 text-xs"
                >
                  Lepas {SLOT_LABELS[slotTab]} ({OUTFIT_MAP.get(pet.equipped[slotTab])?.name})
                </button>
              )}

              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1">
                {filteredOutfits.map((item) => {
                  const owned = ownedSet.has(item.id);
                  const equipped = pet.equipped?.[item.slot] === item.id;
                  const isPreviewing = previewEquipped[item.slot] === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-2.5 border flex flex-col justify-between gap-2 ${
                        isPreviewing
                          ? 'border-2 border-amber-400 bg-amber-500/10'
                          : equipped
                            ? 'border-2 border-[var(--accent)] bg-black/20'
                            : 'border-[var(--border)] bg-black/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                          <OutfitIcon item={item} size={34} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{item.name}</div>
                          <div className="text-[10px] opacity-65">{item.rarity}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => togglePreview(item)}
                          className={`!p-1.5 rounded-xl text-[11px] font-bold shrink-0 ${
                            isPreviewing ? 'bg-amber-400 text-zinc-900' : 'btn-soft'
                          }`}
                          title="Coba di Pet (Preview)"
                        >
                          <Eye size={13} />
                        </button>

                        {owned ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setPreviewEquipped({});
                              run(() => actions.equipOutfit(item.slot, equipped ? null : item.id));
                            }}
                            className={`flex-1 py-1 rounded-xl text-[11px] font-bold ${
                              equipped ? 'badge' : 'btn-soft'
                            }`}
                          >
                            {equipped ? 'Dipakai ✓' : 'Pakai'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy || pet.coins < item.price}
                            onClick={() => {
                              setPreviewEquipped({});
                              run(async () => {
                                await actions.buyOutfit(item.id, item.price);
                                await actions.equipOutfit(item.slot, item.id);
                              });
                            }}
                            className="btn-warm flex-1 !py-1 text-[11px]"
                          >
                            ✨ {item.price}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
