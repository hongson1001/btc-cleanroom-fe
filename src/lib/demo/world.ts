/**
 * THẾ GIỚI DỮ LIỆU GIẢ (nguồn sự thật DUY NHẤT cho chế độ DEMO).
 *
 * Toàn bộ ID (nhà máy → chi nhánh → khu vực → gateway → thiết bị → ngưỡng → cảnh báo)
 * NHẤT QUÁN xuyên suốt để mọi endpoint chiếu ra đều khớp nhau. Trạng thái để MUTABLE nên
 * thao tác thêm/sửa/xoá trong phiên demo có hiệu lực tới khi tải lại trang.
 *
 * Bối cảnh: BCT Enterprise — nhà máy dược phẩm GMP, 4 phòng sạch (ISO 5/7/8), mỗi phòng 1
 * gateway M300-ETH gom 2 máy đếm hạt + 1 cảm biến chênh áp + 1 cảm biến nhiệt-ẩm.
 */
import type {
  Gateway,
  GatewayDevice,
  DeviceTypeDef,
} from '@/features/gateway/types';
import type { OrgFactory, OrgZone } from '@/features/org/types';
import type { Device } from '@/features/particle/types';
import type { AdminDevice } from '@/features/devices/types';
import type { ZoneThreshold } from '@/features/thresholds/types';
import type { ThresholdMap } from '@/lib/thresholds';
import type {
  Role,
  AdminUser,
  PermissionModule,
  AssignableDeviceGroup,
} from '@/features/admin/types';
import type { AuthProfile } from '@/features/auth/types';
import type { DemoRole } from './config';

// ===================== Danh mục quyền (soi gương BE) =====================
export const PERMISSION_CATALOG: PermissionModule[] = [
  {
    key: 'overview',
    label: 'Tổng quan',
    permissions: [
      { key: 'overview.view', label: 'Xem tổng quan' },
      { key: 'gateway.view', label: 'Xem cơ cấu tổ chức / gateway' },
    ],
  },
  {
    key: 'particle',
    label: 'Hạt bụi (1K)',
    permissions: [{ key: 'particle.view', label: 'Xem dashboard hạt bụi' }],
  },
  {
    key: 'pressure',
    label: 'Chênh áp',
    permissions: [{ key: 'pressure.view', label: 'Xem chênh áp' }],
  },
  {
    key: 'th',
    label: 'Nhiệt-Ẩm',
    permissions: [{ key: 'th.view', label: 'Xem nhiệt-ẩm' }],
  },
  {
    key: 'alert',
    label: 'Cảnh báo',
    permissions: [
      { key: 'alert.view', label: 'Xem cảnh báo' },
      { key: 'alert.ack', label: 'Xác nhận cảnh báo' },
      { key: 'alert.notify', label: 'Nhận email cảnh báo' },
    ],
  },
  {
    key: 'report',
    label: 'Báo cáo',
    permissions: [
      { key: 'report.view', label: 'Xem báo cáo' },
      { key: 'report.export', label: 'Xuất báo cáo' },
    ],
  },
  {
    key: 'system',
    label: 'Hệ thống',
    permissions: [
      { key: 'user.manage', label: 'Quản lý tài khoản' },
      { key: 'role.manage', label: 'Quản lý nhóm quyền' },
      { key: 'device.manage', label: 'Quản lý thiết bị' },
      { key: 'gateway.control', label: 'Bật/tắt giám sát gateway (Nguồn)' },
      { key: 'settings.manage', label: 'Cấu hình tham số/ngưỡng' },
    ],
  },
];
export const ALL_PERMS: string[] = PERMISSION_CATALOG.flatMap((m) =>
  m.permissions.map((p) => p.key),
);
export const VIEWER_PERMS: string[] = ALL_PERMS.filter((k) =>
  k.endsWith('.view'),
);

// ===================== Tiện ích thời gian =====================
const DAY = 86_400_000;
export const nowIso = (): string => new Date().toISOString();
const daysAgoIso = (d: number): string => new Date(Date.now() - d * DAY).toISOString();

