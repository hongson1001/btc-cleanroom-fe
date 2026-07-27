'use client';
import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useT } from '@/i18n/I18nProvider';

export interface DateTimePickerProps {
  value?: Date;
  onChange?: (date?: Date) => void;
  placeholder?: string;
  className?: string;
}

const clampInt = (raw: string, lo: number, hi: number, fallback: number) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(Math.max(n, lo), hi);
};

/**
 * Chọn NGÀY + GIỜ dùng chung (Popover + Calendar thư viện + ô Giờ/Phút) —
 * thay cho <input type="datetime-local"> native, để đồng bộ giao diện app (dark SCADA).
 * Phát ra `Date` qua onChange; giữ giờ/phút khi đổi ngày và ngược lại.
 */
export function DateTimePicker({
  value,
  onChange,
  placeholder,
  className,
}: DateTimePickerProps) {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const placeholderText = placeholder ?? t('common.pickDateTime');

  const h = value ? value.getHours() : 0;
  const m = value ? value.getMinutes() : 0;

  // Đổi NGÀY trên lịch → giữ nguyên giờ/phút đang có (hoặc 00:00).
  const pickDate = (d?: Date) => {
    if (!d) {
      onChange?.(undefined);
      return;
    }
    const next = new Date(d);
    next.setHours(h, m, 0, 0);
    onChange?.(next);
  };

  // Đổi GIỜ/PHÚT → giữ nguyên ngày đang chọn (hoặc hôm nay nếu chưa chọn).
  const setTime = (hh: number, mm: number) => {
    const base = value ? new Date(value) : new Date();
    base.setHours(hh, mm, 0, 0);
    onChange?.(base);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'h-9 justify-start text-left font-normal',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          {value ? (
            format(value, 'dd/MM/yyyy HH:mm')
          ) : (
            <span>{placeholderText}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={pickDate}
          autoFocus
        />
        <div className="flex items-end gap-2 border-t border-border p-3">
          <Clock className="mb-1.5 h-4 w-4 text-muted-foreground" />
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">
              {t('common.hourLabel')}
            </Label>
            <Input
              type="number"
              min={0}
              max={23}
              value={h}
              onChange={(e) => setTime(clampInt(e.target.value, 0, 23, h), m)}
              className="h-8 w-16"
            />
          </div>
          <span className="pb-2 text-muted-foreground">:</span>
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">
              {t('common.minuteLabel')}
            </Label>
            <Input
              type="number"
              min={0}
              max={59}
              value={m}
              onChange={(e) => setTime(h, clampInt(e.target.value, 0, 59, m))}
              className="h-8 w-16"
            />
          </div>
          <Button size="sm" className="ml-auto" onClick={() => setOpen(false)}>
            {t('common.done')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
