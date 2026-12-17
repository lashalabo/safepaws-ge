import React, { useEffect, useRef, useState } from 'react';
import { Lock, Send, X } from 'lucide-react';
import { useI18n } from '../i18n';
import {
  listChatMessages,
  sendChatMessage,
  subscribeChatThread,
} from '../services/dataService';
import type { ChatMessage, PublicFosterHost } from '../types/domain';

interface FosterChatModalProps {
  foster: PublicFosterHost | null;
  onClose: () => void;
}

export function FosterChatModal({
  foster,
  onClose,
}: FosterChatModalProps): React.ReactElement | null {
  const { t } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!foster) return;
    let mounted = true;
    listChatMessages(foster.id).then((list) => {
      if (mounted) setMessages(list);
    });
    const unsubscribe = subscribeChatThread(foster.id, (incoming) => {
      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
      );
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [foster]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!foster) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await sendChatMessage(foster.id, draft);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setMessages((prev) =>
      prev.some((m) => m.id === res.value.id) ? prev : [...prev, res.value],
    );
    setDraft('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-[82dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between bg-brand-teal px-4 py-3 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-extrabold">
              {t.foster.chat.title} · {foster.displayName}
            </h2>
            <p className="truncate text-[11px] text-teal-100">
              {foster.neighborhood}
            </p>
          </div>
          <button
            type="button"
            aria-label={t.foster.chat.closeBtn}
            onClick={onClose}
            className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-purple-100 bg-pastel-sky/70 px-4 py-2 text-[11px] font-medium text-sky-950">
          <Lock className="h-3.5 w-3.5 shrink-0 text-brand-teal" />
          <span>{t.foster.chat.privacyHint}</span>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto bg-brand-bg/50 p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.isOwn ? 'items-end' : 'items-start'
              }`}
            >
              <span className="mb-0.5 text-[10px] font-semibold text-slate-400">
                {msg.senderAlias}
              </span>
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${
                  msg.isOwn
                    ? 'bg-brand-teal text-white'
                    : 'bg-pastel-lavender text-slate-800'
                }`}
              >
                {msg.body}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {errorMsg && (
          <div className="bg-pastel-rose px-4 py-1.5 text-xs font-semibold text-rose-900">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-purple-100 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t.foster.chat.placeholder}
            className="flex-1 rounded-2xl border border-purple-100 bg-brand-bg px-3.5 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex h-10 items-center justify-center gap-1 rounded-2xl bg-brand-teal px-3.5 text-xs font-extrabold text-white hover:bg-brand-teal-dark disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{t.foster.chat.sendBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