// ===================== Bản ghi thiết bị (nội bộ, giàu hơn API) =====================
/** Đường cơ sở tín hiệu để signals.ts sinh số liệu sống. */
interface Baseline {
  p05?: number;
  p50?: number;
  temp?: number;
  hum?: number;
  ps?: number;
}
export interface DevRec {
  id: string;
  name: string;
  type: 'particle_counter' | 'pressure_sensor' | 'th_sensor';
  serialSensor: string;
  model: string;
  position: string;
  hidden: boolean;
  zoneId: string;
  gatewayId: string;
  createdAt: string;
  auto: boolean;
  base: Baseline;
}

// ===================== Cơ cấu tổ chức =====================
interface ZoneRec {
  id: string;
  branchId: string;
  name: string;
  code: string;
  room: string;
  isoClass: string;
}
interface BranchRec {
  id: string;
  factoryId: string;
  name: string;
  address: string | null;
}
interface FactoryRec {
  id: string;
  name: string;
  address: string | null;
}

interface DemoWorld {
  factories: FactoryRec[];
  branches: BranchRec[];
  zones: ZoneRec[];
  gateways: Gateway[];
  devices: DevRec[];
  thresholds: ZoneThreshold[];
  roles: Role[];
  users: AdminUser[];
  floorPlans: Record<string, string | null>;
  seq: number;
}

function seedFactories(): FactoryRec[] {
  return [
    {
      id: 'F1',
      name: 'BCT Enterprise — Nhà máy Dược phẩm',
      address: 'KCN VSIP II, Bình Dương',
    },
  ];
}
function seedBranches(): BranchRec[] {
  return [
    {
      id: 'B1',
      factoryId: 'F1',
      name: 'Khu sản xuất Non-Beta Lactam',
      address: 'Lô 12, KCN VSIP II',
    },
    { id: 'B2', factoryId: 'F1', name: 'Khu kiểm nghiệm (QC Lab)', address: null },
  ];
}
function seedZones(): ZoneRec[] {
  return [
    { id: 'Z1', branchId: 'B1', name: 'Phòng chiết rót vô trùng', code: 'AF-01', room: 'Filling Room', isoClass: 'ISO 5' },
    { id: 'Z2', branchId: 'B1', name: 'Phòng pha chế dung dịch', code: 'CP-02', room: 'Compounding', isoClass: 'ISO 7' },
    { id: 'Z3', branchId: 'B1', name: 'Phòng đóng gói cấp 1', code: 'PK-03', room: 'Primary Packing', isoClass: 'ISO 8' },
    { id: 'Z4', branchId: 'B2', name: 'Phòng vi sinh', code: 'QC-01', room: 'Micro Lab', isoClass: 'ISO 7' },
  ];
}
function seedGateways(): Gateway[] {
  const base = {
    enabled: true,
    online: true,
    lastSeenAt: nowIso(),
    createdAt: daysAgoIso(120),
  };
  return [
    { id: 'GW1', serial: 'M300-AF01', name: 'Gateway AF-01', zoneId: 'Z1', ...base },
    { id: 'GW2', serial: 'M300-CP02', name: 'Gateway CP-02', zoneId: 'Z2', ...base },
    { id: 'GW3', serial: 'M300-PK03', name: 'Gateway PK-03', zoneId: 'Z3', ...base },
    { id: 'GW4', serial: 'M300-QC01', name: 'Gateway QC-01', zoneId: 'Z4', ...base },
  ];
}

