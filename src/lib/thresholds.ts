// Ngưỡng cảnh báo theo kích thước hạt (hạt/m³).
// LƯU Ý: Giá trị TẠM (placeholder) cho demo — cần chỉnh theo class phòng sạch thực tế
// (ISO 14644 / GMP) khi chốt với khách. Đặt CAO hơn dải vận hành bình thường để
// hoạt động ổn định = "ok" (xanh), chỉ vượt khi thực sự bất thường.
// Ngưỡng "trên" cho hạt bụi (hạt/m³) — vượt = xấu. Giá trị 0.5µm/5.0µm lấy theo dashboard
// 1K GỐC (千级): 0.5µm cảnh báo 30.000 / giới hạn 35.200; 5.0µm 250 / 293.
// LƯU Ý: p03/p10 giữ cho SPC (placeholder); chốt theo class phòng thật (ISO 14644/GMP) khi nghiệm thu.
export const THRESHOLDS = {
  p03: { warn: 600_000, danger: 1_000_000 },
  p05: { warn: 30_000, danger: 35_200 }, // 0.5 µm (số thật bản gốc)
  p10: { warn: 16_000, danger: 32_000 },
  p50: { warn: 250, danger: 293 }, // 5.0 µm (số thật bản gốc)
  p100: { warn: 60, danger: 100 }, // 10.0 µm (placeholder — chốt theo class phòng thật)
} as const;

export type Metric = keyof typeof THRESHOLDS;
export type Level = 'ok' | 'warn' | 'danger';

export function level(metric: Metric, v: number | null | undefined): Level {
  if (v == null) return 'ok';
  const t = THRESHOLDS[metric];
  if (v >= t.danger) return 'danger';
  if (v >= t.warn) return 'warn';
  return 'ok';
}

// Ngưỡng "dải" (2 phía) cho nhiệt độ/độ ẩm — ra ngoài dải = xấu. Số theo bản gốc:
// nhiệt độ đạt 22–28°C (giới hạn 20–30); độ ẩm đạt 42–58% (giới hạn 40–60).
export const RANGE_THRESHOLDS = {
  temperature: { okLow: 22, okHigh: 28, limitLow: 20, limitHigh: 30 },
  humidity: { okLow: 42, okHigh: 58, limitLow: 40, limitHigh: 60 },
} as const;

export type RangeMetric = keyof typeof RANGE_THRESHOLDS;

export function rangeLevel(
  metric: RangeMetric,
  v: number | null | undefined,
): Level {
  if (v == null) return 'ok';
  const t = RANGE_THRESHOLDS[metric];
  if (v < t.limitLow || v > t.limitHigh) return 'danger';
  if (v < t.okLow || v > t.okHigh) return 'warn';
  return 'ok';
}

// ===== Ngưỡng theo KHU VỰC (từ zone_thresholds BE) — nối tab Ngưỡng vào màu thẻ/donut =====
/** 1 metric ghi đè: bỏ trống field nào → field đó dùng mặc định (placeholder). */
export interface ThresholdOverride {
  warnLow?: number | null;
  warnHigh?: number | null;
  limitLow?: number | null;
  limitHigh?: number | null;
}
export type ThresholdMap = Record<string, ThresholdOverride>;

/**
 * Mức hạt (cận trên) — ưu tiên ngưỡng khu vực, thiếu thì dùng mặc định.
 * Mô hình khách: hạt CHỈ 1 ngưỡng (limit). Khu vực ĐÃ cấu hình mà không đặt cảnh báo riêng
 * → KHÔNG hiện vàng mặc định (warn rút về = limit): xanh dưới giới hạn / đỏ khi ≥ giới hạn.
 * Khu vực CHƯA cấu hình (ov rỗng) → vẫn dùng mặc định placeholder (xanh/vàng/đỏ) cho demo.
 */
export function levelWith(
  ov: ThresholdOverride | undefined,
  metric: Metric,
  v: number | null | undefined,
): Level {
  if (v == null) return 'ok';
  const d = THRESHOLDS[metric];
  const danger = ov?.limitHigh ?? d.danger;
  const warn = ov?.warnHigh ?? ov?.limitHigh ?? d.warn;
  if (danger != null && v >= danger) return 'danger';
  if (warn != null && v >= warn) return 'warn';
  return 'ok';
}

/** Mức dải 2 phía (nhiệt/ẩm) — ưu tiên ngưỡng khu vực, thiếu thì dùng mặc định. */
export function rangeLevelWith(
  ov: ThresholdOverride | undefined,
  metric: RangeMetric,
  v: number | null | undefined,
): Level {
  if (v == null) return 'ok';
  const d = RANGE_THRESHOLDS[metric];
  const limitLow = ov?.limitLow ?? d.limitLow;
  const limitHigh = ov?.limitHigh ?? d.limitHigh;
  // Khu vực đã đặt giới hạn nhưng không đặt cảnh báo riêng → không hiện vàng mặc định
  // (vùng cảnh báo rút về đúng giới hạn): xanh trong dải / đỏ ngoài dải.
  const okLow = ov?.warnLow ?? ov?.limitLow ?? d.okLow;
  const okHigh = ov?.warnHigh ?? ov?.limitHigh ?? d.okHigh;
  if (
    (limitLow != null && v < limitLow) ||
    (limitHigh != null && v > limitHigh)
  )
    return 'danger';
  if ((okLow != null && v < okLow) || (okHigh != null && v > okHigh))
    return 'warn';
  return 'ok';
}

