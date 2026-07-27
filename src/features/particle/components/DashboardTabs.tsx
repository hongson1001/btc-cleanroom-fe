'use client';
import Link from 'next/link';
import { Atom, Fan, LineChart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';

/**
 * Thanh điều hướng 5 tab giám sát — bám bộ dashboard gốc (粒子/压差/风速/FFU/SPC).
 * "Cảm biến hạt" dựng tại chỗ; FFU/SPC đã có trang riêng → tab điều hướng (href);
 * Chênh áp/Tốc độ gió là GĐ2 → placeholder "Sắp có".
 */
export type DashboardTab = 'particle' | 'pressure' | 'wind' | 'ffu' | 'spc';

export const TABS: {
  id: DashboardTab;
  label: string;
  labelKey?: string; // khoá i18n nếu nhãn cần dịch (FFU/SPC là tên riêng → giữ nguyên)
  icon: typeof Atom;
  ready: boolean;
  phase?: string;
  href?: string; // có href = tab điều hướng sang trang riêng
}[] = [
  {
    id: 'particle',
    label: 'Cảm biến hạt',
    labelKey: 'particle.tabParticle',
    icon: Atom,
    ready: true,
  },
  // Chênh áp & Nhiệt-Ẩm THẬT nằm ở dashboard gateway (drill theo gateway) → bỏ tab
  // placeholder "Sắp có" ở đây cho khỏi nhầm. Tốc độ gió (wind_speed) chưa có ingest.
  { id: 'ffu', label: 'FFU', icon: Fan, ready: true, href: '/ffu' },
  { id: 'spc', label: 'SPC', icon: LineChart, ready: true, href: '/spc' },
];

export default function DashboardTabs({
  active,
  onChange,
}: {
  active: DashboardTab;
  onChange: (t: DashboardTab) => void;
}) {
  const tr = useT();
  return (
    <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-edge bg-panel/50 px-2 py-1.5 backdrop-blur sm:gap-2 sm:px-4">
      {TABS.map((t) => {
        const Icon = t.icon;
        const isActive = active === t.id;
        const label = t.labelKey ? tr(t.labelKey) : t.label;
        const className = cn(
          'relative flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3.5',
          isActive
            ? 'text-accent'
            : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
        );
        const inner = (
          <>
            <Icon className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{label}</span>
            {!t.ready && (
              <span className="hidden rounded bg-edge/70 px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-muted-foreground sm:inline">
                {tr('particle.soon')}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId="dashboard-tab-underline"
                className="absolute inset-x-1 -bottom-[7px] h-0.5 rounded-full bg-accent"
                transition={{ duration: 0.25, ease: 'easeOut' }}
              />
            )}
          </>
        );
        // Tab có href → điều hướng sang trang riêng (FFU/SPC); còn lại đổi tab tại chỗ.
        return t.href ? (
          <Link key={t.id} href={t.href} title={label} className={className}>
            {inner}
          </Link>
        ) : (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            title={t.ready ? label : `${label} — ${t.phase}`}
            className={className}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
