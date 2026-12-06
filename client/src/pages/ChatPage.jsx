import { useEffect, useRef, useState } from 'react';
import { Flame, Image as ImageIcon, Send } from 'lucide-react';
import { api } from '../api.js';
import { isSupabaseConfigured, supabase } from '../supabase.js';

const QUICK_EMOJIS = ['❤️', '😘', '🥺', '😂', '🔥', '🫂'];

const fmtTime = (ts) =>
  new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

async function compressChatImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const max = 900;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ChatPage({ info, pet, onRefreshPet, onOpenPet, onNotifySent }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const channelRef = useRef(null);

  const load = async () => {
    try {
      const r = await api.chatList();
      setMessages(r.messages || []);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    load();
    if (isSupabaseConfigured && supabase && info?.inviteCode) {
      const ch = supabase
        .channel(`chat-${info.inviteCode}`, { config: { broadcast: { self: false } } })
        .on('broadcast', { event: 'new_msg' }, ({ payload }) => {
          if (payload?.message) {
            setMessages((prev) =>
              prev.some((m) => m.id === payload.message.id) ? prev : [...prev, payload.message]
            );
            onRefreshPet?.();
          }
        })
        .subscribe();
      channelRef.current = ch;
      return () => {
        supabase.removeChannel(ch);
        channelRef.current = null;
      };
    }
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, 4000);
    return () => clearInterval(t);
  }, [info?.inviteCode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMessage = async (body, msgType = 'text') => {
    if (!body || sending) return;
    setSending(true);
    try {
      const res = await api.chatSend(body, msgType);
      if (res?.message) {
        setMessages((prev) => [...prev, res.message]);
        channelRef.current?.send({
          type: 'broadcast',
          event: 'new_msg',
          payload: { message: res.message },
        });
        onNotifySent?.(msgType === 'image' ? 'Mengirim foto 📷' : body.slice(0, 40));
      }
      if (msgType === 'text') setText('');
      await onRefreshPet?.();
    } finally {
      setSending(false);
    }
  };

  const onPickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await compressChatImage(file);
    await sendMessage(dataUrl, 'image');
  };

  const mySlot = pet?.mySlot || 'A';
  const iChatted = mySlot === 'A' ? pet?.todayActiveA : pet?.todayActiveB;
  const partnerChatted = mySlot === 'A' ? pet?.todayActiveB : pet?.todayActiveA;

  return (
    <div className="max-w-2xl mx-auto px-2.5 sm:px-3 pt-2 lg:pt-0 pb-1 lg:pb-4 h-[calc(100dvh-8.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] lg:h-[calc(100dvh-2rem)] flex flex-col gap-2.5 sm:gap-3">
      {/* Header Chat + Streak Status */}
      <div className="card !py-2.5 sm:!py-3 !px-3.5 sm:!px-4 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h1 className="font-display text-base sm:text-lg font-bold leading-tight truncate">
            {info.partner?.name || 'Pasangan'}
          </h1>
          <div className="text-[11px] opacity-70 truncate">
            {iChatted && partnerChatted
              ? '🔥 Streak hari ini menyala!'
              : iChatted
                ? `Menunggu ${info.partner?.name || 'pasangan'} balas chat…`
                : 'Kirim 1 pesan untuk nyalakan streak hari ini'}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPet}
          className="badge px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shrink-0"
        >
          <Flame size={14} className="fill-current" />
          <span>{pet?.streakDays ?? 0} Hari</span>
        </button>
      </div>

      {/* Daftar Pesan */}
      <div className="card flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-60 text-sm">
            <div className="text-3xl mb-1">💬</div>
            <div>Belum ada chat. Mulai sapa pasanganmu!</div>
          </div>
        )}
        {messages.map((m) => {
          const mine = m.senderId === info.user.id;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[86%] sm:max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
                  mine ? 'badge rounded-br-sm' : 'chip !rounded-2xl !rounded-bl-sm !text-left'
                }`}
              >
                {m.msgType === 'image' ? (
                  <img src={m.body} alt="Foto chat" className="rounded-xl max-w-full max-h-56 sm:max-h-60 object-contain" />
                ) : (
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                )}
              </div>
              <span className="text-[10px] opacity-50 mt-0.5 px-1">{fmtTime(m.createdAt)}</span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick Emojis + Input Bar */}
      <div className="card !p-2 sm:!p-2.5 space-y-1.5 sm:space-y-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => sendMessage(em, 'text')}
              className="chip !px-2.5 !py-1 text-base shrink-0"
            >
              {em}
            </button>
          ))}
        </div>

        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(text.trim(), 'text');
          }}
        >
          <button
            type="button"
            className="btn-soft !p-2.5 shrink-0"
            onClick={() => fileRef.current?.click()}
            title="Kirim Foto"
          >
            <ImageIcon size={18} />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickImage} />

          <input
            className="field !py-2 sm:!py-2.5 text-base sm:text-sm min-w-0"
            placeholder="Tulis pesan…"
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
          />

          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="btn-warm !p-2.5 shrink-0"
            aria-label="Kirim"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
