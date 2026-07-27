'use client';
import {
  useRef,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';
import { level, rangeLevel, type Level } from '@/lib/thresholds';
import type { AverageReading } from '@/features/particle/types';

/**
 * Primitive 3D DÙNG CHUNG cho các sơ đồ sàn phòng sạch (nghiêng phối cảnh + ô nổi khối):
 * - `CleanroomLayoutView` (/so-do, toàn hệ, tự xếp lưới)
 * - `GatewayFloorPlan3D` (tab "Sơ đồ" của 1 gateway, dùng vị trí đã lưu)
 * Tách ra để 2 nơi soi gương nhau, tránh lệch phong cách khi chỉnh.
 */

/** Trạng thái hiển thị 1 cảm biến (offline + 3 mức ngưỡng). */
export type SensorState = 'offline' | Level;

export const S_DOT: Record<SensorState, string> = {
  offline: 'bg-slate-600',
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
};
export const S_TEXT: Record<SensorState, string> = {
  offline: 'Chưa kết nối',
  ok: 'Bình thường',
  warn: 'Cảnh báo',
  danger: 'Vượt ngưỡng',
};

/** Trạng thái 1 cảm biến bụi theo 4 chỉ số (0.5µm/5.0µm/nhiệt/ẩm). */
export function sensorState(avg: AverageReading | undefined): SensorState {
  if (!avg) return 'offline';
  const ls: Level[] = [
    level('p05', avg.p05),
    level('p50', avg.p50),
    rangeLevel('temperature', avg.temperature),
    rangeLevel('humidity', avg.humidity),
  ];
  if (ls.includes('danger')) return 'danger';
  if (ls.includes('warn')) return 'warn';
  return 'ok';
}

/** Ô nổi khối, nghiêng theo con trỏ (3D) — đặt tuyệt đối theo % + translateZ để nổi trên sàn. */
export function FloorTile({
  x,
  y,
  z = 0,
  title,
  onClick,
  children,
}: {
  x: number;
  y: number;
  z?: number;
  title?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const base = `translate(-50%, -50%) translateZ(${z}px)`;
  const onMove = (e: ReactMouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `translate(-50%, -50%) rotateX(${-(py - 0.5) * 22}deg) rotateY(${(px - 0.5) * 22}deg) translateZ(${z + 26}px) scale(1.2)`;
    el.style.zIndex = '30';
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = base;
    el.style.zIndex = '';
  };
  return (
    <button
      ref={ref}
      type="button"
      title={title}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="group absolute flex flex-col items-center transition-transform duration-150 ease-out will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: base,
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </button>
  );
}

export function Door({ left }: { left: string }) {
  // bottom-0 (nằm TRONG khung) — tránh thò ra ngoài gây thanh cuộn dọc ở wrapper overflow-auto.
  return (
    <span
      aria-hidden
      className="absolute bottom-0 h-5 w-14 -translate-x-1/2 rounded-t-[999px] border-2 border-b-0 border-edge/70 bg-panel2/40"
      style={{ left }}
    />
  );
}

export function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={cn('h-2.5 w-2.5 rounded-full', cls)} />
      {label}
    </span>
  );
}
