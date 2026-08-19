import type { Dict } from './types';

/** Tab Tổng quan gateway: donut, 7 thẻ trung bình, thẻ máy đếm hạt. */
export const overview = {
  'overview.systemOverview': {
    vi: 'Tổng quan hệ thống',
    en: 'System overview',
    zh: '系统总览',
    th: 'ภาพรวมระบบ',
  },
  'overview.noParticlePermission': {
    vi: 'Không có quyền xem đếm hạt',
    en: 'No permission to view particle counting',
    zh: '无权查看粒子计数',
    th: 'ไม่มีสิทธิ์ดูการนับอนุภาค',
  },
  'overview.noParticlePermissionDesc': {
    vi: 'Bạn cần quyền particle.view để xem tổng quan đếm hạt.',
    en: 'You need the particle.view permission to view the particle counting overview.',
    zh: '您需要 particle.view 权限才能查看尘埃粒子计数总览。',
    th: 'คุณต้องมีสิทธิ์ particle.view เพื่อดูภาพรวมการนับอนุภาค',
  },
  'overview.deviceCount': { vi: 'Máy đo', en: 'Counters', zh: '计数器', th: 'เครื่องนับ' },
  'overview.systemAverage': {
    vi: 'Trung bình hệ thống',
    en: 'System average',
    zh: '系统平均值',
    th: 'ค่าเฉลี่ยของระบบ',
  },
  'overview.average': { vi: 'Trung bình', en: 'Average', zh: '平均', th: 'ค่าเฉลี่ย' },
  'overview.timeQtyAria': {
    vi: 'Số lượng thời gian',
    en: 'Time quantity',
    zh: '时间数量',
    th: 'ปริมาณตามเวลา',
  },
  'overview.particlesPerM3': { vi: 'hạt/m³', en: 'particles/m³', zh: '颗/m³', th: 'อนุภาค/m³' },
  'overview.averageSummary': {
    vi: 'Trung bình {win} · {count} máy',
    en: 'Average {win} · {count} devices',
    zh: '平均 {win} · {count} 台设备',
    th: 'ค่าเฉลี่ย {win} · {count} เครื่อง',
  },
  'overview.updatingSuffix': {
    vi: ' · đang cập nhật…',
    en: ' · updating…',
    zh: ' · 更新中…',
    th: ' · กำลังอัปเดต…',
  },
  // Trung bình TỪNG MÁY + máy cao nhất (YC khách BCT, khối C)
  'overview.perDeviceTitle': {
    vi: 'Trung bình từng máy',
    en: 'Per-device average',
    zh: '各设备平均值',
    th: 'ค่าเฉลี่ยรายเครื่อง',
  },
  'overview.highestBadge': {
    vi: 'Máy cao nhất',
    en: 'Highest device',
    zh: '最高设备',
    th: 'เครื่องที่ค่าสูงสุด',
  },
  'overview.deviceCol': {
    vi: 'Máy đo',
    en: 'Device',
    zh: '设备',
    th: 'เครื่องวัด',
  },
  'overview.detailMonitoring': {
    vi: 'GIÁM SÁT CHI TIẾT TỪNG MÁY',
    en: 'PER-DEVICE DETAILED MONITORING',
    zh: '各设备详细监控',
    th: 'การเฝ้าติดตามแบบละเอียดรายเครื่อง',
  },
  'overview.noDetailPermission': {
    vi: 'Bạn không có quyền xem chi tiết đếm hạt (particle.view).',
    en: 'You do not have permission to view particle counting details (particle.view).',
    zh: '您无权查看尘埃粒子计数详情 (particle.view)。',
    th: 'คุณไม่มีสิทธิ์ดูรายละเอียดการนับอนุภาค (particle.view)',
  },
  'overview.noCounters': {
    vi: 'Chưa có máy đếm hạt',
    en: 'No particle counters yet',
    zh: '暂无尘埃粒子计数器',
    th: 'ยังไม่มีเครื่องนับอนุภาค',
  },
  'overview.noCountersDesc': {
    vi: 'Thêm máy đếm hạt cho gateway để xem chi tiết.',
    en: 'Add particle counters to this gateway to view details.',
    zh: '为该网关添加尘埃粒子计数器以查看详情。',
    th: 'เพิ่มเครื่องนับอนุภาคให้เกตเวย์นี้เพื่อดูรายละเอียด',
  },
  'overview.trend': { vi: 'Xu hướng', en: 'Trend', zh: '趋势', th: 'แนวโน้ม' },
  'overview.logScale': { vi: 'thang log', en: 'log scale', zh: '对数刻度', th: 'สเกลลอการิทึม' },
  'overview.selectDevice': {
    vi: 'Chọn máy',
    en: 'Select device',
    zh: '选择设备',
    th: 'เลือกอุปกรณ์',
  },
} satisfies Dict;
