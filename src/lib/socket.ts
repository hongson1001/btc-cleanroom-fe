'use client';
import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAppDispatch } from '@/store/hooks';
import { setConnected } from '@/store/socketSlice';
import { API_URL } from '@/store/api';
import { DEMO } from '@/lib/demo/config';
import { getDemoSocket, resetDemoSocket } from '@/lib/demo/socket';

let socket: Socket | null = null;

/** Socket DÙNG CHUNG cho toàn app (singleton — chỉ 1 connection). */
export function getSocket(): Socket {
  // Chế độ DEMO: dùng socket giả (ticker phát event, không kết nối mạng).
  if (DEMO) return getDemoSocket() as unknown as Socket;
  if (!socket) {
    // autoConnect:false → connect() chủ động trong useSocketStatus SAU khi đã
    // gắn listener, tránh bỏ lỡ event 'connect' khi handshake nhanh hơn effect.
    // transports có fallback 'polling' để không kẹt khi deploy sau reverse proxy.
    socket = io(API_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: false,
      // Gửi kèm httpOnly cookie (sc_token) trong handshake để BE xác thực;
      // thiếu cookie → server ngắt kết nối.
      withCredentials: true,
    });
  }
  return socket;
}

/**
 * Ngắt & XOÁ singleton socket. Gọi khi ĐĂNG XUẤT để:
 * - không còn nhận event realtime sau khi mất phiên (cookie đã xoá);
 * - phiên đăng nhập sau tạo kết nối MỚI → join lại đúng room theo quyền user mới
 *   (tránh dùng lại socket cũ vẫn ở room 'particle' của user trước).
 */
export function disconnectSocket(): void {
  if (DEMO) {
    resetDemoSocket();
    return;
  }
  socket?.disconnect();
  socket = null;
}

/**
 * Lắng nghe 1 event suốt vòng đời component.
 * Mỗi feature tự subscribe event của mình (1K: `reading`; FFU: `ffu:*`).
 * Dùng ref để handler luôn mới mà không phải re-subscribe.
 */
export function useSocketEvent<T>(
  event: string,
  handler: (payload: T) => void,
): void {
  const ref = useRef(handler);
  ref.current = handler;

  useEffect(() => {
    const s = getSocket();
    const fn = (payload: T) => ref.current(payload);
    s.on(event, fn);
    return () => {
      s.off(event, fn);
    };
  }, [event]);
}

/**
 * Đồng bộ trạng thái kết nối của socket chung vào store.
 * Gọi 1 lần ở mỗi trang dashboard.
 */
export function useSocketStatus(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const s = getSocket();
    const onConnect = () => dispatch(setConnected(true));
    const onDisconnect = () => dispatch(setConnected(false));
    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    // Gắn listener xong MỚI bắt tay → chắc chắn không lỡ event 'connect'.
    if (s.connected) dispatch(setConnected(true));
    else s.connect();
    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
    };
  }, [dispatch]);
}
