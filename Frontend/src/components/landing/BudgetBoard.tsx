import { LiquidBox } from '../liquid/LiquidStage';
import { useLandingData } from './useLandingData';

interface Cheap {
  model: string;
  developer: string;
  provider: string;
  price: number;
}

export function BudgetBoard() {
  const rows = useLandingData<Cheap[]>('cheapest.json');
  if (!rows) {
    return <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />;
  }
  const max = Math.max(...rows.map((r) => r.price), 0.001);

  return (
    <LiquidBox id="chart-budget" className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white/65">Lowest output prices across chat &amp; responses models</p>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/55">
          USD per 1M output tokens
        </span>
      </div>
      <ul className="space-y-4">
        {rows.map((r, i) => (
          <li
            key={`${r.model}-${r.provider}`}
            className="rounded-2xl border border-transparent p-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.03]"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] font-mono text-xs font-semibold text-white/70">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{r.model}</p>
                  <p className="truncate text-xs text-white/50">
                    {r.developer} · <span className="text-white/65">{r.provider}</span>
                  </p>
                </div>
              </div>
              <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-white">
                ${r.price.toFixed(3)}
              </p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(5, (r.price / max) * 100)}%`,
                  background:
                    i % 2
                      ? 'linear-gradient(90deg,#0ea5e9,#38bdf8)'
                      : 'linear-gradient(90deg,#7c3aed,#a855f7)',
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </LiquidBox>
  );
}
