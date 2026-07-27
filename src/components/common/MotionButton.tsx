'use client';
import * as React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const Motioned = motion.create(Button);

/**
 * Button shadcn + tactile motion: hover phóng nhẹ, nhấn lún, kiểu spring mượt.
 * Nhận đầy đủ props của Button (variant/size/disabled/onClick...) + props motion.
 * Có thể override whileHover/whileTap/transition khi cần.
 */
export function MotionButton(props: React.ComponentProps<typeof Motioned>) {
  return (
    <Motioned
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      {...props}
    />
  );
}
