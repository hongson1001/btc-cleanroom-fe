import { api } from '@/store/api';
import type { OrgFactory } from '../types';

/**
 * API cơ cấu tổ chức. Inject vào base api chung.
 * - GET tree: đọc mức `particle.view` (cho bộ chọn phạm vi ở header).
 * - CRUD (create/update/delete): yêu cầu `device.manage`.
 */
export const orgApi = api.injectEndpoints({
  endpoints: (build) => ({
    getOrgTree: build.query<OrgFactory[], void>({
      query: () => ({ url: '/admin/org/tree' }),
      providesTags: ['Org'],
    }),

    // ===== Nhà máy =====
    createFactory: build.mutation<unknown, { name: string; address?: string }>({
      query: (body) => ({ url: '/admin/org/factories', method: 'POST', body }),
      invalidatesTags: ['Org'],
    }),
    updateFactory: build.mutation<
      unknown,
      { id: string; body: { name?: string; address?: string } }
    >({
      query: ({ id, body }) => ({
        url: `/admin/org/factories/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Org'],
    }),
    deleteFactory: build.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/org/factories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Org'],
    }),

    // ===== Chi nhánh =====
    createBranch: build.mutation<
      unknown,
      { factoryId: string; name: string; address?: string }
    >({
      query: (body) => ({ url: '/admin/org/branches', method: 'POST', body }),
      invalidatesTags: ['Org'],
    }),
    updateBranch: build.mutation<
      unknown,
      {
        id: string;
        body: { name?: string; address?: string; factoryId?: string };
      }
    >({
      query: ({ id, body }) => ({
        url: `/admin/org/branches/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Org'],
    }),
    deleteBranch: build.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/org/branches/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Org'],
    }),

    // ===== Khu vực =====
    createZone: build.mutation<
      unknown,
      { branchId: string; name: string; code?: string }
    >({
      query: (body) => ({ url: '/admin/org/zones', method: 'POST', body }),
      invalidatesTags: ['Org'],
    }),
    updateZone: build.mutation<
      unknown,
      {
        id: string;
        body: { name?: string; code?: string; branchId?: string };
      }
    >({
      query: ({ id, body }) => ({
        url: `/admin/org/zones/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Org'],
    }),
    deleteZone: build.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/org/zones/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Org'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetOrgTreeQuery,
  useCreateFactoryMutation,
  useUpdateFactoryMutation,
  useDeleteFactoryMutation,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useDeleteBranchMutation,
  useCreateZoneMutation,
  useUpdateZoneMutation,
  useDeleteZoneMutation,
} = orgApi;
