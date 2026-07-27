'use client';
import { DeviceCell } from '@/components/common/DeviceGrid';
import {
  isOnline,
  LEVEL_TEXT,
  defaultLeveler,
  type Leveler,
  type Level,
  type Metric,
  type RangeMetric,
} from '@/lib/thresholds';
import { fmt, fmtDec } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import type { GatewayDevice, ParticleLatest } from '../../types';

/** 5 bin hạt theo thứ tự DỌC bám ảnh Luxshare: 0.3 → 10 µm. */
export const BINS: { key: Metric; label: string; color: string }[] = [
  { key: 'p03', label: '0.3 µm', color: '#38bdf8' },
  { key: 'p05', label: '0.5 µm', color: '#22d3ee' },
  { key: 'p10', label: '1.0 µm', color: '#a78bfa' },
  { key: 'p50', label: '5.0 µm', color: '#f59e0b' },
  { key: 'p100', label: '10 µm', color: '#f472b6' },
];

/** Metric CHƯA đặt ngưỡng ở khu vực đã cấu hình → tô XANH DƯƠNG (phân biệt với đỏ=vượt, xanh lá=dưới). */
const UNSET_CLS = 'text-sky-400';

/** Nhiệt độ + độ ẩm (dải 2 phía) — cũng tính vào mức xấu của máy. */
const RANGE_METRICS: RangeMetric[] = ['temperature', 'humidity'];

/**
 * Mức xấu nhất của 1 máy — HÀM CHUẨN dùng chung cho viền thẻ + donut Tổng quan (luôn khớp nhau).
 * Xét 5 cỡ hạt + nhiệt độ + độ ẩm, nhưng CHỈ metric khu vực ĐÃ cấu hình ngưỡng (`configured`) →
 * ĐỒNG NHẤT với hệ cảnh báo backend (metric chưa cấu hình thì KHÔNG báo, kể cả nhiệt/ẩm giả lập).
 * null = không có số liệu.
 */
export function worstLevel(
  r: ParticleLatest | undefined,
  lvl: Leveler = defaultLeveler,
): Level | null {
  if (!r) return null;
  let worst: Level = 'ok';
  for (const b of BINS) {
    if (!lvl.configured(b.key)) continue; // chưa đặt ngưỡng → không tính vào mức xấu (không tô viền đỏ)
    const lv = lvl.level(b.key, r[b.key]);
    if (lv === 'danger') return 'danger';
    if (lv === 'warn') worst = 'warn';
  }
  for (const m of RANGE_METRICS) {
    if (!lvl.configured(m)) continue;
    const lv = lvl.rangeLevel(m, r[m]);
    if (lv === 'danger') return 'danger';
    if (lv === 'warn') worst = 'warn';
  }
  return worst;
}

/** 1 dòng chỉ số: nhãn trái · giá trị (canh phải, tô màu) · đơn vị. */
function MetricRow({
  label,
  value,
  unit,
  valueClass,
}: {
  label: string;
  value: string;
  unit: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-1">
        <span
          className={cn(
            'font-mono text-sm tabular-nums',
            valueClass ?? 'text-foreground',
          )}
        >
          {value}
        </span>
        <span className="w-12 shrink-0 text-left text-[10px] text-muted-foreground">
          {unit}
        </span>
      </span>
    </div>
  );
}

/**
 * THẺ 1 MÁY ĐẾM HẠT — bố cục DỌC bám ảnh: 5 cỡ hạt (0.3 → 10 µm) → nhiệt độ → độ ẩm.
 * Tô màu theo ngưỡng; viền đỏ/vàng khi có cảnh báo. `active` = đang chọn ở sidebar.
 */
export function GatewayParticleCard({
  device,
  reading,
  now,
  active,
  onClick,
  lvl = defaultLeveler,
}: {
  device: GatewayDevice;
  reading: ParticleLatest | undefined;
  now: number;
  active?: boolean;
  onClick?: () => void;
  lvl?: Leveler;
}) {
  const t = useT();
  const on = isOnline(reading?.time, now);
  // MẤT KẾT NỐI → coi như KHÔNG có dữ liệu (khách yêu cầu): mọi giá trị về "—", bỏ viền cảnh báo
  // (không để số liệu CŨ giả trạng thái). Chỉ dùng `r` khi máy còn online.
  const r = on ? reading : undefined;
  const wl = worstLevel(r, lvl);
  // Màu giá trị: offline → xám mờ; online chưa đặt ngưỡng → xanh dương; đã đặt → theo mức.
  const vcls = (m: Metric | RangeMetric, lv: Level) =>
    !on ? 'text-muted-foreground' : lvl.configured(m) ? LEVEL_TEXT[lv] : UNSET_CLS;
  return (
    <DeviceCell
      title={device.name}
      online={on}
      active={active}
      onClick={onClick}
      className={cn(
        wl === 'danger' && 'border-danger/60',
        wl === 'warn' && 'border-warn/60',
      )}
    >
      <div className={cn('space-y-1 text-[11px]', !on && 'opacity-60')}>
        {BINS.map((b) => (
          <MetricRow
            key={b.key}
            label={b.label}
            value={fmt(r?.[b.key])}
            unit={t('overview.particlesPerM3')}
            valueClass={vcls(b.key, lvl.level(b.key, r?.[b.key]))}
          />
        ))}
        <div className="!mt-2 space-y-1 border-t border-edge pt-1.5">
          <MetricRow
            label={t('common.temperature')}
            value={fmtDec(r?.temperature)}
            unit="°C"
            valueClass={vcls(
              'temperature',
              lvl.rangeLevel('temperature', r?.temperature),
            )}
          />
          <MetricRow
            label={t('common.humidity')}
            value={fmtDec(r?.humidity)}
            unit="%"
            valueClass={vcls('humidity', lvl.rangeLevel('humidity', r?.humidity))}
          />
        </div>
      </div>
    </DeviceCell>
  );
}
