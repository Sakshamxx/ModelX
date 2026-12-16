import { AlertCircle, CheckCircle2, Info, RotateCw } from 'lucide-react';

type Tone = 'error' | 'success' | 'info';

const STYLES: Record<Tone, string> = {
  error: 'border-red-400/25 bg-red-500/10 text-red-200',
  success: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200',
  info: 'border-white/15 bg-white/[0.05] text-white/80',
};

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export function StatusBanner({
  tone = 'info',
  message,
  onRetry,
  className = '',
}: {
  tone?: Tone;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  const Icon = ICONS[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px] leading-snug ${STYLES[tone]} ${className}`}
    >
      <span className="flex items-start gap-2.5">
        <Icon size={16} className="mt-0.5 shrink-0" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20"
        >
          <RotateCw size={12} />
          Retry
        </button>
      )}
    </div>
  );
}
