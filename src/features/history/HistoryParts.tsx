'use client';
import { cn } from '@/lib/utils';
import type { TFunc } from '@/i18n/I18nProvider';

/** 1 dòng thống kê của StatsStrip. */
export interface SeriesStat {
  name: string;
  color: string;
  n: number;
  min: string;
  max: string;
  avg: string;
}

/** Bảng thống kê Min/Max/TB per chuỗi (URS Report Graph: Min/Max/Average). */
export function StatsStrip({ stats, t }: { stats: SeriesStat[]; t: TFunc }) {
  if (!stats.some((s) => s.n > 0)) return null;
  return (
    <div className="mt-3">
      <p className="mb-1 text-[11px] font-medium text-muted-foreground">
        {t('history.statTitle')}
      </p>
      <div className="overflow-x-auto rounded-lg border border-edge">
        <table className="w-full text-xs">
          <thead className="bg-panel2/60 text-muted-foreground">
            <tr className="text-left">
              <th className="px-3 py-1.5 font-medium">
                {t('history.statSeries')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statMin')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statMax')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statAvg')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statSamples')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge">
            {stats.map((s) => (
              <tr key={s.name}>
                <td className="px-3 py-1.5">
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                  {s.min}
                </td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                  {s.max}
                </td>
                <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-foreground">
                  {s.avg}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums text-muted-foreground">
                  {s.n}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ExportBtn({
  onClick,
  disabled,
  tone,
  icon,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  tone: 'emerald' | 'rose' | 'slate';
  icon: React.ReactNode;
  label: string;
}) {
  const cls =
    tone === 'emerald'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
      : tone === 'rose'
        ? 'border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
        : 'border-edge bg-panel2/40 text-muted-foreground hover:bg-panel2';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors disabled:opacity-40',
        cls,
      )}
    >
      {icon} {label}
    </button>
  );
}
