'use client';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { beginLogout } from '@/store/socketSlice';
import { disconnectSocket } from '@/lib/socket';
import { api } from '@/store/api';
import { authApi } from './authApi';

/**
 * Đăng xuất DÙNG CHUNG (AppShell + trang chờ '/'):
 * 1) đánh dấu `beginLogout` → bỏ toast "mất kết nối" + chặn redirect '/' lúc chuyển trang;
 * 2) ngắt socket (phiên sau nối lại đúng room/quyền);
 * 3) về /login NGAY — TRƯỚC khi state auth đổi → không nhấp nháy;
 * 4) gọi POST /auth/logout qua STORE (`initiate`), KHÔNG gắn vòng đời component nên
 *    điều hướng làm unmount cũng KHÔNG huỷ request → chắc chắn xoá cookie phiên + invalidate 'Me'.
 */
export function useLogout(): () => void {
  const router = useRouter();
  const dispatch = useAppDispatch();
  return () => {
    dispatch(beginLogout());
    disconnectSocket();
    router.replace('/login');
    const req = dispatch(authApi.endpoints.logout.initiate());
    // Chờ xong (nuốt lỗi mạng) rồi reset để không giữ cache mutation thừa; đồng thời XOÁ SẠCH
    // cache RTK (gateway/thiết bị… theo scope phiên cũ) để phiên đăng nhập kế tiếp — kể cả đổi
    // tài khoản NGAY trong tab — refetch từ đầu theo quyền/scope mới (không dính landing cũ).
    req
      .unwrap()
      .catch(() => {
        /* kệ lỗi mạng, đã rời sang /login */
      })
      .finally(() => {
        req.reset();
        dispatch(api.util.resetApiState());
      });
  };
}
