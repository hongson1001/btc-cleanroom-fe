'use client';
import { Factory, Building2, MapPin, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ZoneInfo } from '@/features/org/zoneOptions';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';

/** 1 dòng thông tin: icon · nhãn · giá trị (đậm) · dòng phụ mờ (địa chỉ/mã…). */
function InfoRow({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string | null;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p
          className="truncate text-xs font-medium text-foreground"
          title={value}
        >
          {value}
        </p>
        {sub && (
          <p className="truncate text-[10px] text-muted-foreground" title={sub}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * THÔNG TIN DỰ ÁN của gateway (hiển thị ở header workspace) — cho biết phòng sạch này
 * thuộc CÔNG TY/NHÀ MÁY nào, CHI NHÁNH nào, KHU VỰC nào (mã, phòng, cấp sạch ISO).
 * `info = null` → gateway chưa gán khu vực (hoặc ngoài phạm vi xem của user).
 */
export function GatewayProjectInfo({
  info,
  className,
}: {
  info: ZoneInfo | null;
  className?: string;
}) {
  const t = useT();
  if (!info) {
    return (
      <div
        className={cn(
          'rounded-lg border border-dashed border-edge bg-bg/20 px-3 py-2 text-[11px] text-muted-foreground',
          className,
        )}
      >
        {t('gateway.noZoneAssigned')}
      </div>
    );
  }

  const zoneSub = [
    info.code ? t('gateway.codePrefix', { code: info.code }) : null,
    info.room ? t('gateway.roomPrefix', { room: info.room }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className={cn(
        'rounded-lg border border-edge bg-bg/30 px-3 py-2',
        className,
      )}
    >
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t('gateway.projectInfo')}
      </p>
      <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        <InfoRow
          icon={Factory}
          label={t('gateway.factoryCompany')}
          value={info.factoryName}
          sub={info.factoryAddress}
        />
        <InfoRow
          icon={Building2}
          label={t('common.branch')}
          value={info.branchName}
          sub={info.branchAddress}
        />
        <InfoRow
          icon={MapPin}
          label={t('common.zone')}
          value={info.zoneName}
          sub={zoneSub || null}
        />
        <InfoRow
          icon={ShieldCheck}
          label={t('gateway.isoClass')}
          value={info.isoClass || '—'}
        />
      </div>
    </div>
  );
}
