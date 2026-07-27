import type { Dict } from './types';

/** Thanh header dùng chung. */
export const header = {
  'header.online': { vi: 'Trực tuyến', en: 'Online', zh: '在线', th: 'ออนไลน์' },
  'header.offline': { vi: 'Mất kết nối', en: 'Disconnected', zh: '连接中断', th: 'ขาดการเชื่อมต่อ' },
  'header.logout': { vi: 'Đăng xuất', en: 'Log out', zh: '登出', th: 'ออกจากระบบ' },
  'header.back': { vi: 'Quay lại', en: 'Back', zh: '返回', th: 'ย้อนกลับ' },
  'header.themeLight': { vi: 'Tông sáng', en: 'Light theme', zh: '浅色模式', th: 'ธีมสว่าง' },
  'header.themeDark': { vi: 'Tông tối', en: 'Dark theme', zh: '深色模式', th: 'ธีมมืด' },
  'idle.warnTitle': {
    vi: 'Sắp tự đăng xuất',
    en: 'About to sign out',
    zh: '即将自动登出',
    th: 'กำลังจะออกจากระบบ',
  },
  'idle.warnDesc': {
    vi: 'Không thao tác quá lâu. Tự đăng xuất sau {s} giây.',
    en: 'Inactive too long. Signing out in {s}s.',
    zh: '长时间未操作，将在 {s} 秒后登出。',
    th: 'ไม่มีการใช้งานนานเกินไป จะออกจากระบบใน {s} วินาที',
  },
  'idle.stay': { vi: 'Ở lại', en: 'Stay signed in', zh: '保持登录', th: 'อยู่ต่อ' },
} satisfies Dict;
