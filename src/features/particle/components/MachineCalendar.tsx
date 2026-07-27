'use client';
import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Cpu, ChevronLeft } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setDetailView } from '@/store/uiSlice';
import { useGetDailyQuery } from '../store/particleApi';
import { MonthCalendar } from '@/components/common/MonthCalendar';
import { EmptyState } from '@/components/common/EmptyState';
import { DeviceStatusBadge } from '@/components/common/DeviceStatusBadge';
import { fmt, fmtCompact } from '@/lib/format';
import { LEVEL_TEXT, level, type Level } from '@/lib/thresholds';
import { deviceLabel } from '@/lib/device';
import type { Device, DailyReading, AverageReading } from '../types';
import { cn } from '@/lib/utils';

const pad = (n: number) => String(n).padStart(2, '0');

const VN_TZ = 'Asia/Ho_Chi_Minh';
/** Phần ngày (y, m 1-12, d) theo GIỜ VN của một Date — không phụ thuộc tz trình duyệt. */
function vnParts(date: Date): { y: number; m: number; d: number } {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: VN_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}
/** Mốc UTC của nửa đêm VN cho ngày y-m(1-12)-d (VN cố định UTC+7, không DST). */
function vnMidnightISO(y: number, m1: number, d: number): string {
  return new Date(Date.UTC(y, m1 - 1, d) - 7 * 3600 * 1000).toISOString();
}

function worstLevel(d: DailyReading): Level {
  const ls = [
    level('p03', d.p03),
    level('p05', d.p05),
    level('p10', d.p10),
    level('p50', d.p50),
  ];
  return ls.includes('danger') ? 'danger' : ls.includes('warn') ? 'warn' : 'ok';
}

const LEVEL_CELL: Record<Level, string> = {
  ok: 'border-edge bg-panel2/40 hover:border-accent/60',
  warn: 'border-warn/40 bg-warn/10 hover:border-warn',
  danger: 'border-danger/40 bg-danger/10 hover:border-danger',
};

