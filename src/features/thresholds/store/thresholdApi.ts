import { api } from '@/store/api';
import type {
  ZoneThreshold,
  UpsertThreshold,
  BulkUpsertThresholds,
} from '../types';

/**
 * API cấu hình ngưỡng theo khu vực (quyền settings.manage). Inject vào base api chung.
 * Engine FFU đọc thẳng bảng zone_thresholds — đổi ngưỡng ở đây tác động vòng tự động.
 */
export const thresholdApi = api.injectEndpoints({
  endpoints: (build) => ({
    getThresholds: build.query<ZoneThreshold[], string | undefined>({
      query: (zoneId) =>
        zoneId ? `/admin/thresholds?zoneId=${zoneId}` : '/admin/thresholds',
      providesTags: ['Threshold'],
    }),
    upsertThreshold: build.mutation<
      unknown,
      { zoneId: string; metric: string; body: UpsertThreshold }
    >({
      query: ({ zoneId, metric, body }) => ({
        url: `/admin/thresholds/${zoneId}/${metric}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Threshold'],
    }),
    // Lưu TẤT CẢ ngưỡng 1 khu vực 1 lần (YC khách).
    upsertThresholds: build.mutation<
      unknown,
      { zoneId: string; body: BulkUpsertThresholds }
    >({
      query: ({ zoneId, body }) => ({
        url: `/admin/thresholds/${zoneId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Threshold'],
    }),
    deleteThreshold: build.mutation<
      unknown,
      { zoneId: string; metric: string }
    >({
      query: ({ zoneId, metric }) => ({
        url: `/admin/thresholds/${zoneId}/${metric}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Threshold'],
    }),

    // ===== Chu kỳ LƯU mẫu tầng thu thập (URS 7.2.6, quyền settings.manage) =====
    getSamplingInterval: build.query<{ intervalSec: number }, void>({
      query: () => '/admin/settings/sampling',
    }),
    setSamplingInterval: build.mutation<
      { ok: boolean; intervalSec: number },
      number
    >({
      query: (intervalSec) => ({
        url: '/admin/settings/sampling',
        method: 'PUT',
        body: { intervalSec },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetThresholdsQuery,
  useUpsertThresholdMutation,
  useUpsertThresholdsMutation,
  useDeleteThresholdMutation,
  useGetSamplingIntervalQuery,
  useSetSamplingIntervalMutation,
} = thresholdApi;
