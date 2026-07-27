'use client';
import { useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Wind, Gauge, Thermometer, Cpu, Map as MapIcon } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { useAppSelector } from '@/store/hooks';
import { useParticleAverages } from '@/features/particle/hooks/useParticleAverages';
import type { AverageReading } from '@/features/particle/types';
import {
  FloorTile,
  Door,
  Legend,
  S_DOT,
  sensorState,
} from '@/features/layout/floor3d';
import { gridLayout } from '@/features/layout/cleanroomLayout';
import { useGetGatewayFloorPlanQuery } from '../../store/gatewayApi';
import type { GatewayDevice } from '../../types';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Parse "x,y" (%) đã lưu → toạ độ hợp lệ hoặc null (giống GatewayFloorPlan để 2 chế độ khớp nhau). */
function parsePos(s: string | null): { x: number; y: number } | null {
  if (!s) return null;
  const m = s.split(',');
  if (m.length !== 2) return null;
  const x = Number(m[0]);
  const y = Number(m[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: clamp(x, 0, 100), y: clamp(y, 0, 100) };
}

const TYPE_META: Record<string, { icon: typeof Wind; color: string }> = {
  particle_counter: { icon: Wind, color: 'text-cyan-300' },
  pressure_sensor: { icon: Gauge, color: 'text-emerald-300' },
  th_sensor: { icon: Thermometer, color: 'text-orange-300' },
};

/**
 * Chế độ XEM của tab "Sơ đồ" gateway — mặt sàn nghiêng 3D (giống /so-do) nhưng dùng ĐÚNG
 * vị trí đã lưu (kéo-thả bên chế độ "Sửa"). Chỉ xem: tô màu realtime + bấm ô → trang chi tiết.
 * Máy CHƯA đặt vị trí → xếp tạm theo lưới (khớp fallback của GatewayFloorPlan).
 */
export function GatewayFloorPlan3D({
  gatewayId,
  devices,
  toolbar,
}: {
  gatewayId: string;
  devices: GatewayDevice[];
  /** Nút chuyển "Xem 3D ↔ Sửa" (chèn vào thanh action của Panel). */
  toolbar?: ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  useParticleAverages();
  const averages = useAppSelector((s) => s.particle.averages);
  const avgById = useMemo(() => {
    const m: Record<string, AverageReading> = {};
    for (const a of averages) m[a.deviceId] = a;
    return m;
  }, [averages]);

  const { data: fp } = useGetGatewayFloorPlanQuery(gatewayId);
  const image = fp?.image ?? null;

  // Vị trí ô: ưu tiên toạ độ đã lưu; máy CHƯA đặt → xếp LƯỚI ĐỀU giống mẫu /so-do (gridLayout).
  const posById = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {};
    const unplaced: string[] = [];
    for (const d of devices) {
      const p = parsePos(d.position);
      if (p) m[d.id] = p;
      else unplaced.push(d.id);
    }
    for (const g of gridLayout(unplaced)) m[g.id] = { x: g.x, y: g.y };
    return m;
  }, [devices]);

  // Bấm ô máy hạt → trang lịch sử của con đó.
  const openDevice = (d: GatewayDevice) => {
    if (d.type === 'particle_counter') {
      router.push(`/history?device=${encodeURIComponent(d.id)}`);
    }
  };

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <MapIcon className="h-4 w-4 text-accent" />
          {t('panels.floor.title')}
          <span className="text-[11px] font-normal text-muted-foreground">
            {t('panels.floor.hintTapCell')}
          </span>
        </span>
      }
      action={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {toolbar}
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <Legend cls="bg-ok" label={t('common.normal')} />
            <Legend cls="bg-warn" label={t('common.warning')} />
            <Legend cls="bg-danger" label={t('panels.floor.overThreshold')} />
            <Legend cls="bg-slate-600" label={t('panels.floor.lostConn')} />
          </span>
        </div>
      }
    >
      {devices.length === 0 ? (
        <EmptyState
          icon={MapIcon}
          title={t('panels.floor.emptyTitle')}
          description={t('panels.floor.emptyDesc')}
        />
      ) : (
        <div className="relative h-72 w-full [perspective:1400px] sm:h-96">
          <div
            className={cn(
              'relative h-full w-full overflow-hidden rounded-xl border-2 shadow-[inset_0_0_70px_rgba(16,185,129,0.07)]',
              image
                ? 'border-edge bg-bg/60'
                : 'border-emerald-500/50 bg-gradient-to-b from-bg/50 to-panel2/25',
            )}
            style={{
              transform: 'rotateX(13deg)',
              transformStyle: 'preserve-3d',
              ...(image
                ? {
                    backgroundImage: `url(${image})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                  }
                : {}),
            }}
          >
            {devices.map((d) => {
              const p = posById[d.id];
              if (!p) return null;

              // Cảm biến (hạt/áp/nhiệt-ẩm): chip kính + chấm trạng thái + icon loại.
              const st =
                d.type === 'particle_counter'
                  ? sensorState(avgById[d.id])
                  : 'offline';
              const meta = TYPE_META[d.type] ?? {
                icon: Cpu,
                color: 'text-muted-foreground',
              };
              const Icon = meta.icon;
              const title =
                d.type === 'particle_counter'
                  ? `${d.name} · ${t(`panels.floorSensor.${st}`)}`
                  : d.name;
              return (
                <FloorTile
                  key={d.id}
                  x={p.x}
                  y={p.y}
                  z={16}
                  title={title}
                  onClick={() => openDevice(d)}
                >
                  <span className="glass-card flex h-7 items-center gap-1 rounded-[5px] border border-edge/70 bg-panel/70 px-1.5">
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full ring-1 ring-black/30',
                        S_DOT[st],
                        (st === 'warn' || st === 'danger') && 'animate-pulse',
                      )}
                    />
                    <Icon className={cn('h-3.5 w-3.5', meta.color)} />
                  </span>
                  <span className="mt-0.5 whitespace-nowrap text-[7px] leading-none text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    {d.name}
                  </span>
                </FloorTile>
              );
            })}

            {/* Cửa trang trí — chỉ khi chưa đặt ảnh nền (có ảnh thật thì không vẽ đè). */}
            {!image && (
              <>
                <Door left="18%" />
                <Door left="64%" />
              </>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
}
