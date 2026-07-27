/**
 * CẢNH BÁO + NHẬT KÝ ĐIỀU KHIỂN (audit trail) giả cho chế độ DEMO.
 * - Cảnh báo đang mở: 1 sự cố 0.5µm vượt ngưỡng tại PK-03 (khớp máy PTC-PK03-2 warn).
 * - Lịch sử cảnh báo + audit: sinh sẵn theo thời gian gần đây; ack/handle mutate được.
 */
import type {
  OpenAlarm,
  AlarmRecord,
  ControlLogRecord,
} from '@/features/alarms/types';
import { zoneName } from './world';

const MIN = 60_000;
const HOUR = 3_600_000;
const iso = (ms: number) => new Date(Date.now() - ms).toISOString();

// ===================== Cảnh báo đang mở (mutable) =====================
let openAlarms: OpenAlarm[] = [
  {
    id: 'AL-1001',
    raisedAt: iso(8 * MIN),
    scopeType: 'zone',
    scopeId: 'Z3',
    kind: 'particle_high',
    severity: 'warn',
    metric: 'p05',
    value: 31_500,
    threshold: 30_000,
    status: 'active',
    ackBy: null,
    message: '0.5µm vượt ngưỡng cảnh báo tại PK-03 (Đóng gói cấp 1)',
  },
  {
    id: 'AL-1002',
    raisedAt: iso(6 * MIN),
    scopeType: 'zone',
    scopeId: 'Z3',
    kind: 'temp_high',
    severity: 'warn',
    metric: 'temperature',
    value: 29.2,
    threshold: 28,
    status: 'active',
    ackBy: null,
    message: 'Nhiệt độ cận trên tại PK-03',
  },
];

export function getOpenAlarms(): OpenAlarm[] {
  return openAlarms;
}
export function ackOpenAlarm(id: string, actor: string): void {
  openAlarms = openAlarms.map((a) =>
    a.id === id ? { ...a, status: 'acknowledged', ackBy: actor } : a,
  );
}
export function handleOpenAlarm(id: string): void {
  // Xử lý xong → coi như đã khắc phục, gỡ khỏi danh sách đang mở.
  openAlarms = openAlarms.filter((a) => a.id !== id);
}

// ===================== Lịch sử cảnh báo =====================
interface Tmpl {
  zone: string;
  kind: string;
  severity: 'warn' | 'danger';
  metric: string;
  value: number;
  threshold: number;
  msg: string;
}
const TMPLS: Tmpl[] = [
  { zone: 'Z3', kind: 'particle_high', severity: 'danger', metric: 'p05', value: 36_400, threshold: 35_200, msg: '0.5µm vượt GIỚI HẠN tại PK-03' },
  { zone: 'Z2', kind: 'humidity_high', severity: 'warn', metric: 'humidity', value: 59, threshold: 58, msg: 'Độ ẩm cận trên tại CP-02' },
  { zone: 'Z1', kind: 'particle_high', severity: 'warn', metric: 'p50', value: 262, threshold: 250, msg: '5.0µm vượt cảnh báo tại AF-01' },
  { zone: 'Z4', kind: 'temp_high', severity: 'warn', metric: 'temperature', value: 28.6, threshold: 28, msg: 'Nhiệt độ cận trên tại QC-01' },
  { zone: 'Z3', kind: 'particle_high', severity: 'warn', metric: 'p05', value: 31_900, threshold: 30_000, msg: '0.5µm vượt cảnh báo tại PK-03' },
];

function buildHistory(): AlarmRecord[] {
  const out: AlarmRecord[] = [];
  let id = 5000;
  // ~24 bản ghi rải trong 10 ngày; đa số đã khắc phục, vài cái còn mở.
  for (let i = 0; i < 24; i++) {
    const tm = TMPLS[i % TMPLS.length];
    const raisedMs = i * 9 * HOUR + (i % 3) * 2 * HOUR + 20 * MIN;
    const active = i < 2; // 2 mới nhất còn mở
    const cleared = active ? null : iso(raisedMs - 40 * MIN);
    const handled = !active && i % 2 === 0;
    out.push({
      id: id--,
      raisedAt: iso(raisedMs),
      clearedAt: cleared,
      scopeType: 'zone',
      scopeId: tm.zone,
      scopeName: zoneName(tm.zone),
      kind: tm.kind,
      severity: tm.severity,
      metric: tm.metric,
      value: tm.value,
      threshold: tm.threshold,
      status: active ? 'active' : 'resolved',
      ackBy: active ? null : 'admin',
      ackAt: active ? null : iso(raisedMs - 5 * MIN),
      message: tm.msg,
      handledBy: handled ? 'vanhanh' : null,
      handledAt: handled ? iso(raisedMs - 30 * MIN) : null,
      handlingNote: handled
        ? 'Đã kiểm tra FFU + vệ sinh phòng, thông số về ngưỡng.'
        : null,
    });
  }
  return out;
}
const history: AlarmRecord[] = buildHistory();

