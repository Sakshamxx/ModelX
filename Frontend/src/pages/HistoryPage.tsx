import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, History as HistoryIcon, Loader2, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthGate } from '../components/ui/AuthGate';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBanner } from '../components/ui/StatusBanner';
import { useSession } from '../hooks/useSession';
import { api } from '../lib/api';

type Kind = 'predictions' | 'classifications' | 'feedback' | 'rag';
type Row = Record<string, unknown>;

const TABS: { id: Kind; label: string }[] = [
  { id: 'predictions', label: 'Prices' },
  { id: 'classifications', label: 'Tiers' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'rag', label: 'Assistant' },
];

const PAGE = 10;

function summary(kind: Kind, row: Row): string {
  if (kind === 'predictions') return `$${Number(row.predicted_price ?? 0).toFixed(4)} / 1M output tokens`;
  if (kind === 'classifications') {
    return `${String(row.predicted_tier ?? '?')}${row.actual_tier ? ` → ${row.actual_tier}` : ' tier'}`;
  }
  if (kind === 'feedback') return `$${Number(row.actual_price ?? 0).toFixed(4)} actual reported`;
  return String(row.question ?? '').slice(0, 90) || 'Assistant query';
}

export default function HistoryPage() {
  const { session, ready } = useSession();
  const [kind, setKind] = useState<Kind>('predictions');
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadHistory = useCallback(
    (targetKind: Kind) => {
      if (!session) return;
      let cancelled = false;
      Promise.resolve().then(() => {
        if (!cancelled) {
          setLoading(true);
          setError(null);
          setPage(0);
          setOpen(null);
        }
      });
      api
        .history(targetKind, 100)
        .then((r) => {
          if (!cancelled) setRows(r.rows);
        })
        .catch((e) => {
          if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load history.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    },
    [session],
  );

  useEffect(() => loadHistory(kind), [kind, loadHistory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q)) : rows;
    return [...list].sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')));
  }, [rows, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const view = filtered.slice(page * PAGE, page * PAGE + PAGE);

  async function copyPayload(id: string, data: unknown) {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  }

  if (!ready) return null;
  if (!session) {
    return (
      <AuthGate
        title="Sign in to view your history"
        description="Inspect past price predictions, tier classifications, submitted feedback, and assistant logs."
      />
    );
  }

  return (
    <main id="main-content" className="min-h-screen bg-void px-4 pb-24 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl">
        <PageHeader
          eyebrow="Archive"
          title="Past Predictions"
          description="Browse your saved regression estimates, tier classifications, feedback submissions, and assistant logs."
          action={
            <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-white/65 tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
            </span>
          }
        />

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="History categories"
            className="flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] p-1"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={kind === t.id}
                onClick={() => setKind(t.id)}
                className={`mx-focus shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                  kind === t.id
                    ? 'bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-white/55 hover:text-white/85'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              value={query}
              aria-label="Search history records"
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Filter by model, tier, price…"
              className="mx-input pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  setPage(0);
                }}
                className="mx-focus absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/45 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/60">
            <Loader2 size={16} className="animate-spin text-accent" />
            Loading records…
          </div>
        ) : error ? (
          <StatusBanner tone="error" message={error} onRetry={() => loadHistory(kind)} className="mt-8" />
        ) : view.length === 0 ? (
          <div className="mx-card mt-8 p-10 text-center sm:p-12">
            <HistoryIcon size={24} className="mx-auto text-white/35" />
            <p className="mt-3 text-base font-medium text-white">Nothing here yet</p>
            <p className="mt-1.5 text-sm text-white/55">
              {query ? 'No records match your filter.' : 'Run a prediction and it will appear here automatically.'}
            </p>
            {!query && (
              <Link to="/predict" className="mx-btn-primary mt-6">
                Predict now
              </Link>
            )}
          </div>
        ) : (
          <>
            <ul className="mt-6 space-y-3">
              {view.map((r, idx) => {
                const id = String(r.id ?? `${kind}-${page}-${idx}`);
                const expanded = open === id;
                const payloadData = r.features ?? r;
                return (
                  <li key={id} className="mx-card overflow-hidden hover:border-white/20">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : id)}
                      className="mx-focus flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-sm font-medium text-white">
                          {summary(kind, r)}
                        </span>
                        <span className="mt-1 block text-xs text-white/50">
                          {String(r.created_at ?? '').replace('T', ' ').slice(0, 19) || 'Unknown date'}
                          {typeof r.model_name === 'string' ? ` · ${r.model_name}` : ''}
                        </span>
                      </span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-white/50 transition-transform duration-200 ${expanded ? 'rotate-180 text-white' : ''}`}
                      />
                    </button>
                    {expanded && (
                      <div className="border-t border-white/10 bg-black/50 p-4 sm:p-5">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-[11px] font-medium uppercase tracking-wider text-white/45">
                            Payload details
                          </span>
                          <button
                            type="button"
                            onClick={() => copyPayload(id, payloadData)}
                            className="mx-focus inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-white/70 transition-colors hover:bg-white/[0.1] hover:text-white"
                          >
                            {copiedId === id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                            {copiedId === id ? 'Copied' : 'Copy JSON'}
                          </button>
                        </div>
                        <pre className="max-h-72 overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs leading-relaxed text-white/75">
                          {JSON.stringify(payloadData, null, 2)}
                        </pre>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex items-center justify-between text-sm text-white/60">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="mx-btn-secondary px-4 py-2 text-xs"
              >
                Previous
              </button>
              <span className="font-mono text-xs tabular-nums">
                Page {page + 1} of {pages} · {filtered.length} rows
              </span>
              <button
                type="button"
                disabled={page + 1 >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="mx-btn-secondary px-4 py-2 text-xs"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
