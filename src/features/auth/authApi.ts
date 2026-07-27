import { api } from '@/store/api';
import type { AuthProfile } from './types';

/** Endpoint auth: lấy phiên hiện tại + đăng nhập/đăng xuất (httpOnly cookie). */
export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<AuthProfile, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),
    login: build.mutation<AuthProfile, { username: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      invalidatesTags: ['Me'],
      // Phiên MỚI: xoá SẠCH cache RTK của phiên trước (danh sách gateway/thiết bị… theo
      // scope cũ) để mọi query refetch theo quyền/scope mới. Tránh kiosk "vào thẳng" tính
      // gateway từ cache phiên cũ khi đổi tài khoản NGAY trong tab (không tải lại trang).
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(api.util.resetApiState());
        } catch {
          /* đăng nhập lỗi → giữ nguyên cache */
        }
      },
    }),
    logout: build.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      invalidatesTags: ['Me'],
    }),
  }),
  overrideExisting: false,
});

export const { useGetMeQuery, useLoginMutation, useLogoutMutation } = authApi;
