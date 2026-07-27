'use client';
import * as React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';
import { StatusDot } from './StatusDot';
import { staggerContainer, fadeUp } from '@/lib/motion';

/** Lưới ô thiết bị dùng chung (máy đo 1K, quạt FFU) — các ô xuất hiện so le. */
export function DeviceGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className={cn(
        'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Một ô thiết bị: tiêu đề + chấm online + nội dung tùy biến (children). */
export function DeviceCell({
  title,
  online,
  active,
  onClick,
  className,
  children,
}: {
  title: React.ReactNode;
  online?: boolean;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}) {
  // Nghiêng-3D theo con trỏ (depth) — lò xo cho mượt.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 18 });
  const sry = useSpring(ry, { stiffness: 220, damping: 18 });
  // Vệt sáng đi theo con trỏ — set trực tiếp lên DOM (không re-render).
  const glareRef = React.useRef<HTMLSpanElement>(null);
  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 12);
    rx.set(-(py - 0.5) * 12);
    const g = glareRef.current;
    if (g) {
      g.style.background = `radial-gradient(220px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.18), rgba(56,189,248,0.06) 35%, transparent 60%)`;
      g.style.opacity = '1';
    }
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
    if (glareRef.current) glareRef.current.style.opacity = '0';
  };

  return (
    <motion.button
      variants={fadeUp}
      onMouseMove={onMove}
      onMouseLeave={reset}
      whileHover={{ scale: 1.025, y: -4 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={onClick}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      className={cn(
        'glass-card relative overflow-hidden rounded-xl border p-3 text-left',
        active
          ? 'border-accent/70 glow-accent'
          : 'border-edge hover:border-accent/50',
        className,
      )}
    >
      <span ref={glareRef} aria-hidden className="glass-glare" />
      <div className="relative mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{title}</span>
        {online !== undefined && <StatusDot online={online} pulse={online} />}
      </div>
      <div className="relative">{children}</div>
    </motion.button>
  );
}
