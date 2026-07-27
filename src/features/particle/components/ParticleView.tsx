'use client';
import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/I18nProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { useGetDevicesQuery } from '../store/particleApi';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import { scopeZoneIds } from '@/features/org/scope';
import { select } from '../store/particleSlice';
import { setDetailView } from '@/store/uiSlice';
import { useParticleAverages } from '../hooks/useParticleAverages';
import { Panel } from '@/components/common/Panel';
import Sidebar from './Sidebar';
import MachineGrid from './MachineGrid';
import MachineCalendar from './MachineCalendar';
import LineFloorPlan from './LineFloorPlan';
import ControlsBar from './ControlsBar';
import EnvControlBar from '@/components/common/EnvControlBar';
import type { AverageReading } from '../types';

/**
 * Nội dung tab "Cảm biến hạt" (Dashboard 1K) — BÁM BẢN GỐC (千级):
 * dải thẻ máy TRÊN → sơ đồ dây chuyền (line) GIỮA → dải thẻ máy DƯỚI → thanh điều khiển & ngưỡng.
 * Mỗi thẻ: 0.5µm · 5.0µm · nhiệt độ · độ ẩm. Bấm 1 thẻ/điểm → lịch tháng chi tiết.
 */
export default function ParticleView() {
  const t = useT();
  useParticleAverages();
  const dispatch = useAppDispatch();

  const { data: allDevices = [] } = useGetDevicesQuery();
  const { data: orgTree = [] } = useGetOrgTreeQuery();
  const averages = useAppSelector((s) => s.particle.averages);
  const selected = useAppSelector((s) => s.particle.selected);
  const orgScope = useAppSelector((s) => s.ui.orgScope);
  const detailView = useAppSelector((s) => s.ui.detailView);

  // Lọc thiết bị theo PHẠM VI chọn ở header (null = tất cả).
  const devices = useMemo(() => {
    const zoneIds = scopeZoneIds(orgTree, orgScope);
    if (!zoneIds) return allDevices;
    return allDevices.filter((d) => d.zoneId && zoneIds.has(d.zoneId));
  }, [allDevices, orgTree, orgScope]);

  const avgById = useMemo(() => {
    const m: Record<string, AverageReading> = {};
    for (const a of averages) m[a.deviceId] = a;
    return m;
  }, [averages]);

  const knownIds = useMemo(() => new Set(devices.map((d) => d.id)), [devices]);

  useEffect(() => {
    if (!devices.length) {
      if (detailView !== 'grid') dispatch(setDetailView('grid'));
      return;
    }
    if (!devices.some((d) => d.id === selected)) {
      dispatch(select(devices[0].id));
    }
  }, [selected, devices, detailView, dispatch]);

  // Chia 2 dải thẻ máy quanh sơ đồ line (bám bản gốc: thẻ trên + thẻ dưới).
  const mid = Math.ceil(devices.length / 2);
  const topBand = devices.slice(0, mid);
  const bottomBand = devices.slice(mid);

  const openSensor = (id: string) => {
    dispatch(select(id));
    dispatch(setDetailView('calendar'));
  };

  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar devices={devices} avgById={avgById} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="scrollbar-thin flex-1 space-y-4 overflow-y-auto p-3 sm:p-5"
      >
        {detailView === 'calendar' ? (
          <motion.div variants={fadeUp}>
            <Panel title={t('particle.detailPanelTitle')}>
              <MachineCalendar devices={devices} avgById={avgById} />
            </Panel>
          </motion.div>
        ) : (
          <>
            {/* Dải thẻ máy TRÊN */}
            <motion.div variants={fadeUp}>
              <Panel
                title={t('particle.detailPanelTitle')}
                action={<ControlsBar />}
              >
                <MachineGrid devices={topBand} avgById={avgById} />
              </Panel>
            </motion.div>

            {/* Sơ đồ dây chuyền GIỮA — bám chuẩn PPTX (4 lane × 12 vị trí + trạm) */}
            <motion.div variants={fadeUp}>
              <LineFloorPlan
                avgById={avgById}
                knownIds={knownIds}
                onSelect={openSensor}
              />
            </motion.div>

            {/* Dải thẻ máy DƯỚI (nếu nhiều máy) */}
            {bottomBand.length > 0 && (
              <motion.div variants={fadeUp}>
                <Panel title={t('particle.detailPanelTitleMore')}>
                  <MachineGrid devices={bottomBand} avgById={avgById} />
                </Panel>
              </motion.div>
            )}
          </>
        )}

        {/* Thanh điều khiển & ngưỡng môi trường DƯỚI CÙNG (chung 1K & FFU) */}
        <motion.div variants={fadeUp}>
          <EnvControlBar />
        </motion.div>
      </motion.div>
    </div>
  );
}
