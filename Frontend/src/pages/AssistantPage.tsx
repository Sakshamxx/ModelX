import { useCallback, useEffect, useState } from 'react';
import { Bot, Loader2, Send, Sparkles, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthGate } from '../components/ui/AuthGate';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBanner } from '../components/ui/StatusBanner';
import { useSession } from '../hooks/useSession';
import { api } from '../lib/api';

interface Msg {
  role: 'user' | 'assistant';
  text: string;
  when: string;
}

export default function AssistantPage() {
  const { session, ready } = useSession();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(() => {
    if (!session) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
    });
    api
      .history('rag', 50)
      .then((r) => {
        if (cancelled) return;
        const flat: Msg[] = [];
        for (const row of [...r.rows].reverse()) {
          flat.push({
            role: 'user',
            text: String(row.question ?? ''),
            when: String(row.created_at ?? ''),
          });
          flat.push({
            role: 'assistant',
            text: String(row.answer ?? ''),
            when: String(row.created_at ?? ''),
          });
        }
        setMsgs(flat);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load assistant conversations.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => loadHistory(), [loadHistory]);

  if (!ready) return null;
  if (!session) {
    return (
      <AuthGate
        title="Sign in to use the AI Assistant"
        description="Access your saved RAG Q&A conversations and model pricing guidance under your account."
      />
    );
  }

  return (
    <main id="main-content" className="flex min-h-screen flex-col bg-void px-4 pb-10 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
        <PageHeader
          eyebrow="Assistant"
          title="AI Assistant"
          description="Model selection and pricing Q&A backed by the ModelX dataset."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/15 px-3 py-1 text-xs font-medium text-purple-100">
              <Sparkles size={12} />
              RAG Engine · Final Phase
            </span>
          }
        />

        {error && <StatusBanner tone="error" message={error} onRetry={loadHistory} className="mt-6" />}

        <div className="mt-6 flex-1 space-y-4">
          {loading ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/60">
              <Loader2 size={16} className="animate-spin text-accent" />
              Loading conversations…
            </div>
          ) : msgs.length === 0 ? (
            <div className="mx-card p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/15 text-accent">
                <Bot size={22} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">No conversations yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/55">
                The live RAG answering engine arrives in the final phase. Once enabled, your model comparisons and
                saved Q&amp;A threads will appear here.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link to="/predict" className="mx-btn-primary">
                  Open Price Predictor
                </Link>
                <Link to="/history" className="mx-btn-secondary">
                  View Past Predictions
                </Link>
              </div>
            </div>
          ) : (
            msgs.map((m, i) => (
              <div key={`${m.when}-${m.role}-${i}`} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/20 text-accent"
                  >
                    <Bot size={15} />
                  </span>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[80%] ${
                    m.role === 'user'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'border border-white/12 bg-white/[0.05] text-white/90'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  <p className={`mt-1.5 font-mono text-[11px] ${m.role === 'user' ? 'text-gray-500' : 'text-white/45'}`}>
                    {String(m.when).replace('T', ' ').slice(0, 19)}
                  </p>
                </div>
                {m.role === 'user' && (
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80"
                  >
                    <User size={15} />
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        <div className="sticky bottom-4 mt-8 rounded-2xl border border-white/12 bg-[#100e17]/90 p-2 pl-4 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <input
              disabled
              aria-label="Assistant prompt (available in final phase)"
              placeholder="Live Q&A prompt arrives in the final phase…"
              className="w-full cursor-not-allowed bg-transparent text-sm text-white/45 outline-none placeholder:text-white/35"
            />
            <button
              type="button"
              disabled
              aria-label="Send (unavailable)"
              className="flex h-10 w-10 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white/35"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
