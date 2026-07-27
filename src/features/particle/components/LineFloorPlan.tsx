'use client';
import { useMemo } from 'react';
import { Panel } from '@/components/common/Panel';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useT } from '@/i18n/I18nProvider';
import { level, rangeLevel, type Level } from '@/lib/thresholds';
import { fmt } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  LINE_DOTS,
  LINE_STATIONS,
  LINE_LANES,
  dotX,
  dotY,
} from '../lineFloorPlan';
import type { AverageReading } from '../types';

type NodeState = 'offline' | Level;

const DOT: Record<NodeState, string> = {
  offline: 'bg-slate-600 ring-slate-600/40',
  ok: 'bg-ok ring-ok/40',
  warn: 'bg-warn ring-warn/50',
  danger: 'bg-danger ring-danger/50',
};
/** Khoá i18n theo trạng thái (dịch tại chỗ render vì t() là hook). */
const STATE_KEY: Record<NodeState, string> = {
  offline: 'particle.stateNotConnected',
  ok: 'common.normal',
  warn: 'common.warning',
  danger: 'particle.stateOverThreshold',
};

function nodeState(avg: AverageReading | undefined): NodeState {
  if (!avg) return 'offline';
  const levels: Level[] = [
    level('p05', avg.p05),
    level('p50', avg.p50),
    rangeLevel('temperature', avg.temperature),
    rangeLevel('humidity', avg.humidity),
  ];
  if (levels.includes('danger')) return 'danger';
  if (levels.includes('warn')) return 'warn';
  return 'ok';
}

const n1 = (v: number | null) => (v == null ? '—' : v.toFixed(1));

/**
 * Sơ đồ DÂY CHUYỀN 1K bám CHUẨN ảnh PPTX: 4 lane × 12 vị trí + nhãn trạm công đoạn.
 * Mỗi chấm = 1 cảm biến (MIC-NN), tô màu realtime; ô có thiết bị thật mới bấm xem lịch được.
 */
export default function LineFloorPlan({
  avgById,
  knownIds,
  onSelect,
}: {
  avgById: Record<string, AverageReading>;
  knownIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  const t = useT();
  const counts = useMemo(() => {
    const c: Record<NodeState, number> = {
      offline: 0,
      ok: 0,
      warn: 0,
      danger: 0,
    };
    for (const d of LINE_DOTS) c[nodeState(avgById[d.deviceId])] += 1;
    return c;
  }, [avgById]);

  return (
    <Panel
      title={t('particle.lineTitle')}
      action={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <LegendItem state="ok" count={counts.ok} />
          <LegendItem state="warn" count={counts.warn} />
          <LegendItem state="danger" count={counts.danger} />
          <LegendItem state="offline" count={counts.offline} />
        </div>
      }
    >
      <div className="w-full overflow-x-auto">
        <div className="relative mx-auto h-[300px] min-w-[940px] rounded-lg border border-edge/70 bg-bg/50">
          {/* 4 ray băng tải */}
          {Array.from({ length: LINE_LANES }, (_, lane) => (
            <div
              key={lane}
              className="absolute h-px bg-edge"
              style={{ left: '3%', right: '3%', top: `${dotY(lane)}%` }}
            />
          ))}

          {/* nhãn trạm công đoạn — dải TRÊN (TOP) / DƯỚI (BOT) khít cột */}
          {LINE_STATIONS.map((s) => (
            <span
              key={s.label}
              className="absolute -translate-x-1/2 whitespace-nowrap text-[8px] font-semibold leading-tight text-emerald-300/90"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              {s.label}
            </span>
          ))}

          {/* 48 cảm biến */}
          {LINE_DOTS.map((d) => {
            const avg = avgById[d.deviceId];
            const st = nodeState(avg);
            const real = knownIds.has(d.deviceId);
            return (
              <Tooltip key={d.deviceId}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => real && onSelect(d.deviceId)}
                    className={cn(
                      'absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1',
                      !real && 'cursor-default',
                    )}
                    style={{ left: `${dotX(d.col)}%`, top: `${dotY(d.lane)}%` }}
                  >
                    <span className="text-[9px] font-semibold leading-none text-muted-foreground">
                      {d.label}
                    </span>
                    <span
                      className={cn(
                        'h-3.5 w-3.5 rounded-full ring-2 transition-transform',
                        DOT[st],
                        real && 'hover:scale-125',
                        (st === 'warn' || st === 'danger') && 'animate-pulse',
                      )}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <div className="space-y-0.5 text-xs">
                    <div className="font-semibold">
                      {d.label} · {d.deviceId}
                    </div>
                    <div>
                      {t('common.status')}: {t(STATE_KEY[st])}
                    </div>
                    {avg ? (
                      <div className="text-muted-foreground">
                        0.5µm {fmt(avg.p05)} · 5.0µm {fmt(avg.p50)} ·{' '}
                        {n1(avg.temperature)}°C · {n1(avg.humidity)}%
                      </div>
                    ) : (
                      <div className="text-muted-foreground">
                        {t('particle.noDataReceived')}
                      </div>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">
        {t('particle.lineHintPre')}
        <span className="text-muted-foreground">{t('particle.lineHintMid')}</span>
        {t('particle.lineHintPost')}
      </p>
    </Panel>
  );
}

function LegendItem({ state, count }: { state: NodeState; count: number }) {
  const t = useT();
  return (
    <span className="flex items-center gap-1.5 text-muted-foreground">
      <span
        className={cn('h-2.5 w-2.5 rounded-full', DOT[state].split(' ')[0])}
      />
      {t(STATE_KEY[state])}
      <span className="font-semibold tabular-nums text-foreground">{count}</span>
    </span>
  );
}
