'use client';
import { useMemo, useState } from 'react';
import { Panel } from '@/components/common/Panel';
import { DeviceGrid } from '@/components/common/DeviceGrid';
import { EmptyState } from '@/components/common/EmptyState';
import { Cpu } from 'lucide-react';
import { makeLeveler } from '@/lib/thresholds';
import { useT } from '@/i18n/I18nProvider';
import { useAppSelector } from '@/store/hooks';
import { useThrottledSnapshot } from '@/lib/useThrottledSnapshot';
import { SampleRateSelect } from '@/components/common/SampleRateSelect';
import type { GatewayParticleData } from '../../hooks/useGatewayReadings';
import { useGetGatewayThresholdsQuery } from '../../store/gatewayApi';
import type { GatewayDevice } from '../../types';
import { GatewayOverviewPanel } from './GatewayOverviewPanel';
import { GatewaySidebar } from './GatewaySidebar';
import { GatewayParticleCard } from './GatewayParticleCard';

/**
 * BOARD ĐẾM HẠT (1K) của 1 gateway — bám ảnh smart-dashboard-1K-VN:
 *  trên = TỔNG QUAN (donut) + 3 thẻ kích thước hạt;
 *  dưới = DANH SÁCH MÁY (sidebar trái) + lưới thẻ máy (phải).
 * Gọi useGatewayParticle MỘT LẦN, chia dữ liệu cho cả overview + sidebar + lưới.
 * Bấm 1 máy ở sidebar → làm nổi thẻ tương ứng.
 */
export function GatewayParticleBoard({
  gatewayId,
  devices,
  particleData,
  canManage = false,
  onRemove,
  onAdd,
}: {
  gatewayId: string;
  devices: GatewayDevice[];
  particleData: GatewayParticleData;
  canManage?: boolean;
  onRemove?: (id: string, name: string) => void;
  /** Thêm máy — đặt trong đầu danh sách máy (nút góc phải trang đã bỏ). */
  onAdd?: () => void;
}) {
  const t = useT();
  const { latestById: rawLatest, canView } = particleData;
  // Điều tiết HIỂN THỊ theo chu kỳ khách chọn (ô "tốc độ cập nhật mẫu", nhấc từ tab Thời gian thực
  // cũ sang đây). `now` ghim theo lần chốt để nhận online khớp số đang hiện.
  const sampleInterval = useAppSelector((s) => s.ui.sampleInterval);
  const { snap: latestById, at: now } = useThrottledSnapshot(
    rawLatest,
    sampleInterval,
  );
  // Ngưỡng theo khu vực gateway → màu thẻ/donut KHỚP tab Ngưỡng (rỗng = dùng mặc định).
  const { data: thMap } = useGetGatewayThresholdsQuery(gatewayId, {
    skip: !gatewayId,
  });
  const lvl = useMemo(() => makeLeveler(thMap), [thMap]);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    // "VỪA 1 MÀN": TỔNG QUAN (donut+TB) ĐỨNG YÊN trên; LƯỚI MÁY chiếm HẾT chiều cao còn lại và CUỘN
    // NỘI BỘ — khung không đẩy vỡ. (Biểu đồ Xu hướng đã BỎ khỏi Tổng quan để danh sách máy không bị
    // bóp — khách chốt; xem xu hướng đầy đủ ở tab "Lịch sử".)
    <div className="flex h-full flex-col gap-4 [@media(max-height:800px)]:gap-2">
      <div className="shrink-0">
        <GatewayOverviewPanel
          devices={devices}
          latestById={latestById}
          canView={canView}
          lvl={lvl}
        />
      </div>

      <Panel
        title={t('overview.detailMonitoring')}
        action={canView ? <SampleRateSelect /> : undefined}
        className="flex min-h-[180px] flex-1 flex-col [@media(max-height:800px)]:min-h-[120px]"
      >
        {!canView ? (
          <p className="rounded-lg border border-dashed border-edge p-4 text-center text-xs text-muted-foreground">
            {t('overview.noDetailPermission')}
          </p>
        ) : devices.length === 0 ? (
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <EmptyState
              icon={Cpu}
              title={t('overview.noCounters')}
              description={t('overview.noCountersDesc')}
            />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 gap-4">
            <GatewaySidebar
              devices={devices}
              latestById={latestById}
              selectedId={selected}
              onSelect={(id) => setSelected((cur) => (cur === id ? null : id))}
              canManage={canManage}
              onRemove={onRemove}
              onAdd={onAdd}
            />
            <div className="scrollbar-thin min-h-0 min-w-0 flex-1 overflow-y-auto">
              <DeviceGrid>
                {devices.map((d) => (
                  <GatewayParticleCard
                    key={d.id}
                    device={d}
                    reading={latestById[d.id]}
                    now={now}
                    lvl={lvl}
                    active={selected === d.id}
                    onClick={() =>
                      setSelected((cur) => (cur === d.id ? null : d.id))
                    }
                  />
                ))}
              </DeviceGrid>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
