'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Wind, Zap } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { useAppSelector } from '@/store/hooks';
import { useGetDevicesQuery } from '@/features/particle/store/particleApi';
import { useParticleAverages } from '@/features/particle/hooks/useParticleAverages';
import type { AverageReading, Device } from '@/features/particle/types';
import { sortDevices } from '@/lib/deviceSort';
import { Legend, S_DOT, sensorState, type SensorState } from './floor3d';

/**
 * SƠ ĐỒ PHÒNG SẠCH — lưới MÁY ĐẾM HẠT: mỗi máy = 1 ô, tô màu theo trạng thái realtime
 * (bình thường / cảnh báo / vượt ngưỡng / mất kết nối). Bấm ô → trang lịch sử của máy.
 */

/** Viền/nền ô máy theo trạng thái — bình thường viền XANH, vượt ngưỡng chuyển đỏ. */
const BOX: Record<SensorState, string> = {
  offline: 'border-edge/60 bg-panel2/20',
  ok: 'border-emerald-500/45 bg-emerald-500/[0.05]',
  warn: 'border-warn/55 bg-warn/[0.06]',
  danger: 'border-danger/65 bg-danger/[0.08]',
};

/** Khoá i18n theo trạng thái cảm biến (dịch tại chỗ render vì t() là hook). */
const STATE_KEY: Record<SensorState, string> = {
  offline: 'layout.stateNotConnected',
  ok: 'common.normal',
  warn: 'common.warning',
  danger: 'layout.stateOverThreshold',
};

/** 1 ô máy đếm hạt (icon + tên + trạng thái). */
function MachineCell({
  device,
  avg,
  onOpen,
}: {
  device: Device;
  avg: AverageReading | undefined;
  onOpen: () => void;
}) {
  const t = useT();
  const st = sensorState(avg);
  return (
    <button
      type="button"
      onClick={onOpen}
      title={`${device.name} · ${t(STATE_KEY[st])}`}
      className={cn(
        'group relative flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 transition-colors hover:bg-foreground/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        BOX[st],
      )}
    >
      <span
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-full border',
          BOX[st],
        )}
      >
        <Wind className="h-6 w-6" />
      </span>
      <span className="max-w-[160px] truncate text-xs font-semibold text-foreground">
        {device.name}
      </span>
      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            S_DOT[st],
            st === 'danger' && 'animate-pulse',
          )}
        />
        {t(STATE_KEY[st])}
      </span>
    </button>
  );
}

/**
 * Trang /so-do: lưới ô máy đếm hạt.
 * `deviceIds` giới hạn theo tập máy (nhúng trong workspace 1 gateway); `embedded` bỏ khung scroll.
 */
export default function CleanroomLayoutView({
  deviceIds,
  embedded = false,
}: {
  deviceIds?: string[];
  embedded?: boolean;
} = {}) {
  const t = useT();
  useParticleAverages();
  const router = useRouter();

  const idSet = useMemo(
    () => (deviceIds ? new Set(deviceIds) : null),
    [deviceIds],
  );

  const { data: allDevices = [] } = useGetDevicesQuery();
  const machines = useMemo(() => {
    const list = allDevices.filter(
      (d) => d.type === 'particle_counter' && (!idSet || idSet.has(d.id)),
    );
    return sortDevices(list);
  }, [allDevices, idSet]);

  const averages = useAppSelector((s) => s.particle.averages);
  const avgById = useMemo(() => {
    const m: Record<string, AverageReading> = {};
    for (const a of averages) m[a.deviceId] = a;
    return m;
  }, [averages]);

  // Số máy vượt ngưỡng — hiện trên banner tóm tắt.
  const overCount = useMemo(
    () =>
      machines.filter((d) => sensorState(avgById[d.id]) === 'danger').length,
    [machines, avgById],
  );

  const openMachine = (id: string) =>
    router.push(`/history?device=${encodeURIComponent(id)}`);

  const body = (
    <Panel
      title={t('layout.cleanroomLayoutTitle')}
      action={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <Legend cls="bg-ok" label={t('common.normal')} />
          <Legend cls="bg-warn" label={t('common.warning')} />
          <Legend cls="bg-danger" label={t('layout.stateOverThreshold')} />
          <Legend cls="bg-slate-600" label={t('layout.stateNotConnected')} />
        </div>
      }
    >
      {machines.length === 0 ? (
        <EmptyState
          icon={Wind}
          title={t('layout.noCounterData')}
          description={t('layout.noCounterDataHint')}
        />
      ) : (
        <>
          {overCount > 0 && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-xs font-medium text-danger">
              <Zap className="h-4 w-4 shrink-0" />
              {overCount} · {t('layout.stateOverThreshold')}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {machines.map((d) => (
              <MachineCell
                key={d.id}
                device={d}
                avg={avgById[d.id]}
                onOpen={() => openMachine(d.id)}
              />
            ))}
          </div>
        </>
      )}
    </Panel>
  );

  return embedded ? (
    body
  ) : (
    <div className="scrollbar-thin h-full overflow-auto p-3 sm:p-5">{body}</div>
  );
}
