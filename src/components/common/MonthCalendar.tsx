'use client';
import { type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';

// Mỗi phần tử là KHOÁ dịch (t() gọi khi render, không ở phạm vi module).
const WEEKDAYS = [
  'common.mon',
  'common.tue',
  'common.wed',
  'common.thu',
  'common.fri',
  'common.sat',
  'common.sun',
];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Lịch tháng DÙNG CHUNG — chỉ lo bố cục lưới (tuần bắt đầu T2) + điều hướng tháng.
 * Nội dung mỗi ô do parent quyết qua `renderDay(dayStr)` ('YYYY-MM-DD').
 */
export function MonthCalendar({
  year,
  month,
  onMonthChange,
  renderDay,
  className,
}: {
  year: number;
  month: number; // 0-11
  onMonthChange: (year: number, month: number) => void;
  renderDay: (dayStr: string) => ReactNode;
  className?: string;
}) {
  const t = useT();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7; // số ô trống đầu (T2 đầu tuần)
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: ReactNode[] = [];
  for (let i = 0; i < lead; i++) cells.push(<div key={`blank-${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${year}-${pad(month + 1)}-${pad(d)}`;
    cells.push(<div key={dayStr}>{renderDay(dayStr)}</div>);
  }

  const go = (delta: number) => {
    const m = month + delta;
    if (m < 0) onMonthChange(year - 1, 11);
    else if (m > 11) onMonthChange(year + 1, 0);
    else onMonthChange(year, m);
  };

  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-center gap-3">
        <button
          onClick={() => go(-1)}
          aria-label={t('common.prevMonth')}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-[120px] text-center text-sm font-semibold text-foreground">
          {t('common.monthYear', { month: month + 1, year })}
        </span>
        <button
          onClick={() => go(1)}
          aria-label={t('common.nextMonth')}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className={cn(
              'pb-1 text-center text-[11px] font-medium uppercase',
              w === 'common.sun' ? 'text-danger/70' : 'text-muted-foreground',
            )}
          >
            {t(w)}
          </div>
        ))}
        {cells}
      </div>
    </div>
  );
}