/** 4 thiết bị/gateway: 2 đếm hạt + 1 chênh áp + 1 nhiệt-ẩm. */
function gwDevices(
  gwId: string,
  zoneId: string,
  code: string,
  p: { p05: number; p50: number; temp: number; hum: number; ps: number },
  warn = false,
): DevRec[] {
  const created = daysAgoIso(118);
  const mk = (
    suffix: string,
    name: string,
    type: DevRec['type'],
    model: string,
    position: string,
    base: Baseline,
  ): DevRec => ({
    id: `${suffix}`,
    name,
    type,
    serialSensor: suffix.replace(/-/g, '_'),
    model,
    position,
    hidden: false,
    zoneId,
    gatewayId: gwId,
    createdAt: created,
    auto: false,
    base,
  });
  return [
    mk(`PTC-${code}-1`, `Đếm hạt ${code} #1`, 'particle_counter', 'Lighthouse Solair 3100', '30,38', {
      p05: p.p05,
      p50: p.p50,
      temp: p.temp,
      hum: p.hum,
    }),
    mk(`PTC-${code}-2`, `Đếm hạt ${code} #2`, 'particle_counter', 'Kanomax 3905', '66,48', {
      // Máy thứ 2 của PK-03 để VƯỢT NGƯỠNG (demo cảnh báo): 0.5µm warn + nhiệt độ cận trên.
      p05: warn ? 31_500 : p.p05 * 1.15,
      p50: warn ? 205 : p.p50 * 1.1,
      temp: warn ? 29.2 : p.temp + 0.4,
      hum: warn ? 56 : p.hum + 1,
    }),
    mk(`PS-${code}`, `Chênh áp ${code}`, 'pressure_sensor', 'Setra 264', '20,72', { ps: p.ps }),
    mk(`TH-${code}`, `Nhiệt-ẩm ${code}`, 'th_sensor', 'Vaisala HMP110', '80,26', {
      temp: p.temp,
      hum: p.hum,
    }),
  ];
}
function seedDevices(): DevRec[] {
  return [
    ...gwDevices('GW1', 'Z1', 'AF01', { p05: 800, p50: 4, temp: 22.2, hum: 49, ps: 16 }),
    ...gwDevices('GW2', 'Z2', 'CP02', { p05: 12_000, p50: 60, temp: 23.1, hum: 52, ps: 13 }),
    ...gwDevices('GW3', 'Z3', 'PK03', { p05: 22_000, p50: 150, temp: 24.0, hum: 55, ps: 11 }, true),
    ...gwDevices('GW4', 'Z4', 'QC01', { p05: 11_000, p50: 52, temp: 22.8, hum: 50, ps: 15 }),
  ];
}

/** Ngưỡng mặc định (placeholder) áp cho mọi khu vực — khớp lib/thresholds. */
function seedThresholds(zones: ZoneRec[]): ZoneThreshold[] {
  const rows: ZoneThreshold[] = [];
  const at = daysAgoIso(30);
  for (const z of zones) {
    const put = (
      metric: string,
      warnLow: number | null,
      warnHigh: number | null,
      limitLow: number | null,
      limitHigh: number | null,
    ) =>
      rows.push({
        zoneId: z.id,
        zoneName: z.name,
        metric,
        warnLow,
        warnHigh,
        limitLow,
        limitHigh,
        sourceClass: z.isoClass,
        updatedAt: at,
      });
    put('p05', null, 30_000, null, 35_200);
    put('p50', null, 250, null, 293);
    put('temperature', 22, 28, 20, 30);
    put('humidity', 42, 58, 40, 60);
    put('static_pressure', 8, null, 5, null);
  }
  return rows;
}

