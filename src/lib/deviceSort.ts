/**
 * Sắp danh sách máy/thiết bị theo THỨ TỰ TỰ NHIÊN (số trong tên tăng dần):
 *   "Máy 1" < "Máy 2" < "Máy 10"  (KHÔNG phải sort chuỗi kiểu "1,10,2").
 * Khách muốn danh sách + mọi select hiện 1→10 tăng dần. Dùng `Intl` (numeric) — không cần
 * cột `order` trong DB: tên/serial đã mang số nên máy mới (auto-register) tự vào đúng chỗ.
 * Ưu tiên theo TÊN (thứ khách nhìn), hoà thì theo serial cảm biến.
 */
const collator = new Intl.Collator('vi', {
  numeric: true,
  sensitivity: 'base',
});

/** So sánh 2 chuỗi theo thứ tự tự nhiên (số tăng dần, không phân biệt hoa/thường). */
export function naturalCompare(a: string, b: string): number {
  return collator.compare(a, b);
}

/** Số ĐỨNG CUỐI trong chuỗi (vd "MÁY ĐẾM HẠT SỐ 10" → 10, "FFU-0001" → 1). null nếu không có. */
function trailingNumber(s: string): number | null {
  const m = s.match(/(\d+)(?!.*\d)/); // dãy số cuối cùng
  return m ? Number(m[1]) : null;
}

export interface OrderableDevice {
  name?: string | null;
  serialSensor?: string | null;
}

/**
 * So sánh 2 thiết bị cho "1→N tăng dần": ƯU TIÊN SỐ trong tên (bền cả khi tên đặt lệch
 * tiền tố — "Máy 1" / "MÁY ĐẾM HẠT SỐ 4" / "Máy đếm số 3" vẫn ra 1,3,4). Thiếu số/hoà số
 * thì so tự nhiên theo tên rồi serial.
 */
export function compareDevices(a: OrderableDevice, b: OrderableDevice): number {
  const na =
    trailingNumber(a.name ?? '') ?? trailingNumber(a.serialSensor ?? '');
  const nb =
    trailingNumber(b.name ?? '') ?? trailingNumber(b.serialSensor ?? '');
  if (na != null && nb != null && na !== nb) return na - nb;
  const byName = naturalCompare(a.name ?? '', b.name ?? '');
  if (byName !== 0) return byName;
  return naturalCompare(a.serialSensor ?? '', b.serialSensor ?? '');
}

/** Trả BẢN SAO đã sắp (không đụng mảng gốc — an toàn với state RTK bất biến). */
export function sortDevices<T extends OrderableDevice>(
  list: readonly T[],
): T[] {
  return [...list].sort(compareDevices);
}
