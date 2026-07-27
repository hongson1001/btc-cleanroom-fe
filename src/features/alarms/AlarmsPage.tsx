'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, BellRing, ScrollText } from 'lucide-react';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { SelectField } from '@/components/common/SelectField';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetAlarmHistoryQuery,
  useGetControlLogQuery,
} from './store/alarmsApi';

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

const KIND_LABEL: Record<string, string> = {
  ffu_offline: 'alarms.kindFfuOffline',
  ffu_alarm: 'alarms.kindFfuAlarm',
  particle_over_limit: 'alarms.kindParticleOverLimit',
  wind_out_of_range: 'alarms.kindWindOutOfRange',
  pressure_out_of_range: 'alarms.kindPressureOutOfRange',
  temp_out_of_range: 'alarms.kindTempOutOfRange',
  humid_out_of_range: 'alarms.kindHumidOutOfRange',
};
const STATUS: Record<string, { labelKey: string; cls: string }> = {
  active: { labelKey: 'alarms.stActive', cls: 'text-danger' },
  acknowledged: { labelKey: 'alarms.stAcknowledged', cls: 'text-warn' },
  resolved: { labelKey: 'alarms.stResolved', cls: 'text-ok' },
};

/**
 * Trang CẢNH BÁO — lịch sử cảnh báo (mọi trạng thái) + nhật ký điều khiển (audit).
 * Chứng cứ Điều 2.5 (tự động hoá + lưu vết). Xác nhận cảnh báo làm ở banner màn FFU.
 */
