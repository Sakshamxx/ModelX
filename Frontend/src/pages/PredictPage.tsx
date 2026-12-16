import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Cpu, Loader2, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AuthGate } from '../components/ui/AuthGate';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBanner } from '../components/ui/StatusBanner';
import { useSession } from '../hooks/useSession';
import { api, type PriceResult, type SampleSchema, type TierResult } from '../lib/api';

const CAP_LABEL: Record<string, string> = {
  supports_vision: 'Vision',
  supports_function_calling: 'Tool calling',
  supports_reasoning: 'Reasoning',
  supports_prompt_caching: 'Prompt caching',
  supports_pdf_input: 'PDF input',
  supports_web_search: 'Web search',
  supports_audio_input: 'Audio input',
  supports_audio_output: 'Audio output',
  supports_video_input: 'Video input',
  supports_response_schema: 'Structured output',
  supports_computer_use: 'Computer use',
  supports_system_messages: 'System messages',
};

const TIER_BADGE: Record<string, string> = {
  Budget: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  Standard: 'border-sky-400/35 bg-sky-500/15 text-sky-200',
  Premium: 'border-accent/45 bg-accent/20 text-purple-100',
};

const pretty = (col: string) =>
  CAP_LABEL[col] ?? col.replace(/^supports_/, '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

type Values = Record<string, string | boolean | null>;

function toInitialValues(s: SampleSchema): Values {
  const init: Values = {};
  for (const c of s.feature_order) {
    const v = s.example[c];
    init[c] = typeof v === 'boolean' ? v : v === null || v === undefined ? '' : String(v);
  }
  return init;
}

export default function PredictPage() {
  const { session, ready } = useSession();
  const [schema, setSchema] = useState<SampleSchema | null>(null);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [price, setPrice] = useState<PriceResult | null>(null);
  const [tier, setTier] = useState<TierResult | null>(null);
  const [actualPrice, setActualPrice] = useState('');
  const [correctTier, setCorrectTier] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbStatus, setFbStatus] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const loadSchema = useCallback(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setSchemaLoading(true);
        setError(null);
      }
    });
    api
      .sampleFeatures()
      .then((s) => {
        if (cancelled) return;
        setSchema(s);
        setValues(toInitialValues(s));
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load model schema from backend.');
      })
      .finally(() => {
        if (!cancelled) setSchemaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    return loadSchema();
  }, [session, loadSchema]);

  if (!ready) return null;
  if (!session) {
    return (
      <AuthGate
        title="Sign in to predict model pricing"
        description="Run live regression price estimates, tier classifications, and submit retraining feedback under your account."
      />
    );
  }

  const strings = schema?.feature_order.filter((c) => typeof schema.example[c] === 'string') ?? [];
  const numbers = schema?.feature_order.filter((c) => typeof schema.example[c] === 'number') ?? [];
  const bools = schema?.feature_order.filter((c) => typeof schema.example[c] === 'boolean') ?? [];
  const enabledCapsCount = bools.filter((c) => Boolean(values[c])).length;

  function payload(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const c of schema?.feature_order ?? []) {
      const v = values[c];
      if (typeof schema?.example[c] === 'number') {
        out[c] = v === '' || v === null ? null : Number(v);
      } else {
        out[c] = v === '' ? null : v;
      }
    }
    return out;
  }

  function resetToSample() {
    if (!schema) return;
    setValues(toInitialValues(schema));
    setFbStatus(null);
    setError(null);
  }

  async function onPredict(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFbStatus(null);
    setLoading(true);
    try {
      const f = payload();
      const [p, t] = await Promise.all([api.predictPrice(f), api.predictTier(f)]);
      setPrice(p);
      setTier(t);
      setCorrectTier('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed.');
    } finally {
      setLoading(false);
    }
  }

  async function sendPriceFeedback() {
    const n = Number(actualPrice);
    if (actualPrice.trim() === '' || Number.isNaN(n) || n < 0) {
      setFbStatus({ tone: 'error', text: 'Enter a valid non-negative price first.' });
      return;
    }
    setFbBusy(true);
    try {
      await api.feedbackPrice(payload(), n, price?.predicted_price_per_1m_output_tokens);
      setFbStatus({ tone: 'success', text: 'Price saved to the retraining pool.' });
    } catch (err) {
      setFbStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not save feedback.' });
    } finally {
      setFbBusy(false);
    }
  }

  async function sendTierFeedback() {
    if (!tier?.history_id || !correctTier) {
      setFbStatus({
        tone: 'error',
        text: tier ? 'Select the correct tier first.' : 'Run a prediction before submitting a tier correction.',
      });
      return;
    }
    setFbBusy(true);
    try {
      await api.feedbackTier(tier.history_id, correctTier);
      setFbStatus({ tone: 'success', text: 'Tier correction saved for retraining.' });
    } catch (err) {
      setFbStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not save feedback.' });
    } finally {
      setFbBusy(false);
    }
  }

  return (
    <main id="main-content" className="min-h-screen bg-void px-4 pb-24 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl">
        <PageHeader
          eyebrow="Workspace"
          title="Predict and Analyze"
          description="Configure model metadata, token limits, and capabilities to estimate output token cost and pricing tier."
          action={
            schema && (
              <button type="button" onClick={resetToSample} className="mx-btn-secondary">
                <RotateCcw size={14} />
                Reset to sample
              </button>
            )
          }
        />

        {error && <StatusBanner tone="error" message={error} onRetry={!schema ? loadSchema : undefined} className="mt-6" />}

        {schemaLoading && !schema ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <div className="h-48 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
              <div className="h-56 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
            </div>
            <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
          </div>
        ) : !schema ? (
          <div className="mx-card mt-8 p-10 text-center">
            <Cpu size={24} className="mx-auto text-white/40" />
            <p className="mt-3 text-base font-medium text-white">Model schema unavailable</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-white/55">
              Start the FastAPI backend on port 8000 (with trained <code className="font-mono">.pkl</code> models) and retry.
            </p>
            <button type="button" onClick={loadSchema} className="mx-btn-secondary mt-5">
              Retry connection
            </button>
          </div>
        ) : (
          <form onSubmit={onPredict} className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <section className="mx-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">Model identity</h2>
                  <span className="text-xs text-white/45">{strings.length} fields</span>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {strings.map((c) => (
                    <label key={c} className="block">
                      <span className="mb-1.5 block text-xs font-medium text-white/60">{pretty(c)}</span>
                      <input
                        value={(values[c] as string) ?? ''}
                        onChange={(e) => setValues((v) => ({ ...v, [c]: e.target.value }))}
                        placeholder={String(schema.example[c] ?? '')}
                        className="mx-input"
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section className="mx-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">Scale and pricing</h2>
                  <span className="text-xs text-white/45">{numbers.length} numeric metrics</span>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {numbers.map((c) => (
                    <label key={c} className="block">
                      <span className="mb-1.5 block text-xs font-medium text-white/60">{pretty(c)}</span>
                      <input
                        value={(values[c] as string) ?? ''}
                        onChange={(e) => setValues((v) => ({ ...v, [c]: e.target.value }))}
                        placeholder={String(schema.example[c] ?? '')}
                        inputMode="decimal"
                        className="mx-input font-mono tabular-nums"
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section className="mx-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">Capabilities</h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-xs text-white/60 tabular-nums">
                    {enabledCapsCount} / {bools.length} enabled
                  </span>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {bools.map((c) => {
                    const active = Boolean(values[c]);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setValues((v) => ({ ...v, [c]: !v[c] }))}
                        className={`mx-focus flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-all ${
                          active
                            ? 'border-accent/60 bg-accent/15 text-white'
                            : 'border-white/10 bg-black/40 text-white/60 hover:border-white/20 hover:text-white/90'
                        }`}
                      >
                        <span>{pretty(c)}</span>
                        <span
                          aria-hidden
                          className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                            active ? 'justify-end bg-accent' : 'justify-start bg-white/15'
                          }`}
                        >
                          <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <button type="submit" disabled={loading} className="mx-btn-primary w-full py-4">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {loading ? 'Analyzing model specs…' : 'Predict and Analyze'}
              </button>
            </div>

            <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <section className="mx-card-elevated p-6">
                <h2 className="text-sm font-semibold text-white">Prediction Result</h2>
                {!price || !tier ? (
                  <div className="mt-4 rounded-2xl border border-dashed border-white/12 bg-black/30 p-6 text-center">
                    <SlidersHorizontal size={20} className="mx-auto text-white/35" />
                    <p className="mt-2.5 text-sm text-white/65">Ready to analyze</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/45">
                      Adjust features on the left and run <strong className="font-medium text-white/70">Predict and Analyze</strong> to view cost and tier probabilities.
                    </p>
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <p className="mt-4 bg-gradient-to-b from-white to-white/65 bg-clip-text font-mono text-4xl font-semibold tabular-nums text-transparent">
                      ${price.predicted_price_per_1m_output_tokens.toFixed(4)}
                    </p>
                    <p className="mt-1 text-xs text-white/55">Estimated USD per 1M output tokens</p>

                    <div className="mt-4 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${
                          TIER_BADGE[tier.predicted_tier] ?? 'border-accent/40 bg-accent/15 text-white'
                        }`}
                      >
                        {tier.predicted_tier} tier
                      </span>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      {Object.entries(tier.probabilities)
                        .sort(([, a], [, b]) => b - a)
                        .map(([k, v]) => (
                          <div key={k}>
                            <div className="mb-1 flex justify-between text-xs text-white/65">
                              <span>{k}</span>
                              <span className="font-mono tabular-nums">{(v * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                              <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${v * 100}%` }} />
                            </div>
                          </div>
                        ))}
                    </div>

                    <p className="mt-4 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[11px] text-white/50">
                      <CheckCircle2 size={13} className={price.logged ? 'text-emerald-400' : 'text-white/35'} />
                      {price.logged ? 'Saved to your history' : 'Not saved (database unreachable)'}
                    </p>
                  </motion.div>
                )}
              </section>

              <section className="mx-card p-6">
                <h2 className="text-sm font-semibold text-white">Teach the model</h2>
                <p className="mt-1 text-xs text-white/50">Submit ground-truth pricing or tier corrections for retraining.</p>

                <label className="mt-4 block">
                  <span className="mb-1.5 block text-xs font-medium text-white/60">Real price observed ($ / 1M)</span>
                  <input
                    value={actualPrice}
                    onChange={(e) => setActualPrice(e.target.value)}
                    placeholder="e.g. 2.50"
                    inputMode="decimal"
                    className="mx-input font-mono tabular-nums"
                  />
                </label>
                <button
                  type="button"
                  disabled={fbBusy}
                  onClick={sendPriceFeedback}
                  className="mx-btn-secondary mt-2.5 w-full"
                >
                  Submit price
                </button>

                <label className="mt-5 block">
                  <span className="mb-1.5 block text-xs font-medium text-white/60">Correct tier (if misclassified)</span>
                  <select
                    value={correctTier}
                    onChange={(e) => setCorrectTier(e.target.value)}
                    className="mx-input"
                  >
                    <option value="">Select tier…</option>
                    {schema.tiers.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={fbBusy}
                  onClick={sendTierFeedback}
                  className="mx-btn-secondary mt-2.5 w-full"
                >
                  Submit correction
                </button>

                {fbStatus && <StatusBanner tone={fbStatus.tone} message={fbStatus.text} className="mt-4" />}
              </section>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
