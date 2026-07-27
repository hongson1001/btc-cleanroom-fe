'use client';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/I18nProvider';
import { useLogout } from './useLogout';

/**
 * Tự ĐĂNG XUẤT khi không thao tác (URS/GMP 7.4.6, slide 49). Đếm thời gian rảnh; trước khi hết
 * hiện cảnh báo đếm ngược (sonner) + nút "Ở lại" để gia hạn. Bất kỳ thao tác nào (chuột/phím/cuộn/
 * chạm) đều reset. Thời gian cấu hình qua NEXT_PUBLIC_IDLE_LOGOUT_MIN (phút; 0 = TẮT; mặc định 15).
 * Bỏ qua khi SKIP_AUTH (dev) hoặc enabled=false (vd tài khoản KIOSK màn hình treo tường).
 */
const IDLE_MIN = Number(process.env.NEXT_PUBLIC_IDLE_LOGOUT_MIN ?? '15');
const WARN_SEC = 60; // hiện cảnh báo đếm ngược trước khi đăng xuất
const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';
const TOAST_ID = 'idle-logout-warn';
const EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'] as const;

export function useIdleLogout(enabled: boolean) {
  const logout = useLogout();
  const { t } = useI18n();
  // Giữ hàm mới nhất trong ref → effect KHÔNG phụ thuộc chúng (không gắn lại listener mỗi render).
  const logoutRef = useRef(logout);
  logoutRef.current = logout;
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (!enabled || SKIP_AUTH || !(IDLE_MIN > 0)) return;
    const idleMs = IDLE_MIN * 60_000;
    const warnMs = Math.min(WARN_SEC * 1000, Math.floor(idleMs / 2));
    let last = Date.now();
    let warned = false;

    const bump = () => {
      last = Date.now();
      if (warned) {
        warned = false;
        toast.dismiss(TOAST_ID);
      }
    };
    EVENTS.forEach((e) =>
      window.addEventListener(e, bump, { passive: true }),
    );

    const iv = setInterval(() => {
      const elapsed = Date.now() - last;
      if (elapsed >= idleMs) {
        toast.dismiss(TOAST_ID);
        logoutRef.current();
        return;
      }
      if (elapsed >= idleMs - warnMs) {
        warned = true;
        const remain = Math.ceil((idleMs - elapsed) / 1000);
        toast.warning(tRef.current('idle.warnTitle'), {
          id: TOAST_ID,
          description: tRef.current('idle.warnDesc').replace('{s}', String(remain)),
          duration: Infinity,
          action: { label: tRef.current('idle.stay'), onClick: bump },
        });
      }
    }, 1000);

    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, bump));
      clearInterval(iv);
      toast.dismiss(TOAST_ID);
    };
  }, [enabled]);
}
