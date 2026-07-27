'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  TrendChart,
  type TrendSeriesDef,
} from '@/components/common/TrendChart';
import { SelectField } from '@/components/common/SelectField';
import { useT } from '@/i18n/I18nProvider';
import type { Metric } from '@/lib/thresholds';
import type { GatewayDevice, TrendPoint } from '../../types';
import { BINS } from './GatewayParticleCard';

/**
 * Biểu đồ XU HƯỚNG đếm hạt của 1 gateway — chọn 1 máy + 1 cỡ hạt (hoặc "Tất cả", thang log).
 * Tách từ panel "Thời gian thực" (đã bỏ) để NHẤC sang tab Tổng quan. Dữ liệu xu hướng chạy nền
 * liên tục ở trang gateway (trendByDevice), nên đổi tab qua lại không mất chu trình.
 */
export function GatewayParticleTrend({
  devices,
  trendByDevice,
  fill = false,
}: {
  devices: GatewayDevice[];
  trendByDevice: Record<string, TrendPoint[]>;
  /** true → root + biểu đồ FILL hết chiều cao vùng cha (bố cục "vừa 1 màn"); false → cao cố định 220. */
  fill?: boolean;
}) {
  const t = useT();
  // 'all' = vẽ cả 5 cỡ hạt cùng lúc (mặc định); hoặc chọn 1 cỡ để xem riêng.
  const [bin, setBin] = useState<Metric | 'all'>('all');
  // Máy đang chọn để vẽ. Mặc định máy đầu; tự chỉnh khi máy biến mất.
  const [deviceId, setDeviceId] = useState<string>('');
  useEffect(() => {
    if (devices.length === 0) {
      if (deviceId) setDeviceId('');
    } else if (!devices.some((d) => d.id === deviceId)) {
      setDeviceId(devices[0].id);
    }
  }, [devices, deviceId]);

  const series = useMemo<TrendSeriesDef<TrendPoint>[]>(() => {
    const bins = bin === 'all' ? BINS : BINS.filter((b) => b.key === bin);
    return bins.map((b) => ({ key: b.key, name: b.label, color: b.color }));
  }, [bin]);

  const chartData = trendByDevice[deviceId] ?? [];
  const selectedName = devices.find((d) => d.id === deviceId)?.name ?? '—';

  return (
    <div className={fill ? 'flex h-full flex-col' : undefined}>
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {t('overview.trend')} ·{' '}
          <span className="text-foreground">{selectedName}</span>
          {bin === 'all' && (
            <span className="text-muted-foreground"> · {t('overview.logScale')}</span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <SelectField
            value={deviceId}
            onValueChange={setDeviceId}
            placeholder={t('overview.selectDevice')}
            options={devices.map((d) => ({ value: d.id, label: d.name }))}
            className="h-8 w-40"
          />
          <SelectField
            value={bin}
            onValueChange={(v) => setBin(v as Metric | 'all')}
            options={[
              { value: 'all', label: t('common.all') },
              ...BINS.map((b) => ({ value: b.key, label: b.label })),
            ]}
            className="h-8 w-32"
          />
        </div>
      </div>
      {fill ? (
        <div className="min-h-0 flex-1">
          <TrendChart
            data={chartData}
            series={series}
            height="100%"
            logY={bin === 'all'}
          />
        </div>
      ) : (
        <TrendChart
          data={chartData}
          series={series}
          height={220}
          logY={bin === 'all'}
        />
      )}
    </div>
  );
}
