// Quy ước hiển thị số (theo yêu cầu khách):
//  • Số hạt/đếm: nhóm hàng nghìn bằng DẤU CÁCH, không thập phân → "54 530".
//  • Số thập phân (nhiệt độ/độ ẩm/m/s…): DẤU CHẤM thập phân → "5.5".
// Cách làm: format theo locale en-US (chấm thập phân, phẩy hàng nghìn) rồi đổi
// phẩy → dấu cách không ngắt dòng (giữ "54 530" không bị xuống dòng giữa số).
const groupSpace = (s: string) => s.replace(/,/g, ' ');

export function fmt(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '—';
  return groupSpace(Math.round(v).toLocaleString('en-US'));
}

/** Số thập phân: DẤU CHẤM thập phân, dấu cách hàng nghìn (nhiệt/ẩm/gió/áp…). */
export function fmtDec(v: number | null | undefined, digits = 1): string {
  if (v == null || Number.isNaN(v)) return '—';
  return groupSpace(
    v.toLocaleString('en-US', { maximumFractionDigits: digits }),
  );
}

/** Số gọn cho ô nhỏ (lịch): 364000→"364K", 1234000→"1.2M". */
export function fmtCompact(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '—';
  const a = Math.abs(v);
  if (a >= 1_000_000)
    return `${(v / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
  if (a >= 1_000) return `${Math.round(v / 1_000)}K`;
  return groupSpace(Math.round(v).toLocaleString('en-US'));
}

export function fmtTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