export default function AlarmsPage() {
  const t = useT();
  const [status, setStatus] = useState('all');
  // Khoảng thời gian (URS: chọn start/stop) — áp cho CẢ lịch sử cảnh báo lẫn nhật ký kiểm toán.
  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const toIso = (v: string) => (v ? new Date(v).toISOString() : undefined);
  const from = toIso(fromLocal);
  const to = toIso(toLocal);

  const STATUS_OPTS = [
    { value: 'all', label: t('alarms.allStatuses') },
    { value: 'active', label: t('alarms.stActive') },
    { value: 'acknowledged', label: t('alarms.stAcknowledged') },
    { value: 'resolved', label: t('alarms.stResolved') },
  ];
  const { data: alarms = [], isFetching: aF } = useGetAlarmHistoryQuery(
    { status: status === 'all' ? undefined : status, limit: 300, from, to },
    { pollingInterval: 20_000 },
  );
  const { data: logs = [], isFetching: lF } = useGetControlLogQuery(
    { limit: 300, from, to },
    { pollingInterval: 20_000 },
  );

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="scrollbar-thin h-full space-y-4 overflow-y-auto p-3 sm:p-5"
    >
      {/* Lọc KHOẢNG THỜI GIAN (URS: chọn start/stop) — áp cho cả 2 bảng dưới. */}
      <motion.div
        variants={fadeUp}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-edge bg-panel2/40 px-3 py-2 text-xs"
      >
        <label className="flex items-center gap-1.5 text-muted-foreground">
          {t('alarms.fromTime')}
          <input
            type="datetime-local"
            value={fromLocal}
            onChange={(e) => setFromLocal(e.target.value)}
            className="rounded-md border border-edge bg-bg/40 px-2 py-1 text-foreground outline-none focus:border-accent/60"
          />
        </label>
        <label className="flex items-center gap-1.5 text-muted-foreground">
          {t('alarms.toTime')}
          <input
            type="datetime-local"
            value={toLocal}
            onChange={(e) => setToLocal(e.target.value)}
            className="rounded-md border border-edge bg-bg/40 px-2 py-1 text-foreground outline-none focus:border-accent/60"
          />
        </label>
        {(fromLocal || toLocal) && (
          <button
            type="button"
            onClick={() => {
              setFromLocal('');
              setToLocal('');
            }}
            className="rounded-md border border-edge px-2 py-1 text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            {t('alarms.clearRange')}
          </button>
        )}
      </motion.div>

      {/* Lịch sử cảnh báo */}
      <motion.div variants={fadeUp}>
        <Panel
          title={t('alarms.historyTitle')}
          action={
            <div className="flex items-center gap-2">
              {aF && (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-accent" />
              )}
              <SelectField
                value={status}
                onValueChange={setStatus}
                options={STATUS_OPTS}
                className="w-[170px]"
              />
            </div>
          }
        >
          {alarms.length === 0 ? (
            <EmptyState
              icon={BellRing}
              title={t('alarms.noAlarmsTitle')}
              description={t('alarms.noAlarmsDesc')}
            />
          ) : (
            <div className="max-h-[42vh] overflow-auto rounded-lg border border-edge">
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-panel2">
                  <TableRow>
                    <TableHead>{t('common.time')}</TableHead>
                    <TableHead>{t('alarms.colObject')}</TableHead>
                    <TableHead>{t('common.type')}</TableHead>
                    <TableHead>{t('alarms.colSeverity')}</TableHead>
                    <TableHead>{t('common.status')}</TableHead>
                    <TableHead>{t('alarms.colClearedAt')}</TableHead>
                    <TableHead>{t('alarms.colAckBy')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alarms.map((a) => {
                    const st = STATUS[a.status] ?? {
                      labelKey: a.status,
                      cls: 'text-muted-foreground',
                    };
                    return (
                      <TableRow key={a.id} className="text-muted-foreground">
                        <TableCell className="whitespace-nowrap tabular-nums">
                          {fmtDT(a.raisedAt)}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-foreground">
                            {a.scopeName ?? a.scopeId}
                          </span>
                          <span className="ml-1 text-[10px] uppercase text-muted-foreground">
                            {a.scopeType}
                          </span>
                        </TableCell>
                        <TableCell>{t(KIND_LABEL[a.kind] ?? a.kind)}</TableCell>
                        <TableCell
                          className={
                            a.severity === 'danger'
                              ? 'text-danger'
                              : 'text-warn'
                          }
                        >
                          {a.severity === 'danger'
                            ? t('alarms.severityCritical')
                            : t('common.warning')}
                        </TableCell>
                        <TableCell className={cn('font-medium', st.cls)}>
                          {t(st.labelKey)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">
                          {fmtDT(a.clearedAt)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {a.ackBy ?? '—'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
          <p className="mt-2 text-[11px] text-muted-foreground">
            {t('alarms.footerCount', { count: alarms.length })}
          </p>
        </Panel>
      </motion.div>

      {/* Nhật ký điều khiển */}
      <motion.div variants={fadeUp}>
        <Panel
          title={t('alarms.controlLogTitle')}
          action={
            lF ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-accent" />
            ) : undefined
          }
        >
          {logs.length === 0 ? (
            <EmptyState
              icon={ScrollText}
              title={t('alarms.noLogTitle')}
              description={t('alarms.noLogDesc')}
            />
          ) : (
            <div className="max-h-[42vh] overflow-auto rounded-lg border border-edge">
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-panel2">
                  <TableRow>
                    <TableHead>{t('common.time')}</TableHead>
                    <TableHead>{t('alarms.colObject')}</TableHead>
                    <TableHead>{t('alarms.colAction')}</TableHead>
                    <TableHead>{t('alarms.colOldNew')}</TableHead>
                    <TableHead>{t('alarms.colSource')}</TableHead>
                    <TableHead>{t('alarms.colActor')}</TableHead>
                    <TableHead>{t('alarms.colResult')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((c) => (
                    <TableRow key={c.id} className="text-muted-foreground">
                      <TableCell className="whitespace-nowrap tabular-nums">
                        {fmtDT(c.ts)}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-foreground">
                          {c.scopeName ?? c.scopeId ?? '—'}
                        </span>
                      </TableCell>
                      <TableCell>{c.action}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {(c.oldValue ?? '—') + ' → ' + (c.newValue ?? '—')}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {c.source}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {c.actor ?? '—'}
                      </TableCell>
                      <TableCell
                        className={cn(
                          c.result === 'applied'
                            ? 'text-ok'
                            : c.result === 'shadow'
                              ? 'text-muted-foreground'
                              : 'text-warn',
                        )}
                      >
                        {c.result}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <p className="mt-2 text-[11px] text-muted-foreground">
            {t('alarms.footerLog', { count: logs.length })}
          </p>
        </Panel>
      </motion.div>
    </motion.div>
  );
}
