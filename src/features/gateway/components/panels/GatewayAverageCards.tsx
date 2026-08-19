'use client';
import { useMemo, useState } from 'react';
import { ChevronDown, TrendingUp } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { SelectField } from '@/components/common/SelectField';
import { cn } from '@/lib/utils';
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

/** Máy có TB CAO NHẤT của 1 metric (YC khách: "máy đang có giá trị cao nhất"). */
function topOf(
  rows: AverageReading[],
  key: keyof AverageReading,
): { deviceId: string; value: number } | null {
  let best: { deviceId: string; value: number } | null = null;
  for (const r of rows) {
    const v = r[key];
    if (typeof v === 'number' && Number.isFinite(v)) {
      if (!best || v > best.value) best = { deviceId: r.deviceId, value: v };
    }
  }
  return best;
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
  // GIỮ THỨ TỰ theo prop `devices` (đã natural-sort tại nguồn) cho bảng TB từng máy.
  const rows = useMemo(() => {
    const byId = new Map(data.map((r) => [r.deviceId, r]));
    return devices
      .map((d) => byId.get(d.id))
      .filter((r): r is AverageReading => !!r);
  }, [data, devices]);

  const nameOf = useMemo(() => {
    const m = new Map(devices.map((d) => [d.id, d.name]));
    return (id: string) => m.get(id) ?? id;
  }, [devices]);

  const cards = useMemo(() => {
    const particles = PARTICLE_BINS.map((b) => {
      const avg = meanOf(rows, b.key);
      const lv = lvl.configured(b.key) ? lvl.level(b.key, avg) : 'ok';
      return {
        ...b,
        unit: t('overview.particlesPerM3'),
        value: fmt(avg),
        color: valColor(lv, b.color),
        top: topOf(rows, b.key),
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
        top: topOf(rows, m.key),
      };
    });
    return [...particles, ...ranges];
  }, [rows, lvl, t]);

  // Bảng TB TỪNG MÁY (YC khách, khối C): hàng = máy, cột = 7 chỉ số; đánh dấu ô cao nhất.
  const [showPerDevice, setShowPerDevice] = useState(true);
  const topIdByMetric = useMemo(() => {
    const m = new Map<string, string | null>();
    for (const c of cards) m.set(c.key, c.top?.deviceId ?? null);
    return m;
  }, [cards]);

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
            {/* Máy đang CAO NHẤT của chỉ số này (YC khách) — chỉ hữu ích khi ≥2 máy. */}
            {rows.length > 1 && c.top && (
              <p
                className="mt-1 flex items-center gap-1 truncate text-[10px] text-muted-foreground"
                title={`${t('overview.highestBadge')}: ${nameOf(c.top.deviceId)}`}
              >
                <TrendingUp className="h-3 w-3 shrink-0 text-warn" />
                <span className="truncate">{nameOf(c.top.deviceId)}</span>
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Bảng TRUNG BÌNH TỪNG MÁY — ô đậm + icon TrendingUp = máy cao nhất của cột đó. */}
      {rows.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowPerDevice((s) => !s)}
            className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-accent"
          >
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform',
                !showPerDevice && '-rotate-90',
              )}
            />
            {t('overview.perDeviceTitle')}
          </button>
          {showPerDevice && (
            <div className="mt-2 overflow-x-auto rounded-lg border border-edge">
              <table className="w-full text-xs">
                <thead className="bg-foreground/5 text-left uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="whitespace-nowrap px-2.5 py-1.5">
                      {t('overview.deviceCol')}
                    </th>
                    {PARTICLE_BINS.map((b) => (
                      <th
                        key={b.key}
                        className="whitespace-nowrap px-2.5 py-1.5 text-right normal-case"
                      >
                        {b.label}
                      </th>
                    ))}
                    {RANGE_METRICS.map((m) => (
                      <th
                        key={m.key}
                        className="whitespace-nowrap px-2.5 py-1.5 text-right"
                      >
                        {t(m.labelKey)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-edge">
                  {rows.map((r) => (
                    <tr key={r.deviceId} className="hover:bg-foreground/5">
                      <td className="max-w-[160px] truncate whitespace-nowrap px-2.5 py-1.5 text-foreground">
                        {nameOf(r.deviceId)}
                      </td>
                      {PARTICLE_BINS.map((b) => {
                        const v = r[b.key];
                        const lv = lvl.configured(b.key)
                          ? lvl.level(b.key, v)
                          : 'ok';
                        const isTop =
                          rows.length > 1 &&
                          topIdByMetric.get(b.key) === r.deviceId;
                        return (
                          <td
                            key={b.key}
                            className={cn(
                              'whitespace-nowrap px-2.5 py-1.5 text-right font-mono tabular-nums',
                              lv === 'danger' && 'text-danger',
                              lv === 'warn' && 'text-warn',
                              isTop && 'font-semibold',
                            )}
                            title={isTop ? t('overview.highestBadge') : undefined}
                          >
                            {isTop && (
                              <TrendingUp className="mr-1 inline h-3 w-3 align-[-1px] text-warn" />
                            )}
                            {fmt(v)}
                          </td>
                        );
                      })}
                      {RANGE_METRICS.map((m) => {
                        const v = r[m.key];
                        const lv = lvl.configured(m.key)
                          ? lvl.rangeLevel(m.key, v)
                          : 'ok';
                        const isTop =
                          rows.length > 1 &&
                          topIdByMetric.get(m.key) === r.deviceId;
                        return (
                          <td
                            key={m.key}
                            className={cn(
                              'whitespace-nowrap px-2.5 py-1.5 text-right font-mono tabular-nums',
                              lv === 'danger' && 'text-danger',
                              lv === 'warn' && 'text-warn',
                              isTop && 'font-semibold',
                            )}
                            title={isTop ? t('overview.highestBadge') : undefined}
                          >
                            {isTop && (
                              <TrendingUp className="mr-1 inline h-3 w-3 align-[-1px] text-warn" />
                            )}
                            {fmtDec(v)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="mt-2 text-[11px] text-muted-foreground">
        {t('overview.averageSummary', { win: winLabel, count: rows.length })}
        {isFetching ? t('overview.updatingSuffix') : ''}
      </p>
    </Panel>
  );
}
