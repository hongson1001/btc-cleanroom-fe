/**
 * Danh mục tham số ngưỡng theo khu vực (đồng bộ whitelist BE ThresholdService).
 * Mô hình NGƯỠNG khách chốt (2026-06-30):
 * - 'upper' (hạt bụi + chênh áp): CHỈ 1 ô "Giới hạn vượt ngưỡng" (cận trên = limit_high).
 *   Vượt → cảnh báo + còi + FFU mãn tốc. FFU vẫn chạy đủ 3 cấp (Điều 2.1): engine tự suy
 *   cấp Vừa khi đạt ~80% giới hạn (cấu hình FFU_WARN_BAND_PCT ở BE).
 * - 'range' (tốc gió/nhiệt độ/độ ẩm): 2 ô — cận dưới & cận trên (limit_low/limit_high);
 *   ra ngoài dải → cảnh báo.
 * `hint` = gợi ý số tham chiếu (PLACEHOLDER — chốt theo ISO 14644/GMP của phòng).
 */
export type ThKind = 'upper' | 'range';

export interface ThMetricDef {
  key: string;
  label: string;
  unit: string;
  kind: ThKind;
  hint?: string;
}

export const TH_METRICS: ThMetricDef[] = [
  // Hạt bụi: KHÔNG để hint tĩnh (số ISO đổi theo class) — dùng nút "Điền theo chuẩn ISO" thay thế.
  { key: 'p03', label: 'Hạt 0.3 µm', unit: 'hạt/m³', kind: 'upper' },
  { key: 'p05', label: 'Hạt 0.5 µm', unit: 'hạt/m³', kind: 'upper' },
  { key: 'p10', label: 'Hạt 1.0 µm', unit: 'hạt/m³', kind: 'upper' },
  { key: 'p50', label: 'Hạt 5.0 µm', unit: 'hạt/m³', kind: 'upper' },
  { key: 'p100', label: 'Hạt 10 µm', unit: 'hạt/m³', kind: 'upper' },
  {
    key: 'wind_speed',
    label: 'Tốc độ gió',
    unit: 'm/s',
    kind: 'range',
    hint: 'TC: 0.35 – 0.55',
  },
  // Chênh áp = DẢI 2 phía: phòng DƯƠNG ÁP đặt cận DƯỚI (kêu khi áp TỤT); cũng có thể đặt cận trên.
  {
    key: 'static_pressure',
    label: 'Chênh áp',
    unit: 'Pa',
    kind: 'range',
    hint: 'phòng dương áp: đặt cận DƯỚI',
  },
  {
    key: 'temperature',
    label: 'Nhiệt độ',
    unit: '°C',
    kind: 'range',
    hint: 'TC: 20 – 30',
  },
  {
    key: 'humidity',
    label: 'Độ ẩm',
    unit: '%',
    kind: 'range',
    hint: 'TC: 40 – 60',
  },
];
