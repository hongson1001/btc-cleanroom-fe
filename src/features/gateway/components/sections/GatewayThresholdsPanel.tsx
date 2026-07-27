'use client';
import { Lock, MapPinOff } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/features/auth/useAuth';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import { zoneInfoMap } from '@/features/org/zoneOptions';
import ThresholdEditor from '@/features/thresholds/components/ThresholdEditor';
import type { Gateway } from '../../types';

/**
 * Ngưỡng cảnh báo cho 1 GATEWAY — tái dùng ThresholdEditor theo KHU VỰC của gateway.
 * Ngưỡng lưu theo khu vực (zone) nên áp chung cho mọi thiết bị cùng khu vực.
 * Cần quyền `settings.manage` để đọc + ghi; gateway phải đã được gán khu vực.
 */
export default function GatewayThresholdsPanel({
  gateway,
}: {
  gateway: Gateway;
}) {
  const t = useT();
  const { has } = useAuth();
  // Cấp sạch khu vực (từ cây tổ chức) → mặc định cho nút "Điền theo chuẩn ISO" trong editor.
  const { data: orgTree = [] } = useGetOrgTreeQuery();
  const defaultClass = gateway.zoneId
    ? zoneInfoMap(orgTree)[gateway.zoneId]?.isoClass
    : null;

  // Không đủ quyền → chặn ngay, không lộ trình chỉnh ngưỡng.
  if (!has('settings.manage')) {
    return (
      <EmptyState
        icon={Lock}
        title={t('panels.thr.noPermTitle')}
        description={t('panels.thr.noPermDesc')}
      />
    );
  }

  // Chưa gán khu vực → ThresholdEditor cần zoneId; hướng dẫn gán trước.
  if (!gateway.zoneId) {
    return (
      <EmptyState
        icon={MapPinOff}
        title={t('panels.thr.noZoneTitle')}
        description={t('panels.thr.noZoneDesc')}
      />
    );
  }

  return (
    <Panel title={t('panels.thr.title')}>
      <p className="mb-3 text-[11px] text-muted-foreground">{t('panels.thr.hint')}</p>
      <ThresholdEditor zoneId={gateway.zoneId} defaultClass={defaultClass} />
    </Panel>
  );
}
