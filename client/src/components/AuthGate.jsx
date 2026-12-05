import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import AnimatedMoodAvatar from './AnimatedMoodAvatar.jsx';

function passwordStrength(p) {
  if (!p) return null;
  let score = 0;
  if (p.length >= 6) score += 1;
  if (p.length >= 10) score += 1;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score += 1;
  if (/\d/.test(p) || /[^A-Za-z0-9]/.test(p)) score += 1;
  if (score <= 1) return { label: 'Lemah', color: 'bg-rose-400', w: '33%' };
  if (score <= 2) return { label: 'Sedang', color: 'bg-amber-400', w: '66%' };
  return { label: 'Kuat', color: 'bg-emerald-400', w: '100%' };
}

export default function AuthGate({ actions, error, loading }) {
  const [tab, setTab] = useState('join'); // 'join' | 'create' | 'forgot'
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const switchTab = (next) => {
    setTab(next);
    setPassword('');
    setConfirmPass('');
  };

  const strength = tab !== 'join' ? passwordStrength(password) : null;
  const passMatches = tab === 'join' || password === confirmPass;

  const isFormValid =
    name.trim().length > 0 &&
    (tab === 'create'
      ? password.trim().length >= 6 && passMatches
      : tab === 'join'
        ? code.trim().length >= 6 && password.trim().length >= 4
        : code.trim().length >= 6 && recoveryCode.trim().length >= 8 && password.trim().length >= 6 && passMatches);

  const go = (e) => {
    e?.preventDefault();
    if (!isFormValid || loading) return;
    if (tab === 'create') actions.create(name, password);
    else if (tab === 'join') actions.join(code, name, password);
    else actions.resetPassword(code, name, recoveryCode, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.form
        onSubmit={go}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-md space-y-4"
      >
        <div className="flex justify-center gap-2 -mb-2">
          <AnimatedMoodAvatar mood="love" tone="peach" size={84} />
          <AnimatedMoodAvatar mood="happy" tone="lilac" size={84} />
        </div>
        <h1 className="font-display text-3xl font-bold text-center">Nookly</h1>
        <p className="text-center text-sm opacity-70 -mt-2">
          {tab === 'forgot'
            ? 'Pulihkan akun dengan Kode Pemulihan.'
            : 'Ruang private berdua untuk cerita dan mood.'}
        </p>

        <div className="grid grid-cols-2 gap-2">
          {[
            ['join', 'Masuk / Gabung'],
            ['create', 'Buat Ruang Baru'],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={`chip justify-center !py-2 ${tab === k ? 'chip-on' : ''}`}
              onClick={() => switchTab(k)}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {tab !== 'create' && (
            <input
              className="field uppercase tracking-widest font-mono"
              placeholder="Kode ruang (6 digit)"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              aria-label="Kode ruang"
            />
          )}

          <input
            className="field"
            placeholder="Nama panggilanmu"
            maxLength={20}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Nama"
          />

          {tab === 'forgot' && (
            <div className="relative">
              <input
                className="field uppercase tracking-wider font-mono pl-10"
                placeholder="Kode pemulihan (NKLY-XXXX-XXXX)"
                maxLength={16}
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                aria-label="Kode pemulihan"
              />
              <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
            </div>
          )}

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="field pr-10"
              placeholder={
                tab === 'join'
                  ? 'Kata sandi akun (min. 6 untuk akun baru)'
                  : tab === 'forgot'
                    ? 'Kata sandi baru (min. 6 karakter)'
                    : 'Buat kata sandi (min. 6 karakter)'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Kata sandi"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 transition p-1"
              onClick={() => setShowPassword((v) => !v)}
              title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {strength && (
            <div className="space-y-1 px-1">
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: strength.w }} />
              </div>
              <div className="text-[11px] opacity-70 flex justify-between">
                <span>Kekuatan sandi: <strong>{strength.label}</strong></span>
                <span className="flex items-center gap-1"><ShieldCheck size={12} /> PBKDF2</span>
              </div>
            </div>
          )}

          {tab !== 'join' && (
            <div>
              <input
                type={showPassword ? 'text' : 'password'}
                className="field"
                placeholder="Konfirmasi kata sandi"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                aria-label="Konfirmasi kata sandi"
              />
              {confirmPass && !passMatches && (
                <p className="text-xs text-rose-400 font-semibold mt-1 px-1">Kata sandi tidak cocok</p>
              )}
            </div>
          )}
        </div>

        {error && (
          <p className="text-center text-sm font-bold text-rose-400" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-warm w-full py-3" disabled={loading || !isFormValid}>
          {loading
            ? 'Memproses...'
            : tab === 'create'
              ? 'Buat Ruang & Akun'
              : tab === 'forgot'
                ? 'Reset Kata Sandi'
                : 'Masuk ke Ruang'}
        </button>

        <div className="text-center">
          {tab === 'forgot' ? (
            <button
              type="button"
              onClick={() => switchTab('join')}
              className="text-xs font-bold opacity-75 hover:opacity-100 underline"
            >
              Kembali ke halaman Masuk
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchTab('forgot')}
              className="text-xs font-bold opacity-75 hover:opacity-100 underline"
            >
              Lupa kata sandi?
            </button>
          )}
        </div>
      </motion.form>
    </div>
  );
}
