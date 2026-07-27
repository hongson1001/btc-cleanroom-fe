import { api } from '@/store/api';
import type { AlarmRecord, ControlLogRecord, OpenAlarm } from '../types';

/** API cảnh báo (quyền alert.view): lịch sử + nhật ký + đang mở + ack/handle. */
export const alarmsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAlarmHistory: build.query<
      AlarmRecord[],
      {
        status?: string;
        limit?: number;
        scopeIds?: string[];
        from?: string;
        to?: string;
      } | void
    >({
      query: (a) => {
        const p = new URLSearchParams();
        if (a && a.status) p.set('status', a.status);
        if (a && a.limit) p.set('limit', String(a.limit));
        // Giới hạn theo scope (vd thiết bị + khu vực của 1 gateway) → BE lọc TRƯỚC khi cắt limit.
        if (a && a.scopeIds && a.scopeIds.length)
          p.set('scopeIds', a.scopeIds.join(','));
        if (a && a.from) p.set('from', a.from);
        if (a && a.to) p.set('to', a.to);
        const q = p.toString();
        return `/alarms/history${q ? `?${q}` : ''}`;
      },
      providesTags: ['AlarmLog'],
    }),
    getControlLog: build.query<
      ControlLogRecord[],
      { limit?: number; from?: string; to?: string } | void
    >({
      query: (a) => {
        const p = new URLSearchParams();
        p.set('limit', String((a && a.limit) || 200));
        if (a && a.from) p.set('from', a.from);
        if (a && a.to) p.set('to', a.to);
        return `/alarms/control-log?${p.toString()}`;
      },
      providesTags: ['AlarmLog'],
    }),
    /** Cảnh báo đang mở (active + acknowledged) — chuông header. */
    getOpenAlarms: build.query<OpenAlarm[], void>({
      query: () => '/alarms/open',
      providesTags: ['Alarm'],
    }),
    ackAlarm: build.mutation<unknown, string>({
      query: (id) => ({ url: `/alarms/${id}/ack`, method: 'POST' }),
      invalidatesTags: ['Alarm'],
    }),
    // Ghi người XỬ LÝ + nội dung đã làm (người xử lý lấy từ tài khoản đăng nhập ở BE).
    handleAlarm: build.mutation<unknown, { id: string; note: string }>({
      query: ({ id, note }) => ({
        url: `/alarms/${id}/handle`,
        method: 'POST',
        body: { note },
      }),
      invalidatesTags: ['Alarm'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAlarmHistoryQuery,
  useGetControlLogQuery,
  useGetOpenAlarmsQuery,
  useAckAlarmMutation,
  useHandleAlarmMutation,
} = alarmsApi;
