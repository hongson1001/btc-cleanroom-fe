'use client';
import { Badge } from '@/components/ui/badge';
import { deviceState, type DeviceState } from '@/lib/thresholds';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';

// `label` = KHOÁ dịch (t() gọi tại chỗ render trong component, không phải ở phạm vi module).
const STYLE: Record<DeviceState, { label: string; cls: string }> = {
  online: { label: 'common.online', cls: 'bg-ok/20 text-ok hover:bg-ok/20' },
  alert: {
    label: 'common.alert',
    cls: 'bg-warn/20 text-warn hover:bg-warn/20',
  },
  offline: { label: 'common.offline', cls: '' },
};

/**
 * Badge trạng thái máy DÙNG CHUNG — suy ra từ `deviceState(avg)` nên LUÔN khớp
 * donut tổng quan. Truyền số liệu TB của máy (undefined = ngoại tuyến).
 */
export function DeviceStatusBadge({
  avg,
  className,
}: {
  avg:
    | {
        p05: number | null;
        p50?: number | null;
        temperature?: number | null;
        humidity?: number | null;
      }
    | null
    | undefined;
  className?: string;
}) {
  const t = useT();
  const s = deviceState(avg);
  if (s === 'offline') {
    return (
      <Badge variant="secondary" className={cn('shrink-0', className)}>
        {t(STYLE.offline.label)}
      </Badge>
    );
  }
  return (
    <Badge className={cn('shrink-0', STYLE[s].cls, className)}>
      {t(STYLE[s].label)}
    </Badge>
  );
}
