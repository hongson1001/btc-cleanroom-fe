'use client';
import { useMemo } from 'react';
import { Thermometer } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { DeviceGrid, DeviceCell } from '@/components/common/DeviceGrid';
import {
  TrendChart,
  type TrendSeriesDef,
} from '@/components/common/TrendChart';
import { isOnline, rangeLevel, LEVEL_TEXT } from '@/lib/thresholds';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { useGatewayTh } from '../../hooks/useGatewayReadings';
import type { GatewayDevice, TrendPoint } from '../../types';

/**
 * Panel NHIỆT-ẨM độc lập (T_H) cho 1 gateway — lưới cảm biến (nhiệt độ/độ ẩm) + xu hướng.
 * Tô màu theo dải đạt/giới hạn (RANGE_THRESHOLDS).
 */
export function GatewayThPanel({
  devices,
  enabled,
}: {
  devices: GatewayDevice[];
  enabled: boolean;
}) {
  const t = useT();
  const ids = useMemo(() => devices.map((d) => d.id), [devices]);
  const { latestById, trend, canView } = useGatewayTh(ids, enabled);

  const now = Date.now();
  const onlineCount = devices.filter((d) =>
    isOnline(latestById[d.id]?.time, now),
  ).length;

  const series = useMemo<TrendSeriesDef<TrendPoint>[]>(
    () => [
      { key: 'temperature', name: t('panels.field.tempC'), color: '#fb923c' },
      { key: 'humidity', name: t('panels.field.humiPct'), color: '#38bdf8' },
    ],
    [t],
  );

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Thermometer className="h-4 w-4 text-accent" />
          {t('panels.th.title', { count: devices.length })}
          <span className="text-[11px] font-normal text-muted-foreground">
            {t('panels.onlineCount', { count: onlineCount })}
          </span>
        </span>
      }
    >
      {!canView ? (
        <p className="rounded-lg border border-dashed border-edge p-4 text-center text-xs text-muted-foreground">
          {t('panels.th.noPermission')}
        </p>
      ) : (
        <div className="space-y-4">
          <DeviceGrid>
            {devices.map((d) => {
              const r = latestById[d.id];
              const on = isOnline(r?.time, now);
              return (
                <DeviceCell key={d.id} title={d.name} online={on}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">
                        {t('common.temperature')}
                      </p>
                      <p
                        className={cn(
                          'font-mono text-xl font-bold tabular-nums',
                          LEVEL_TEXT[rangeLevel('temperature', r?.temperature)],
                        )}
                      >
                        {r?.temperature == null ? '—' : `${r.temperature}°`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase text-muted-foreground">
                        {t('common.humidity')}
                      </p>
                      <p
                        className={cn(
                          'font-mono text-xl font-bold tabular-nums',
                          LEVEL_TEXT[rangeLevel('humidity', r?.humidity)],
                        )}
                      >
                        {r?.humidity == null ? '—' : `${r.humidity}%`}
                      </p>
                    </div>
                  </div>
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
