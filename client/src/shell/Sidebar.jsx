import { motion } from 'framer-motion';
import { Moon, Settings, Sun } from 'lucide-react';
import MoodMini from './MoodMini.jsx';
import { TABS } from './TabBar.jsx';

function Nav({ tab, onTab, unreadTabs = {}, after }) {
  return (
    <nav className="flex flex-col gap-1.5" aria-label="Menu utama">
      {TABS.map(([k, label, Icon]) => {
        const on = tab === k;
        const hasUnread = Boolean(unreadTabs[k]) && !on;
        return (
          <button key={k} onClick={() => { onTab(k); after?.(); }} aria-current={on ? 'page' : undefined} className="relative rounded-2xl px-4 py-3 text-left font-bold">
            {on && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-2xl bg-accent" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
            <motion.span className="relative flex items-center gap-3" style={{ color: on ? '#fff' : undefined }} whileHover={{ x: 4 }}>
              <Icon size={20} />
              <span>{label}</span>
              {hasUnread && (
                <span className="ml-auto w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse shadow-sm" title="Ada pembaruan baru" />
              )}
            </motion.span>
          </button>
        );
      })}
    </nav>
  );
}

function Panel({ tab, onTab, info, dark, onDark, onSettings, unreadTabs, after }) {
  return (
    <div className="h-full flex flex-col p-4 gap-6">
      <div className="flex items-center gap-3 pt-1">
        <MoodMini me={info.user} partner={info.partner} onClick={() => { onTab('home'); after?.(); }} />
        <div className="min-w-0">
          <div className="font-display text-xl font-bold leading-tight">Nookly</div>
          <div className="text-xs opacity-70 truncate">{info.user.name}{info.partner ? ` & ${info.partner.name}` : ''}</div>
        </div>
      </div>
      <Nav tab={tab} onTab={onTab} unreadTabs={unreadTabs} after={after} />
      <div className="mt-auto flex gap-2">
        <button className="btn-soft flex-1 justify-center" onClick={onDark}>{dark ? <Sun size={17} /> : <Moon size={17} />}{dark ? 'Terang' : 'Gelap'}</button>
        <button className="btn-soft flex-1 justify-center" onClick={() => { onSettings(); after?.(); }}><Settings size={17} />Atur</button>
      </div>
    </div>
  );
}

// Desktop: sidebar tetap di kiri. HP/tablet: top bar ringkas + bottom navigation bar satu jempol.
export default function Sidebar(props) {
  const { tab, onTab, info, dark, onDark, onSettings, unreadTabs = {} } = props;
  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30 card !rounded-none !rounded-r-3xl">
        <Panel {...props} />
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header
        className="lg:hidden fixed top-0 inset-x-0 z-30 border-b border-[var(--border)] backdrop-blur-md safe-pt"
        style={{ background: 'color-mix(in srgb, var(--surface) 88%, transparent)' }}
      >
        <div className="h-14 flex items-center justify-between gap-2 px-3">
          <div className="flex items-center gap-2 min-w-0">
            <MoodMini me={info.user} partner={info.partner} onClick={() => onTab('home')} />
            <button
              type="button"
              onClick={() => onTab('home')}
              className="min-w-0 text-left"
              aria-label="Ke Beranda"
            >
              <div className="font-display text-lg font-extrabold leading-tight">Nookly</div>
              <div className="text-[11px] opacity-65 truncate leading-tight">
                {info.user.name}{info.partner ? ` & ${info.partner.name}` : ''}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              className="btn-soft !p-2 !rounded-xl"
              onClick={onDark}
              aria-label={dark ? 'Mode Terang' : 'Mode Gelap'}
              title={dark ? 'Mode Terang' : 'Mode Gelap'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="btn-soft !p-2 !rounded-xl"
              onClick={onSettings}
              aria-label="Pengaturan"
              title="Pengaturan"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] backdrop-blur-md safe-pb shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
        style={{ background: 'color-mix(in srgb, var(--surface) 92%, transparent)' }}
        aria-label="Menu utama"
      >
        <div className="grid grid-cols-6 gap-0.5 px-1.5 pt-1.5 pb-1 max-w-xl mx-auto">
          {TABS.map(([k, label, Icon]) => {
            const on = tab === k;
            const hasUnread = Boolean(unreadTabs[k]) && !on;
            return (
              <button
                key={k}
                type="button"
                onClick={() => onTab(k)}
                aria-current={on ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-2xl transition active:scale-95 min-w-0"
              >
                {on && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    className="absolute inset-0 rounded-2xl bg-accent shadow-sm"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative flex items-center justify-center" style={{ color: on ? '#fff' : undefined }}>
                  <Icon size={19} strokeWidth={on ? 2.4 : 2} />
                  {hasUnread && (
                    <span
                      className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-rose-400 animate-pulse ring-2 ring-[var(--surface)]"
                      title="Ada pembaruan baru"
                    />
                  )}
                </span>
                <span
                  className={`relative text-[10px] leading-none truncate max-w-full ${
                    on ? 'font-extrabold text-white' : 'font-semibold opacity-75'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
