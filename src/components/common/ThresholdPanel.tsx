'use client';
import { THRESHOLDS, RANGE_THRESHOLDS } from '@/lib/thresholds';
import { fmtCompact } from '@/lib/format';
import { useT } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';

/** 1 ô ngưỡng: nhãn cỡ + giá trị Vượt (đỏ) / Cảnh báo (vàng). */
function ThresholdTile({
  tag,
  unit,
  danger,
  warn,
}: {
  tag: string;
  unit: string;
  danger: string;
  warn: string;
}) {
  const t = useT();
  return (
    <div className="rounded-lg border border-edge bg-bg/40 px-3 py-2">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold text-muted-foreground">{tag}</span>
        <span className="text-[10px] text-muted-foreground">{unit}</span>
      </div>
      <div className="mt-1.5 space-y-1">
        <Row
          color="text-danger"
          label={t('thresholds.exceed')}
          value={danger}
        />
        <Row color="text-warn" label={t('common.warning')} value={warn} />
      </div>
    </div>
  );
}

function Row({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('font-bold tabular-nums', color)}>{value}</span>
    </div>
  );
}

/**
 * Nhóm "Ngưỡng cảnh báo" của thanh điều khiển — bám bản gốc (粒子上限/预警 + 温湿度).
 * Bám dashboard gốc 千级: 0.5µm + 5.0µm (số thật) + nhiệt độ + độ ẩm (dải 2 phía).
 * DÙNG CHUNG cho 1K & FFU (2 ảnh gốc có cụm ngưỡng giống hệt).
 */
export default function ThresholdPanel() {
  const t = useT();
  const temp = RANGE_THRESHOLDS.temperature;
  const h = RANGE_THRESHOLDS.humidity;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <ThresholdTile
        tag={t('thresholds.metric.p05')}
        unit="hạt/m³"
        danger={fmtCompact(THRESHOLDS.p05.danger)}
        warn={fmtCompact(THRESHOLDS.p05.warn)}
      />
      <ThresholdTile
        tag={t('thresholds.metric.p50')}
        unit="hạt/m³"
        danger={fmtCompact(THRESHOLDS.p50.danger)}
        warn={fmtCompact(THRESHOLDS.p50.warn)}
      />
      <ThresholdTile
        tag={t('common.temperature')}
        unit="°C"
        danger={`${temp.limitLow}–${temp.limitHigh}`}
        warn={`${temp.okLow}–${temp.okHigh}`}
      />
      <ThresholdTile
        tag={t('common.humidity')}
        unit="%"
        danger={`${h.limitLow}–${h.limitHigh}`}
        warn={`${h.okLow}–${h.okHigh}`}
      />
    </div>
  );
}
