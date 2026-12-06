import { useMemo, useState } from 'react';
import { Eye, Flame, Pencil, RotateCcw, Search, Shirt, Shuffle, Sparkles, X } from 'lucide-react';
import InteractivePet, { OutfitIcon } from './InteractivePet.jsx';
import {
  OUTFIT_MAP,
  OUTFITS,
  PALETTES,
  RARITY_COLOR,
  SLOT_LABELS,
  STYLE_GROUPS,
  VIBE_LABELS,
} from './outfitsCatalog.js';

const QUESTS = [
  { id: 'chat', title: 'Saling Kirim Pesan Chat Hari Ini', reward: '+25 Koin • +20 EXP', requiresBothChat: true },
  { id: 'photo', title: 'Kirim Foto Chat / Tambah Kenangan', reward: '+30 Koin • +25 EXP' },
  { id: 'mood', title: 'Update Mood Hari Ini', reward: '+20 Koin • +15 EXP' },
  { id: 'play', title: 'Main Block Blast / Nobar Bareng', reward: '+25 Koin • +20 EXP' },
];

const BADGES = [3, 7, 14, 30, 60, 100];

// Warna tampilan awal yang paling ikonik per model (semua 10 warna tetap bisa dipilih lewat titik swatch)
const DEFAULT_PALETTE = {
  hair_sorcerer: 'pearl', angel_wings: 'pearl', kitsune_mask: 'pearl', anime_glint: 'pearl',
  halo: 'pearl', doctor_cap: 'pearl', doctor_coat: 'pearl', astronaut_suit: 'pearl',
  astronaut_helm: 'pearl', chef: 'pearl',
  hair_wolfcut: 'obsidian', hair_curtain: 'obsidian', hair_hime: 'obsidian', hair_samurai: 'obsidian',
  hair_emo_sweep: 'obsidian', ninja_band: 'obsidian', dark_hood: 'obsidian', blindfold: 'obsidian',
  tech_mask: 'obsidian', oni_mask: 'obsidian', eyepatch_scar: 'obsidian', y2k_speed: 'obsidian',
  techwear: 'obsidian', trench_hunter: 'obsidian', mafia_suit: 'obsidian', sorcerer_uniform: 'obsidian',
  leather: 'obsidian', buster_sword: 'obsidian', scythe: 'obsidian', shadow_dagger: 'obsidian',
  kunai_chain: 'obsidian', shuriken: 'obsidian', shades: 'obsidian', pirate: 'obsidian', grad: 'obsidian',
  hair_shonen_flame: 'crimson', samurai_kabuto: 'crimson', oni_horns: 'crimson', crimson_eye: 'crimson',
  phantom_mask: 'crimson', curse_mark: 'crimson', cloud_cloak: 'crimson', haori_flame: 'crimson',
  samurai_armor: 'crimson', vampire_coat: 'crimson', katana: 'crimson', katana_dual: 'crimson',
  flame_blade: 'crimson', double_saber: 'crimson', electric_guitar: 'crimson', inferno: 'crimson',
  blood_moon: 'crimson', crimson_slash: 'crimson', cape: 'crimson', varsity: 'crimson',
  straw_hat: 'crimson', rose: 'crimson', dragon_wings: 'crimson',
  hair_twintail_long: 'cyan', cyber_helm: 'cyan', mecha_ears: 'cyan', headphones: 'cyan',
  void_eye: 'cyan', cyber_visor: 'cyan', cyber_armor: 'cyan', frost_blade: 'cyan',
  lightsaber: 'cyan', spirit_orb: 'cyan', controller: 'cyan', bluefire: 'cyan',
  frost_shards: 'cyan', cyber_hud: 'cyan', spark: 'cyan',
  hair_super: 'amber', crown: 'amber', valkyrie_crown: 'amber', super_surge: 'amber',
  floating_swords: 'amber', trident: 'amber', thunder_hammer: 'amber', aviator: 'amber',
  monocle: 'amber', firefly: 'amber', stars: 'amber', wand: 'amber', lantern: 'amber',
  wizard: 'royal', knight_helm: 'royal', knight_plate: 'royal', aegis_shield: 'royal',
  grimoire: 'royal', domain_void: 'royal', shadow_arise: 'royal', magic_circle: 'royal',
  galaxy_orbit: 'royal', speed_lines: 'royal', denim: 'royal', jersey: 'royal',
  haori_check: 'mint', scout_cloak: 'mint', scouter: 'mint',
  hair_spiky: 'obsidian', hair_braid: 'amber', puffer: 'obsidian', bucket_hat: 'obsidian', ushanka: 'crimson',
};

