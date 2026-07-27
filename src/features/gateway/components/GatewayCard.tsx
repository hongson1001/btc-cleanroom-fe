'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Router,
  Copy,
  Check,
  Cpu,
  Wifi,
  BellRing,
  Pencil,
  Trash2,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { StatusDot } from '@/components/common/StatusDot';
import { MotionButton } from '@/components/common/MotionButton';
import { useAuth } from '@/features/auth/useAuth';
import { useSocketEvent } from '@/lib/socket';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetGatewaySummaryQuery,
  useSetGatewayEnabledMutation,
} from '../store/gatewayApi';
import type { Gateway, GatewayStateEvent } from '../types';

/**
 * Thẻ GATEWAY (bám ảnh khách): icon router + tên + SERIAL_GATEWAY + badge online,
 * khu vực, ô S/N copy, Nút Nguồn (Switch), 3 chỉ số [thiết bị][online][cảnh báo],
 * "Xem thêm thông tin" → dashboard thích ứng (Lớp 3).
 * - Nút Nguồn gate `gateway.control`; Sửa/Xoá/Thêm thiết bị gate `device.manage`.
 */
export function GatewayCard({
  gateway,
  zoneLabel,
  onEdit,
  onDelete,
  onAddDevice,
}: {
  gateway: Gateway;
  zoneLabel?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onAddDevice?: () => void;
}) {
  const t = useT();
  const { has } = useAuth();
  const canControl = has('gateway.control');
  const canManage = has('device.manage');

  // Cờ online cục bộ: ưu tiên realtime device:state để badge đổi ngay khi bật/tắt Nguồn.
  const [enabled, setEnabled] = useState(gateway.enabled);
  const [online, setOnline] = useState(gateway.online);
  useEffect(() => {
    setEnabled(gateway.enabled);
    setOnline(gateway.online);
  }, [gateway.enabled, gateway.online]);

  useSocketEvent<GatewayStateEvent>('device:state', (s) => {
    if (s?.kind === 'gateway' && s.id === gateway.id) {
      setEnabled(s.enabled);
      setOnline(s.online);
    }
  });

  const { data: summary } = useGetGatewaySummaryQuery(gateway.serial);
  const [setGatewayEnabled, { isLoading: toggling }] =
    useSetGatewayEnabledMutation();

  const [copied, setCopied] = useState(false);
  const copySerial = async () => {
    try {
      await navigator.clipboard.writeText(gateway.serial);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t('gateway.copyFail'));
    }
  };

  const onToggle = async (next: boolean) => {
    setEnabled(next); // lạc quan
    try {
      await setGatewayEnabled({ id: gateway.id, enabled: next }).unwrap();
      toast.success(next ? t('gateway.enableOk') : t('gateway.disableOk'));
    } catch (e: any) {
      setEnabled(!next);
      toast.error(e?.data?.message ?? t('gateway.toggleFail'));
    }
  };

  const dev = summary?.deviceCount ?? 0;
  const onl = summary?.onlineCount ?? 0;
  const alarm = summary?.alarmCount ?? 0;

  return (
    <div className="rounded-xl border border-edge bg-panel/60 p-4">
      {/* Hàng đầu: icon + tên/serial + badge online + nút quản trị */}
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 ring-1 ring-accent/30">
          <Router className="h-5 w-5 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground">
              {gateway.name}
            </h3>
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                online
                  ? 'border-ok/40 bg-ok/10 text-ok'
                  : 'border-edge bg-bg/40 text-muted-foreground',
              )}
            >
              <StatusDot online={online} pulse={online} />
              {online ? t('gateway.badgeOnline') : t('gateway.badgeOffline')}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-1">
            <code className="min-w-0 truncate font-mono text-[11px] text-muted-foreground">
              {gateway.serial}
            </code>
            <button
              title={t('gateway.copySerial')}
              onClick={copySerial}
              className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:text-accent"
            >
              {copied ? (
                <Check className="h-3 w-3 text-ok" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>

        {canManage && (onEdit || onDelete) && (
          <div className="flex shrink-0 items-center">
            {onEdit && (
              <button
                title={t('gateway.editGatewayTitle')}
                onClick={onEdit}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                title={t('gateway.deleteGatewayTitle')}
                onClick={onDelete}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Khu vực */}
      <p className="mt-3 text-xs text-muted-foreground">
        {t('common.zone')}:{' '}
        <span className="text-foreground">
          {zoneLabel ?? t('gateway.notAssigned')}
        </span>
      </p>

      {/* Nút Nguồn (phần mềm) */}
      <div className="mt-3 flex items-center justify-between rounded-lg border border-edge bg-bg/30 px-3 py-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground">
            {t('gateway.powerMonitoring')}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {enabled
              ? t('gateway.receivingData')
              : t('gateway.offReadingsZero')}
          </p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          disabled={!canControl || toggling}
          title={
            canControl ? t('gateway.toggleTitle') : t('gateway.noControlPerm')
          }
        />
      </div>

      {/* 3 chỉ số */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat
          icon={<Cpu className="h-3.5 w-3.5" />}
          value={dev}
          label={t('common.device')}
        />
        <Stat
          icon={<Wifi className="h-3.5 w-3.5 text-ok" />}
          value={onl}
          label={t('common.online')}
          tone="text-ok"
        />
        <Stat
          icon={<BellRing className="h-3.5 w-3.5 text-danger" />}
          value={alarm}
          label={t('common.alert')}
          tone={alarm > 0 ? 'text-danger' : undefined}
        />
      </div>

      {/* Hành động */}
      <div className="mt-3 flex items-center gap-2">
        {canManage && onAddDevice && (
          <MotionButton
            variant="ghost"
            size="sm"
            onClick={onAddDevice}
            className="gap-1 text-muted-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('gateway.addDevice')}
          </MotionButton>
        )}
        <Link
          href={`/system/org/gateways/${gateway.id}`}
          className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-accent transition-colors hover:bg-accent/10"
        >
          {t('gateway.viewMore')}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

/** 1 ô chỉ số nhỏ trong thẻ gateway. */
function Stat({
  icon,
  value,
  label,
  tone,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-edge bg-bg/30 px-2 py-2 text-center">
      <div className="flex items-center justify-center gap-1 text-muted-foreground">
        {icon}
      </div>
      <p
        className={cn(
          'mt-0.5 text-base font-bold tabular-nums',
          tone ?? 'text-foreground',
        )}
      >
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
