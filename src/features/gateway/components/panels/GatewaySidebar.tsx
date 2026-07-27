'use client';
import { useMemo, useState } from 'react';
import { Search, Cpu, Trash2, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { StatusDot } from '@/components/common/StatusDot';
import { EmptyState } from '@/components/common/EmptyState';
import { isOnline } from '@/lib/thresholds';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import type { GatewayDevice, ParticleLatest } from '../../types';

/**
 * DANH SÁCH MÁY (sidebar) của 1 gateway — bám ảnh 1K: ô tìm kiếm + danh sách máy kèm chấm online.
 * Bấm 1 máy → làm nổi thẻ tương ứng bên lưới (onSelect). Ẩn dưới lg (responsive).
 */
export function GatewaySidebar({
  devices,
  latestById,
  selectedId,
  onSelect,
  canManage = false,
  onRemove,
  onAdd,
}: {
  devices: GatewayDevice[];
  latestById: Record<string, ParticleLatest>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  canManage?: boolean;
  onRemove?: (id: string, name: string) => void;
  /** Quản lý được → nút "+ Thêm" ngay trên đầu danh sách máy (nút ở góc phải trang đã bỏ). */
  onAdd?: () => void;
}) {
  const t = useT();
  const [q, setQ] = useState('');
  const now = Date.now();

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    if (!kw) return devices;
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(kw) ||
        (d.serialSensor ?? '').toLowerCase().includes(kw),
    );
  }, [devices, q]);

  return (
    <aside className="hidden min-h-0 w-56 shrink-0 flex-col rounded-xl border border-edge bg-panel/40 lg:flex">
      <div className="border-b border-edge px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-muted-foreground">
            {t('gateway.machineList')}
          </span>
          {canManage && onAdd && (
            <button
              type="button"
              onClick={onAdd}
              title={t('gateway.addDevice')}
              className="flex shrink-0 items-center gap-1 rounded-md border border-edge px-1.5 py-0.5 text-[11px] font-medium text-accent transition-colors hover:border-accent/50 hover:bg-accent/10"
            >
              <Plus className="h-3 w-3" />
              {t('common.add')}
            </button>
          )}
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('gateway.searchMachine')}
            className="h-8 pl-7 text-xs"
          />
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-2">
        {filtered.map((d) => {
          const on = isOnline(latestById[d.id]?.time, now);
          const active = selectedId === d.id;
          return (
            <div
              key={d.id}
              className={cn(
                'group mb-1 flex items-center rounded-md transition-all',
                active
                  ? 'glow-accent bg-gradient-to-r from-accent/20 to-accent/5 ring-1 ring-accent/40'
                  : 'hover:bg-panel2',
              )}
            >
              <button
                onClick={() => onSelect(d.id)}
                className={cn(
                  'flex min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-transform active:scale-[0.98]',
                  active ? 'text-accent' : 'text-muted-foreground',
                )}
              >
                <span className="truncate">{d.name}</span>
                <StatusDot online={on} className="shrink-0" />
              </button>
              {canManage && onRemove && (
                <button
                  onClick={() => onRemove(d.id, d.name)}
                  title={t('gateway.removeDevice')}
                  className="mr-1 shrink-0 rounded p-1 text-muted-foreground opacity-0 transition hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <EmptyState
            compact
            icon={Cpu}
            title={t('gateway.noMachine')}
            description={
              q ? t('gateway.noMatch') : t('gateway.noParticleMachine')
            }
            className="mt-2"
          />
        )}
      </div>
    </aside>
  );
}
