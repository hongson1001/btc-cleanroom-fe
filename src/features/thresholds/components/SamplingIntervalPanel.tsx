'use client';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Timer } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { SelectField } from '@/components/common/SelectField';
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetSamplingIntervalQuery,
  useSetSamplingIntervalMutation,
} from '../store/thresholdApi';

/** Các mốc chu kỳ LƯU mẫu (URS 7.2.6: tối thiểu 1 phút; 0 = lưu mọi mẫu). */
const OPTIONS_SEC = [0, 60, 120, 300, 600, 900, 1800, 3600];

/**
 * Chu kỳ LƯU mẫu ở TẦNG THU THẬP (URS 7.2.6) — áp cho MỌI cảm biến (hạt/áp/nhiệt-ẩm):
 * gateway đẩy dày cỡ nào thì màn hình realtime vẫn mượt, nhưng DB chỉ lưu theo chu kỳ này.
 */
export function SamplingIntervalPanel() {
  const t = useT();
  const { data, isLoading } = useGetSamplingIntervalQuery();
  const [save, { isLoading: saving }] = useSetSamplingIntervalMutation();
  const [value, setValue] = useState('0');

  useEffect(() => {
    if (data) setValue(String(data.intervalSec));
  }, [data]);

  const options = useMemo(
    () =>
      OPTIONS_SEC.map((s) => ({
        value: String(s),
        label:
          s === 0
            ? t('thresholds.samplingOff')
            : s < 3600
              ? t('thresholds.samplingMin', { n: s / 60 })
              : t('thresholds.samplingHour', { n: s / 3600 }),
      })),
    [t],
  );

  const dirty = data != null && value !== String(data.intervalSec);

  const onSave = async () => {
    try {
      await save(Number(value)).unwrap();
      toast.success(t('thresholds.samplingSaved'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('thresholds.samplingFailed'));
    }
  };

  return (
    <Panel
      title={t('thresholds.samplingTitle')}
      action={
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-accent" />
          <SelectField
            value={value}
            onValueChange={setValue}
            options={options}
            placeholder={isLoading ? t('common.loading') : undefined}
            className="w-[190px]"
          />
          <MotionButton size="sm" disabled={!dirty || saving} onClick={onSave}>
            {saving ? t('common.saving') : t('common.save')}
          </MotionButton>
        </div>
      }
    >
      <p className="text-xs leading-relaxed text-muted-foreground">
        {t('thresholds.samplingDesc')}
      </p>
    </Panel>
  );
}
