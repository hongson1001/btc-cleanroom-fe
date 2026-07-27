import type { Dict } from './types';

/** Sơ đồ vị trí phòng sạch (features/layout): CleanroomLayoutView, floor3d. */
export const layout = {
  'layout.pageTitle': {
    vi: 'Sơ đồ vị trí phòng sạch',
    en: 'Cleanroom Layout',
    zh: '洁净室布局图',
    th: 'ผังพื้นที่ห้องคลีนรูม',
  },
  'layout.stateNotConnected': {
    vi: 'Chưa kết nối',
    en: 'Not connected',
    zh: '未连接',
    th: 'ยังไม่เชื่อมต่อ',
  },
  'layout.stateOverThreshold': {
    vi: 'Vượt ngưỡng',
    en: 'Over threshold',
    zh: '超阈值',
    th: 'เกินเกณฑ์',
  },
  'layout.ffuStop': { vi: 'Dừng', en: 'Stop', zh: '停止', th: 'หยุด' },
  'layout.ffuStopped': { vi: 'đã dừng', en: 'stopped', zh: '已停止', th: 'หยุดแล้ว' },
  'layout.ffuRunning': {
    vi: 'đang chạy {speed}',
    en: 'running {speed}',
    zh: '运行 {speed}',
    th: 'กำลังทำงาน {speed}',
  },
  'layout.overThresholdFfuMax': {
    vi: 'Vượt ngưỡng → FFU MAX',
    en: 'Over threshold → FFU MAX',
    zh: '超阈值 → FFU 全速',
    th: 'เกินเกณฑ์ → FFU สูงสุด',
  },
  'layout.cleanroomLayoutTitle': {
    vi: 'SƠ ĐỒ PHÒNG SẠCH — MÁY ĐẾM HẠT & FFU',
    en: 'CLEANROOM LAYOUT — PARTICLE COUNTERS & FFU',
    zh: '洁净室布局 — 尘埃粒子计数器与 FFU',
    th: 'ผังห้องคลีนรูม — เครื่องนับอนุภาคและ FFU',
  },
  'layout.legendNormal50': {
    vi: 'Bình thường (50%)',
    en: 'Normal (50%)',
    zh: '正常（50%）',
    th: 'ปกติ (50%)',
  },
  'layout.legendOverMax': {
    vi: 'Vượt ngưỡng (MAX)',
    en: 'Over threshold (MAX)',
    zh: '超阈值（全速）',
    th: 'เกินเกณฑ์ (สูงสุด)',
  },
  'layout.legendLostConn': { vi: 'Mất KN', en: 'Lost conn.', zh: '失联', th: 'ขาดการเชื่อมต่อ' },
  'layout.particleMachine': {
    vi: 'máy hạt',
    en: 'particle counter',
    zh: '粒子计数器',
    th: 'เครื่องนับอนุภาค',
  },
  'layout.noCounterData': {
    vi: 'Chưa có máy đếm hạt nào gửi dữ liệu',
    en: 'No particle counter has sent data yet',
    zh: '尚无尘埃粒子计数器发送数据',
    th: 'ยังไม่มีเครื่องนับอนุภาคส่งข้อมูล',
  },
  'layout.noCounterDataHint': {
    vi: 'Chạy simulator hoặc chờ thiết bị đẩy MQTT — sơ đồ tự hiện.',
    en: 'Run the simulator or wait for devices to push MQTT — the map appears automatically.',
    zh: '运行模拟器或等待设备推送 MQTT — 布局图将自动显示。',
    th: 'รันซิมูเลเตอร์หรือรออุปกรณ์ส่ง MQTT — ผังจะแสดงอัตโนมัติ',
  },
  'layout.overCountBanner': {
    vi: '{count} khu vực đang chạy FFU MAX do máy đếm hạt vượt ngưỡng.',
    en: '{count} zone(s) running FFU MAX because particle counters exceeded the threshold.',
    zh: '{count} 个区域因尘埃粒子计数器超阈值正在以 FFU 全速运行。',
    th: '{count} โซนกำลังทำงาน FFU สูงสุดเพราะเครื่องนับอนุภาคเกินเกณฑ์',
  },
  'layout.helpEachCounter': {
    vi: 'Mỗi máy đếm hạt',
    en: 'Each particle counter',
    zh: '每台尘埃粒子计数器',
    th: 'เครื่องนับอนุภาคแต่ละเครื่อง',
  },
  'layout.helpManages': { vi: 'phụ trách', en: 'controls', zh: '负责', th: 'ดูแล' },
  'layout.help4Ffu': { vi: '4 FFU', en: '4 FFUs', zh: '4 台 FFU', th: 'FFU 4 ตัว' },
  'layout.helpAround': {
    vi: 'quanh nó. Bình thường FFU chạy',
    en: 'around it. Normally the FFUs run at',
    zh: '在其周围。正常情况下这些 FFU 运行在',
    th: 'รอบตัว โดยปกติ FFU ทำงานที่',
  },
  'layout.helpWhenOver': {
    vi: '; khi máy',
    en: '; when the counter',
    zh: '；当计数器',
    th: '; เมื่อเครื่อง',
  },
  'layout.helpOverThreshold': {
    vi: 'vượt ngưỡng',
    en: 'exceeds the threshold',
    zh: '超阈值',
    th: 'เกินเกณฑ์',
  },
  'layout.helpAllRunMax': {
    vi: ', cả 4 FFU khu đó tự chạy',
    en: ', all 4 FFUs in that zone automatically run at',
    zh: '时，该区域的 4 台 FFU 自动运行在',
    th: ', FFU ทั้ง 4 ตัวในโซนนั้นจะทำงานอัตโนมัติที่',
  },
  'layout.helpTapHint': {
    vi: '. Bấm máy để xem chi tiết hạt bụi, bấm FFU để mở trang điều khiển FFU.',
    en: '. Tap a counter to view particle details, tap an FFU to open the FFU control page.',
    zh: '。点击计数器查看颗粒详情，点击 FFU 打开风机控制页面。',
    th: '. แตะเครื่องนับเพื่อดูรายละเอียดอนุภาค แตะ FFU เพื่อเปิดหน้าควบคุม FFU',
  },
} satisfies Dict;