/** Lịch tháng theo máy: chọn máy ở DANH SÁCH MÁY → mỗi ô = TB ngày (màu theo ngưỡng). */
export default function MachineCalendar({
  devices,
  avgById,
}: {
  devices: Device[];
  avgById: Record<string, AverageReading>;
}) {
  const t = useT();
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.particle.selected);
  const device = devices.find((d) => d.id === selected) ?? null;

  const backBtn = (
    <button
      onClick={() => dispatch(setDetailView('grid'))}
      className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-accent"
    >
      <ChevronLeft className="h-4 w-4" />
      {t('particle.backToList')}
    </button>
  );

  const [ym, setYm] = useState<{ y: number; m: number } | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('');

  // "Hôm nay" theo giờ VN (tránh lệch hydrate SSR → đặt trong useEffect).
  const [todayVN, setTodayVN] = useState('');
  useEffect(() => {
    const t = vnParts(new Date());
    setYm({ y: t.y, m: t.m - 1 });
    const today = `${t.y}-${pad(t.m)}-${pad(t.d)}`;
    setTodayVN(today);
    setSelectedDay(today);
  }, []);

  // Khoảng query = mốc nửa đêm VN (đúng với BE gom theo ngày VN, mọi tz client).
  const range = useMemo(() => {
    if (!ym) return null;
    return {
      from: vnMidnightISO(ym.y, ym.m + 1, 1),
      to: vnMidnightISO(ym.y, ym.m + 2, 1),
    };
  }, [ym]);

  const { data: daily = [], isFetching } = useGetDailyQuery(
    { deviceId: selected ?? '', from: range?.from, to: range?.to },
    { skip: !selected || !range },
  );

  const byDay = useMemo(() => {
    const m: Record<string, DailyReading> = {};
    for (const d of daily) m[d.day] = d;
    return m;
  }, [daily]);

  if (!device) {
    return (
      <div>
        {backBtn}
        <EmptyState
          icon={Cpu}
          title={t('particle.selectMachine')}
          description={t('particle.selectMachineHint')}
        />
      </div>
    );
  }

  const dayDetail = selectedDay ? byDay[selectedDay] : undefined;
  const chip = selectedDay ? selectedDay.split('-').reverse().join('/') : '';

  return (
    <div>
      {backBtn}
      {/* Header: máy + Online + chip ngày */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded bg-accent/15 px-2 py-0.5 text-sm font-semibold text-accent">
          {deviceLabel(device)}
        </span>
        <DeviceStatusBadge avg={avgById[device.id]} />
        {chip && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-edge px-3 py-1 text-sm text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5 text-accent" />
            {chip}
          </span>
        )}
        {isFetching && (
          <span className="text-xs text-muted-foreground">{t('common.loading')}</span>
        )}
      </div>

      {ym && (
        <MonthCalendar
          year={ym.y}
          month={ym.m}
          onMonthChange={(y, m) => {
            setYm({ y, m });
            setSelectedDay(''); // bỏ chọn ngày cũ (khác tháng) → chip/chi tiết không lệch
          }}
          renderDay={(dayStr) => {
            const dayNum = Number(dayStr.slice(-2));
            const d = byDay[dayStr];
            const isSel = selectedDay === dayStr;
            const isFuture = todayVN !== '' && dayStr > todayVN;
            if (!d) {
              return (
                <div
                  className={cn(
                    'flex h-16 flex-col rounded-lg border border-dashed border-edge/50 p-1.5 text-muted-foreground',
                    isFuture && 'opacity-40', // ngày chưa tới → mờ, phân biệt với "mất dữ liệu"
                    isSel && 'ring-1 ring-accent',
                  )}
                >
                  <span className="text-[11px]">{dayNum}</span>
                </div>
              );
            }
            const lv = worstLevel(d);
            return (
              <button
                onClick={() => setSelectedDay(dayStr)}
                className={cn(
                  'flex h-16 w-full flex-col rounded-lg border p-1.5 text-left transition-colors',
                  LEVEL_CELL[lv],
                  isSel && 'ring-2 ring-accent',
                )}
              >
                <span className="text-[11px] text-muted-foreground">{dayNum}</span>
                <span
                  className={cn(
                    'mt-auto text-xs font-bold tabular-nums',
                    LEVEL_TEXT[lv],
                  )}
                >
                  {fmtCompact(d.p03)}
                </span>
                <span className="text-[9px] text-muted-foreground">0.3µm</span>
              </button>
            );
          }}
        />
      )}

      {/* Chi tiết ngày chọn */}
      <div className="mt-4 rounded-lg border border-edge bg-panel2/40 p-3">
        {dayDetail ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="font-semibold text-foreground">
              {t('particle.dateLabel', { day: chip })}
            </span>
            <Metric
              label={`0.3 µm (${t('particle.avgShort')})`}
              v={dayDetail.p03}
              m="p03"
            />
            <Metric label="0.3 µm (max)" v={dayDetail.p03Max} m="p03" />
            <Metric label="0.5 µm" v={dayDetail.p05} m="p05" />
            <Metric label="1.0 µm" v={dayDetail.p10} m="p10" />
            <Metric label="5.0 µm" v={dayDetail.p50} m="p50" />
            <span className="text-xs text-muted-foreground">
              {fmt(dayDetail.samples)} {t('particle.samples')}
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {chip
              ? t('particle.dayNoData', { day: chip })
              : t('particle.selectDay')}
          </p>
        )}
      </div>
    </div>
  );
}

function Metric({
  label,
  v,
  m,
}: {
  label: string;
  v: number | null;
  m: 'p03' | 'p05' | 'p10' | 'p50';
}) {
  const t = useT();
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          'font-bold tabular-nums',
          v != null ? LEVEL_TEXT[level(m, v)] : 'text-muted-foreground',
        )}
      >
        {fmt(v)}
      </span>
      <span className="text-[11px] text-muted-foreground">
        {t('particle.unitParticles')}
      </span>
    </span>
  );
}
