import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Trạng thái của socket DÙNG CHUNG (1 connection cho cả app). */
interface SocketState {
  connected: boolean;
  /**
   * Đang ĐĂNG XUẤT (ngắt socket CHỦ ĐỘNG). Dùng để:
   * - bỏ qua toast "Mất kết nối máy chủ realtime" (không phải sự cố mạng);
   * - chặn redirect '/' của AppShell khi quyền vừa bị xoá lúc chuyển sang /login.
   * Tự tắt khi phiên mới kết nối lại (setConnected(true)).
   */
  loggingOut: boolean;
}

const initialState: SocketState = { connected: false, loggingOut: false };

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setConnected(state, action: PayloadAction<boolean>) {
      state.connected = action.payload;
      // Nối lại được = đã sang phiên mới → hết trạng thái đăng xuất.
      if (action.payload) state.loggingOut = false;
    },
    /** Đánh dấu bắt đầu đăng xuất (trước khi disconnectSocket + điều hướng /login). */
    beginLogout(state) {
      state.loggingOut = true;
    },
  },
});

export const { setConnected, beginLogout } = socketSlice.actions;
export default socketSlice.reducer;
