/** Bản ghi cảnh báo + nhật ký điều khiển — khớp REST /api/alarms/*. */

/** 1 cảnh báo ĐANG MỞ (GET /alarms/open + socket 'alarm') — cho chuông cảnh báo header. */
export interface OpenAlarm {
  id: string;
  raisedAt?: string;
  scopeType: 'ffu' | 'zone';
  scopeId: string;
  kind: string;
  severity: 'warn' | 'danger';
  metric?: string | null;
  value?: number | null;
  threshold?: number | null;
  status: 'active' | 'acknowledged' | 'resolved';
  ackBy?: string | null;
  message?: string | null;
}

export interface AlarmRecord {
  id: number;
  raisedAt: string;
  clearedAt: string | null;
  scopeType: 'ffu' | 'zone';
  scopeId: string;
  scopeName: string | null;
  kind: string;
  severity: 'warn' | 'danger';
  metric: string | null;
  value: number | null;
  threshold: number | null;
  status: 'active' | 'acknowledged' | 'resolved';
  ackBy: string | null;
  ackAt: string | null;
  message: string | null;
  // Người XỬ LÝ sự cố (khác ackBy = người xác nhận) + nội dung đã làm.
  handledBy: string | null;
  handledAt: string | null;
  handlingNote: string | null;
}

export interface ControlLogRecord {
  id: number;
  ts: string;
  scopeType: string;
  scopeId: string | null;
  scopeName: string | null;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  source: string;
  actor: string | null;
  result: string;
}
