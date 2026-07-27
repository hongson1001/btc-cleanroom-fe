import type { Dict } from './types';

/** Bảng trạng thái DCP (Data Collection Point) — URS slide 26. */
export const dcp = {
  'dcp.pageTitle': {
    vi: 'Điểm đo (DCP) — trạng thái',
    en: 'Data points (DCP) — status',
    zh: '数据采集点 (DCP) — 状态',
    th: 'จุดเก็บข้อมูล (DCP) — สถานะ',
  },
  'dcp.search': {
    vi: 'Tìm theo tên điểm đo…',
    en: 'Find by point name…',
    zh: '按采集点名称查找…',
    th: 'ค้นหาตามชื่อจุดวัด…',
  },
  'dcp.colName': { vi: 'Tên', en: 'Name', zh: '名称', th: 'ชื่อ' },
  'dcp.colTime': { vi: 'Thời điểm', en: 'Timestamp', zh: '时间', th: 'เวลา' },
  'dcp.colValue': { vi: 'Giá trị', en: 'Value', zh: '数值', th: 'ค่า' },
  'dcp.colUnit': { vi: 'Đơn vị', en: 'Unit', zh: '单位', th: 'หน่วย' },
  'dcp.colDesc': { vi: 'Mô tả', en: 'Description', zh: '描述', th: 'คำอธิบาย' },
  'dcp.empty': {
    vi: 'Chưa có điểm đo nào cập nhật.',
    en: 'No data points have reported yet.',
    zh: '暂无采集点数据。',
    th: 'ยังไม่มีจุดเก็บข้อมูลรายงาน',
  },
  'dcp.noMatch': {
    vi: 'Không có điểm đo khớp từ khoá.',
    en: 'No data points match your search.',
    zh: '没有匹配的采集点。',
    th: 'ไม่มีจุดเก็บข้อมูลที่ตรงกับคำค้น',
  },
  'dcp.count': {
    vi: '{count} điểm đo · tự làm mới 10s',
    en: '{count} data points · auto-refresh 10s',
    zh: '{count} 个采集点 · 每 10 秒自动刷新',
    th: '{count} จุดเก็บข้อมูล · รีเฟรชอัตโนมัติทุก 10 วินาที',
  },
  'dcp.offline': { vi: 'Ngoại tuyến', en: 'Offline', zh: '离线', th: 'ออฟไลน์' },
} satisfies Dict;
