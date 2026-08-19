'use client';
import { useMemo } from 'react';
import { Gauge } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { DeviceGrid, DeviceCell } from '@/components/common/DeviceGrid';
import {
  TrendChart,
  type TrendSeriesDef,
} from '@/components/common/TrendChart';
import { isOnline, makeLeveler, LEVEL_TEXT } from '@/lib/thresholds';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { useGatewayPressure } from '../../hooks/useGatewayReadings';
import { useGetGatewayThresholdsQuery } from '../../store/gatewayApi';
import type { GatewayDevice, TrendPoint } from '../../types';

const fmt = (v: number | null | undefined) => (v == null ? '—' : v.toFixed(1));

/**
 * Panel CHÊNH ÁP cho 1 gateway — lưới cảm biến (PS) + xu hướng.
 * LƯU Ý: Đơn vị (Pa/mmH₂O…) là PLACEHOLDER, chờ khách chốt. Tô màu cảnh báo CHỈ khi đã cấu hình
 * ngưỡng khu vực (không fabricate default vì chưa chốt đơn vị) — nhất quán với cảnh báo BE.
 */
export function GatewayPressurePanel({
  gatewayId,
  devices,
  enabled,
}: {
  gatewayId: string;
  devices: GatewayDevice[];
  enabled: boolean;
}) {
  const t = useT();
  const ids = useMemo(() => devices.map((d) => d.id), [devices]);
  const { latestById, trend, canView } = useGatewayPressure(ids, enabled);
  const { data: thMap } = useGetGatewayThresholdsQuery(gatewayId, {
    skip: !gatewayId,
  });
  const lvl = useMemo(() => makeLeveler(thMap), [thMap]);

  const now = Date.now();
  const onlineCount = devices.filter((d) =>
    isOnline(latestById[d.id]?.time, now),
  ).length;

  const series = useMemo<TrendSeriesDef<TrendPoint>[]>(
    () => [{ key: 'ps', name: t('common.pressure'), color: '#34d399' }],
    [t],
  );

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-accent" />
          {t('panels.pressure.title', { count: devices.length })}
          <span className="text-[11px] font-normal text-muted-foreground">
            {t('panels.onlineCount', { count: onlineCount })}
          </span>
        </span>
      }
    >
      {!canView ? (
        <p className="rounded-lg border border-dashed border-edge p-4 text-center text-xs text-muted-foreground">
          {t('panels.pressure.noPermission')}
        </p>
      ) : (
        <div className="space-y-4">
          <DeviceGrid>
            {devices.map((d) => {
              const r = latestById[d.id];
              const on = isOnline(r?.time, now);
              return (
                <DeviceCell key={d.id} title={d.name} online={on}>
                  <div className="flex items-end gap-1">
                    <span
                      className={cn(
                        'font-mono text-2xl font-bold tabular-nums',
                        // 'ok' (gồm cả CHƯA cấu hình ngưỡng) → trung tính; chỉ tô khi warn/danger.
                        lvl.pressureLevel(r?.ps) === 'ok'
                          ? 'text-foreground'
                          : LEVEL_TEXT[lvl.pressureLevel(r?.ps)],
                      )}
                    >
                      {fmt(r?.ps)}
                    </span>
                    <span className="mb-1 text-[10px] text-muted-foreground">Pa</span>
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {t('panels.pressure.unitPending')}
                  </p>
                </DeviceCell>
              );
            })}
          </DeviceGrid>

          <div>
            <p className="mb-2 text-xs text-muted-foreground">
              {t('panels.trendSystemAvg')}
            </p>
            <TrendChart data={trend} series={series} height={200} />
          </div>
        </div>
      )}
    </Panel>
  );
}
