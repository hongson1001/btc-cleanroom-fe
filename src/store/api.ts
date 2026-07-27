import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
} from '@reduxjs/toolkit/query/react';
import { DEMO } from '@/lib/demo/config';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

const realBaseQuery = fetchBaseQuery({
  baseUrl: `${API_URL}/api`,
  credentials: 'include',
});

/**
 * Chế độ DEMO (NEXT_PUBLIC_DEMO=true): chặn mọi request tại đây, trả DỮ LIỆU GIẢ từ
 * lib/demo (không gọi backend) — để trình bày UI trên Vercel mà không cần hạ tầng.
 * Nạp resolver LƯỜI (chỉ khi bật demo) để không kéo dữ liệu giả vào bản chính thức.
 */
const demoBaseQuery: BaseQueryFn = async (args) => {
  const { resolveDemo } = await import('@/lib/demo/resolver');
  // Trễ nhẹ cho ra trạng thái loading tự nhiên.
  await new Promise((r) => setTimeout(r, 90));
  return resolveDemo(args as Parameters<typeof resolveDemo>[0]);
};

/**
 * Base RTK Query API — dùng CHUNG 1 cache + 1 middleware cho toàn app.
 * KHÔNG khai báo endpoint ở đây: mỗi feature tự `api.injectEndpoints`
 * trong `features/<tên>/store/` (vd particleApi, ffuApi).
 */
export const api = createApi({
  reducerPath: 'api',
  // credentials:'include' → gửi kèm httpOnly cookie (sc_token) qua CORS để auth.
  baseQuery: DEMO ? demoBaseQuery : realBaseQuery,
  tagTypes: [
    'Me',
    'Role',
    'User',
    'Device',
    'Org',
    'Gateway',
    'Threshold',
    'Alarm',
    'AlarmLog',
  ],
  endpoints: () => ({}),
});
