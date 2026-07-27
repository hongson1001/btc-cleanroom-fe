'use client';
import { RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSampleInterval } from '@/store/uiSlice';
import { SelectField } from '@/components/common/SelectField';
import { useT } from '@/i18n/I18nProvider';

/**
 * Các mức chu kỳ chốt mẫu hiển thị (ms). 0 = tức thì (mỗi lần có mẫu mới).
 * `labelKey` = KHOÁ dịch, `n` = biến nội suy; nhãn dựng bằng t() khi render.
 */
const RATES: { value: number; labelKey: string; n?: number }[] = [
  { value: 0, labelKey: 'common.instant' },
  { value: 5000, labelKey: 'common.nSeconds', n: 5 },
  { value: 10000, labelKey: 'common.nSeconds', n: 10 },
  { value: 30000, labelKey: 'common.nSeconds', n: 30 },
  { value: 60000, labelKey: 'common.nMinutes', n: 1 },
  { value: 300000, labelKey: 'common.nMinutes', n: 5 },
];

/**
 * Ô chọn CHU KỲ CẬP NHẬT MẪU cho dashboard (đọc/ghi `ui.sampleInterval`).
 * Số liệu chỉ "chốt" hiển thị theo nhịp này — realtime vẫn chạy nền, chỉ đỡ nhảy số liên tục.
 */
export function SampleRateSelect({ className }: { className?: string }) {
  const t = useT();
  const dispatch = useAppDispatch();
  const value = useAppSelector((s) => s.ui.sampleInterval);
  return (
    <label
      className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
      title={t('common.sampleRateTitle')}
    >
      <RefreshCw className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{t('common.update')}</span>
      <SelectField
        value={String(value)}
        onValueChange={(v) => dispatch(setSampleInterval(Number(v)))}
        options={RATES.map((r) => ({
          value: String(r.value),
          label: r.n != null ? t(r.labelKey, { n: r.n }) : t(r.labelKey),
        }))}
        className={className ?? 'h-8 w-24'}
      />
    </label>
  );
}
