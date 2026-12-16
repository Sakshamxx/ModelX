import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LiquidBox } from '../liquid/LiquidStage';
import { useLandingData } from './useLandingData';

interface WeekPoint {
  week: string;
  median: number;
  min: number;
  models: number;
}

function fmtUsd(value: number) {
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(3)}`;
  return `$${value.toFixed(4)}`;
}

interface TooltipPayloadItem {
  dataKey?: string;
  value?: number;
  payload?: WeekPoint;
}

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  return (
    <div className="rounded-2xl border border-white/15 bg-[#100e17]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-xl">
      <p className="font-medium text-white/90">Week of {label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-white/65">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: entry.dataKey === 'median' ? '#a855f7' : '#38bdf8' }}
              />
              {entry.dataKey === 'median' ? 'Median' : 'Cheapest'}
            </span>
            <span className="font-mono font-medium tabular-nums text-white">
              {typeof entry.value === 'number' ? fmtUsd(entry.value) : '—'}
            </span>
          </div>
        ))}
        {point && (
          <p className="border-t border-white/10 pt-1 text-[11px] text-white/45 tabular-nums">
            {point.models.toLocaleString()} priced models
          </p>
        )}
      </div>
    </div>
  );
}

export function PriceTrendChart() {
  const data = useLandingData<WeekPoint[]>('price-trend.json');
  if (!data) {
    return <div className="h-80 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />;
  }

  return (
    <LiquidBox id="chart-trend" className="p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-white/65">Median vs. cheapest input price per 1M tokens · log scale</p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-white/60">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Median
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Cheapest
          </span>
        </div>
      </div>
      <div className="h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 4, right: 8, top: 8, bottom: 4 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="week"
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
              minTickGap={72}
              tickFormatter={(w: string) => w.slice(0, 7)}
            />
            <YAxis
              scale="log"
              domain={['auto', 'auto']}
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => (v < 0.01 ? `$${v.toFixed(3)}` : v < 1 ? `$${v.toFixed(2)}` : `$${v}`)}
              width={60}
            />
            <Tooltip content={<TrendTooltip />} />
            <Line type="monotone" dataKey="median" stroke="#a855f7" strokeWidth={2.25} dot={false} activeDot={{ r: 4 }} />
            <Line
              type="monotone"
              dataKey="min"
              stroke="#38bdf8"
              strokeWidth={1.75}
              dot={false}
              opacity={0.9}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </LiquidBox>
  );
}
