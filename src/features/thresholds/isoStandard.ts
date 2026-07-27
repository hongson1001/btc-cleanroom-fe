/**
 * Chuẩn ISO 14644-1 — giới hạn NỒNG ĐỘ hạt tối đa theo class phòng sạch (hạt/m³, TÍCH LUỸ ≥ cỡ).
 * Dùng để "Điền theo chuẩn" trong ThresholdEditor (khách khỏi gõ tay sai như trước).
 *
 * Nguồn: ISO 14644-1:2015, Bảng 1. Công thức: Cn = 10^N × (0.1/D)^2.08 (D: µm, Cn: hạt/m³),
 * làm tròn theo giá trị công bố. Bảng dưới là số CÔNG BỐ (nguồn chuẩn để hiển thị cho khách);
 * hàm `isoConcentration` tái tạo công thức để test đối chiếu (bảng ≈ công thức, sai số < 1%).
 *
 * LƯU Ý:
 * - 0.3µm chỉ định nghĩa tới ISO 6 (ISO 7/8 không có → để trống).
 * - 10µm (p100) KHÔNG thuộc bảng phân loại ISO 14644 → không tự điền (cảnh báo phụ tuỳ phòng).
 * - Giá trị theo /m³, TÍCH LUỸ (≥ cỡ). Phải khớp đơn vị + kiểu đếm của máy trước khi dùng.
 */

/** Giới hạn theo cỡ hạt (map metric readings → giá trị chuẩn); thiếu = class không định nghĩa cỡ đó. */
export interface IsoLimits {
  p03?: number;
  p05?: number;
  p10?: number;
  p50?: number;
}

/** Các cỡ hạt (metric) áp chuẩn ISO + đường kính µm tương ứng (10µm không có trong ISO). */
export const ISO_PARTICLE_SIZES: { metric: keyof IsoLimits; d: number }[] = [
  { metric: 'p03', d: 0.3 },
  { metric: 'p05', d: 0.5 },
  { metric: 'p10', d: 1.0 },
  { metric: 'p50', d: 5.0 },
];

/** Bảng CÔNG BỐ ISO 14644-1:2015 (hạt/m³, tích luỹ) cho các class dùng phổ biến khi giám sát. */
export const ISO_14644_LIMITS: Record<string, IsoLimits> = {
  '4': { p03: 1020, p05: 352, p10: 83 },
  '5': { p03: 10200, p05: 3520, p10: 832, p50: 29 },
  '6': { p03: 102000, p05: 35200, p10: 8320, p50: 293 },
  '7': { p05: 352000, p10: 83200, p50: 2930 },
  '8': { p05: 3520000, p10: 832000, p50: 29300 },
};

/** Các class cho bộ chọn "Điền theo chuẩn" (nhãn hiển thị + giá trị chuẩn hoá). */
export const ISO_CLASS_OPTIONS = Object.keys(ISO_14644_LIMITS).map((c) => ({
  value: c,
  label: `ISO ${c}`,
}));

/**
 * Chuẩn hoá đầu vào class → chữ số '4'..'9' (hoặc null nếu không nhận ra).
 * Chấp nhận: "ISO 5", "iso5", "5", "Class 5", "ISO Class 7", "Grade …"→ chỉ lấy số ISO nếu có.
 */
export function normalizeIsoClass(input?: string | null): string | null {
  if (input == null) return null;
  const m = String(input).match(/\b(?:iso\s*)?(?:class\s*)?([4-9])\b/i);
  return m ? m[1] : null;
}

/** Giới hạn chuẩn cho 1 class (đầu vào linh hoạt); null nếu class không có trong bảng. */
export function isoLimitsFor(input?: string | null): IsoLimits | null {
  const c = normalizeIsoClass(input);
  return c && ISO_14644_LIMITS[c] ? ISO_14644_LIMITS[c] : null;
}

/** Công thức ISO 14644-1: Cn = 10^N × (0.1/D)^2.08 (để test đối chiếu với bảng công bố). */
export function isoConcentration(n: number, dMicron: number): number {
  return Math.pow(10, n) * Math.pow(0.1 / dMicron, 2.08);
}

/** 1 dòng nháp điền sẵn cho editor: cận trên (chuỗi) + lớp sạch nguồn. */
export interface IsoFillRow {
  metric: string;
  high: string;
  sourceClass: string;
}

/**
 * Dựng dữ liệu "Điền theo chuẩn" cho 4 cỡ hạt của 1 class (đúng thứ tự ISO_PARTICLE_SIZES).
 * Cỡ mà class KHÔNG định nghĩa (vd 0.3µm ở ISO 7/8) → dòng RỖNG (high='' + sourceClass='')
 * để khi lưu sẽ XOÁ ngưỡng đó thay vì tạo dòng ngưỡng trống. null nếu class không hợp lệ.
 */
export function buildIsoFillRows(input?: string | null): IsoFillRow[] | null {
  const cls = normalizeIsoClass(input);
  const limits = cls ? ISO_14644_LIMITS[cls] : null;
  if (!cls || !limits) return null;
  return ISO_PARTICLE_SIZES.map(({ metric }) => {
    const val = limits[metric];
    return val != null
      ? { metric, high: String(val), sourceClass: `ISO ${cls}` }
      : { metric, high: '', sourceClass: '' };
  });
}