/**
 * Mức chênh áp theo ngưỡng khu vực (DẢI 2 phía, override-only — KHÔNG default vì đơn vị
 * Pa/mmH₂O chưa khách chốt): ĐỎ khi ra ngoài [limit_low, limit_high] — đặt cận nào thì xét
 * cận đó (phòng DƯƠNG ÁP thường đặt cận DƯỚI để kêu khi áp TỤT). VÀNG theo warn_low/warn_high
 * nếu có. Chưa cấu hình → 'ok' (trung tính). Chỉ đặt cận trên → hành xử y như "cận trên" cũ.
 */
export function pressureRangeOverride(
  ov: ThresholdOverride | undefined,
  v: number | null | undefined,
): Level {
  if (v == null || !ov) return 'ok';
  if (
    (ov.limitLow != null && v < ov.limitLow) ||
    (ov.limitHigh != null && v > ov.limitHigh)
  )
    return 'danger';
  if (
    (ov.warnLow != null && v < ov.warnLow) ||
    (ov.warnHigh != null && v > ov.warnHigh)
  )
    return 'warn';
  return 'ok';
}

/** Bộ tô mức GẮN SẴN ngưỡng khu vực — truyền vào thẻ/donut để màu KHỚP tab Ngưỡng. */
export interface Leveler {
  level: (metric: Metric, v: number | null | undefined) => Level;
  rangeLevel: (metric: RangeMetric, v: number | null | undefined) => Level;
  /** Mức chênh áp theo ngưỡng khu vực (dải 2 phía, override-only). */
  pressureLevel: (v: number | null | undefined) => Level;
  /**
   * metric này CÓ được xét ngưỡng không. `false` = khu vực ĐÃ cấu hình ngưỡng nhưng
   * metric này CHƯA đặt → UI nên tô TRUNG TÍNH (không đỏ/xanh) thay vì bám placeholder.
   * Khu vực chưa cấu hình gì (leveler mặc định) → luôn `true` (giữ màu placeholder cho demo).
   */
  configured: (metric: string) => boolean;
}
export function makeLeveler(map?: ThresholdMap | null): Leveler {
  const zoneConfigured = !!map && Object.keys(map).length > 0;
  return {
    level: (metric, v) => levelWith(map?.[metric], metric, v),
    rangeLevel: (metric, v) => rangeLevelWith(map?.[metric], metric, v),
    pressureLevel: (v) => pressureRangeOverride(map?.['static_pressure'], v),
    configured: (metric) => !zoneConfigured || !!map?.[metric],
  };
}
/** Bộ tô mức MẶC ĐỊNH (placeholder) — cho trang/khu vực chưa cấu hình ngưỡng. */
export const defaultLeveler: Leveler = makeLeveler();

export const LEVEL_TEXT: Record<Level, string> = {
  ok: 'text-ok',
  warn: 'text-warn',
  danger: 'text-danger',
};

export const LEVEL_DOT: Record<Level, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
};

export type DeviceState = 'online' | 'alert' | 'offline';

/**
 * Trạng thái 1 máy theo số liệu TB — DÙNG CHUNG cho donut tổng quan + badge thẻ/lịch
 * để chúng LUÔN khớp nhau:
 * - offline: không có số liệu, HOẶC số liệu ĐÃ CŨ (máy ngừng gửi quá ONLINE_WINDOW_MS) —
 *   đồng bộ với dashboard gateway (tránh máy ngừng gửi vài phút vẫn báo Online vì còn TB N phút).
 * - alert: số liệu còn tươi nhưng ≥1 kích thước hạt vượt ngưỡng (warn/danger).
 * - online: số liệu còn tươi và mọi kích thước đều trong ngưỡng (ok).
 */
export function deviceState(
  avg:
    | {
        p05: number | null;
        p50?: number | null;
        temperature?: number | null;
        humidity?: number | null;
        /** mốc reading mới nhất (max(time)) — để xét độ tươi. */
        time?: string | null;
      }
    | null
    | undefined,
  now: number = Date.now(),
): DeviceState {
  if (!avg) return 'offline';
  // Số liệu cũ (máy ngừng gửi) → ngoại tuyến, dù TB cửa sổ N phút vẫn còn giá trị.
  if (avg.time !== undefined && !isOnline(avg.time, now)) return 'offline';
  // Bám dashboard gốc: đánh giá theo 0.5µm + 5.0µm + nhiệt độ + độ ẩm.
  const over =
    level('p05', avg.p05) !== 'ok' ||
    level('p50', avg.p50) !== 'ok' ||
    rangeLevel('temperature', avg.temperature) !== 'ok' ||
    rangeLevel('humidity', avg.humidity) !== 'ok';
  return over ? 'alert' : 'online';
}

// Một thiết bị coi là "online" nếu có số liệu trong khoảng này.
export const ONLINE_WINDOW_MS = 15_000;

/** Thiết bị online nếu có số liệu trong ONLINE_WINDOW_MS gần đây. */
export function isOnline(
  time: string | null | undefined,
  now: number,
): boolean {
  if (!time) return false;
  return now - new Date(time).getTime() < ONLINE_WINDOW_MS;
}
