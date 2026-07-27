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
import { FLOOR_ROOMS, FLOOR_SENSORS, type FloorSensor } from '../floorPlan';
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

/** Trạng thái 1 điểm theo 4 chỉ số bản gốc (0.5µm/5.0µm/nhiệt/ẩm). */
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
 * Sơ đồ vị trí đo (mặt bằng phòng sạch) DÙNG CHUNG — tô màu realtime theo `avgById`.
 * Dùng ở trang /Sơ đồ (FloorPlanView) lẫn GIỮA dashboard 1K (bám bản gốc).
 */
export default function FloorPlanMap({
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
    for (const s of FLOOR_SENSORS) c[nodeState(avgById[s.id])] += 1;
    return c;
  }, [avgById]);

  const openSensor = (s: FloorSensor) => {
    if (!knownIds.has(s.id)) return; // chưa có dữ liệu → chưa mở được lịch
    onSelect(s.id);
  };

  return (
    <Panel
      title={t('particle.floorPlanTitle')}
      action={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <LegendItem state="ok" count={counts.ok} />
          <LegendItem state="warn" count={counts.warn} />
          <LegendItem state="danger" count={counts.danger} />
          <LegendItem state="offline" count={counts.offline} />
        </div>
      }
    >
      {/* Khung tỉ lệ ~960×490; mọi phần tử định vị theo % */}
      <div className="relative mx-auto aspect-[960/490] w-full min-w-[680px] rounded-lg border border-edge/70 bg-bg/50">
        {FLOOR_ROOMS.map((r) => (
          <div
            key={r.label}
            className={cn(
              'absolute rounded-md border',
              r.main
                ? 'border-edge/80 bg-panel/20'
                : 'border-edge/60 bg-panel2/20',
            )}
            style={{
              left: `${r.x}%`,
              top: `${r.y}%`,
              width: `${r.w}%`,
              height: `${r.h}%`,
            }}
          >
            <span
              className={cn(
                'absolute left-1.5 top-1 truncate text-[10px] font-medium',
                r.main ? 'text-accent/70' : 'text-muted-foreground',
              )}
              style={{ maxWidth: '94%' }}
            >
              {r.label}
            </span>
          </div>
        ))}

        {FLOOR_SENSORS.map((s) => {
          const avg = avgById[s.id];
          const st = nodeState(avg);
          return (
            <Tooltip key={s.id + s.trh}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => openSensor(s)}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                >
                  <span
                    className={cn(
                      'h-3.5 w-3.5 rounded-full ring-2 transition-transform hover:scale-125',
                      DOT[st],
                      (st === 'warn' || st === 'danger') && 'animate-pulse',
                    )}
                  />
                  <span className="whitespace-nowrap text-[9px] font-semibold leading-tight text-muted-foreground">
                    {s.trh}
                  </span>
                  <span className="whitespace-nowrap text-[8px] leading-none text-muted-foreground">
                    {s.id}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold">
                    {s.trh} · S:{s.id}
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

      <p className="mt-3 text-[11px] text-muted-foreground">
        {t('particle.floorSerialPre')}
        <span className="text-muted-foreground">{t('particle.floorSerialMid')}</span>
        {t('particle.floorSerialPost')}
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
