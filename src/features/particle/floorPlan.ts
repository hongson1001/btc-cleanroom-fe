/**
 * Sơ đồ vị trí đo (mặt bằng phòng sạch) — DỰNG TẠM theo ảnh khách gửi (2026-06-25).
 * Toạ độ tính theo % của khung tỉ lệ ~960×490. `id` = SERIAL cảm biến (S:xxxx) =
 * device id để tra trạng thái realtime; khi cảm biến thật đẩy MQTT đúng id này → sáng.
 * LƯU Ý: Vị trí là tương đối/ước lượng theo ảnh — tinh chỉnh khi có bản vẽ CAD chính xác.
 */

export interface FloorRoom {
  label: string;
  x: number; // % left
  y: number; // % top
  w: number; // % width
  h: number; // % height
  /** phòng chính (nền lớn) để vẽ nhạt hơn các phòng phụ */
  main?: boolean;
}

export interface FloorSensor {
  id: string; // serial (vd '40342375') = device id để tra averages
  trh: string; // nhãn cục bộ trong phòng (vd 'TRH1')
  x: number; // % left (tâm marker)
  y: number; // % top
}

/** Các phòng (khung viền + nhãn). */
export const FLOOR_ROOMS: FloorRoom[] = [
  { label: 'Cleanroom', x: 12, y: 19, w: 75, h: 76, main: true },
  { label: 'Material Room', x: 1, y: 24, w: 11, h: 27 },
  { label: 'Material transfer / LPM&TMP QA Room', x: 31, y: 3, w: 40, h: 15 },
  { label: 'Sanitary Tool Room', x: 87, y: 24, w: 12, h: 22 },
  { label: '2nd Gowning Room', x: 87, y: 64, w: 12, h: 31 },
];

/** 19 cảm biến TRH theo ảnh — nhóm theo phòng. */
export const FLOOR_SENSORS: FloorSensor[] = [
  // Băng trên (Material transfer / LPM&TMP QA Room)
  { id: '40342148', trh: 'TRH1', x: 39, y: 11 },
  { id: '40342159', trh: 'TRH1', x: 53, y: 11 },
  { id: '40342415', trh: 'TRH2', x: 64, y: 11 },

  // Cleanroom — hàng A
  { id: '40342375', trh: 'TRH1', x: 23, y: 34 },
  { id: '40323642', trh: 'TRH2', x: 38, y: 34 },
  { id: '40342466', trh: 'TRH3', x: 57, y: 34 },
  { id: '40342445', trh: 'TRH4', x: 75, y: 34 },

  // Cleanroom — hàng B
  { id: '40323647', trh: 'TRH9', x: 21, y: 57 },
  { id: '40323645', trh: 'TRH8', x: 35, y: 57 },
  { id: '40342386', trh: 'TRH7', x: 49, y: 57 },
  { id: '40342459', trh: 'TRH6', x: 63, y: 57 },
  { id: '40342390', trh: 'TRH5', x: 78, y: 57 },

  // Cleanroom — hàng C
  { id: '40323639', trh: 'TRH10', x: 23, y: 82 },
  { id: '40323663', trh: 'TRH11', x: 40, y: 82 },
  { id: '40322113', trh: 'TRH12', x: 58, y: 82 },
  { id: '40342403', trh: 'TRH13', x: 76, y: 82 },

  // Phòng phụ
  { id: '40322045', trh: 'TRH1', x: 6, y: 42 }, // Material Room
  { id: '40342073', trh: 'TRH1', x: 92, y: 34 }, // Sanitary Tool Room
  { id: '40323640', trh: 'TRH1', x: 92, y: 80 }, // 2nd Gowning Room
];
