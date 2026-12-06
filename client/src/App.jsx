import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Settings, Sun } from 'lucide-react';
import AuthGate from './components/AuthGate.jsx';
import BattleHub from './game/BattleHub.jsx';
import NobarPage from './nobar/NobarPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import PetHubModal from './pet/PetHubModal.jsx';
import { useCoupleSpace } from './hooks/useCoupleSpace.js';
import Home from './pages/Home.jsx';
import StoriesPage from './pages/StoriesPage.jsx';
import MoodMini from './shell/MoodMini.jsx';
import Sidebar from './shell/Sidebar.jsx';
import { DARK_DEFAULT, DEFAULTS, deriveTheme, useSettings } from './theme/settings.js';
import SettingsModal from './theme/SettingsModal.jsx';
import TimelinePage from './timeline/TimelinePage';
import { createRestMemoryService } from './timeline/restService';

const timelineService = createRestMemoryService();

export default function App() {
  const [nobarActive, setNobarActive] = useState(false);
  const { status, info, stories, pet, pendingRecovery, unreadTabs, error, setError, actions } = useCoupleSpace({ pausePolling: nobarActive });
  const [settings, updateSettings, resetSettings] = useSettings();
  const theme = useMemo(() => deriveTheme(settings), [settings]);
  const [tab, setTab] = useState('home');
  const [showSettings, setShowSettings] = useState(false);
  const [showPetModal, setShowPetModal] = useState(false);

  const notifyMemoryRef = useRef(actions.notifyMemoryChanged);
  notifyMemoryRef.current = actions.notifyMemoryChanged;
  const wrappedTimelineService = useMemo(() => ({
    ...timelineService,
    create: async (input) => {
      const res = await timelineService.create(input);
      if (input?.visibility === 'shared') notifyMemoryRef.current?.();
      return res;
    },
    update: async (id, patch) => {
      const res = await timelineService.update(id, patch);
      if (patch?.visibility === 'shared') notifyMemoryRef.current?.();
      return res;
    },
  }), []);

  const handleTab = (nextTab) => {
    setTab(nextTab);
    actions.clearUnreadTab(nextTab);
  };

  useEffect(() => {
    const bg = theme.vars?.['--bg'];
    if (bg) {
      const attach = window.innerWidth >= 1024 ? 'fixed' : 'scroll';
      document.documentElement.style.background = bg;
      document.documentElement.style.backgroundAttachment = attach;
      document.body.style.background = bg;
      document.body.style.backgroundAttachment = attach;
    }
  }, [theme]);
  const ready = info && status !== 'anon';
  const toggleDark = () => updateSettings(
    theme.dark
      ? { bg: DEFAULTS.bg, bg2: DEFAULTS.bg2, angle: DEFAULTS.angle, presetId: DEFAULTS.presetId, textMode: 'auto' }
      : { bg: DARK_DEFAULT.bg, bg2: DARK_DEFAULT.bg2, angle: DARK_DEFAULT.angle, presetId: DARK_DEFAULT.presetId, textMode: 'auto' }
  );

  // Halaman tetap ter-mount saat berpindah tab supaya state (game, form, dll.) tidak hilang.
  const page = (k, node) => <section key={k} hidden={tab !== k}>{node}</section>;
  const slots = ready ? { [info.user.slot]: { name: info.user.name }, ...(info.partner ? { [info.partner.slot]: { name: info.partner.name } } : {}) } : {};

  return (
    <div className="hub-root" style={theme.vars}>
      <div className="relative">
        {!ready ? <AuthGate actions={actions} error={error} loading={status === 'loading'} /> : (
          <>
            <Sidebar tab={tab} onTab={handleTab} info={info} dark={theme.dark} onDark={toggleDark} onSettings={() => setShowSettings(true)} unreadTabs={unreadTabs} />
            <div className="lg:pl-64 pt-[calc(3.5rem+env(safe-area-inset-top))] lg:pt-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-4"><main>
              {page('home', <Home info={info} pet={pet} onChangeMood={actions.setMood} onOpenPet={() => setShowPetModal(true)} go={handleTab} />)}
              {page('chat', <ChatPage info={info} pet={pet} onRefreshPet={actions.refreshPet} onOpenPet={() => setShowPetModal(true)} onNotifySent={actions.notifyChatSent} />)}
              {page('stories', <StoriesPage info={info} stories={stories} actions={actions} />)}
              {page('memories', (
                <div className="pb-4 lg:pb-8"><TimelinePage service={wrappedTimelineService} currentUser={info.user.slot} roomCode={info.inviteCode} active={tab === 'memories'} pollMs={tab === 'memories' && !nobarActive ? 20000 : 0}
                  users={{ A: { name: slots.A?.name ?? 'Pasangan', color: 'var(--accent)' }, B: { name: slots.B?.name ?? 'Pasangan', color: 'var(--accent2)' } }} /></div>))}
              {page('game', <div className="px-1 sm:px-2"><BattleHub name={info.user.name} /></div>)}
              {page('nobar', <NobarPage info={info} onActiveChange={setNobarActive} />)}
            </main></div>
          </>)}
      </div>

      <AnimatePresence>
        {showPetModal && pet && (
          <PetHubModal pet={pet} info={info} actions={actions} onClose={() => setShowPetModal(false)} />
        )}
        {showSettings && (
          <SettingsModal
            settings={settings}
            update={updateSettings}
            reset={resetSettings}
            theme={theme}
            info={info}
            userName={info?.user?.name}
            onSaveName={actions.setName}
            onSavePassword={actions.setPassword}
            onGenerateRecovery={actions.generateRecoveryCode}
            onClose={() => setShowSettings(false)}
            onLogout={() => { setShowSettings(false); actions.logout(); }}
          />
        )}
        {pendingRecovery && ready && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
            <div className="card max-w-sm w-full p-6 text-center space-y-3" style={{ background: 'var(--surface)' }}>
              <div className="text-3xl">🔐</div>
              <h3 className="font-display text-xl font-bold">Simpan Kode Pemulihanmu!</h3>
              <p className="text-xs opacity-75">
                Kode ini hanya ditampilkan <strong>satu kali</strong> dan dipakai untuk mereset kata sandi jika suatu saat lupa.
              </p>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(pendingRecovery)}
                className="w-full py-3 rounded-2xl bg-black/25 border border-[var(--border)] font-mono text-lg font-black tracking-widest text-accent hover:brightness-110 transition"
                title="Klik untuk menyalin"
              >
                {pendingRecovery}
              </button>
              <button
                type="button"
                onClick={actions.dismissRecovery}
                className="btn-warm w-full py-2.5 text-sm font-bold"
              >
                Sudah Saya Simpan ✓
              </button>
            </div>
          </div>
        )}
        {error && ready && (
          <motion.div key="err" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" onClick={() => setError('')}
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[80] max-w-[90vw] text-center text-sm rounded-2xl px-4 py-2 bg-accent text-white font-bold shadow-lg">{error}</motion.div>)}
      </AnimatePresence>
    </div>
  );
}