export function alarmHistory(q: {
  status?: string;
  limit?: number;
  scopeIds?: string[];
  from?: string;
  to?: string;
}): AlarmRecord[] {
  let rows = history;
  if (q.status) rows = rows.filter((r) => r.status === q.status);
  if (q.scopeIds && q.scopeIds.length)
    rows = rows.filter((r) => q.scopeIds!.includes(r.scopeId));
  if (q.from) {
    const f = new Date(q.from).getTime();
    rows = rows.filter((r) => new Date(r.raisedAt).getTime() >= f);
  }
  if (q.to) {
    const t = new Date(q.to).getTime();
    rows = rows.filter((r) => new Date(r.raisedAt).getTime() <= t);
  }
  return rows.slice(0, q.limit ?? 200);
}

// ===================== Nhật ký điều khiển (AUDIT TRAIL 21 CFR) =====================
interface LogTmpl {
  action: string;
  scopeType: string;
  scopeId: string | null;
  oldValue: string | null;
  newValue: string | null;
  source: string;
  actor: string | null;
  result: string;
}
const LOG_TMPLS: LogTmpl[] = [
  { action: 'auth.login', scopeType: 'user', scopeId: null, oldValue: null, newValue: 'admin', source: 'web', actor: 'admin', result: 'applied' },
  { action: 'threshold.updateMany', scopeType: 'zone', scopeId: 'Z3', oldValue: 'p05 limit=35200', newValue: 'p05 limit=34000', source: 'web', actor: 'admin', result: 'applied' },
  { action: 'alarm.ack', scopeType: 'alarm', scopeId: 'AL-0990', oldValue: 'active', newValue: 'acknowledged', source: 'web', actor: 'vanhanh', result: 'applied' },
  { action: 'device.power', scopeType: 'device', scopeId: 'PTC-PK03-2', oldValue: 'on', newValue: 'off', source: 'web', actor: 'admin', result: 'applied' },
  { action: 'gateway.setEnabled', scopeType: 'gateway', scopeId: 'GW2', oldValue: 'true', newValue: 'false', source: 'web', actor: 'admin', result: 'applied' },
  { action: 'auth.login', scopeType: 'user', scopeId: null, oldValue: null, newValue: 'unknown', source: 'web', actor: 'unknown', result: 'failed' },
  { action: 'device.zeroCount', scopeType: 'device', scopeId: 'PTC-AF01-1', oldValue: null, newValue: 'zero', source: 'web', actor: 'admin', result: 'applied' },
  { action: 'auth.logout', scopeType: 'user', scopeId: null, oldValue: null, newValue: 'admin', source: 'web', actor: 'admin', result: 'applied' },
];

function buildLog(): ControlLogRecord[] {
  const out: ControlLogRecord[] = [];
  let id = 9000;
  for (let i = 0; i < 28; i++) {
    const tm = LOG_TMPLS[i % LOG_TMPLS.length];
    out.push({
      id: id--,
      ts: iso(i * 5 * HOUR + (i % 4) * 40 * MIN),
      scopeType: tm.scopeType,
      scopeId: tm.scopeId,
      scopeName: tm.scopeId ? zoneName(tm.scopeId) : null,
      action: tm.action,
      oldValue: tm.oldValue,
      newValue: tm.newValue,
      source: tm.source,
      actor: tm.actor,
      result: tm.result,
    });
  }
  return out;
}
const controlLogRows: ControlLogRecord[] = buildLog();

export function controlLog(q: {
  limit?: number;
  from?: string;
  to?: string;
}): ControlLogRecord[] {
  let rows = controlLogRows;
  if (q.from) {
    const f = new Date(q.from).getTime();
    rows = rows.filter((r) => new Date(r.ts).getTime() >= f);
  }
  if (q.to) {
    const t = new Date(q.to).getTime();
    rows = rows.filter((r) => new Date(r.ts).getTime() <= t);
  }
  return rows.slice(0, q.limit ?? 200);
}
