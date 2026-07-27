/**
 * Tính VỊ TRÍ mô phỏng của FFU + cảm biến trên mặt bằng phòng sạch (toạ độ %).
 * Khách chốt 2026-07-02: "không nhất thiết giống CAD, chỉ cần MÔ PHỎNG vị trí" → tự xếp lưới:
 * FFU dàn thành lưới đều; cảm biến rải ở các khe giữa hàng FFU (so le cột để đỡ chồng).
 * Hàm THUẦN (dễ test), toạ độ là % của khung — component chỉ việc đặt absolute theo x/y.
 */

export interface PlacedNode {
  id: string;
  x: number; // % left (tâm)
  y: number; // % top (tâm)
}

export interface CleanroomLayout {
  ffus: PlacedNode[];
  sensors: PlacedNode[];
  cols: number;
  rows: number;
}

export interface LayoutOpts {
  cols?: number; // ép số cột FFU (mặc định tự chọn theo số lượng)
  marginX?: number; // lề trái/phải (%)
  top?: number; // mép trên vùng lưới (%)
  bottom?: number; // mép dưới vùng lưới (%)
}

/** Chọn số cột cho lưới FFU sao cho phòng rộng ngang (rows ≈ cols/2.5). */
export function pickCols(n: number): number {
  if (n <= 1) return 1;
  return Math.min(n, Math.max(2, Math.min(12, Math.ceil(Math.sqrt(n * 2.5)))));
}

/**
 * Xếp 1 tập thiết bị CÙNG LOẠI thành LƯỚI ĐỀU, canh giữa trong khung (toạ độ %) — bám "mẫu"
 * sơ đồ khách gửi (lưới đều + phòng). Dùng cho fallback vị trí khi máy CHƯA được kéo-đặt, ở CẢ
 * bản Xem 3D (GatewayFloorPlan3D) lẫn editor (GatewayFloorPlan) để 2 chế độ khớp nhau.
 * GIỮ NGUYÊN thứ tự `ids` đầu vào (caller đã sắp 1→N tự nhiên) → ô trên sơ đồ cũng 1→N.
 */
export function gridLayout(ids: string[], opts: LayoutOpts = {}): PlacedNode[] {
  const marginX = opts.marginX ?? 7;
  const top = opts.top ?? 15;
  const bottom = opts.bottom ?? 76;
  const gridW = 100 - 2 * marginX;
  const gridH = bottom - top;
  const cols = Math.max(1, opts.cols ?? pickCols(ids.length));
  const rows = Math.max(1, Math.ceil(ids.length / cols));
  return ids.map((id, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      id,
      x: marginX + ((c + 0.5) / cols) * gridW,
      y: top + ((r + 0.5) / rows) * gridH,
    };
  });
}

export function computeCleanroomLayout(
  ffuIds: string[],
  sensorIds: string[],
  opts: LayoutOpts = {},
): CleanroomLayout {
  const marginX = opts.marginX ?? 7;
  const top = opts.top ?? 15;
  const bottom = opts.bottom ?? 76;
  const gridW = 100 - 2 * marginX;
  const gridH = bottom - top;

  // Sắp xếp id để vị trí ỔN ĐỊNH (không nhảy khi realtime cập nhật danh sách).
  const ffuSorted = [...ffuIds].sort();
  const cols = Math.max(1, opts.cols ?? pickCols(ffuSorted.length));
  const rows = Math.max(1, Math.ceil(ffuSorted.length / cols));

  const ffus: PlacedNode[] = ffuSorted.map((id, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      id,
      x: marginX + ((c + 0.5) / cols) * gridW,
      y: top + ((r + 0.5) / rows) * gridH,
    };
  });

  // Cảm biến: lưới riêng, đặt ở khe GIỮA các hàng FFU + so le cột (giữa các cột FFU).
  const sSorted = [...sensorIds].sort();
  const m = sSorted.length;
  const sCols = Math.max(1, Math.min(m || 1, cols));
  const sRows = Math.max(1, Math.ceil(m / sCols));
  const sensors: PlacedNode[] = sSorted.map((id, j) => {
    const c = j % sCols;
    const r = Math.floor(j / sCols);
    // DỜI NỬA Ô so với lưới FFU ở CẢ 2 trục (so le cột + rơi vào khe hàng) rồi KẸP trong khung
    // → không bao giờ trùng khít toạ độ FFU (kể cả khi 1 hàng / cột giữa), tránh che & chặn click.
    const fx = Math.min(
      0.94,
      Math.max(0.06, (c + 1) / (sCols + 1) + 0.5 / cols),
    );
    const fy = Math.min(0.94, Math.max(0.06, (r + 0.5) / sRows + 0.5 / rows));
    return { id, x: marginX + fx * gridW, y: top + fy * gridH };
  });

  return { ffus, sensors, cols, rows };
}
