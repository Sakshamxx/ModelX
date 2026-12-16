import { useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { LiquidBox } from '../liquid/LiquidStage';
import { useLandingData } from './useLandingData';

interface Dev {
  developer: string;
  listings: number;
  medianOutput: number;
  medianContext: number;
  avgCaps: number;
}

const COLORS = ['#a855f7', '#38bdf8', '#34d399', '#fbbf24', '#f472b6'];

const fmtCtx = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M` : `${Math.round(n / 1000)}K`;

interface RadarTooltipItem {
  name?: string;
  value?: number;
  color?: string;
}

function RadarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: RadarTooltipItem[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/15 bg-[#100e17]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-xl">
      <p className="font-medium text-white/90">{label} (indexed 0–100)</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-white/70">
              <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
              {entry.name}
            </span>
            <span className="font-mono font-medium tabular-nums text-white">{entry.value ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DeveloperRadar() {
  const devs = useLandingData<Dev[]>('developers.json');
  const [focused, setFocused] = useState<string | null>(null);

  if (!devs) {
    return <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />;
  }

  const top = devs.slice(0, 5);
  const maxListings = Math.max(...top.map((d) => d.listings), 1);
  const minPrice = Math.min(...top.map((d) => d.medianOutput));
  const maxCaps = Math.max(...top.map((d) => d.avgCaps), 1);
  const hasContext = top.some((d) => d.medianContext > 0);
  const maxCtx = hasContext ? Math.log(Math.max(...top.map((d) => d.medianContext), 1)) : 1;
  const maxEfficiency = Math.max(...top.map((d) => d.avgCaps / Math.max(d.medianOutput, 0.01)), 0.01);

  const metrics = [
    { key: 'scale', label: 'Catalog' },
    { key: 'value', label: 'Value' },
    { key: hasContext ? 'context' : 'efficiency', label: hasContext ? 'Context' : 'Feature / $' },
    { key: 'caps', label: 'Capabilities' },
  ];

  const data = metrics.map((m) => {
    const row: Record<string, string | number> = { metric: m.label };
    top.forEach((d) => {
      if (m.key === 'scale') row[d.developer] = Math.round((d.listings / maxListings) * 100);
      if (m.key === 'value') row[d.developer] = Math.round((minPrice / Math.max(d.medianOutput, 0.01)) * 100);
      if (m.key === 'context') {
        row[d.developer] =
          d.medianContext > 0 && maxCtx > 0
            ? Math.round((Math.log(Math.max(d.medianContext, 1)) / maxCtx) * 100)
            : 0;
      }
      if (m.key === 'efficiency') {
        row[d.developer] = Math.round(((d.avgCaps / Math.max(d.medianOutput, 0.01)) / maxEfficiency) * 100);
      }
      if (m.key === 'caps') row[d.developer] = Math.round((d.avgCaps / maxCaps) * 100);
    });
    return row;
  });

  return (
    <LiquidBox id="chart-radar" className="p-5 sm:p-6 md:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white/65">Top 5 developers indexed across catalog scale, pricing value, and capabilities</p>
        <p className="text-xs text-white/45">
          {focused ? `Highlighting ${focused} · click again to clear` : 'Hover or click a developer to isolate'}
        </p>
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[320px_1fr] lg:gap-8">
        <ol className="space-y-1.5">
          {top.map((d, i) => {
            const isSelected = focused === d.developer;
            const dimmed = focused !== null && !isSelected;
            const color = COLORS[i % COLORS.length];

            return (
              <li key={d.developer}>
                <button
                  type="button"
                  onMouseEnter={() => setFocused(d.developer)}
                  onMouseLeave={() => setFocused((prev) => (prev === d.developer ? null : prev))}
                  onClick={() => setFocused((prev) => (prev === d.developer ? null : d.developer))}
                  aria-pressed={isSelected}
                  className={`mx-focus flex w-full items-center gap-4 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                    isSelected
                      ? 'border-white/25 bg-white/[0.08]'
                      : 'border-transparent hover:border-white/10 hover:bg-white/[0.04]'
                  } ${dimmed ? 'opacity-45' : 'opacity-100'}`}
                >
                  <span
                    className="w-6 shrink-0 font-mono text-xl font-semibold tabular-nums"
                    style={{ color }}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-white">{d.developer}</span>
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                    </span>
                    <span className="mt-0.5 block font-mono text-xs tabular-nums text-white/55">
                      {d.listings.toLocaleString()} listings · ${d.medianOutput.toFixed(2)}/1M ·{' '}
                      {d.medianContext > 0 ? `${fmtCtx(d.medianContext)} ctx` : `${d.avgCaps.toFixed(1)} avg caps`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="h-72 sm:h-80 lg:h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="62%" margin={{ top: 16, right: 36, bottom: 16, left: 36 }}>
              <PolarGrid stroke="rgba(255,255,255,0.14)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.72)', fontSize: 11 }} />
              <Tooltip content={<RadarTooltip />} />
              {top.map((d, i) => {
                const isSelected = focused === d.developer;
                const dimmed = focused !== null && !isSelected;
                return (
                  <Radar
                    key={d.developer}
                    name={d.developer}
                    dataKey={d.developer}
                    stroke={COLORS[i % COLORS.length]}
                    fill={COLORS[i % COLORS.length]}
                    fillOpacity={isSelected ? 0.34 : dimmed ? 0.04 : 0.16}
                    strokeOpacity={dimmed ? 0.2 : 1}
                    strokeWidth={isSelected ? 2.8 : 2}
                  />
                );
              })}
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </LiquidBox>
  );
}
