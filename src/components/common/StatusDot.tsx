import { cn } from '@/lib/utils';

/** Chấm trạng thái online/offline dùng chung (tùy chọn nhấp nháy khi online). */
export function StatusDot({
  online,
  pulse = false,
  className,
}: {
  online: boolean;
  /** Hiệu ứng "ping" lan tỏa khi online. */
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('relative inline-flex h-2 w-2', className)}>
      {online && pulse && (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-75" />
      )}
      <span
        className={cn(
          'relative inline-flex h-2 w-2 rounded-full',
          online ? 'bg-ok' : 'bg-slate-600',
        )}
        aria-label={online ? 'online' : 'offline'}
      />
    </span>
  );
}
