'use client';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAppSelector } from '@/store/hooks';
import { useI18n } from '@/i18n/I18nProvider';

/** Hiện toast khi socket realtime kết nối / mất kết nối (bỏ qua lần đầu). */
export function useConnectionToast(): void {
  const connected = useAppSelector((s) => s.socket.connected);
  // Đăng xuất ngắt socket CHỦ ĐỘNG → không phải sự cố, đừng báo "mất kết nối".
  const loggingOut = useAppSelector((s) => s.socket.loggingOut);
  const { t } = useI18n();
  const prev = useRef<boolean | null>(null);

  useEffect(() => {
    if (prev.current === null) {
      prev.current = connected;
      return;
    }
    if (connected !== prev.current) {
      prev.current = connected;
      if (connected) toast.success(t('common.rtConnected'));
      else if (!loggingOut) toast.error(t('common.rtDisconnected'));
    }
  }, [connected, loggingOut, t]);
}
