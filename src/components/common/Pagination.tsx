'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';

/**
 * Phân trang DÙNG CHUNG (0-based). Ẩn khi chỉ có ≤1 trang.
 * Parent giữ `page` + tự cắt mảng theo trang; component này chỉ lo điều hướng.
 */
export function Pagination({
  page,
  pageCount,
  onChange,
  alwaysShow = false,
  className,
}: {
  page: number; // 0-based
  pageCount: number;
  onChange: (page: number) => void;
  alwaysShow?: boolean; // true: hiện cả khi chỉ 1 trang ("Trang 1/1", nút mờ)
  className?: string;
}) {
  const t = useT();
  if (!alwaysShow && pageCount <= 1) return null;
  const btn =
    'rounded-md border border-edge p-1.5 text-muted-foreground transition-colors hover:border-accent/60 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-edge disabled:hover:text-muted-foreground';
  return (
    <div className={cn('flex items-center justify-center gap-3', className)}>
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 0}
        aria-label={t('common.prevPage')}
        className={btn}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="text-sm tabular-nums text-muted-foreground">
        {t('common.page')}{' '}
        <span className="font-semibold text-foreground">{page + 1}</span> /{' '}
        {pageCount}
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount - 1}
        aria-label={t('common.nextPage')}
        className={btn}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
