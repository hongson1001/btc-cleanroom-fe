import { api } from '@/store/api';
import type {
  Role,
  AdminUser,
  AssignableDeviceGroup,
  PermissionModule,
  CreateRoleBody,
  UpdateRoleBody,
  CreateUserBody,
  UpdateUserBody,
} from '../types';

/** API quản trị: Nhóm quyền + Tài khoản + danh mục quyền. */
export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    // ----- Roles -----
    getRoles: build.query<Role[], string | void>({
      query: (search) => ({
        url: '/roles',
        params: search ? { search } : undefined,
      }),
      providesTags: ['Role'],
    }),
    createRole: build.mutation<Role, CreateRoleBody>({
      query: (body) => ({ url: '/roles', method: 'POST', body }),
      invalidatesTags: ['Role'],
    }),
    updateRole: build.mutation<Role, { id: number; body: UpdateRoleBody }>({
      query: ({ id, body }) => ({ url: `/roles/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Role'],
    }),
    lockRole: build.mutation<Role, { id: number; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/roles/${id}/lock`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: ['Role'],
    }),
    deleteRole: build.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/roles/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Role'],
    }),
    getPermissionCatalog: build.query<PermissionModule[], void>({
      query: () => '/permissions/catalog',
    }),

    // ----- Users -----
    getUsers: build.query<AdminUser[], string | void>({
      query: (search) => ({
        url: '/users',
        params: search ? { search } : undefined,
      }),
      providesTags: ['User'],
    }),
    // Thiết bị gán được (gom theo gateway) cho bộ chọn phạm vi theo thiết bị.
    getAssignableDevices: build.query<AssignableDeviceGroup[], void>({
      query: () => '/users/assignable-devices',
    }),
    createUser: build.mutation<AdminUser, CreateUserBody>({
      query: (body) => ({ url: '/users', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    updateUser: build.mutation<AdminUser, { id: number; body: UpdateUserBody }>(
      {
        query: ({ id, body }) => ({
          url: `/users/${id}`,
          method: 'PATCH',
          body,
        }),
        invalidatesTags: ['User'],
      },
    ),
    resetUserPassword: build.mutation<
      { ok: boolean },
      { id: number; password: string }
    >({
      query: ({ id, password }) => ({
        url: `/users/${id}/reset-password`,
        method: 'POST',
        body: { password },
      }),
    }),
    lockUser: build.mutation<AdminUser, { id: number; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/users/${id}/lock`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: ['User'],
    }),
    deleteUser: build.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User'],
    }),

    // ----- Email thử (kiểm tra cấu hình SMTP) -----
    sendTestMail: build.mutation<
      { ok: boolean; enabled: boolean },
      { to: string }
    >({
      query: (body) => ({ url: '/mail/test', method: 'POST', body }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useLockRoleMutation,
  useDeleteRoleMutation,
  useGetPermissionCatalogQuery,
  useGetUsersQuery,
  useGetAssignableDevicesQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useResetUserPasswordMutation,
  useLockUserMutation,
  useDeleteUserMutation,
  useSendTestMailMutation,
} = adminApi;
