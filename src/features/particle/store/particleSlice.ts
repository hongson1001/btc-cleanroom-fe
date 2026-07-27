import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AverageReading } from '../types';

/**
 * State dashboard 1K: averages (TB N phút, đẩy realtime qua socket / seed REST) + máy đang chọn.
 * (Bỏ latest/history socket cũ — dashboard dùng averages; lịch sử dùng REST ở trang History.)
 */
interface ParticleState {
  averages: AverageReading[];
  selected: string | null;
}

const initialState: ParticleState = { averages: [], selected: null };

const particleSlice = createSlice({
  name: 'particle',
  initialState,
  reducers: {
    setAverages(state, action: PayloadAction<AverageReading[]>) {
      state.averages = action.payload;
    },
    select(state, action: PayloadAction<string>) {
      state.selected = action.payload;
    },
  },
});

export const { setAverages, select } = particleSlice.actions;
export default particleSlice.reducer;
