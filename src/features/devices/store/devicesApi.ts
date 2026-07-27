import { api } from '@/store/api';
import type { AdminDevice, CreateDeviceBody, UpdateDeviceBody } from '../types';

/** API quản trị thiết bị (yêu cầu device.manage). Inject vào base api chung. */
export const devicesApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAdminDevices: build.query<AdminDevice[], string | void>({
      query: (search) => ({
        url: '/admin/devices',
        params: search ? { search } : undefined,
      }),
      providesTags: ['Device'],
    }),
    createDevice: build.mutation<AdminDevice, CreateDeviceBody>({
      query: (body) => ({ url: '/admin/devices', method: 'POST', body }),
      invalidatesTags: ['Device'],
    }),
    updateDevice: build.mutation<
      AdminDevice,
      { id: string; body: UpdateDeviceBody }
    >({
      query: ({ id, body }) => ({
        url: `/admin/devices/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Device'],
    }),
    hideDevice: build.mutation<AdminDevice, { id: string; hidden: boolean }>({
      query: ({ id, hidden }) => ({
        url: `/admin/devices/${id}/hidden`,
        method: 'PATCH',
        body: { hidden },
      }),
      invalidatesTags: ['Device'],
    }),
    deleteDevice: build.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/admin/devices/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Device'],
    }),
    // Điều khiển sensor (URS 7.1.6 / 7.3.6) — gửi lệnh MQTT xuống thiết bị + audit ở BE.
    powerDevice: build.mutation<
      { ok: boolean; on: boolean },
      { id: string; on: boolean }
    >({
      query: ({ id, on }) => ({
        url: `/admin/devices/${id}/control/power`,
        method: 'POST',
        body: { on },
      }),
    }),
    zeroDevice: build.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/admin/devices/${id}/control/zero`,
        method: 'POST',
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAdminDevicesQuery,
  useCreateDeviceMutation,
  useUpdateDeviceMutation,
  useHideDeviceMutation,
  useDeleteDeviceMutation,
  usePowerDeviceMutation,
  useZeroDeviceMutation,
} = devicesApi;
