import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { OpenAlarm } from '../types';

/**
 * State cảnh báo ĐANG MỞ cho chuông header: seed REST /alarms/open + socket 'alarm'.
 * (Đã tách khỏi FFU — dùng chung cho cảnh báo đếm hạt/nhiệt-ẩm/chênh áp.)
 */
interface AlarmsSliceState {
  alarms: OpenAlarm[];
  muted: boolean;
}

const initialState: AlarmsSliceState = {
  alarms: [],
  muted: false,
};

const alarmsSlice = createSlice({
  name: 'alarms',
  initialState,
  reducers: {
    /** Seed danh sách cảnh báo đang mở (REST). */
    seedAlarms(state, action: PayloadAction<OpenAlarm[]>) {
      state.alarms = action.payload;
    },
    /** Áp 1 sự kiện cảnh báo realtime (raise active / resolved / acknowledged). */
    applyAlarm(
      state,
      action: PayloadAction<Partial<OpenAlarm> & { status?: string }>,
    ) {
      const a = action.payload;
      if (a.status === 'resolved') {
        state.alarms = state.alarms.filter((x) =>
          a.id
            ? x.id !== a.id
            : !(x.scopeId === a.scopeId && x.kind === a.kind),
        );
      } else if (a.status === 'acknowledged') {
        const t = state.alarms.find((x) => x.id === a.id);
        if (t) {
          t.status = 'acknowledged';
          if (a.ackBy) t.ackBy = a.ackBy;
        }
      } else if (a.scopeId && a.kind) {
        const i = state.alarms.findIndex(
          (x) => x.scopeId === a.scopeId && x.kind === a.kind,
        );
        if (i >= 0)
          state.alarms[i] = { ...state.alarms[i], ...(a as OpenAlarm) };
        else state.alarms.unshift(a as OpenAlarm);
      }
    },
    toggleAlarmMute(state) {
      state.muted = !state.muted;
    },
  },
});

export const { seedAlarms, applyAlarm, toggleAlarmMute } = alarmsSlice.actions;
export default alarmsSlice.reducer;
