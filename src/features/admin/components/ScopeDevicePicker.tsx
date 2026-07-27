'use client';
import { useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { naturalCompare } from '@/lib/deviceSort';
import { useT } from '@/i18n/I18nProvider';
import { useGetAssignableDevicesQuery } from '../store/adminApi';

/** Nhãn ngắn theo loại thiết bị (hiển thị bên phải mỗi dòng). */
const TYPE_LABEL_KEY: Record<string, string> = {
  particle_counter: 'admin.typeParticle',
  ffu: 'admin.typeFfu',
  pressure_sensor: 'common.pressure',
  th_sensor: 'admin.typeTh',
};

/**
 * Bộ chọn phạm vi TỚI TỪNG THIẾT BỊ — gom theo gateway, mỗi gateway có ô "chọn tất".
 * `selected` = tập device_id đang chọn; `onChange` trả tập mới (bất biến).
 */
export function ScopeDevicePicker({
  selected,
  onChange,
}: {
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
}) {
  const t = useT();
  const { data: groups = [], isLoading } = useGetAssignableDevicesQuery();
  const sorted = useMemo(
    () =>
      groups.map((g) => ({
        ...g,
        devices: [...g.devices].sort((a, b) => naturalCompare(a.name, b.name)),
      })),
    [groups],
  );

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };
  const toggleGroup = (ids: string[], allSelected: boolean) => {
    const next = new Set(selected);
    ids.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
    onChange(next);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
      </div>
    );
  }
  if (!sorted.length) {
    return (
      <p className="py-2 text-xs text-muted-foreground">
        {t('admin.noAssignableDevices')}
      </p>
    );
  }

  return (
    <div className="max-h-64 space-y-3 overflow-y-auto rounded-lg border border-edge bg-panel2/30 p-3">
      {sorted.map((g) => {
        const ids = g.devices.map((d) => d.id);
        const allSel = ids.length > 0 && ids.every((id) => selected.has(id));
        const someSel = ids.some((id) => selected.has(id));
        return (
          <div key={g.gatewaySerial ?? '__none__'} className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <input
                type="checkbox"
                checked={allSel}
                ref={(el) => {
                  if (el) el.indeterminate = !allSel && someSel;
                }}
                onChange={() => toggleGroup(ids, allSel)}
                className="h-3.5 w-3.5 accent-accent"
              />
              {g.gatewayName}
              <span className="font-normal text-muted-foreground">
                ({g.devices.length})
              </span>
            </label>
            <div className="ml-5 grid grid-cols-1 gap-1 sm:grid-cols-2">
              {g.devices.map((d) => (
                <label
                  key={d.id}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(d.id)}
                    onChange={() => toggle(d.id)}
                    className="h-3.5 w-3.5 accent-accent"
                  />
                  <span className="truncate">{d.name}</span>
                  <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wide text-muted-foreground">
                    {TYPE_LABEL_KEY[d.type]
                      ? t(TYPE_LABEL_KEY[d.type])
                      : d.type}
                  </span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
