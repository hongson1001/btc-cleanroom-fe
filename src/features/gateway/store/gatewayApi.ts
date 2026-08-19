import { api } from '@/store/api';
import type { ThresholdMap } from '@/lib/thresholds';
import { sortDevices } from '@/lib/deviceSort';
import type { Device as ParticleDeviceLike } from '@/features/particle/types';
import type {
  Gateway,
  GatewayDevice,
  DeviceTypeDef,
  DetectedSerial,
  GatewaySummary,
  ParticleLatest,
  PressureLatest,
  ThLatest,
  PressureHistoryPoint,
  ThHistoryPoint,
} from '../types';

/** Tham số chung cho truy vấn lịch sử 1 thiết bị. */
type HistoryArgs = { deviceId: string; from?: string; to?: string };
const historyUrl = (base: string, { deviceId, from, to }: HistoryArgs) => {
  const p = new URLSearchParams();
  if (from) p.set('from', from);
  if (to) p.set('to', to);
  const qs = p.toString();
  return `${base}/readings/${deviceId}/history${qs ? `?${qs}` : ''}`;
};

/**
 * API GATEWAY (gateway-centric). Inject vào base api chung.
 * - ĐỌC (list/device-types/summary): quyền `gateway.view`.
 * - live-serials: `device.manage` (bộ tự-dò chỉ phục vụ admin thêm thiết bị).
 * - GHI (create/update/addDevice/delete): `device.manage`.
 * - setEnabled (Nút Nguồn): `gateway.control`.
 * Invalidate tag `Gateway` + `Device` để KPI/danh sách tự cập nhật.
 */