export default function PetHubModal({ pet, info, actions, onClose }) {
  const [view, setView] = useState('pet'); // 'pet' | 'outfits'
  const [slotTab, setSlotTab] = useState('hat');
  const [vibeFilter, setVibeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [selectedPalette, setSelectedPalette] = useState({});
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(pet?.petName || 'Nooki');
  const [previewEquipped, setPreviewEquipped] = useState({});
  const [busy, setBusy] = useState(false);

  const ownedSet = useMemo(() => new Set(pet?.ownedItems || []), [pet?.ownedItems]);
  const query = search.trim().toLowerCase();

  // Jika user mengetik nama warna (mis. "obsidian", "perak"), sorot otomatis warna itu
  const matchedPaletteKey = useMemo(() => {
    if (!query) return null;
    const hit = PALETTES.find((p) => p.label.toLowerCase() === query || p.key === query);
    return hit ? hit.key : null;
  }, [query]);

  const filteredGroups = useMemo(() => {
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    const list = STYLE_GROUPS.filter((g) => {
      if (!query && g.slot !== slotTab) return false;
      if (vibeFilter !== 'all' && g.vibe !== vibeFilter) return false;
      if (tokens.length > 0 && !tokens.every((t) => g.searchText.includes(t))) return false;
      return true;
    });
    // Urutkan item anime/keren baru di atas saat filter 'all' agar langsung terasa fresh
    if (vibeFilter === 'all' && !query) {
      return [...list].sort((a, b) => {
        const rank = (v) => (v === 'anime' ? 0 : v === 'cool' ? 1 : v === 'street' ? 2 : 3);
        const diff = rank(a.vibe) - rank(b.vibe);
        return diff !== 0 ? diff : b.basePrice - a.basePrice;
      });
    }
    return list;
  }, [query, slotTab, vibeFilter]);

  const ownedItemsFiltered = useMemo(() => {
    if (!onlyOwned) return [];
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    return OUTFITS.filter((o) => {
      if (!ownedSet.has(o.id)) return false;
      if (!query && o.slot !== slotTab) return false;
      if (vibeFilter !== 'all' && o.vibe !== vibeFilter) return false;
      if (tokens.length > 0 && !tokens.every((t) => o.searchText.includes(t))) return false;
      return true;
    });
  }, [onlyOwned, ownedSet, query, slotTab, vibeFilter]);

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

  const pickGroupPalette = (group, palKey) => {
    setSelectedPalette((prev) => ({ ...prev, [group.key]: palKey }));
    const nextItem = group.items.find((it) => it.paletteKey === palKey) || group.items[0];
    setPreviewEquipped((prev) => {
      const cur = prev[group.slot] ? OUTFIT_MAP.get(prev[group.slot]) : null;
      if (cur && cur.style === group.style) {
        return { ...prev, [group.slot]: nextItem.id };
      }
      return prev;
    });
  };

  const randomizePreview = () => {
    const next = {};
    for (const slot of ['hat', 'face', 'body', 'hand', 'aura']) {
      const pool = STYLE_GROUPS.filter(
        (g) => g.slot === slot && (vibeFilter === 'all' || g.vibe === vibeFilter)
      );
      const chosenGroup = pool[Math.floor(Math.random() * pool.length)];
      if (chosenGroup) {
        const chosenItem = chosenGroup.items[Math.floor(Math.random() * chosenGroup.items.length)];
        next[slot] = chosenItem.id;
      }
    }
    setPreviewEquipped(next);
  };

  const getActiveItemForGroup = (group) => {
    const preferredKey =
      selectedPalette[group.key] ||
      matchedPaletteKey ||
      DEFAULT_PALETTE[group.style] ||
      'rose';
    return group.items.find((it) => it.paletteKey === preferredKey) || group.items[0];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div
        className={`card w-full ${view === 'outfits' ? 'sm:max-w-lg' : 'sm:max-w-md'} max-h-[92dvh] rounded-t-3xl rounded-b-none sm:rounded-3xl flex flex-col overflow-hidden p-3.5 sm:p-5 safe-pb sm:pb-5 relative transition-all`}
        style={{ background: 'var(--surface)' }}
      >
        {/* Top Bar: Rekening Bersama + Nama Pet */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-3 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="badge px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-extrabold flex items-center gap-1" title="Koin Bersama">
              <Sparkles size={12} /> {pet.coins}<span className="hidden sm:inline"> Koin</span>
            </span>
            <span className="chip !px-2 sm:!px-3 text-[11px] sm:text-xs">Lv.{pet.level}</span>
          </div>

          {editingName ? (
            <form
              className="flex items-center gap-1 min-w-0"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await actions.renamePet(nameInput);
                  setEditingName(false);
                });
              }}
            >
              <input
                className="field !py-1 !px-2 text-xs w-24 sm:w-28 min-w-0"
                value={nameInput}
                maxLength={18}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-warm !py-1 !px-2 text-xs shrink-0">OK</button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(pet.petName);
                setEditingName(true);
              }}
              className="chip text-xs font-extrabold min-w-0 max-w-[125px] sm:max-w-[170px]"
              title="Ubah nama pet"
            >
              <span className="truncate">{pet.petName}</span>
              <Pencil size={11} className="shrink-0" />
            </button>
          )}

          <button type="button" className="btn-soft !p-1.5 shrink-0" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1 space-y-3.5">
          {/* Streak Header + Interactive Pet */}
          <div className="rounded-3xl p-3.5 sm:p-4 bg-black/15 border border-white/10 text-center space-y-2 relative">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <div className="text-[11px] opacity-70 font-semibold">Streak Hari</div>
                <div className="text-2xl sm:text-3xl font-black flex items-center gap-1 tabular-nums leading-none">
                  <span>{pet.streakDays}</span>
                  <Flame size={22} className={bothChatted ? 'text-amber-400 fill-amber-400' : 'text-orange-300'} />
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
                <span className="text-[11px] font-bold text-amber-300">Mode Preview</span>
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
                  {view === 'outfits' ? 'Lihat Quest' : `Outfits (${OUTFITS.length.toLocaleString('id-ID')})`}
                </button>
                {view === 'outfits' && (
                  <button
                    type="button"
                    onClick={randomizePreview}
                    className="btn-soft text-xs !py-1.5"
                    title="Coba kombinasi acak"
                  >
                    <Shuffle size={13} /> Acak
                  </button>
                )}
              </div>

              {view === 'pet' && (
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
              )}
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
                    <div key={q.id} className="chip !rounded-2xl !p-3 w-full justify-between gap-2 text-left">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug">{q.title}</div>
                        <div className="text-[11px] opacity-70">{q.reward}</div>
                      </div>
                      <button
                        type="button"
                        disabled={busy || claimed || locked}
                        onClick={() => run(() => actions.claimQuest(q.id))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                          claimed ? 'bg-emerald-500/20 text-emerald-300' : 'btn-warm'
                        }`}
                      >
                        {claimed ? '✓ Klaim' : locked ? 'Tunggu' : 'Klaim'}
                      </button>
                    </div>
                  );
                })}
                <div className="chip !rounded-2xl !p-3 w-full justify-between gap-2 text-left">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-snug">Api Kompak (Nyalakan Streak Hari Ini)</div>
                    <div className="text-[11px] opacity-70">+20 Koin • +15 EXP</div>
                  </div>
                  <button
                    type="button"
                    disabled={busy || !bothChatted || Boolean(pet.todayClaims?.duo)}
                    onClick={() => run(() => actions.claimQuest('duo'))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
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

          {/* View 2: Toko & Lemari Bersama (144 Model × 10 Warna = 1.440 Outfit) */}
          {view === 'outfits' && (
            <div className="space-y-2.5">
              {/* Slot tabs + Dimiliki */}
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap gap-1">
                  {Object.entries(SLOT_LABELS).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSlotTab(k)}
                      className={`chip !px-2.5 !py-1 text-xs ${slotTab === k && !query ? 'chip-on' : ''}`}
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
                  Dimiliki ({pet.ownedItems?.length || 0})
                </button>
              </div>

              {/* Search + Filter tema */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="relative flex-1 min-w-[140px]">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-55 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari outfit..."
                    className="field w-full !pl-7 !pr-7 !py-1.5 text-xs"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(VIBE_LABELS).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setVibeFilter(k)}
                      className={`chip !px-2 !py-1 text-[11px] ${vibeFilter === k ? 'chip-on' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info ringkas + tombol lepas */}
              <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] opacity-70">
                <span>
                  {onlyOwned
                    ? `${ownedItemsFiltered.length} dimiliki`
                    : `${filteredGroups.length} model • ${(filteredGroups.length * PALETTES.length).toLocaleString('id-ID')} outfit`}
                </span>
                {pet.equipped?.[slotTab] && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => actions.equipOutfit(slotTab, null))}
                    className="text-rose-300 font-bold hover:underline truncate max-w-[60%]"
                  >
                    Lepas {SLOT_LABELS[slotTab]}
                  </button>
                )}
              </div>

              {/* Grid: Mode Dimiliki (item individual) vs Mode Toko (kartu model + 10 swatch warna) */}
              <div className="grid grid-cols-2 gap-2 max-h-[42dvh] sm:max-h-72 overflow-y-auto p-0.5 sm:p-1">
                {onlyOwned ? (
                  ownedItemsFiltered.length === 0 ? (
                    <div className="col-span-2 text-center py-8 text-xs opacity-60">
                      Belum ada outfit di filter ini.
                    </div>
                  ) : (
                    ownedItemsFiltered.map((item) => {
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
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => togglePreview(item)}
                              className="w-11 h-11 rounded-xl bg-black/25 flex items-center justify-center shrink-0 hover:scale-105 transition"
                              title="Coba di Pet"
                            >
                              <OutfitIcon item={item} size={38} />
                            </button>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{item.baseName}</div>
                              <div className="text-[10px] opacity-75 truncate">{item.paletteLabel}</div>
                              <div className={`text-[10px] font-bold ${RARITY_COLOR[item.rarity] || 'opacity-65'}`}>
                                {item.rarity}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setPreviewEquipped({});
                              run(() => actions.equipOutfit(item.slot, equipped ? null : item.id));
                            }}
                            className={`w-full py-1 rounded-xl text-[11px] font-bold ${
                              equipped ? 'badge' : 'btn-soft'
                            }`}
                          >
                            {equipped ? 'Dipakai ✓' : 'Pakai'}
                          </button>
                        </div>
                      );
                    })
                  )
                ) : filteredGroups.length === 0 ? (
                  <div className="col-span-2 text-center py-8 text-xs opacity-60">
                    Outfit tidak ditemukan.
                  </div>
                ) : (
                  filteredGroups.map((group) => {
                    const item = getActiveItemForGroup(group);
                    const owned = ownedSet.has(item.id);
                    const equipped = pet.equipped?.[item.slot] === item.id;
                    const isPreviewing = previewEquipped[item.slot] === item.id;
                    return (
                      <div
                        key={group.key}
                        className={`rounded-2xl p-2.5 border flex flex-col justify-between gap-2 ${
                          isPreviewing
                            ? 'border-2 border-amber-400 bg-amber-500/10'
                            : equipped
                              ? 'border-2 border-[var(--accent)] bg-black/20'
                              : 'border-[var(--border)] bg-black/10'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => togglePreview(item)}
                            className="w-11 h-11 rounded-xl bg-black/25 flex items-center justify-center shrink-0 hover:scale-105 transition"
                            title="Klik untuk Preview"
                          >
                            <OutfitIcon item={item} size={38} />
                          </button>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight truncate" title={item.name}>
                              {group.baseName}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] mt-0.5">
                              <span className={`font-bold ${RARITY_COLOR[item.rarity] || ''}`}>{item.rarity}</span>
                              <span className="opacity-50">•</span>
                              <span className="opacity-75 truncate">{item.paletteLabel}</span>
                            </div>
                          </div>
                        </div>

                        {/* 10 Swatch warna instan (2×5 mudah disentuh di HP, 1 baris di desktop) */}
                        <div className="grid grid-cols-5 sm:flex sm:items-center sm:justify-between gap-1.5 sm:gap-0.5 justify-items-center px-0.5">
                          {group.items.map((variant) => {
                            const active = variant.id === item.id;
                            const hasVar = ownedSet.has(variant.id);
                            return (
                              <button
                                key={variant.paletteKey}
                                type="button"
                                onClick={() => pickGroupPalette(group, variant.paletteKey)}
                                title={`${variant.paletteLabel} (${variant.price} Koin${hasVar ? ' • Dimiliki' : ''})`}
                                className={`w-4 h-4 sm:w-3.5 sm:h-3.5 rounded-full transition-transform shrink-0 ${
                                  active
                                    ? 'scale-125 ring-2 ring-white z-10'
                                    : hasVar
                                      ? 'ring-1 ring-emerald-400 opacity-95'
                                      : 'opacity-70 hover:opacity-100 hover:scale-110'
                                }`}
                                style={{
                                  background: `linear-gradient(135deg, ${variant.color} 60%, ${variant.accent} 100%)`,
                                }}
                              />
                            );
                          })}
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
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

