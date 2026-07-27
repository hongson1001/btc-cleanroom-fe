/**
 * Sơ đồ DÂY CHUYỀN 1K — bám CHUẨN ảnh PPTX (Luxshare KJCT‑4F, 千级):
 * 4 lane (A trên → D dưới) × 12 cột = 48 cảm biến. Số máy mỗi ô = (45 + lane) − 4·col
 * (cột 0 = 45/46/47/48 ... cột 11 = 01/02/03/04). Map số NN → thiết bị "MIC-NN".
 * Khách thật có MIC‑09…12 (cột 9) + MIC‑29…32 (cột 4) → các ô đó sáng, còn lại offline.
 * Mỗi cột gắn 1 TRẠM công đoạn: TOP (cột 0–5, dải trên) chảy sang BOT (cột 6–11, dải dưới)
 * — đúng dòng quy trình chéo trên‑trái → dưới‑phải của ảnh gốc.
 */
export const LINE_COLS = 12;
export const LINE_LANES = 4;

export interface LineDot {
  num: number; // 1..48
  label: string; // "09#"
  deviceId: string; // "MIC-09"
  lane: number; // 0..3
  col: number; // 0..11
}

export const LINE_DOTS: LineDot[] = [];
for (let lane = 0; lane < LINE_LANES; lane++) {
  for (let col = 0; col < LINE_COLS; col++) {
    const num = 45 + lane - 4 * col;
    const pad = String(num).padStart(2, '0');
    LINE_DOTS.push({
      num,
      label: `${pad}#`,
      deviceId: `MIC-${pad}`,
      lane,
      col,
    });
  }
}

/** Toạ độ % của 1 ô theo cột/lane (chừa lề 2 bên + dải nhãn trên/dưới). */
export const dotX = (col: number) => 4 + col * (92 / (LINE_COLS - 1));
export const dotY = (lane: number) => 20 + lane * 18; // lane0=20 … lane3=74 (%)

export interface LineStation {
  label: string;
  x: number; // %
  y: number; // %
  band: 'top' | 'bot';
}

// Mỗi cột 1 trạm; TOP (cột 0–5) ở dải nhãn TRÊN, BOT (cột 6–11) ở dải nhãn DƯỚI.
const STATION_DEFS: { label: string; col: number; band: 'top' | 'bot' }[] = [
  { label: 'AVI', col: 0, band: 'top' },
  { label: 'TOP PSA PnP-4', col: 1, band: 'top' },
  { label: 'TOP PSA PnP-3', col: 2, band: 'top' },
  { label: 'TOP PSA PnP-2', col: 3, band: 'top' },
  { label: 'TOP PSA PnP-1', col: 4, band: 'top' },
  { label: 'Sensor liner remove & MVS', col: 5, band: 'top' },
  { label: 'BOT PSA PnP-4', col: 6, band: 'bot' },
  { label: 'BOT PSA PnP-3', col: 7, band: 'bot' },
  { label: 'BOT PSA PnP-2', col: 8, band: 'bot' },
  { label: 'BOT PSA PnP-1', col: 9, band: 'bot' },
  { label: 'PPG liner remove & MVS', col: 10, band: 'bot' },
  { label: 'PCBA loading (Bot)', col: 11, band: 'bot' },
];

/** Nhãn trạm — x khít cột (dotX), y theo dải trên (4%) / dưới (92%). */
export const LINE_STATIONS: LineStation[] = STATION_DEFS.map((s) => ({
  label: s.label,
  x: dotX(s.col),
  y: s.band === 'top' ? 4 : 92,
  band: s.band,
}));
