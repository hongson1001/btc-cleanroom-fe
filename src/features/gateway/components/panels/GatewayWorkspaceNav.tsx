'use client';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** 1 tab con (tầng 2) của 1 loại. */
export interface WsSub {
  key: string;
  label: string;
  icon: LucideIcon;
}

/** 1 loại thiết bị (tầng 1) + bộ tab con riêng (tầng 2). */
export interface WsCategory {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Mức cảnh báo sống của loại (hiện chấm màu trên menu) — null = không hiện. */
  sev: 'warn' | 'danger' | null;
  subs: WsSub[];
}

/**
 * MENU của workspace gateway — CHỈ CÒN TẦNG 2 (bộ tab con của loại đang chọn).
 * Tầng 1 (bộ chọn LOẠI: Đếm hạt · HVAC …) đã DỜI LÊN GIỮA HEADER app qua <GatewayCategoryTabs>
 * + <HeaderPortal> (khách chốt) → trang bớt 1 hàng, nhường chiều cao cho nội dung "vừa 1 màn".
 * Dải tab con vẫn tô nền accent + gờ tiêu đề tên loại để biết đang ở loại nào.
 */
export function GatewayWorkspaceNav({
  categories,
  activeCat,
  activeSub,
  onSub,
}: {
  categories: WsCategory[];
  activeCat: string;
  activeSub: string;
  onSub: (key: string) => void;
}) {
  const cat = categories.find((c) => c.key === activeCat);
  return (
    <div className="space-y-2.5">
      {/* TẦNG 2 — tab con của loại đang chọn */}
      {cat && (
        <div className="rounded-xl border border-accent/25 bg-gradient-to-b from-accent/[0.06] to-transparent p-2.5">
          <div className="mb-2 flex items-center gap-2 px-1 text-[10px] font-medium uppercase tracking-wider text-accent/80">
            {cat.label}
            <span className="h-px flex-1 bg-gradient-to-r from-accent/30 to-transparent" />
          </div>
          <div className="scrollbar-thin flex gap-1.5 overflow-x-auto pb-0.5">
            {cat.subs.map((s) => {
              const Icon = s.icon;
              const on = s.key === activeSub;
              return (
                <button
                  key={s.key}
                  onClick={() => onSub(s.key)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    on
                      ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                      : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
