import type { Dict } from './types';

/** Menu điều hướng (rail trái). */
export const nav = {
  'nav.org': { vi: 'Cơ cấu tổ chức', en: 'Organization', zh: '组织架构', th: 'โครงสร้างองค์กร' },
  'nav.dcps': { vi: 'Điểm đo (DCP)', en: 'Data points (DCP)', zh: '数据采集点', th: 'จุดเก็บข้อมูล (DCP)' },
  'nav.devices': { vi: 'Thiết bị', en: 'Devices', zh: '设备', th: 'อุปกรณ์' },
  'nav.users': { vi: 'Tài khoản', en: 'Accounts', zh: '账户', th: 'บัญชี' },
  'nav.roles': { vi: 'Phân quyền', en: 'Permissions', zh: '权限管理', th: 'การจัดการสิทธิ์' },
  'nav.hvac': { vi: 'HVAC', en: 'HVAC', zh: '暖通空调', th: 'HVAC' },
} satisfies Dict;
