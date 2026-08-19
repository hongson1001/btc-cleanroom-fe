'use client';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Building2 } from 'lucide-react';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { SelectField } from '@/components/common/SelectField';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import { zoneInfoMap } from '@/features/org/zoneOptions';
import { useT } from '@/i18n/I18nProvider';
import ThresholdEditor from './components/ThresholdEditor';
import { SamplingIntervalPanel } from './components/SamplingIntervalPanel';

/**
 * Trang CẤU HÌNH NGƯỠNG theo khu vực (Điều 2 HĐ — "theo ngưỡng cài đặt").
 * Chọn khu vực trong cây tổ chức → đặt ngưỡng hạt/nhiệt/ẩm/gió/áp. Engine FFU dùng để điều khiển.
 */
export default function ThresholdSettingsPage() {
  const t = useT();
  const { data: tree = [], isLoading } = useGetOrgTreeQuery();
  const [zoneId, setZoneId] = useState('');

  // Phẳng hoá cây → danh sách khu vực (nhãn: Nhà máy › Chi nhánh › Khu vực).
  const zones = useMemo(() => {
    const out: { value: string; label: string }[] = [];
    for (const f of tree)
      for (const b of f.branches)
        for (const z of b.zones)
          out.push({ value: z.id, label: `${f.name} › ${b.name} › ${z.name}` });
    return out;
  }, [tree]);

  useEffect(() => {
    if (!zoneId && zones.length) setZoneId(zones[0].value);
  }, [zones, zoneId]);

  // Cấp sạch của khu vực đang chọn → mặc định cho nút "Điền theo chuẩn ISO".
  const zoneIso = useMemo(() => zoneInfoMap(tree), [tree]);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="scrollbar-thin h-full space-y-4 overflow-y-auto p-3 sm:p-5"
    >
      <motion.div variants={fadeUp}>
        <Panel
          title={t('thresholds.settingsTitle')}
          action={
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-accent" />
              <SelectField
                value={zoneId}
                onValueChange={setZoneId}
                options={zones}
                placeholder={
                  isLoading
                    ? t('common.loading')
                    : t('thresholds.noZonePlaceholder')
                }
                className="w-[260px]"
              />
            </div>
          }
        >
          {zones.length === 0 ? (
            <EmptyState
              icon={SlidersHorizontal}
              title={t('thresholds.noZoneTitle')}
              description={t('thresholds.noZoneDesc')}
            />
          ) : zoneId ? (
            <ThresholdEditor
              zoneId={zoneId}
              defaultClass={zoneIso[zoneId]?.isoClass}
            />
          ) : null}
        </Panel>
      </motion.div>

      {/* Chu kỳ LƯU mẫu tầng thu thập (URS 7.2.6) — toàn hệ, không theo khu vực. */}
      <motion.div variants={fadeUp}>
        <SamplingIntervalPanel />
      </motion.div>
    </motion.div>
  );
}
