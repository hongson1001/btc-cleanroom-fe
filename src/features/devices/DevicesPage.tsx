'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Sparkles,
  Plus,
  Power,
  PowerOff,
  Crosshair,
} from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  useGetAdminDevicesQuery,
  useHideDeviceMutation,
  useDeleteDeviceMutation,
  usePowerDeviceMutation,
  useZeroDeviceMutation,
} from './store/devicesApi';
import { DeviceFormDialog } from './components/DeviceFormDialog';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import { zoneLabelMap } from '@/features/org/zoneOptions';
import type { AdminDevice } from './types';

export default function DevicesPage() {
  const t = useT();
  const [search, setSearch] = useState('');
  const { data: devices = [], isLoading } = useGetAdminDevicesQuery(
    search.trim() || undefined,
  );
  const [hide] = useHideDeviceMutation();
  const [del] = useDeleteDeviceMutation();
  const [power] = usePowerDeviceMutation();
  const [zero] = useZeroDeviceMutation();
  const { data: orgTree = [] } = useGetOrgTreeQuery();
  const zoneMap = zoneLabelMap(orgTree);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDevice | null>(null);

  const onHide = async (d: AdminDevice) => {
    try {
      await hide({ id: d.id, hidden: !d.hidden }).unwrap();
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('devices.toggleStatusFailed'));
    }
  };

  const onDelete = async (d: AdminDevice) => {
    if (!window.confirm(t('devices.confirmDelete', { name: d.name, id: d.id })))
      return;
    try {
      await del(d.id).unwrap();
      toast.success(t('devices.deleted'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('devices.deleteFailed'));
    }
  };

  // Điều khiển sensor (URS 7.1.6 / 7.3.6) — gửi lệnh MQTT xuống thiết bị.
  const onPower = async (d: AdminDevice, on: boolean) => {
    try {
      await power({ id: d.id, on }).unwrap();
      toast.success(t('devices.powerSent', { name: d.name }));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('devices.controlFailed'));
    }
  };
  const onZero = async (d: AdminDevice) => {
    if (!window.confirm(t('devices.confirmZero', { name: d.name }))) return;
    try {
      await zero(d.id).unwrap();
      toast.success(t('devices.zeroSent', { name: d.name }));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('devices.controlFailed'));
    }
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-3 sm:p-5">
      <Panel
        title={t('devices.manageTitle', { n: devices.length })}
        action={
          <MotionButton
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            {t('devices.addDevice')}
          </MotionButton>
        }
      >
        <p className="mb-3 text-xs text-muted-foreground">
          {t('devices.introBefore')} <span className="text-accent">Auto</span>
          {t('devices.introAfter')}
        </p>

        <div className="relative mb-3 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('devices.searchPlaceholder')}
            className="pl-9"
          />
        </div>

        <div className="overflow-x-auto rounded-lg border border-edge">
          <table className="data-table w-full text-sm">
            <thead className="bg-foreground/5 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('devices.colCode')}
                </th>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('devices.displayName')}
                </th>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('devices.colRoom')}
                </th>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('devices.position')}
                </th>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('common.zone')}
                </th>
                <th className="whitespace-nowrap px-3 py-2">
                  {t('common.status')}
                </th>
                <th className="whitespace-nowrap px-3 py-2 text-right">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {devices.map((d) => (
                <tr
                  key={d.id}
                  className={cn('hover:bg-foreground/5', d.hidden && 'opacity-50')}
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-accent">
                    {d.id}
                  </td>
                  <td className="px-3 py-2 text-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      {d.name}
                      {d.auto && (
                        <span
                          title={t('devices.autoTitle')}
                          className="inline-flex items-center gap-0.5 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-medium text-accent"
                        >
                          <Sparkles className="h-3 w-3" /> Auto
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {d.room ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {d.position ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {d.zoneId ? (zoneMap[d.zoneId] ?? d.zoneId) : '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {d.hidden ? (
                      <Badge variant="secondary">{t('devices.hidden')}</Badge>
                    ) : (
                      <Badge className="bg-ok/20 text-ok hover:bg-ok/20">
                        {t('devices.visible')}
                      </Badge>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-1">
                      {/* Điều khiển sensor (URS 7.1.6/7.3.6): Bật / Tắt / Zero-count */}
                      <IconBtn
                        title={t('devices.powerOn')}
                        onClick={() => onPower(d, true)}
                      >
                        <Power className="h-4 w-4 text-ok" />
                      </IconBtn>
                      <IconBtn
                        title={t('devices.powerOff')}
                        onClick={() => onPower(d, false)}
                      >
                        <PowerOff className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn title={t('devices.zero')} onClick={() => onZero(d)}>
                        <Crosshair className="h-4 w-4" />
                      </IconBtn>
                      <span className="mx-0.5 h-4 w-px bg-edge" />
                      <IconBtn
                        title={t('devices.editTooltip')}
                        onClick={() => {
                          setEditing(d);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        title={
                          d.hidden
                            ? t('devices.showOnDashboard')
                            : t('devices.hideFromDashboard')
                        }
                        onClick={() => onHide(d)}
                      >
                        {d.hidden ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </IconBtn>
                      <IconBtn
                        title={t('common.delete')}
                        danger
                        onClick={() => onDelete(d)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && devices.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t('devices.emptyList')}
            </div>
          )}
        </div>
      </Panel>

      <DeviceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        device={editing}
      />
    </div>
  );
}

function IconBtn({
  children,
  title,
  danger,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={cn(
        'rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10',
        danger ? 'hover:text-danger' : 'hover:text-accent',
      )}
    >
      {children}
    </button>
  );
}
