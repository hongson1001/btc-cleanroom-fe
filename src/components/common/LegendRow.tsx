import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Hàng chú giải dùng chung (chấm màu + nhãn + giá trị canh phải) — cho legend donut/biểu đồ.
 * Truyền `color` (CSS, vd '#22c55e') hoặc `dotClass` (class nền, vd 'bg-ok').
 */
export function LegendRow({
  label,
  value,
  color,
  dotClass,
  className,
}: {
  label: React.ReactNode;
  value?: React.ReactNode;
  color?: string;
  dotClass?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-2 text-muted-foreground', className)}>
      <span
        className={cn('h-2.5 w-2.5 shrink-0 rounded-full', dotClass)}
        style={color ? { backgroundColor: color } : undefined}
      />
      <span className="text-muted-foreground">{label}</span>
      {value != null && (
        <span className="ml-auto font-semibold tabular-nums text-foreground">
          {value}
        </span>
      )}
    </div>
  );
}
