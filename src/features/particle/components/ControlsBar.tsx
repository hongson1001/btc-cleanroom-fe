'use client';
import { RefreshCw } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setAvgWindow, setAutoUpdate } from '@/store/uiSlice';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

const WINDOWS = [1, 5, 10, 30, 60];

/** Thanh điều khiển trên lưới máy: chọn cửa sổ trung bình + bật/tắt tự cập nhật. */
export default function ControlsBar() {
  const t = useT();
  const dispatch = useAppDispatch();
  const avgWindow = useAppSelector((s) => s.ui.avgWindow);
  const autoUpdate = useAppSelector((s) => s.ui.autoUpdate);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {t('particle.averageOver')}
        </span>
        <Select
          value={String(avgWindow)}
          onValueChange={(v) => dispatch(setAvgWindow(Number(v)))}
        >
          <SelectTrigger className="h-8 w-[110px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WINDOWS.map((w) => (
              <SelectItem key={w} value={String(w)}>
                {w} {t('common.minute')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="flex cursor-pointer items-center gap-2">
        <RefreshCw
          className={cn(
            'h-4 w-4 text-muted-foreground',
            autoUpdate && 'animate-spin text-accent',
          )}
          style={autoUpdate ? { animationDuration: '3s' } : undefined}
        />
        <span className="text-sm text-muted-foreground">
          {t('particle.autoUpdate')}
        </span>
        <Switch
          checked={autoUpdate}
          onCheckedChange={(v) => dispatch(setAutoUpdate(v))}
        />
      </label>
    </div>
  );
}
