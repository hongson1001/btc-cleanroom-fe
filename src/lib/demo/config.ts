/**
 * CHẾ ĐỘ DEMO (không backend) — bật bằng NEXT_PUBLIC_DEMO=true.
 *
 * Khi bật: RTK Query base (store/api.ts) và socket (lib/socket.ts) KHÔNG gọi mạng thật;
 * mọi endpoint trả DỮ LIỆU GIẢ nhất quán (lib/demo/*), login bằng tài khoản giả (phiên
 * lưu localStorage). Dùng để trình bày giao diện + luồng cho khách trên Vercel mà KHÔNG
 * cần dựng NestJS/MQTT/Postgres.
 *
 * LƯU Ý: DEMO KHÔNG có bảo mật thật — chỉ dùng cho link xem thử. Bản chính thức phải TẮT
 * (NEXT_PUBLIC_DEMO=false) và trỏ NEXT_PUBLIC_API_URL về backend thật.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === 'true';

/** Vai đăng nhập demo: admin (toàn quyền) hoặc viewer (chỉ xem, vào thẳng workspace). */
export type DemoRole = 'admin' | 'viewer';

export interface DemoSession {
  username: string;
  role: DemoRole;
}

const KEY = 'bct_demo_session';

/** Suy vai từ tên đăng nhập: "khach"/"viewer"/"guest" → chỉ xem; còn lại → admin. */
export function roleFromUsername(username: string): DemoRole {
  return /kh[aá]ch|viewer|guest|xem/i.test(username) ? 'viewer' : 'admin';
}

/** Phiên demo hiện tại (đọc localStorage). null = chưa đăng nhập. */
export function getDemoSession(): DemoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    return null;
  }
}

/** Ghi phiên demo (gọi khi "đăng nhập" giả thành công). */
export function setDemoSession(username: string): DemoSession {
  const s: DemoSession = {
    username: username || 'admin',
    role: roleFromUsername(username || 'admin'),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* bỏ qua — chế độ riêng tư/không cho ghi */
    }
  }
  return s;
}

/** Xoá phiên demo (gọi khi đăng xuất). */
export function clearDemoSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* bỏ qua */
  }
}
