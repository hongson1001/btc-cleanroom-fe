/**
 * SINH SỐ LIỆU SỐNG cho chế độ DEMO — hàm thuần theo (thiết bị, mốc thời gian).
 * Dùng sin + nhiễu theo seed từ id để giá trị dao động MƯỢT quanh đường cơ sở: card
 * nhúc nhích mỗi lần poll/ticker, biểu đồ lịch sử có sóng như thật (không dùng random để
 * tránh nháy giật giữa các lần gọi trong cùng một khoảnh khắc).
 */
import type {
  ParticleLatest,
  PressureLatest,
  ThLatest,
  PressureHistoryPoint,
  ThHistoryPoint,
} from '@/features/gateway/types';
import type {
  AverageReading,
  HistoryPoint,
  DailyReading,
} from '@/features/particle/types';
import {
  particleDevRecs,
  pressureDevRecs,
  thDevRecs,
  world,
  type DevRec,
} from './world';

function seed(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 997;
}
/** Dao động quanh base: biên độ pct, hai tần số cho đường cong tự nhiên. */
function wob(base: number, pct: number, s: number, t: number): number {
  const f =
    1 + pct * Math.sin(t / 9000 + s) + pct * 0.4 * Math.sin(t / 3300 + s * 1.7);
  return base * f;
}
const r0 = (x: number) => Math.max(0, Math.round(x));
const r1 = (x: number) => Math.round(x * 10) / 10;

interface PFields {
  p03: number;
  p05: number;
  p10: number;
  p50: number;
  p100: number;
  temperature: number;
  humidity: number;
}
function particleFields(d: DevRec, t: number): PFields {
  const s = seed(d.id);
  const p05 = r0(wob(d.base.p05 ?? 1000, 0.12, s, t));
  const p50 = r0(wob(d.base.p50 ?? 5, 0.15, s + 3, t));
  return {
    p05,
    p50,
    p03: r0(p05 * 24 * (1 + 0.05 * Math.sin(t / 8000 + s))),
    p10: r0(p05 * 0.42),
    p100: r0(p50 * 0.22),
    temperature: r1(wob(d.base.temp ?? 22.5, 0.02, s + 1, t)),
    humidity: r1(wob(d.base.hum ?? 50, 0.03, s + 2, t)),
  };
}

// ===================== Reading MỚI NHẤT (thời điểm = bây giờ) =====================
export function particleLatest(): ParticleLatest[] {
  const t = Date.now();
  const time = new Date(t).toISOString();
  return particleDevRecs().map((d) => ({ deviceId: d.id, time, ...particleFields(d, t) }));
}
export function pressureLatest(): PressureLatest[] {
  const t = Date.now();
  const time = new Date(t).toISOString();
  return pressureDevRecs().map((d) => ({
    deviceId: d.id,
    time,
    ps: r1(wob(d.base.ps ?? 14, 0.06, seed(d.id), t)),
  }));
}
export function thLatest(): ThLatest[] {
  const t = Date.now();
  const time = new Date(t).toISOString();
  return thDevRecs().map((d) => ({
    deviceId: d.id,
    time,
    temperature: r1(wob(d.base.temp ?? 22.5, 0.02, seed(d.id) + 1, t)),
    humidity: r1(wob(d.base.hum ?? 50, 0.03, seed(d.id) + 2, t)),
  }));
}

// ===================== Trung bình N phút (dashboard 1K) =====================
export function averages(minutes: number): AverageReading[] {
  const t = Date.now();
  const time = new Date(t).toISOString();
  const samples = Math.max(1, Math.round((minutes || 10) * 6));
  return particleDevRecs().map((d) => ({
    deviceId: d.id,
    time,
    samples,
    ...particleFields(d, t),
  }));
}

// ===================== Lưới thời gian cho lịch sử =====================
function grid(
  from: string | undefined,
  to: string | undefined,
  defSpanMs: number,
  maxPoints: number,
  bucketSec?: number,
): number[] {
  const end = to ? new Date(to).getTime() : Date.now();
  const start = from ? new Date(from).getTime() : end - defSpanMs;
  if (!(end > start)) return [end];
  let step = bucketSec ? bucketSec * 1000 : Math.ceil((end - start) / maxPoints);
  if (step < 1000) step = 1000;
  // Chặn số điểm để nhẹ FE.
  if ((end - start) / step > maxPoints) step = Math.ceil((end - start) / maxPoints);
  const out: number[] = [];
  for (let ts = start; ts <= end; ts += step) out.push(ts);
  return out;
}

function findDev(deviceId: string): DevRec | undefined {
  return world.devices.find((d) => d.id === deviceId);
}

export function particleHistory(
  deviceId: string,
  from?: string,
  to?: string,
  bucket?: number,
): HistoryPoint[] {
  const d = findDev(deviceId);
  if (!d) return [];
  return grid(from, to, 6 * 3_600_000, 400, bucket).map((ts) => ({
    time: new Date(ts).toISOString(),
    ...particleFields(d, ts),
  }));
}

export function daily(
  deviceId: string,
  from?: string,
  to?: string,
): DailyReading[] {
  const d = findDev(deviceId);
  if (!d) return [];
  const end = to ? new Date(to).getTime() : Date.now();
  const start = from ? new Date(from).getTime() : end - 30 * 86_400_000;
  const out: DailyReading[] = [];
  for (let ts = start; ts <= end; ts += 86_400_000) {
    const f = particleFields(d, ts);
    const day = new Date(ts).toISOString().slice(0, 10);
    out.push({
      day,
      p03: f.p03,
      p03Max: r0(f.p03 * 1.35),
      p05: f.p05,
      p10: f.p10,
      p50: f.p50,
      p100: f.p100,
      samples: 288,
    });
  }
  return out;
}

export function pressureHistory(
  deviceId: string,
  from?: string,
  to?: string,
): PressureHistoryPoint[] {
  const d = findDev(deviceId);
  if (!d) return [];
  return grid(from, to, 6 * 3_600_000, 400).map((ts) => ({
    time: new Date(ts).toISOString(),
    ps: r1(wob(d.base.ps ?? 14, 0.06, seed(d.id), ts)),
  }));
}

export function thHistory(
  deviceId: string,
  from?: string,
  to?: string,
): ThHistoryPoint[] {
  const d = findDev(deviceId);
  if (!d) return [];
  return grid(from, to, 6 * 3_600_000, 400).map((ts) => ({
    time: new Date(ts).toISOString(),
    temperature: r1(wob(d.base.temp ?? 22.5, 0.02, seed(d.id) + 1, ts)),
    humidity: r1(wob(d.base.hum ?? 50, 0.03, seed(d.id) + 2, ts)),
  }));
}
