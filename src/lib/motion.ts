import type { Variants } from 'framer-motion';

/** Easing "easeOutExpo" mềm, dùng chung cho mọi chuyển động. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Container điều phối các phần tử con xuất hiện so le (stagger). */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

/** Phần tử trượt lên + mờ dần khi xuất hiện. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};

/** Phần tử "bật" nhẹ (card, modal, login). */
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASE_OUT },
  },
};
