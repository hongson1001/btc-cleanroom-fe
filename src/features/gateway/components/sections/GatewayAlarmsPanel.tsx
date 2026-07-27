'use client';
import { useMemo, useState } from 'react';
import { RefreshCw, BellRing, BellOff, ShieldAlert } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { SelectField } from '@/components/common/SelectField';
import { MotionButton } from '@/components/common/MotionButton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { cn } from '@/lib/utils';
import { fmtDec } from '@/lib/format';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/features/auth/useAuth';
import { useGetAlarmHistoryQuery } from '@/features/alarms/store/alarmsApi';
import type { Gateway, GatewayDevice } from '../../types';

/** Định dạng thời gian ngắn (vi-VN) cho cột Thời gian. */
function fmtDT(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/** Nhãn loại cảnh báo (kind) → KHOÁ i18n; thiếu thì giữ nguyên mã. */
const KIND_LABEL: Record<string, string> = {
  ffu_offline: 'alarms.kindFfuOffline',
  ffu_alarm: 'alarms.kindFfuAlarm',
  particle_over_limit: 'alarms.kindParticleOverLimit',
  wind_out_of_range: 'alarms.kindWindOutOfRange',
  pressure_out_of_range: 'alarms.kindPressureOutOfRange',
  temp_out_of_range: 'alarms.kindTempOutOfRange',
  humid_out_of_range: 'alarms.kindHumidOutOfRange',
};

/**
 * Nhãn chỉ số (metric) → tên thân thiện: khách cấu hình "0.3µm" chứ không phải mã "p03".
 * Giá trị µm giữ nguyên (t() trả lại khoá lạ), riêng nhãn chữ dùng KHOÁ i18n.
 */
const METRIC_LABEL: Record<string, string> = {
  p03: '0.3µm',
  p05: '0.5µm',
  p10: '1.0µm',
  p50: '5.0µm',
  p100: '10µm',
  temperature: 'common.temperature',
  humidity: 'common.humidity',
  wind_speed: 'alarms.metricWindSpeed',
  static_pressure: 'common.pressure',
};

/**
 * Nhãn + màu theo trạng thái — mô hình 2 nhóm KHẮC PHỤC (khách chốt):
 * còn mở (active) / đã nhận (acknowledged) đều là "Lỗi chưa khắc phục"; giải xong = "Đã khắc phục".
 */
const STATUS: Record<string, { labelKey: string; cls: string }> = {
  active: { labelKey: 'alarms.statusUnresolved', cls: 'text-danger' },
  acknowledged: { labelKey: 'alarms.statusUnresolved', cls: 'text-danger' },
  resolved: { labelKey: 'alarms.statusResolved', cls: 'text-ok' },
};

/** Cảnh báo CHƯA khắc phục = còn mở hoặc mới nhận (chưa giải). */
const UNRESOLVED = new Set(['active', 'acknowledged']);

/**
 * CẢNH BÁO của 1 gateway — lấy lịch sử cảnh báo toàn hệ rồi LỌC CLIENT
 * giữ lại bản ghi thuộc khu vực gateway (scope zone) hoặc thuộc 1 thiết bị
 * (scope ffu) của gateway. Tự làm mới 20s; cần quyền alert.view.
 */
export function GatewayAlarmsPanel({
  gateway,
  devices,
}: {
  gateway: Gateway;
  devices: GatewayDevice[];
}) {
  const t = useT();
  const { has } = useAuth();
  const canView = has('alert.view');
  const [status, setStatus] = useState('all');

  const STATUS_OPTS = [
    { value: 'all', label: t('common.all') },
    { value: 'unresolved', label: t('alarms.statusUnresolved') },
    { value: 'resolved', label: t('alarms.statusResolved') },
  ];

  // Scope của gateway = thiết bị + khu vực → BE lọc TRƯỚC khi cắt limit (không bị scope khác đè).
  const scopeIds = useMemo(
    () =>
      [...devices.map((d) => d.id), gateway.zoneId].filter(
        (x): x is string => !!x,
      ),
    [devices, gateway.zoneId],
  );

  const {
    data: alarms = [],
    isFetching,
    error,
    refetch,
  } = useGetAlarmHistoryQuery(
    // Tải NHIỀU bản ghi mới nhất (tối đa BE cho phép) của RIÊNG gateway này để xem lịch sử DÀI.
    // Lọc trạng thái làm Ở CLIENT theo 2 nhóm khắc-phục → KHÔNG truyền status lên BE.
    { limit: 1000, scopeIds },
    { pollingInterval: 20_000, skip: !canView },
  );

  // Tập id thiết bị của gateway → khớp nhanh scope "ffu".
  const deviceIdSet = useMemo(
    () => new Set(devices.map((d) => d.id)),
    [devices],
  );

  // Lọc client: cảnh báo của khu vực gateway HOẶC của 1 thiết bị thuộc gateway.
  const scoped = useMemo(
    () =>
      alarms.filter(
        (r) =>
          (r.scopeType === 'zone' &&
            gateway.zoneId != null &&
            r.scopeId === gateway.zoneId) ||
          (r.scopeType === 'ffu' && deviceIdSet.has(r.scopeId)),
      ),
    [alarms, gateway.zoneId, deviceIdSet],
  );

  // Đếm 2 nhóm (chưa/đã khắc phục) cho thẻ tổng quan — theo TẤT CẢ cảnh báo của gateway.
  const counts = useMemo(() => {
    let unresolved = 0;
    let resolved = 0;
    for (const r of scoped) {
      if (r.status === 'resolved') resolved++;
      else unresolved++;
    }
    return { unresolved, resolved };
  }, [scoped]);

  // Bảng theo bộ lọc trạng thái (client): tất cả / chưa khắc phục / đã khắc phục.
  const rows = useMemo(() => {
    if (status === 'unresolved')
      return scoped.filter((r) => UNRESOLVED.has(r.status));
    if (status === 'resolved')
      return scoped.filter((r) => r.status === 'resolved');
    return scoped;
  }, [scoped, status]);

  // Chỉ coi là lỗi QUYỀN khi 401/403; lỗi khác (5xx/timeout/mạng) báo chung + cho thử lại.
  const errStatus = (error as FetchBaseQueryError | undefined)?.status;
  const isAuthError = errStatus === 401 || errStatus === 403;

  if (!canView || isAuthError) {
    return (
      <Panel title={t('common.alert')}>
        <EmptyState
          icon={ShieldAlert}
          title={t('alarms.noViewTitle')}
          description={t('alarms.noViewDesc')}
        />
      </Panel>
    );
  }

  if (error) {
    return (
      <Panel title={t('common.alert')}>
        <EmptyState
          icon={BellOff}
          title={t('alarms.loadErrorTitle')}
          description={t('alarms.loadErrorDesc')}
          action={
            <MotionButton
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => refetch()}
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" /> {t('common.retry')}
            </MotionButton>
          }
        />
      </Panel>
    );
  }

  return (
    <Panel
      title={t('common.alert')}
      className="flex h-full min-h-0 flex-col"
      action={
        <div className="flex items-center gap-2">
          {isFetching && (
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-accent" />
          )}
          <SelectField
            value={status}
            onValueChange={setStatus}
            options={STATUS_OPTS}
            className="w-[160px]"
          />
          <MotionButton
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" />
            {t('common.refresh')}
          </MotionButton>
        </div>
      }
    >
      <div className="mb-3 grid shrink-0 grid-cols-2 gap-2">
        <AlarmStat
          label={t('alarms.statusUnresolved')}
          value={counts.unresolved}
          cls="text-danger"
        />
        <AlarmStat
          label={t('alarms.statusResolved')}
          value={counts.resolved}
          cls="text-ok"
        />
      </div>

      {rows.length === 0 ? (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <EmptyState
            icon={status === 'all' ? BellOff : BellRing}
            title={t('alarms.emptyTitle')}
            description={t('alarms.emptyDescGateway')}
          />
        </div>
      ) : (
        <div className="scrollbar-thin min-h-0 flex-1 overflow-auto rounded-lg border border-edge">
          <Table className="text-xs">
            <TableHeader className="sticky top-0 bg-panel2">
              <TableRow>
                <TableHead>{t('common.time')}</TableHead>
                <TableHead>{t('alarms.colSeverity')}</TableHead>
                <TableHead>{t('common.type')}</TableHead>
                <TableHead>{t('alarms.colObject')}</TableHead>
                <TableHead>{t('alarms.colMetric')}</TableHead>
                <TableHead>{t('common.status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const st = STATUS[r.status] ?? {
                  labelKey: r.status,
                  cls: 'text-muted-foreground',
                };
                return (
                  <TableRow key={r.id} className="text-muted-foreground">
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {fmtDT(r.raisedAt)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'font-medium',
                        r.severity === 'danger' ? 'text-danger' : 'text-warn',
                      )}
                    >
                      {r.severity === 'danger'
                        ? t('alarms.severityCritical')
                        : t('common.warning')}
                    </TableCell>
                    <TableCell>{t(KIND_LABEL[r.kind] ?? r.kind)}</TableCell>
                    <TableCell>
                      <span className="font-mono text-foreground">
                        {r.scopeName ?? r.scopeId}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">
                      {r.metric ? (
                        <>
                          <span className="text-muted-foreground">
                            {t(METRIC_LABEL[r.metric] ?? r.metric)}
                          </span>{' '}
                          {r.value != null ? fmtDec(r.value) : '—'}
                          {r.threshold != null && (
                            <span className="text-muted-foreground">
                              {' '}
                              / {fmtDec(r.threshold)}
                            </span>
                          )}
                        </>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className={cn('font-medium', st.cls)}>
                      {t(st.labelKey)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="mt-2 shrink-0 text-[11px] text-muted-foreground">
        {t('alarms.footerGateway', { count: rows.length })}
      </p>
    </Panel>
  );
}

/** Thẻ thống kê nhanh số cảnh báo theo trạng thái. */
function AlarmStat({
  label,
  value,
  cls,
}: {
  label: string;
  value: number;
  cls: string;
}) {
  return (
    <div className="glass-card rounded-lg border border-edge px-3 py-2">
      <p className={cn('text-2xl font-bold tabular-nums', cls)}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
