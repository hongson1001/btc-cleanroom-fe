import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Trạng thái giao diện dùng chung (sidebar thu nhỏ, cửa sổ trung bình, tự cập nhật...). */
type DetailView = 'grid' | 'calendar';

/** Phạm vi xem theo cây tổ chức (chọn ở header) — lọc dashboard theo nhà máy/chi nhánh/khu vực. */
export type OrgScope = {
  type: 'all' | 'factory' | 'branch' | 'zone';
  id: string | null;
};

interface UiState {
  sidebarCollapsed: boolean;
  /** Cửa sổ trung bình hiển thị trên dashboard (phút). */
  avgWindow: number;
  /** Tự động cập nhật (realtime push) dashboard. */
  autoUpdate: boolean;
  /** Chu kỳ CHỐT MẪU hiển thị số liệu (ms). 0 = tức thì (mỗi lần có mẫu mới). */
  sampleInterval: number;
  /** Chế độ khu chi tiết: lưới tất cả máy | lịch tháng theo máy. */
  detailView: DetailView;
  /** Phạm vi đang xem (header). 'all' = tất cả nhà máy. */
  orgScope: OrgScope;
}

const initialState: UiState = {
  sidebarCollapsed: false,
  avgWindow: 10,
  autoUpdate: true,
  sampleInterval: 5000,
  detailView: 'grid',
  orgScope: { type: 'all', id: null },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    setAvgWindow(state, action: PayloadAction<number>) {
      state.avgWindow = action.payload;
    },
    setAutoUpdate(state, action: PayloadAction<boolean>) {
      state.autoUpdate = action.payload;
    },
    setSampleInterval(state, action: PayloadAction<number>) {
      state.sampleInterval = action.payload;
    },
    setDetailView(state, action: PayloadAction<DetailView>) {
      state.detailView = action.payload;
    },
    setOrgScope(state, action: PayloadAction<OrgScope>) {
      state.orgScope = action.payload;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  setAvgWindow,
  setAutoUpdate,
  setSampleInterval,
  setDetailView,
  setOrgScope,
} = uiSlice.actions;
export default uiSlice.reducer;
