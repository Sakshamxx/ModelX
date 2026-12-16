import { Building2, Database, Layers, TrendingDown } from 'lucide-react';
import { LiquidBox } from '../liquid/LiquidStage';
import { useLandingData } from './useLandingData';

interface Kpis {
  listings: number;
  uniqueModels: number;
  developers: number;
  providers: number;
  cheapestNow: number | null;
  dropPct: number | null;
}

const fmt = (n: number) => n.toLocaleString('en-US');

export function KpiRow() {
  const kpis = useLandingData<Kpis>('kpis.json');

  if (!kpis) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
        ))}
      </div>
    );
  }

  const items = [
    {
      value: fmt(kpis.listings),
      label: 'Model listings',
      detail: `Across ${fmt(kpis.providers)} providers`,
      Icon: Database,
    },
    {
      value: fmt(kpis.uniqueModels),
      label: 'Unique models',
      detail: 'Tracked in 2026 catalog',
      Icon: Layers,
    },
    {
      value: fmt(kpis.developers),
      label: 'AI developers',
      detail: 'Open & frontier labs',
      Icon: Building2,
    },
    {
      value: kpis.dropPct !== null ? `−${kpis.dropPct}%` : '—',
      label: 'Median price drop',
      detail: kpis.cheapestNow !== null ? `Now $${kpis.cheapestNow.toFixed(2)} / 1M input` : 'Since 2023',
      Icon: TrendingDown,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ value, label, detail, Icon }, i) => (
        <LiquidBox key={label} id={`kpi-${i}`} className="group p-6 transition-colors hover:border-white/25">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-white/55">{label}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-accent/90 transition-colors group-hover:border-accent/40 group-hover:bg-accent/10">
              <Icon size={15} />
            </span>
          </div>
          <p className="mt-3 bg-gradient-to-b from-white to-white/65 bg-clip-text font-mono text-3xl font-semibold tracking-tight tabular-nums text-transparent">
            {value}
          </p>
          <p className="mt-1.5 text-xs text-white/45">{detail}</p>
        </LiquidBox>
      ))}
    </div>
  );
}
