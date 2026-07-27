'use client';
import * as React from 'react';
import { motion } from 'framer-motion';
import { type LucideIcon, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Trạng thái trống / không dữ liệu dùng chung (sidebar, lưới, biểu đồ, trang trống).
 * Icon "thở" lên xuống nhẹ liên tục cho đỡ khô.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  compact = false,
}: {
  icon?: LucideIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  /** Bản gọn cho khu vực nhỏ (vd sidebar). */
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-edge/70 text-center',
        compact ? 'px-3 py-6' : 'px-6 py-12',
        className,
      )}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'flex items-center justify-center rounded-full bg-panel2/60 text-muted-foreground ring-1 ring-edge',
          compact ? 'h-9 w-9' : 'h-14 w-14',
        )}
      >
        <Icon className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
      </motion.div>
      <p
        className={cn(
          'font-medium text-muted-foreground',
          compact ? 'text-xs' : 'text-sm',
        )}
      >
        {title}
      </p>
      {description && (
        <p
          className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-xs')}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
