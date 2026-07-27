/** Ngưỡng theo khu vực — khớp REST /api/admin/thresholds (bảng zone_thresholds). */

export interface ZoneThreshold {
  zoneId: string;
  zoneName: string | null;
  metric: string;
  warnLow: number | null;
  warnHigh: number | null;
  limitLow: number | null;
  limitHigh: number | null;
  sourceClass: string | null;
  updatedAt: string;
}

/** Body PUT /admin/thresholds/:zoneId/:metric (bỏ trống = null). */
export interface UpsertThreshold {
  warnLow?: number | null;
  warnHigh?: number | null;
  limitLow?: number | null;
  limitHigh?: number | null;
  sourceClass?: string | null;
}

/** 1 dòng trong gói LƯU NHIỀU (kèm metric). */
export interface BulkThresholdItem extends UpsertThreshold {
  metric: string;
}

/** Body PUT /admin/thresholds/:zoneId — lưu tất cả ngưỡng 1 khu vực 1 lần. */
export interface BulkUpsertThresholds {
  items: BulkThresholdItem[];
}
