import { configureStore } from '@reduxjs/toolkit';
import { api } from './api';
import socket from './socketSlice';
import ui from './uiSlice';
import particle from '@/features/particle/store/particleSlice';
import alarms from '@/features/alarms/store/alarmsSlice';
// Side-effect imports: chạy api.injectEndpoints của từng feature NGAY khi store
// khởi tạo (không phụ thuộc component nào import hook trước).
import '@/features/auth/authApi';
import '@/features/particle/store/particleApi';
import '@/features/admin/store/adminApi';
import '@/features/devices/store/devicesApi';
import '@/features/org/store/orgApi';
import '@/features/gateway/store/gatewayApi';
import '@/features/thresholds/store/thresholdApi';
import '@/features/alarms/store/alarmsApi';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    socket,
    ui,
    particle,
    alarms,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
