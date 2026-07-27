'use client';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';

/**
 * Nút chuyển tông SÁNG/TỐI. Mặc định sáng; bấm đổi tức thì, next-themes lưu localStorage
 * ('sc_theme') + gắn/bỏ .dark trên <html>. Có mount-guard tránh lệch hydration
 * (server chưa biết theme localStorage), icon Mặt trời/Trăng đổi mượt bằng framer-motion.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === 'dark';
  // Trước khi mount: render khung trơ (không icon) để khớp HTML server, tránh warning.
  const label = isDark ? t('header.themeLight') : t('header.themeDark');

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      title={mounted ? label : undefined}
      aria-label={mounted ? label : 'theme'}
      className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-edge text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted && (
          <motion.span
            key={isDark ? 'moon' : 'sun'}
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            {isDark ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