function seedRoles(): Role[] {
  const at = daysAgoIso(120);
  const upd = daysAgoIso(10);
  return [
    { id: 1, code: 'SUPER_ADMIN', name: 'Quản trị hệ thống', description: 'Toàn quyền', permissions: ALL_PERMS, isActive: true, createdAt: at, updatedAt: upd },
    { id: 2, code: 'VIEWER', name: 'Khách xem', description: 'Chỉ xem giám sát', permissions: VIEWER_PERMS, isActive: true, createdAt: at, updatedAt: upd },
    { id: 3, code: 'OPERATOR', name: 'Vận hành', description: 'Xem + xác nhận cảnh báo', permissions: ['overview.view', 'gateway.view', 'particle.view', 'pressure.view', 'th.view', 'alert.view', 'alert.ack'], isActive: true, createdAt: at, updatedAt: upd },
    { id: 4, code: 'QA', name: 'Đảm bảo chất lượng', description: 'Xem + xuất báo cáo', permissions: ['overview.view', 'gateway.view', 'particle.view', 'alert.view', 'report.view', 'report.export'], isActive: true, createdAt: at, updatedAt: upd },
  ];
}
function seedUsers(): AdminUser[] {
  const at = daysAgoIso(120);
  const upd = daysAgoIso(5);
  return [
    { id: 1, username: 'admin', fullName: 'Quản trị viên BCT', email: 'admin@bct.com.vn', phone: '0900000001', role: { id: 1, code: 'SUPER_ADMIN', name: 'Quản trị hệ thống' }, scopeType: null, scopeId: null, deviceIds: [], isActive: true, createdAt: at, updatedAt: upd },
    { id: 2, username: 'khach', fullName: 'Khách tham quan', email: null, phone: null, role: { id: 2, code: 'VIEWER', name: 'Khách xem' }, scopeType: null, scopeId: null, deviceIds: [], isActive: true, createdAt: at, updatedAt: upd },
    { id: 3, username: 'vanhanh', fullName: 'KTV Vận hành', email: 'op@bct.com.vn', phone: '0900000003', role: { id: 3, code: 'OPERATOR', name: 'Vận hành' }, scopeType: 'branch', scopeId: 'B1', deviceIds: [], isActive: true, createdAt: at, updatedAt: upd },
    { id: 4, username: 'qa', fullName: 'Chuyên viên QA', email: 'qa@bct.com.vn', phone: null, role: { id: 4, code: 'QA', name: 'Đảm bảo chất lượng' }, scopeType: null, scopeId: null, deviceIds: [], isActive: true, createdAt: at, updatedAt: upd },
  ];
}

// ===================== Trạng thái thế giới (singleton mutable) =====================
function build(): DemoWorld {
  const zones = seedZones();
  return {
    factories: seedFactories(),
    branches: seedBranches(),
    zones,
    gateways: seedGateways(),
    devices: seedDevices(),
    thresholds: seedThresholds(zones),
    roles: seedRoles(),
    users: seedUsers(),
    floorPlans: {},
    seq: 1000,
  };
}
export const world: DemoWorld = build();

/** Bộ đếm ID tăng dần (không dùng Math.random để dễ suy đoán). */
export const nextId = (prefix: string): string => `${prefix}-${++world.seq}`;

// ===================== Truy vấn / chiếu ra kiểu API =====================
export function findGateway(idOrSerial: string): Gateway | undefined {
  return world.gateways.find(
    (g) => g.id === idOrSerial || g.serial === idOrSerial,
  );
}
export function zoneName(zoneId: string | null): string | null {
  if (!zoneId) return null;
  return world.zones.find((z) => z.id === zoneId)?.name ?? zoneId;
}
export function devicesOfGateway(gwId: string): DevRec[] {
  return world.devices.filter((d) => d.gatewayId === gwId);
}
export const particleDevRecs = (): DevRec[] =>
  world.devices.filter((d) => d.type === 'particle_counter');
export const pressureDevRecs = (): DevRec[] =>
  world.devices.filter((d) => d.type === 'pressure_sensor');
export const thDevRecs = (): DevRec[] =>
  world.devices.filter((d) => d.type === 'th_sensor');

/** GET /gateways/:id/devices */
export function toGatewayDevice(d: DevRec): GatewayDevice {
  return {
    id: d.id,
    name: d.name,
    type: d.type,
    serialSensor: d.serialSensor,
    model: d.model,
    position: d.position,
    hidden: d.hidden,
    zoneId: d.zoneId,
  };
}
/** GET /devices (dashboard 1K — chỉ máy đếm hạt). */
export function toParticleDevice(d: DevRec): Device {
  return {
    id: d.id,
    name: d.name,
    room: zoneName(d.zoneId),
    position: d.position,
    type: d.type,
    zoneId: d.zoneId,
  };
}
/** GET /admin/devices (mọi loại, kèm cờ ẩn/auto). */
export function toAdminDevice(d: DevRec): AdminDevice {
  return {
    id: d.id,
    name: d.name,
    room: zoneName(d.zoneId),
    position: d.position,
    type: d.type,
    zoneId: d.zoneId,
    hidden: d.hidden,
    auto: d.auto,
    createdAt: d.createdAt,
  };
}

