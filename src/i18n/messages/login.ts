import type { Dict } from './types';

/** Màn Đăng nhập (features/auth): LoginScreen, LoginForm, CleanroomHero, AuthGate. */
export const login = {
  'login.centerName': {
    vi: 'BCT Enterprise',
    en: 'BCT Enterprise',
    zh: 'BCT Enterprise',
    th: 'BCT Enterprise',
  },
  'login.username': { vi: 'Tài khoản', en: 'Username', zh: '账号', th: 'บัญชีผู้ใช้' },
  'login.usernamePlaceholder': {
    vi: 'Nhập tài khoản đăng nhập',
    en: 'Enter your username',
    zh: '请输入登录账号',
    th: 'กรอกบัญชีผู้ใช้',
  },
  'login.password': { vi: 'Mật khẩu', en: 'Password', zh: '密码', th: 'รหัสผ่าน' },
  'login.showPassword': {
    vi: 'Hiện mật khẩu',
    en: 'Show password',
    zh: '显示密码',
    th: 'แสดงรหัสผ่าน',
  },
  'login.hidePassword': {
    vi: 'Ẩn mật khẩu',
    en: 'Hide password',
    zh: '隐藏密码',
    th: 'ซ่อนรหัสผ่าน',
  },
  'login.submit': { vi: 'Đăng nhập hệ thống', en: 'Sign in', zh: '登录系统', th: 'เข้าสู่ระบบ' },
  'login.submitting': {
    vi: 'Đang đăng nhập…',
    en: 'Signing in…',
    zh: '正在登录…',
    th: 'กำลังเข้าสู่ระบบ…',
  },
  'login.emptyFields': {
    vi: 'Vui lòng nhập tài khoản và mật khẩu.',
    en: 'Please enter your username and password.',
    zh: '请输入账号和密码。',
    th: 'กรุณากรอกบัญชีผู้ใช้และรหัสผ่าน',
  },
  'login.failed': {
    vi: 'Đăng nhập thất bại. Kiểm tra tài khoản/mật khẩu.',
    en: 'Sign-in failed. Please check your username/password.',
    zh: '登录失败。请检查账号/密码。',
    th: 'เข้าสู่ระบบไม่สำเร็จ ตรวจสอบบัญชีผู้ใช้/รหัสผ่าน',
  },
  'login.internalNote': {
    vi: 'Tài khoản nội bộ — liên hệ quản trị viên để được cấp.',
    en: 'Internal account — contact your administrator to be provisioned.',
    zh: '内部账号 — 请联系管理员开通。',
    th: 'บัญชีภายใน — ติดต่อผู้ดูแลระบบเพื่อขอเปิดใช้งาน',
  },
  'login.heroTitle': {
    vi: 'Giám sát & điều khiển phòng sạch theo thời gian thực',
    en: 'Real-time cleanroom monitoring & control',
    zh: '实时洁净室监控与控制',
    th: 'ตรวจสอบและควบคุมห้องคลีนรูมแบบเรียลไทม์',
  },
  'login.heroSubtitle': {
    vi: 'Hạt bụi (1K) · Chênh áp · Nhiệt-Ẩm — tập trung một nơi, cảnh báo tức thời.',
    en: 'Particles (1K) · Pressure · Temp-Humidity — all in one place, instant alerts.',
    zh: '尘埃粒子 (1K) · 压差 · 温湿度 — 集中管理，即时报警。',
    th: 'อนุภาคฝุ่น (1K) · ความดันต่าง · อุณหภูมิ-ความชื้น — รวมศูนย์ที่เดียว แจ้งเตือนทันที',
  },
} satisfies Dict;
