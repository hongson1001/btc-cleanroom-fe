'use client';
import { useMemo, useState } from 'react';
import { Panel } from '@/components/common/Panel';
import { SelectField } from '@/components/common/SelectField';
import {
  defaultLeveler,
  type Leveler,
  type Level,
  type Metric,
  type RangeMetric,
} from '@/lib/thresholds';
import { fmt, fmtDec } from '@/lib/format';
import { useT } from '@/i18n/I18nProvider';
import { useGetAveragesQuery } from '@/features/particle/store/particleApi';
import type { AverageReading } from '@/features/particle/types';
import type { GatewayDevice } from '../../types';

/** 5 cỡ hạt (0.3→10 µm) — trung bình = hạt/m³. */
const PARTICLE_BINS: { key: Metric; label: string; color: string }[] = [
  { key: 'p03', label: '0.3 µm', color: '#38bdf8' },
  { key: 'p05', label: '0.5 µm', color: '#22d3ee' },
  { key: 'p10', label: '1.0 µm', color: '#a78bfa' },
  { key: 'p50', label: '5.0 µm', color: '#f59e0b' },
  { key: 'p100', label: '10 µm', color: '#f472b6' },
];
/** Nhiệt độ + độ ẩm — trung bình = °C / %. labelKey = khoá i18n (dịch tại chỗ render). */
const RANGE_METRICS: {
  key: RangeMetric;
  labelKey: string;
  unit: string;
  color: string;
}[] = [
  {
    key: 'temperature',
    labelKey: 'common.temperature',
    unit: '°C',
    color: '#ef4444',
  },
  { key: 'humidity', labelKey: 'common.humidity', unit: '%', color: '#10b981' },
];

const MAX_MINUTES = 1440; // BE clamp = 24h

const DANGER = '#ef4444';
const WARN = '#f59e0b';
/** Bình thường = màu metric; vượt/ngoài ngưỡng = đỏ/vàng (giữ tín hiệu cảnh báo). */
function valColor(lvl: Level, base: string): string {
  if (lvl === 'danger') return DANGER;
  if (lvl === 'warn') return WARN;
  return base;
}

/** Trung bình 1 metric qua CÁC MÁY (bỏ null); null nếu không máy nào có số. */
function meanOf(
  rows: AverageReading[],
  key: keyof AverageReading,
): number | null {
  let sum = 0;
  let n = 0;
  for (const r of rows) {
    const v = r[key];
    if (typeof v === 'number' && Number.isFinite(v)) {
      sum += v;
      n++;
    }
  }
  return n ? sum / n : null;
}

/**
 * TRUNG BÌNH HỆ THỐNG (1K) — 7 thẻ (5 cỡ hạt + nhiệt độ + độ ẩm) = trung bình của TẤT CẢ máy
 * đếm hạt trong gateway, qua cửa sổ THỜI GIAN người dùng TỰ ĐIỀN (số + đơn vị phút/giờ).
 * Nguồn: /readings/averages (trung bình N phút mỗi máy), lọc theo máy của gateway rồi bình quân.
 */
export function GatewayAverageCards({
  devices,
  lvl = defaultLeveler,
}: {
  devices: GatewayDevice[];
  lvl?: Leveler;
}) {
  const t = useT();
  const unitOpts = useMemo(
    () => [
      { value: 'minute', label: t('common.minute') },
      { value: 'hour', label: t('common.hour') },
    ],
    [t],
  );
  // Cửa sổ thời gian TỰ ĐIỀN: số (chuỗi cho tự do gõ) + đơn vị (phút/giờ) → phút gửi BE.
  const [win, setWin] = useState('10');
  const [unit, setUnit] = useState('minute');
  const minutes = useMemo(() => {
    const v = Math.max(1, Math.floor(Number(win) || 1));
    return Math.min(unit === 'hour' ? v * 60 : v, MAX_MINUTES);
  }, [win, unit]);

  const { data = [], isFetching } = useGetAveragesQuery(minutes, {
    pollingInterval: 15_000,
  });

  // Lọc về đúng máy của gateway rồi tính trung bình từng metric.
  const rows = useMemo(() => {
    const ids = new Set(devices.map((d) => d.id));
    return data.filter((r) => ids.has(r.deviceId));
  }, [data, devices]);

  const cards = useMemo(() => {
    const particles = PARTICLE_BINS.map((b) => {
      const avg = meanOf(rows, b.key);
      const lv = lvl.configured(b.key) ? lvl.level(b.key, avg) : 'ok';
      return {
        ...b,
        unit: t('overview.particlesPerM3'),
        value: fmt(avg),
        color: valColor(lv, b.color),
      };
    });
    const ranges = RANGE_METRICS.map((m) => {
      const avg = meanOf(rows, m.key);
      const lv = lvl.configured(m.key) ? lvl.rangeLevel(m.key, avg) : 'ok';
      return {
        ...m,
        label: t(m.labelKey),
        value: fmtDec(avg),
        color: valColor(lv, m.color),
      };
    });
    return [...particles, ...ranges];
  }, [rows, lvl, t]);

  const winLabel = `${Math.max(1, Math.floor(Number(win) || 1))} ${unit === 'hour' ? t('common.hour') : t('common.minute')}`;

  return (
    <Panel
      title={t('overview.systemAverage')}
      action={
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="hidden sm:inline">{t('overview.average')}</span>
          <input
            type="number"
            min={1}
            value={win}
            onChange={(e) => setWin(e.target.value)}
            aria-label={t('overview.timeQtyAria')}
            className="h-7 w-14 rounded-md border border-edge bg-bg/40 px-2 text-center tabular-nums text-foreground outline-none focus:border-accent/60"
          />
          <SelectField
            value={unit}
            onValueChange={setUnit}
            options={unitOpts}
            className="h-7 w-[76px] border-edge bg-bg/40"
          />
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7">
        {cards.map((c) => (
          <div
            key={c.key}
            className="rounded-lg border border-edge border-t-2 border-t-accent/40 bg-bg/30 px-3 py-2.5"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              <span className="truncate text-[11px] tracking-wide text-muted-foreground">
                {c.label}
              </span>
            </div>
            <p
              className="mt-1 font-mono text-lg font-semibold tabular-nums"
              style={{ color: c.color }}
            >
              {c.value}
            </p>
            <p className="text-[10px] text-muted-foreground">{c.unit}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        {t('overview.averageSummary', { win: winLabel, count: rows.length })}
        {isFetching ? t('overview.updatingSuffix') : ''}
      </p>
    </Panel>
  );
}
