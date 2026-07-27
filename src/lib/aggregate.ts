// Gộp lịch sử NHIỀU MÁY thành 1 chuỗi theo thời gian để vẽ "Tất cả máy" giống hệt view 1 máy
// (cùng các đường chỉ số), chỉ khác dữ liệu là TRUNG BÌNH toàn bộ máy.
// Backend trả reading THÔ (mốc thời gian mỗi máy có thể lệch nhau) → chia mốc thành các bucket
// đều rồi lấy trung bình mỗi trường trên mọi reading rơi vào bucket → đường mượt, căn đúng trục.

/**
 * @param rowsPerMachine danh sách máy, mỗi máy có `rows` (mỗi row có `time` ISO + các trường số)
 * @param keys          các trường cần gộp (vd ['p03','p05',...] hoặc ['ps'] hoặc ['temperature','humidity'])
 * @param targetPoints  số điểm mong muốn trên biểu đồ (mặc định ~150)
 * @returns             mảng row đã gộp (mỗi row có `time` + trung bình mỗi key), cùng KIỂU với input.
 */
export function aggregateByTime<T extends { time: string }>(
  rowsPerMachine: { rows: T[] }[],
  keys: string[],
  targetPoints = 150,
): T[] {
  const all: T[] = [];
  for (const m of rowsPerMachine) for (const r of m.rows) all.push(r);
  if (!all.length) return [];

  let minT = Infinity;
  let maxT = -Infinity;
  for (const r of all) {
    const t = new Date(r.time).getTime();
    if (t < minT) minT = t;
    if (t > maxT) maxT = t;
  }
  const span = Math.max(1, maxT - minT);
  const bucketMs = Math.max(1000, Math.round(span / targetPoints));

  const acc = new Map<
    number,
    { sum: Record<string, number>; n: Record<string, number> }
  >();
  for (const r of all) {
    const t = new Date(r.time).getTime();
    const bk = Math.floor((t - minT) / bucketMs);
    let e = acc.get(bk);
    if (!e) {
      e = { sum: {}, n: {} };
      acc.set(bk, e);
    }
    for (const k of keys) {
      const v = (r as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v)) {
        e.sum[k] = (e.sum[k] ?? 0) + v;
        e.n[k] = (e.n[k] ?? 0) + 1;
      }
    }
  }

  return Array.from(acc.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([bk, e]) => {
      const point: Record<string, number | string | null> = {
        time: new Date(minT + bk * bucketMs).toISOString(),
      };
      for (const k of keys) point[k] = e.n[k] ? e.sum[k] / e.n[k] : null;
      return point as unknown as T;
    });
}

/**
 * Gộp MẪU theo khoảng thời gian CỐ ĐỊNH (30s, 1 phút, 5 phút…) — cho báo cáo/biểu đồ lịch sử.
 * Mỗi bucket căn theo mốc epoch (floor(t/interval)*interval) → nhãn giờ tròn (15:44:00, 15:44:30…);
 * giá trị mỗi trường = TRUNG BÌNH các reading rơi vào bucket. `intervalMs<=0` → trả NGUYÊN (thô).
 * Khác `aggregateByTime` (số điểm động): đây là bước độ CỐ ĐỊNH do người dùng chọn.
 * @param rows  mảng phẳng 1 nguồn (mỗi row có `time` ISO + các trường số)
 * @param keys  các trường số cần trung bình (vd ['p03',...,'temperature','humidity'])
 */
export function downsampleByInterval<T extends { time: string }>(
  rows: T[],
  keys: string[],
  intervalMs: number,
): T[] {
  if (intervalMs <= 0 || rows.length === 0) return rows;
  const acc = new Map<
    number,
    { sum: Record<string, number>; n: Record<string, number> }
  >();
  for (const r of rows) {
    const bk = Math.floor(new Date(r.time).getTime() / intervalMs) * intervalMs;
    let e = acc.get(bk);
    if (!e) {
      e = { sum: {}, n: {} };
      acc.set(bk, e);
    }
    for (const k of keys) {
      const v = (r as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v)) {
        e.sum[k] = (e.sum[k] ?? 0) + v;
        e.n[k] = (e.n[k] ?? 0) + 1;
      }
    }
  }
  return Array.from(acc.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([bk, e]) => {
      const point: Record<string, number | string | null> = {
        time: new Date(bk).toISOString(),
      };
      for (const k of keys) point[k] = e.n[k] ? e.sum[k] / e.n[k] : null;
      return point as unknown as T;
    });
}
