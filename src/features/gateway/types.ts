/**
 * Kiểu dữ liệu cho tính năng GATEWAY (gateway-centric).
 * Soi gương DTO/entity backend (gateway.controller.ts + device-type-catalog.ts).
 */

/** Gateway (M300-ETH) — list trả kèm cờ `online` (derive ở BE). */
export interface Gateway {
  id: string;
  /** SERIAL_GATEWAY (định danh phần cứng, UNIQUE). */
  serial: string;
  name: string;
  /** Khu vực gateway thuộc về — null = chưa gán. */
  zoneId: string | null;
  /** Nút Nguồn = TẮT GIÁM SÁT phần mềm. */
  enabled: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  /** Cờ online suy ra ở BE (last_seen trong TTL + đang bật). */
  online: boolean;
}

/** 1 chỉ số của loại thiết bị (FE vẽ panel thích ứng — Lớp 3). */
export interface MetricDef {
  key: string;
  label: string;
  unit?: string;
}

/** Danh mục loại thiết bị (nguồn chuẩn ở BE, FE lấy qua API). */
export interface DeviceTypeDef {
  /** Mã loại lưu ở devices.type (vd particle_counter). */
  typeCode: string;
  label: string;
  kind: 'sensor' | 'control';
  /** Regex (dạng chuỗi `source`) khớp SENSOR_CODE trong batch. */
  sensorCodePattern: string;
  storageTable: string;
  broadcastEvent: string;
  dashboardFeature: string;
  metrics: MetricDef[];
}

/** Serial cảm biến tự-dò từ batch của gateway (cho bộ chọn nhanh khi thêm thiết bị). */
export interface DetectedSerial {
  serialSensor: string;
  sensorCode: string | null;
  /** Epoch ms thấy gần nhất. */
  lastSeen: number;
}

/** Tổng hợp 1 gateway: số thiết bị / online / cảnh báo. */
export interface GatewaySummary {
  deviceCount: number;
  onlineCount: number;
  alarmCount: number;
}

/**
 * Payload realtime `device:state` cho gateway (BE phát khi bật/tắt Nguồn).
 * Dùng để cập nhật badge online + "mất kết nối" ngay không cần refetch.
 */
export interface GatewayStateEvent {
  kind: string;
  id: string;
  serial: string;
  zoneId: string | null;
  enabled: boolean;
  online: boolean;
}

/**
 * Thiết bị thuộc 1 gateway (GET /gateways/:id/devices) — cho dashboard thích ứng + sơ đồ.
 * Soi gương GatewayService.listDevices (BE).
 */
export interface GatewayDevice {
  id: string;
  name: string;
  /** Mã loại (particle_counter | pressure_sensor | th_sensor …). */
  type: string;
  serialSensor: string | null;
  model: string | null;
  /** Vị trí trên sơ đồ khu vực: "x,y" theo % — null = chưa đặt. */
  position: string | null;
  hidden: boolean;
  zoneId: string | null;
}

/** Reading mới nhất của 1 máy đếm hạt (5 bin + nhiệt-ẩm). Khoá theo devices.id. */
export interface ParticleLatest {
  deviceId: string;
  time: string;
  p03: number | null;
  p05: number | null;
  p10: number | null;
  p50: number | null;
  p100: number | null;
  temperature: number | null;
  humidity: number | null;
}

/** Reading mới nhất của 1 cảm biến chênh áp. */
export interface PressureLatest {
  deviceId: string;
  time: string;
  ps: number | null;
}

/** Reading mới nhất của 1 cảm biến nhiệt-ẩm. */
export interface ThLatest {
  deviceId: string;
  time: string;
  temperature: number | null;
  humidity: number | null;
}

/** 1 điểm xu hướng (trung bình hệ thống theo thời gian) — TrendChart cần `time`. */
export interface TrendPoint {
  time: string;
  /** Giá trị TB theo metric (p05/ps/temperature…); thiếu số liệu = null. */
  [key: string]: number | null | string;
}

/** 1 điểm lịch sử chênh áp (GET /api/pressure/readings/:id/history). */
export interface PressureHistoryPoint {
  time: string;
  ps: number | null;
}

/** 1 điểm lịch sử nhiệt-ẩm (GET /api/th/readings/:id/history). */
export interface ThHistoryPoint {
  time: string;
  temperature: number | null;
  humidity: number | null;
}
