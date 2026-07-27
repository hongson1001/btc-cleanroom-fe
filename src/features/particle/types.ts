/** Kiểu dữ liệu domain của dashboard 1K (hạt bụi). */

export interface Device {
  id: string;
  name: string;
  room: string | null;
  position: string | null;
  type: string;
  zoneId: string | null;
}

export interface Reading {
  deviceId: string;
  time: string;
  p03: number | null;
  p05: number | null; // 0.5 µm
  p10: number | null; // 1.0 µm
  p50: number | null; // 5.0 µm (dashboard 1K gốc)
  p100: number | null; // 10 µm (bin thứ 5 gateway M300)
  temperature: number | null; // °C
  humidity: number | null; // %
}

export interface HistoryPoint {
  time: string;
  p03: number | null;
  p05: number | null;
  p10: number | null;
  p50: number | null;
  p100: number | null;
  temperature: number | null;
  humidity: number | null;
}

/** Trung bình N phút gần nhất của một máy (kèm số mẫu). */
export interface AverageReading extends Reading {
  samples: number;
}

/** Trung bình theo ngày (lịch tháng) của một máy. */
export interface DailyReading {
  day: string; // 'YYYY-MM-DD' (giờ VN)
  p03: number | null;
  p03Max: number | null;
  p05: number | null;
  p10: number | null;
  p50: number | null; // 5.0 µm
  p100: number | null; // 10 µm
  samples: number;
}
