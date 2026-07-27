'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Đường sóng tuần hoàn: 0..1440 và 1440..2880 giống hệt nhau → trôi -50% (đúng
// 1 ô) thì lặp liền mạch, không giật.
const WAVE_PATH =
  'M0,96 C240,160 480,32 720,96 C960,160 1200,32 1440,96 ' +
  'C1680,160 1920,32 2160,96 C2400,160 2640,32 2880,96 ' +
  'L2880,320 L0,320 Z';

function WaveLayer({
  color,
  opacity,
  duration,
  fromX,
  height,
  bottom,
  reduced,
}: {
  color: string;
  opacity: number;
  duration: number;
  /** % lệch pha ban đầu để 3 tầng không trùng nhau. */
  fromX: number;
  height: number;
  bottom: number;
  reduced: boolean;
}) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 2880 320"
      preserveAspectRatio="none"
      className="absolute left-0 w-[200%]"
      style={{ bottom, height, opacity, color }}
      initial={{ x: `${fromX}%` }}
      animate={reduced ? undefined : { x: [`${fromX}%`, `${fromX - 50}%`] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    >
      <path d={WAVE_PATH} fill="currentColor" />
    </motion.svg>
  );
}

/**
 * Nền sóng biển động nhẹ — 3 tầng trôi ngang liên tục, neo đáy, độ mờ thấp.
 * Đặt sau nội dung (z thấp hơn) cho dashboard.
 */
export function WaveBackground({ className }: { className?: string }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        className,
      )}
    >
      <WaveLayer
        color="#14b8a6"
        opacity={0.08}
        duration={24}
        fromX={0}
        height={380}
        bottom={-60}
        reduced={reduced}
      />
      <WaveLayer
        color="#34d399"
        opacity={0.055}
        duration={32}
        fromX={-18}
        height={320}
        bottom={-90}
        reduced={reduced}
      />
      <WaveLayer
        color="#22d3ee"
        opacity={0.04}
        duration={40}
        fromX={-32}
        height={280}
        bottom={-120}
        reduced={reduced}
      />
    </div>
  );
}
