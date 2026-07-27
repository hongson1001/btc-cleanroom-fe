'use client';
import { useEffect } from 'react';
import { toast } from 'sonner';

/**
 * True nếu lỗi RTK Query là 403 — thiếu quyền (feature) HOẶC thiết bị NGOÀI phạm vi được cấp
 * (scope theo factory/branch/zone). `status` là số với lỗi HTTP; chuỗi ('FETCH_ERROR'…) với lỗi mạng.
 */
export function isForbidden(err: unknown): boolean {
  return (
    !!err &&
    typeof err === 'object' &&
    'status' in err &&
    (err as { status?: unknown }).status === 403
  );
}

/**
 * Khi 1 query bị 403, hiện MỘT toast báo rõ (dedupe theo `id` → không spam dù query poll lặp mỗi 15s)
 * thay vì âm thầm 403 nền. Kèm chặn poll ở nơi gọi (skip khi 403) để BE khỏi bị dội request vô ích.
 */
export function useForbiddenToast(
  error: unknown,
  message: string,
  id = 'forbidden',
): void {
  const forbidden = isForbidden(error);
  useEffect(() => {
    if (forbidden) toast.error(message, { id });
  }, [forbidden, message, id]);
}