/** GET /admin/org/tree — dựng cây từ factories/branches/zones + đếm thiết bị. */
export function orgTree(): OrgFactory[] {
  return world.factories.map((f) => ({
    id: f.id,
    name: f.name,
    address: f.address,
    branches: world.branches
      .filter((b) => b.factoryId === f.id)
      .map((b) => ({
        id: b.id,
        factoryId: b.factoryId,
        name: b.name,
        address: b.address,
        zones: world.zones
          .filter((z) => z.branchId === b.id)
          .map((z): OrgZone => {
            const devs = world.devices.filter((d) => d.zoneId === z.id);
            return {
              id: z.id,
              branchId: z.branchId,
              name: z.name,
              code: z.code,
              room: z.room,
              isoClass: z.isoClass,
              deviceCount: devs.length,
              devices: devs.map((d) => ({ id: d.id, name: d.name, type: d.type })),
            };
          }),
      })),
  }));
}

/** GET /gateways/:id/thresholds — chuyển ZoneThreshold của khu vực gateway → ThresholdMap. */
export function gatewayThresholdMap(gwId: string): ThresholdMap {
  const gw = findGateway(gwId);
  if (!gw?.zoneId) return {};
  const map: ThresholdMap = {};
  for (const t of world.thresholds.filter((r) => r.zoneId === gw.zoneId)) {
    map[t.metric] = {
      warnLow: t.warnLow,
      warnHigh: t.warnHigh,
      limitLow: t.limitLow,
      limitHigh: t.limitHigh,
    };
  }
  return map;
}

/** GET /users/assignable-devices — gom thiết bị theo gateway. */
export function assignableDevices(): AssignableDeviceGroup[] {
  return world.gateways.map((g) => ({
    gatewaySerial: g.serial,
    gatewayId: g.id,
    gatewayName: g.name,
    devices: devicesOfGateway(g.id).map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
    })),
  }));
}

/** Danh mục loại thiết bị (GET /gateways/device-types). */
export function deviceTypes(): DeviceTypeDef[] {
  const mk = (
    typeCode: string,
    label: string,
    pattern: string,
    table: string,
    event: string,
    feature: string,
    metrics: { key: string; label: string; unit?: string }[],
  ): DeviceTypeDef => ({
    typeCode,
    label,
    kind: 'sensor',
    sensorCodePattern: pattern,
    storageTable: table,
    broadcastEvent: event,
    dashboardFeature: feature,
    metrics,
  });
  return [
    mk('particle_counter', 'Máy đếm hạt', '^PTC[-_]', 'readings', 'reading', 'particle', [
      { key: 'p03', label: '0.3 µm', unit: 'hạt/m³' },
      { key: 'p05', label: '0.5 µm', unit: 'hạt/m³' },
      { key: 'p10', label: '1.0 µm', unit: 'hạt/m³' },
      { key: 'p50', label: '5.0 µm', unit: 'hạt/m³' },
      { key: 'p100', label: '10.0 µm', unit: 'hạt/m³' },
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C' },
      { key: 'humidity', label: 'Độ ẩm', unit: '%' },
    ]),
    mk('pressure_sensor', 'Cảm biến chênh áp', '^PS[-_]', 'pressure_readings', 'pressure:reading', 'pressure', [
      { key: 'ps', label: 'Chênh áp', unit: 'Pa' },
    ]),
    mk('th_sensor', 'Cảm biến nhiệt-ẩm', '^T[-_]?H[-_]', 'th_readings', 'th:reading', 'th', [
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C' },
      { key: 'humidity', label: 'Độ ẩm', unit: '%' },
    ]),
  ];
}

/** Hồ sơ /auth/me theo vai phiên demo. */
export function meProfile(username: string, role: DemoRole): AuthProfile {
  const admin = role === 'admin';
  return {
    id: admin ? 1 : 2,
    username,
    fullName: admin ? 'Quản trị viên BCT' : 'Khách tham quan',
    email: admin ? 'admin@bct.com.vn' : null,
    phone: null,
    role: admin
      ? { code: 'SUPER_ADMIN', name: 'Quản trị hệ thống' }
      : { code: 'VIEWER', name: 'Khách xem' },
    permissions: admin ? ALL_PERMS : VIEWER_PERMS,
    scopeType: null,
    scopeId: null,
  };
}
