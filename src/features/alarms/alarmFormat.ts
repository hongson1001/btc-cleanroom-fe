import type { TFunc } from '@/i18n/I18nProvider';
import { fmtDec } from '@/lib/format';

/**
 * Dựng lại CHUỖI CẢNH BÁO đã dịch từ các trường CÓ CẤU TRÚC của alarm
 * (kind/metric/value/threshold) — thay cho `alarm.message` do backend sinh (luôn tiếng Việt).
 * Dùng chung cho banner FFU + nơi nào cần tóm tắt 1 dòng theo ngôn ngữ đang chọn.
 */

/** Loại cảnh báo (kind) → KHOÁ i18n; thiếu thì giữ nguyên mã. */
export const ALARM_KIND_LABEL: Record<string, string> = {
  ffu_offline: 'alarms.kindFfuOffline',
  ffu_alarm: 'alarms.kindFfuAlarm',
  particle_over_limit: 'alarms.kindParticleOverLimit',
  wind_out_of_range: 'alarms.kindWindOutOfRange',
  pressure_out_of_range: 'alarms.kindPressureOutOfRange',
  temp_out_of_range: 'alarms.kindTempOutOfRange',
  humid_out_of_range: 'alarms.kindHumidOutOfRange',
  hvac_cdu: 'alarms.kindHvacCdu',
  hvac_fan: 'alarms.kindHvacFan',
  hvac_ht: 'alarms.kindHvacHt',
  hvac_loc: 'alarms.kindHvacLoc',
};

/** Chỉ số (metric) → nhãn: cỡ hạt giữ ký hiệu (µm), còn lại dùng KHOÁ i18n. */
export const ALARM_METRIC_LABEL: Record<string, string> = {
  p03: '0.3µm',
  p05: '0.5µm',
  p10: '1.0µm',
  p50: '5.0µm',
  p100: '10µm',
  temperature: 'common.temperature',
  humidity: 'common.humidity',
  wind_speed: 'alarms.metricWindSpeed',
  static_pressure: 'common.pressure',
};

/** Đơn vị theo metric: hạt → khoá i18n (collocalize), còn lại là đơn vị kỹ thuật phổ quát. */
const METRIC_UNIT: Record<string, string> = {
  p03: 'overview.particlesPerM3',
  p05: 'overview.particlesPerM3',
  p10: 'overview.particlesPerM3',
  p50: 'overview.particlesPerM3',
  p100: 'overview.particlesPerM3',
  temperature: '°C',
  humidity: '%',
  wind_speed: 'm/s',
  static_pressure: 'Pa',
};

export interface AlarmDetailInput {
  kind: string;
  metric?: string | null;
  value?: number | null;
  threshold?: number | null;
}

/** Ví dụ (EN): "Particles over threshold · 0.3µm 6 585 378 / 3 520 000 particles/m³". */
export function formatAlarmDetail(a: AlarmDetailInput, t: TFunc): string {
  const kind = t(ALARM_KIND_LABEL[a.kind] ?? a.kind);
  if (!a.metric) return kind;
  const metric = t(ALARM_METRIC_LABEL[a.metric] ?? a.metric);
  const unitRaw = METRIC_UNIT[a.metric];
  const unit = unitRaw ? (unitRaw.includes('.') ? t(unitRaw) : unitRaw) : '';
  const val = a.value != null ? fmtDec(a.value) : '—';
  const nums =
    a.threshold != null
      ? `${val} / ${fmtDec(a.threshold)}${unit ? ` ${unit}` : ''}`
      : `${val}${unit ? ` ${unit}` : ''}`;
  return `${kind} · ${metric} ${nums}`;
}
