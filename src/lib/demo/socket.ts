'use client';
/**
 * SOCKET GIẢ cho chế độ DEMO — thay socket.io thật (không kết nối mạng).
 * - Báo connected=true để chấm trạng thái xanh.
 * - Nuốt `particle:setWindow` (ghi nhớ cửa sổ TB) từ FE.
 * - Ticker phát `reading`/`pressure:reading`/`th:reading` + `particle:averages` để card &
 *   biểu đồ nhúc nhích giữa các nhịp poll; bật 1 lần popup `alarm` minh hoạ (URS G5).
 */
import {
  particleLatest,
  pressureLatest,
  thLatest,
  averages,
} from './signals';
import { getOpenAlarms } from './events';

type Handler = (payload: unknown) => void;

class DemoSocket {
  connected = false;
  private handlers = new Map<string, Set<Handler>>();
  private tick?: ReturnType<typeof setInterval>;
  private avgTick?: ReturnType<typeof setInterval>;
  private alarmTimer?: ReturnType<typeof setTimeout>;
  private window = 10;

  on(event: string, fn: Handler): this {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(fn);
    return this;
  }
  off(event: string, fn: Handler): this {
    this.handlers.get(event)?.delete(fn);
    return this;
  }
  emit(event: string, ...args: unknown[]): this {
    if (event === 'particle:setWindow' && typeof args[0] === 'number')
      this.window = args[0];
    return this;
  }
  connect(): this {
    if (this.connected) return this;
    this.connected = true;
    // Bắn 'connect' ở tick kế để listener kịp gắn (giống handshake nhanh).
    setTimeout(() => this.deliver('connect', undefined), 0);
    this.start();
    return this;
  }
  disconnect(): this {
    if (!this.connected) return this;
    this.connected = false;
    this.stop();
    this.deliver('disconnect', undefined);
    return this;
  }

  private deliver(event: string, payload: unknown): void {
    this.handlers.get(event)?.forEach((fn) => {
      try {
        fn(payload);
      } catch {
        /* bỏ qua lỗi handler trong demo */
      }
    });
  }
  private start(): void {
    this.stop();
    this.tick = setInterval(() => {
      for (const r of particleLatest()) this.deliver('reading', r);
      for (const r of pressureLatest()) this.deliver('pressure:reading', r);
      for (const r of thLatest()) this.deliver('th:reading', r);
    }, 4000);
    this.avgTick = setInterval(() => {
      this.deliver('particle:averages', {
        minutes: this.window,
        data: averages(this.window),
      });
    }, 6000);
    this.alarmTimer = setTimeout(() => {
      const a = getOpenAlarms()[0];
      if (a) this.deliver('alarm', a);
    }, 9000);
  }
  private stop(): void {
    if (this.tick) clearInterval(this.tick);
    if (this.avgTick) clearInterval(this.avgTick);
    if (this.alarmTimer) clearTimeout(this.alarmTimer);
    this.tick = this.avgTick = this.alarmTimer = undefined;
  }
}

let inst: DemoSocket | null = null;
export function getDemoSocket(): DemoSocket {
  if (!inst) inst = new DemoSocket();
  return inst;
}
export function resetDemoSocket(): void {
  inst?.disconnect();
  inst = null;
}
