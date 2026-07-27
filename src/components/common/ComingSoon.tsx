'use client';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { fadeUp } from '@/lib/motion';
import { useT } from '@/i18n/I18nProvider';

/** Placeholder cho các dashboard chưa dựng (FFU/SPC/chênh áp/gió — GĐ2, GĐ3). */
export function ComingSoon({
  icon: Icon,
  title,
  phase,
  description,
}: {
  icon: LucideIcon;
  title: string;
  phase?: string;
  description?: string;
}) {
  const t = useT();
  return (
    <div className="flex h-full items-center justify-center p-6">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="flex max-w-md flex-col items-center rounded-2xl border border-edge bg-panel/40 px-8 py-12 text-center"
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 ring-1 ring-accent/30">
          <Icon className="h-8 w-8 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {phase && (
          <span className="mt-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            {phase}
          </span>
        )}
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {description ?? t('common.comingSoon')}
        </p>
      </motion.div>
    </div>
  );
}
