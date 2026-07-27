'use client';
import { useMemo } from 'react';
import { Panel } from '@/components/common/Panel';
import { Donut } from '@/components/common/Donut';
import { LegendRow } from '@/components/common/LegendRow';
import { EmptyState } from '@/components/common/EmptyState';
import { Cpu } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { isOnline, defaultLeveler, type Leveler } from '@/lib/thresholds';
import type { GatewayDevice, ParticleLatest } from '../../types';
// worstLevel DÙNG CHUNG với thẻ máy → donut "Cảnh báo" LUÔN khớp viền thẻ + hệ cảnh báo backend.
import { worstLevel } from './GatewayParticleCard';
import { GatewayAverageCards } from './GatewayAverageCards';

const OK = '#22c55e';
const WARN = '#f59e0b';
const OFFLINE = '#475569';

/**
 * TỔNG QUAN HỆ THỐNG (1K) cho 1 gateway — bám ảnh smart-dashboard-1K-VN:
 * donut Bình thường/Cảnh báo/Ngoại tuyến (tâm = tổng Online) + 7 thẻ TRUNG BÌNH tất cả máy
 * (5 cỡ hạt + nhiệt độ + độ ẩm) theo cửa sổ thời gian tự chọn. Cần quyền particle.view.
 */
export function GatewayOverviewPanel({
  devices,
  latestById,
  canView,
  lvl = defaultLeveler,
}: {
  devices: GatewayDevice[];
  latestById: Record<string, ParticleLatest>;
  canView: boolean;
  lvl?: Leveler;
}) {
  const t = useT();
  const now = Date.now();

  // Đếm online / cảnh báo / ngoại tuyến.
  const kpi = useMemo(() => {
    let online = 0;
    let alarm = 0;
    for (const d of devices) {
      const r = latestById[d.id];
      const on = isOnline(r?.time, now);
      if (on) online++;
      const wl = worstLevel(r, lvl);
      if (on && (wl === 'warn' || wl === 'danger')) alarm++;
    }
    const total = devices.length;
    // donut = 3 trạng thái LOẠI TRỪ NHAU (cộng = tổng): bình thường · cảnh báo · ngoại tuyến.
    // `online` = TỔNG máy đang gửi dữ liệu = bình thường + cảnh báo (KHÔNG phải chỉ máy bình thường).
    return {
      total,
      online,
      onlineOk: online - alarm,
      alarm,
      offline: total - online,
    };
  }, [devices, latestById, now, lvl]);

  if (!canView) {
    return (
      <Panel title={t('overview.systemOverview')}>
        <EmptyState
          icon={Cpu}
          title={t('overview.noParticlePermission')}
          description={t('overview.noParticlePermissionDesc')}
        />
      </Panel>
    );
  }

  return (
    // Donut (tự co) bên trái · 7 thẻ trung bình chiếm phần còn lại (xuống 1 cột khi hẹp).
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_1fr]">
      {/* TỔNG QUAN HỆ THỐNG — số máy + donut (tâm = Online) + chú giải */}
      <Panel title={t('overview.systemOverview')}>
        <div className="flex items-center gap-2">
          <div className="shrink-0 text-center">
            <p className="glow-text text-3xl font-bold tabular-nums text-accent">
              {kpi.total}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t('overview.deviceCount')}
            </p>
          </div>

          <Donut
            size={84}
            thickness={11}
            segments={[
              { value: kpi.onlineOk, color: OK },
              { value: kpi.alarm, color: WARN },
              { value: kpi.offline, color: OFFLINE },
            ]}
          >
            {/* Tâm = TỔNG máy đang online (bình thường + cảnh báo), khớp thực tế. */}
            <span className="glow-text text-lg font-bold tabular-nums text-foreground">
              {kpi.online}
            </span>
            <span className="text-[9px] text-muted-foreground">
              {t('common.online')}
            </span>
          </Donut>

          <div className="min-w-0 flex-1 space-y-1 text-xs">
            <LegendRow
              label={t('common.normal')}
              value={kpi.onlineOk}
              color={OK}
            />
            <LegendRow
              label={t('common.warning')}
              value={kpi.alarm}
              color={WARN}
            />
            <LegendRow
              label={t('common.offline')}
              value={kpi.offline}
              color={OFFLINE}
            />
          </div>
        </div>
      </Panel>

      {/* 7 THẺ TRUNG BÌNH TẤT CẢ MÁY (5 cỡ hạt + nhiệt độ + độ ẩm) + ô chọn thời gian tự điền */}
      <GatewayAverageCards devices={devices} lvl={lvl} />
    </div>
  );
}
