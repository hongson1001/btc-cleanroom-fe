'use client';
import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Thẻ KPI tổng quan dùng chung (online/offline/cảnh báo, tuổi thọ lọc...).
 * `compact` = bản nhỏ cho lưới chật (thẻ số trong thanh điều khiển); `unit` = đơn vị nhỏ
 * sau giá trị; `align='center'` = canh giữa toàn thẻ.
 */
export function KpiCard({
  label,
  value,
  unit,
  tone,
  hint,
  compact = false,
  align = 'left',
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Đơn vị nhỏ hiển thị sau giá trị (vd 'Pa', 'm/s'). */
  unit?: React.ReactNode;
  /** Class màu cho giá trị, vd 'text-ok' | 'text-danger'. */
  tone?: string;
  hint?: React.ReactNode;
  compact?: boolean;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'kpi-card group relative overflow-hidden rounded-xl border border-edge',
        compact ? 'px-3 py-2' : 'px-4 py-3',
        align === 'center' && 'text-center',
        className,
      )}
    >
      {/* Vệt sáng quét chéo khi hover (bóng bẩy) */}
      <span className="kpi-sheen" aria-hidden />
      <p
        className={cn(
          'uppercase tracking-wide text-muted-foreground',
          compact ? 'text-[10px]' : 'text-xs',
        )}
      >
        {label}
      </p>
      {/* Giá trị "cuộn" mượt mỗi khi thay đổi. */}
      <div className={cn('mt-1 overflow-hidden', compact ? 'h-7' : 'h-9')}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={String(value)}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={cn(
              'font-bold tabular-nums',
              compact ? 'text-lg leading-7' : 'text-3xl leading-9',
              tone ?? 'text-foreground',
            )}
          >
            {value}
            {unit && (
              <span className="ml-0.5 text-[10px] font-normal text-muted-foreground">
                {unit}
              </span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>
      {hint && (
        <p
          className={cn(
            'text-muted-foreground',
            compact ? 'text-[9px]' : 'mt-1 text-[11px]',
          )}
        >
          {hint}
        </p>
      )}
    </motion.div>
  );
}