export const gatewayApi = api.injectEndpoints({
  endpoints: (build) => ({
    getGateways: build.query<Gateway[], { zoneId?: string } | void>({
      query: (args) => ({
        url: '/gateways',
        params: args?.zoneId ? { zoneId: args.zoneId } : undefined,
      }),
      providesTags: ['Gateway'],
    }),

    getGatewayDeviceTypes: build.query<DeviceTypeDef[], void>({
      query: () => ({ url: '/gateways/device-types' }),
    }),

    getGatewaySummary: build.query<GatewaySummary, string>({
      query: (serial) => ({
        url: `/gateways/${encodeURIComponent(serial)}/summary`,
      }),
      providesTags: (_r, _e, serial) => [{ type: 'Gateway', id: serial }],
    }),

    getLiveSerials: build.query<DetectedSerial[], string>({
      query: (serial) => ({
        url: `/gateways/${encodeURIComponent(serial)}/live-serials`,
      }),
    }),

    createGateway: build.mutation<
      Gateway,
      { name: string; serial: string; zoneId?: string }
    >({
      query: (body) => ({ url: '/gateways', method: 'POST', body }),
      invalidatesTags: ['Gateway'],
    }),

    updateGateway: build.mutation<
      Gateway,
      { id: string; body: { name?: string; zoneId?: string } }
    >({
      query: ({ id, body }) => ({
        url: `/gateways/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Gateway'],
    }),

    setGatewayEnabled: build.mutation<
      Gateway,
      { id: string; enabled: boolean }
    >({
      query: ({ id, enabled }) => ({
        url: `/gateways/${id}/enabled`,
        method: 'PATCH',
        body: { enabled },
      }),
      invalidatesTags: ['Gateway'],
    }),

    addGatewayDevice: build.mutation<
      unknown,
      {
        gatewayId: string;
        id: string;
        name: string;
        type: string;
        serialSensor: string;
        model?: string;
        position?: string;
      }
    >({
      query: ({ gatewayId, ...body }) => ({
        url: `/gateways/${gatewayId}/devices`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Gateway', 'Device', 'Org'],
    }),

    deleteGateway: build.mutation<unknown, string>({
      query: (id) => ({ url: `/gateways/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Gateway'],
    }),

    // ===== Thiết bị thuộc gateway (Lớp 3) =====
    getGatewayDevices: build.query<GatewayDevice[], string>({
      query: (id) => ({ url: `/gateways/${id}/devices` }),
      // Sắp 1→N tăng dần theo số trong tên (natural) NGAY tại nguồn → mọi nơi dùng
      // (danh sách, board, select, sơ đồ, ma trận FFU) đều đúng thứ tự, không cần cột order.
      transformResponse: (res: GatewayDevice[]) => sortDevices(res),
      providesTags: ['Device'],
    }),

    updateGatewayDevice: build.mutation<
      unknown,
      {
        gatewayId: string;
        deviceId: string;
        body: { name?: string; position?: string };
      }
    >({
      query: ({ gatewayId, deviceId, body }) => ({
        url: `/gateways/${gatewayId}/devices/${deviceId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Device', 'Gateway'],
    }),

    removeGatewayDevice: build.mutation<
      unknown,
      { gatewayId: string; deviceId: string }
    >({
      query: ({ gatewayId, deviceId }) => ({
        url: `/gateways/${gatewayId}/devices/${deviceId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Device', 'Gateway', 'Org'],
    }),

    // ===== Danh sách cảm biến ĐỘC LẬP theo loại (trang Lịch sử chung + bảng DCP) =====
    // Mirror /devices của particle: quyền pressure.view / th.view, đã lọc scope + hidden ở BE.
    getPressureDevices: build.query<ParticleDeviceLike[], void>({
      query: () => ({ url: '/pressure/devices' }),
      transformResponse: (res: ParticleDeviceLike[]) => sortDevices(res),
      providesTags: ['Device'],
    }),
    getThDevices: build.query<ParticleDeviceLike[], void>({
      query: () => ({ url: '/th/devices' }),
      transformResponse: (res: ParticleDeviceLike[]) => sortDevices(res),
      providesTags: ['Device'],
    }),

    // ===== Reading mới nhất (toàn hệ — FE lọc theo thiết bị của gateway) =====
    // Endpoint dùng chung với dashboard 1K/chênh áp/nhiệt-ẩm; quyền view per-feature ở BE.
    getGwParticleLatest: build.query<ParticleLatest[], void>({
      query: () => ({ url: '/readings/latest' }),
    }),
    getGwPressureLatest: build.query<PressureLatest[], void>({
      query: () => ({ url: '/pressure/readings/latest' }),
    }),
    getGwThLatest: build.query<ThLatest[], void>({
      query: () => ({ url: '/th/readings/latest' }),
    }),

    // ===== Lịch sử chênh áp / nhiệt-ẩm (1 thiết bị, [from,to]) =====
    getPressureHistory: build.query<PressureHistoryPoint[], HistoryArgs>({
      query: (a) => ({ url: historyUrl('/pressure', a) }),
    }),
    getThHistory: build.query<ThHistoryPoint[], HistoryArgs>({
      query: (a) => ({ url: historyUrl('/th', a) }),
    }),

    // ===== Ngưỡng hiệu lực của khu vực gateway (nối tab Ngưỡng → màu thẻ/donut) =====
    // providesTags 'Threshold' → admin sửa ở tab Ngưỡng là card tự đổi màu (cùng tag bị invalidate).
    getGatewayThresholds: build.query<ThresholdMap, string>({
      query: (id) => ({ url: `/gateways/${id}/thresholds` }),
      providesTags: ['Threshold'],
    }),

    // ===== Ảnh nền sơ đồ khu vực (data URL base64) =====
    getGatewayFloorPlan: build.query<{ image: string | null }, string>({
      query: (id) => ({ url: `/gateways/${id}/floor-plan` }),
      providesTags: (_r, _e, id) => [{ type: 'Gateway', id: `fp-${id}` }],
    }),
    setGatewayFloorPlan: build.mutation<
      unknown,
      { gatewayId: string; image: string | null }
    >({
      query: ({ gatewayId, image }) => ({
        url: `/gateways/${gatewayId}/floor-plan`,
        method: 'PATCH',
        body: { image },
      }),
      invalidatesTags: (_r, _e, { gatewayId }) => [
        { type: 'Gateway', id: `fp-${gatewayId}` },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetGatewaysQuery,
  useGetPressureDevicesQuery,
  useGetThDevicesQuery,
  useGetGatewayDeviceTypesQuery,
  useGetGatewaySummaryQuery,
  useGetLiveSerialsQuery,
  useLazyGetLiveSerialsQuery,
  useCreateGatewayMutation,
  useUpdateGatewayMutation,
  useSetGatewayEnabledMutation,
  useAddGatewayDeviceMutation,
  useDeleteGatewayMutation,
  useGetGatewayDevicesQuery,
  useUpdateGatewayDeviceMutation,
  useRemoveGatewayDeviceMutation,
  useGetGwParticleLatestQuery,
  useGetGwPressureLatestQuery,
  useGetGwThLatestQuery,
  useGetPressureHistoryQuery,
  useGetThHistoryQuery,
  useGetGatewayThresholdsQuery,
  useGetGatewayFloorPlanQuery,
  useSetGatewayFloorPlanMutation,
} = gatewayApi;
