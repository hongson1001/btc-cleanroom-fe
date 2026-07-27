import { api } from '@/store/api';
import type {
  Device,
  HistoryPoint,
  AverageReading,
  DailyReading,
} from '../types';

/**
 * Endpoint REST của dashboard 1K (hạt bụi).
 * Inject vào base `api` dùng chung → vẫn chung 1 cache/middleware.
 * providesTags ['Device'] để khi quản trị ẩn/sửa/xoá máy thì dashboard tự refetch.
 */
export const particleApi = api.injectEndpoints({
  endpoints: (build) => ({
    getDevices: build.query<Device[], void>({
      query: () => 'devices',
      providesTags: ['Device'],
    }),
    getAverages: build.query<AverageReading[], number | void>({
      query: (minutes) => ({
        url: 'readings/averages',
        params: { minutes: minutes ?? 10 },
      }),
      providesTags: ['Device'],
    }),
    getDaily: build.query<
      DailyReading[],
      { deviceId: string; from?: string; to?: string }
    >({
      query: ({ deviceId, from, to }) => {
        const p = new URLSearchParams();
        if (from) p.set('from', from);
        if (to) p.set('to', to);
        const qs = p.toString();
        return `readings/${deviceId}/daily${qs ? `?${qs}` : ''}`;
      },
    }),
    getHistory: build.query<
      HistoryPoint[],
      { deviceId: string; from?: string; to?: string; bucket?: number }
    >({
      // bucket = số GIÂY gộp server-side (30/60/300…) → lấy khoảng dài mà ít dòng.
      // Bỏ trống = thô. `bucket` nằm trong arg nên tự vào cache-key của RTK Query.
      query: ({ deviceId, from, to, bucket }) => {
        const p = new URLSearchParams();
        if (from) p.set('from', from);
        if (to) p.set('to', to);
        if (bucket) p.set('bucket', String(bucket));
        const qs = p.toString();
        return `readings/${deviceId}/history${qs ? `?${qs}` : ''}`;
      },
    }),
  }),
});

export const {
  useGetDevicesQuery,
  useGetAveragesQuery,
  useGetDailyQuery,
  useGetHistoryQuery,
} = particleApi;
