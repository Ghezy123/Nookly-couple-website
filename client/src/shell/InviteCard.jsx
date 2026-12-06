import { useState } from 'react';
import { Copy } from 'lucide-react';

export default function InviteCard({ info }) {
  const [copied, setCopied] = useState(false);
  if (info.partner) return null;
  return (
    <div className="card !p-3.5 sm:!p-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
      <div className="min-w-0">
        <div className="text-xs sm:text-sm opacity-70">Kode undangan untuk pasanganmu</div>
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-[.18em] sm:tracking-[.25em]">{info.inviteCode}</div>
      </div>
      <button className="btn-soft shrink-0 text-sm" onClick={() => { navigator.clipboard?.writeText(info.inviteCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Copy size={16} />{copied ? 'Tersalin' : 'Salin'}</button>
    </div>
  );
}
