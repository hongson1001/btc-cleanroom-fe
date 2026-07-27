'use client';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import type { WsCategory } from './GatewayWorkspaceNav';

const SEV_DOT: Record<'warn' | 'danger', string> = {
  warn: 'bg-warn',
  danger: 'bg-danger',
};

/**
 * Bộ chọn LOẠI thiết bị (tầng 1) — bản GỌN gắn lên GIỮA HEADER app qua <HeaderPortal>
 * (khách chốt: bỏ hàng LOẠI trong trang để nhường chiều cao cho nội dung "vừa 1 màn").
 * Chỉ 1 loại (vd tài khoản kiosk đếm hạt) → KHÔNG hiện (không có gì để chọn).
 */
export function GatewayCategoryTabs({
  categories,
  activeCat,
  onCat,
}: {
  categories: WsCategory[];
  activeCat: string;
  onCat: (key: string) => void;
}) {
  const t = useT();
  if (categories.length < 2) return null;
  return (
    <>
      {categories.map((c) => {
        const Icon = c.icon;
        const on = c.key === activeCat;
        return (
          <button
            key={c.key}
            onClick={() => onCat(c.key)}
            title={c.label}
            className={cn(
              // order-1: LOẠI luôn đứng TRƯỚC (bên trái) hàng tên thiết bị của loại (AHU order-2)
              // trong slot header — đọc như breadcrumb "HVAC ▸ AHU-01", bất kể thứ tự mount portal.
              'order-1 flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all active:scale-95',
              on
                ? 'glow-accent border-accent/60 bg-gradient-to-b from-accent/25 to-accent/10 text-accent'
                : 'border-edge text-muted-foreground hover:border-accent/40 hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {/* Màn hẹp: CHỈ icon (header chật vì còn tên máy + tiện ích) — có title để tra tên.
                Màn rộng (≥2xl) mới hiện chữ. */}
            <span className="hidden 2xl:inline">{c.label}</span>
            {c.sev && (
              <span
                className={cn(
                  'h-1.5 w-1.5 animate-pulse rounded-full',
                  SEV_DOT[c.sev],
                )}
                title={
                  c.sev === 'danger'
                    ? t('gateway.exceedThreshold')
                    : t('common.warning')
                }
              />
            )}
          </button>
        );
      })}
    </>
  );
}
