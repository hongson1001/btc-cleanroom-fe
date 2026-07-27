import type { Dict } from './types';

/** Tab/trang Cảnh báo: GatewayAlarmsPanel, AlarmsPage. */
export const alarms = {
  // Tiêu đề trang (thanh header AppShell)
  'alarms.pageTitle': {
    vi: 'Cảnh báo & nhật ký',
    en: 'Alarms & logs',
    zh: '报警与日志',
    th: 'การแจ้งเตือนและบันทึก',
  },
  // Chuông cảnh báo trên header (AlarmBell)
  'alarms.alarmsOpen': {
    vi: '{count} cảnh báo đang mở',
    en: '{count} open alarms',
    zh: '{count} 条未处理报警',
    th: 'การแจ้งเตือนที่เปิดอยู่ {count} รายการ',
  },
  'alarms.noActiveAlarms': {
    vi: 'Không có cảnh báo',
    en: 'No active alarms',
    zh: '无活动报警',
    th: 'ไม่มีการแจ้งเตือน',
  },
  'alarms.mute': { vi: 'Tắt tiếng', en: 'Mute', zh: '静音', th: 'ปิดเสียง' },
  'alarms.unmute': { vi: 'Bật tiếng', en: 'Unmute', zh: '取消静音', th: 'เปิดเสียง' },
  'alarms.acknowledge': { vi: 'Xác nhận', en: 'Acknowledge', zh: '确认', th: 'รับทราบ' },
  // Popup cảnh báo tự bật (khi hạt/cảm biến vượt spec) — URS slide 27
  'alarms.newAlarm': {
    vi: 'Cảnh báo mới',
    en: 'New alarm',
    zh: '新报警',
    th: 'การแจ้งเตือนใหม่',
  },
  // Xử lý cảnh báo: nhập comment / chọn hoạt động (URS slide 27)
  'alarms.handle': { vi: 'Xử lý', en: 'Handle', zh: '处理', th: 'จัดการ' },
  'alarms.handleNote': {
    vi: 'Ghi nội dung xử lý hoặc chọn hoạt động…',
    en: 'Enter handling note or pick an activity…',
    zh: '填写处理内容或选择处理动作…',
    th: 'กรอกบันทึกการจัดการหรือเลือกกิจกรรม…',
  },
  'alarms.handleSend': { vi: 'Gửi', en: 'Send', zh: '提交', th: 'ส่ง' },
  'alarms.handled': {
    vi: 'Đã ghi nội dung xử lý',
    en: 'Handling note saved',
    zh: '已保存处理记录',
    th: 'บันทึกการจัดการแล้ว',
  },
  'alarms.actChecked': {
    vi: 'Đã kiểm tra thiết bị',
    en: 'Checked equipment',
    zh: '已检查设备',
    th: 'ตรวจสอบอุปกรณ์แล้ว',
  },
  'alarms.actCleaned': {
    vi: 'Vệ sinh / thay lọc',
    en: 'Cleaned / replaced filter',
    zh: '清洁/更换过滤器',
    th: 'ทำความสะอาด/เปลี่ยนไส้กรอง',
  },
  'alarms.actProcess': {
    vi: 'Điều chỉnh quy trình',
    en: 'Adjusted process',
    zh: '调整工艺',
    th: 'ปรับกระบวนการ',
  },
  'alarms.actFalse': {
    vi: 'Cảnh báo giả',
    en: 'False alarm',
    zh: '误报',
    th: 'การแจ้งเตือนเท็จ',
  },
  // Quyền / lỗi tải
  'alarms.noViewTitle': {
    vi: 'Không xem được cảnh báo',
    en: 'Cannot view alarms',
    zh: '无法查看报警',
    th: 'ไม่สามารถดูการแจ้งเตือน',
  },
  'alarms.noViewDesc': {
    vi: 'Bạn cần quyền xem cảnh báo (alert.view) để xem danh sách này.',
    en: 'You need the alarm view permission (alert.view) to see this list.',
    zh: '您需要报警查看权限（alert.view）才能查看此列表。',
    th: 'คุณต้องมีสิทธิ์ดูการแจ้งเตือน (alert.view) จึงจะเห็นรายการนี้',
  },
  'alarms.loadErrorTitle': {
    vi: 'Không tải được cảnh báo',
    en: 'Failed to load alarms',
    zh: '无法加载报警',
    th: 'โหลดการแจ้งเตือนไม่สำเร็จ',
  },
  'alarms.loadErrorDesc': {
    vi: 'Đã xảy ra lỗi khi tải danh sách cảnh báo. Vui lòng thử lại.',
    en: 'An error occurred while loading the alarm list. Please try again.',
    zh: '加载报警列表时发生错误，请重试。',
    th: 'เกิดข้อผิดพลาดขณะโหลดรายการการแจ้งเตือน กรุณาลองใหม่',
  },

  // Trạng thái khắc phục (mô hình 2 nhóm – GatewayAlarmsPanel)
  'alarms.statusUnresolved': {
    vi: 'Lỗi chưa khắc phục',
    en: 'Unresolved',
    zh: '未解决',
    th: 'ยังไม่แก้ไข',
  },
  'alarms.statusResolved': {
    vi: 'Đã khắc phục',
    en: 'Resolved',
    zh: '已解决',
    th: 'แก้ไขแล้ว',
  },

  // Trạng thái chi tiết (AlarmsPage)
  'alarms.stActive': { vi: 'Đang mở', en: 'Open', zh: '未处理', th: 'เปิดอยู่' },
  'alarms.stAcknowledged': { vi: 'Đã nhận', en: 'Acknowledged', zh: '已确认', th: 'รับทราบแล้ว' },
  'alarms.stResolved': { vi: 'Đã giải', en: 'Resolved', zh: '已解决', th: 'แก้ไขแล้ว' },
  'alarms.allStatuses': {
    vi: 'Tất cả trạng thái',
    en: 'All statuses',
    zh: '全部状态',
    th: 'ทุกสถานะ',
  },

  // Trạng thái trống
  'alarms.emptyTitle': {
    vi: 'Không có cảnh báo',
    en: 'No alarms',
    zh: '无报警',
    th: 'ไม่มีการแจ้งเตือน',
  },
  'alarms.emptyDescGateway': {
    vi: 'Gateway này chưa ghi nhận cảnh báo nào ở bộ lọc hiện tại.',
    en: 'This gateway has no alarms for the current filter.',
    zh: '此网关在当前筛选条件下没有任何报警。',
    th: 'เกตเวย์นี้ยังไม่มีการแจ้งเตือนตามตัวกรองปัจจุบัน',
  },
  'alarms.noAlarmsTitle': {
    vi: 'Chưa có cảnh báo',
    en: 'No alarms yet',
    zh: '暂无报警',
    th: 'ยังไม่มีการแจ้งเตือน',
  },
  'alarms.noAlarmsDesc': {
    vi: 'Hệ thống chưa ghi nhận cảnh báo nào.',
    en: 'The system has not recorded any alarms.',
    zh: '系统尚未记录任何报警。',
    th: 'ระบบยังไม่ได้บันทึกการแจ้งเตือนใด ๆ',
  },
  'alarms.noLogTitle': {
    vi: 'Chưa có nhật ký',
    en: 'No log entries',
    zh: '暂无日志',
    th: 'ยังไม่มีบันทึก',
  },
  'alarms.noLogDesc': {
    vi: 'Lệnh điều khiển & quyết định engine sẽ được ghi tại đây.',
    en: 'Control commands & engine decisions will be recorded here.',
    zh: '控制指令与引擎决策将记录于此。',
    th: 'คำสั่งควบคุมและการตัดสินใจของเอนจินจะถูกบันทึกที่นี่',
  },

  // Tiêu đề panel
  'alarms.historyTitle': {
    vi: 'LỊCH SỬ CẢNH BÁO',
    en: 'ALARM HISTORY',
    zh: '报警历史',
    th: 'ประวัติการแจ้งเตือน',
  },
  'alarms.controlLogTitle': {
    vi: 'NHẬT KÝ KIỂM TOÁN (AUDIT TRAIL — 21 CFR)',
    en: 'AUDIT TRAIL (21 CFR PART 11)',
    zh: '审计追踪 (21 CFR Part 11)',
    th: 'บันทึกการตรวจสอบ (21 CFR Part 11)',
  },
  'alarms.fromTime': { vi: 'Từ', en: 'From', zh: '从', th: 'จาก' },
  'alarms.toTime': { vi: 'Đến', en: 'To', zh: '至', th: 'ถึง' },
  'alarms.clearRange': {
    vi: 'Xoá lọc thời gian',
    en: 'Clear time filter',
    zh: '清除时间筛选',
    th: 'ล้างตัวกรองเวลา',
  },

  // Cột bảng
  'alarms.colSeverity': { vi: 'Mức', en: 'Level', zh: '级别', th: 'ระดับ' },
  'alarms.colObject': { vi: 'Đối tượng', en: 'Object', zh: '对象', th: 'วัตถุ' },
  'alarms.colMetric': { vi: 'Chỉ số', en: 'Metric', zh: '指标', th: 'ตัวชี้วัด' },
  'alarms.colClearedAt': { vi: 'Đã giải', en: 'Resolved at', zh: '解决时间', th: 'เวลาที่แก้ไข' },
  'alarms.colAckBy': { vi: 'Người nhận', en: 'Acknowledged by', zh: '确认人', th: 'ผู้รับทราบ' },
  'alarms.colAction': { vi: 'Hành động', en: 'Action', zh: '操作', th: 'การกระทำ' },
  'alarms.colOldNew': { vi: 'Cũ → Mới', en: 'Old → New', zh: '旧 → 新', th: 'เดิม → ใหม่' },
  'alarms.colSource': { vi: 'Nguồn', en: 'Source', zh: '来源', th: 'แหล่งที่มา' },
  'alarms.colActor': { vi: 'Người/Hệ', en: 'User/System', zh: '用户/系统', th: 'ผู้ใช้/ระบบ' },
  'alarms.colResult': { vi: 'Kết quả', en: 'Result', zh: '结果', th: 'ผลลัพธ์' },

  // Mức nghiêm trọng
  'alarms.severityCritical': {
    vi: 'Nghiêm trọng',
    en: 'Critical',
    zh: '严重',
    th: 'วิกฤต',
  },

  // Loại cảnh báo (kind)
  'alarms.kindFfuOffline': {
    vi: 'FFU mất liên lạc',
    en: 'FFU disconnected',
    zh: '风机过滤单元失联',
    th: 'FFU ขาดการเชื่อมต่อ',
  },
  'alarms.kindFfuAlarm': {
    vi: 'FFU báo lỗi',
    en: 'FFU fault',
    zh: '风机过滤单元故障',
    th: 'FFU ขัดข้อง',
  },
  'alarms.kindParticleOverLimit': {
    vi: 'Hạt vượt ngưỡng',
    en: 'Particles over limit',
    zh: '粒子超标',
    th: 'อนุภาคเกินเกณฑ์',
  },
  'alarms.kindWindOutOfRange': {
    vi: 'Gió ngoài dải',
    en: 'Wind speed out of range',
    zh: '风速超范围',
    th: 'ความเร็วลมนอกช่วง',
  },
  'alarms.kindPressureOutOfRange': {
    vi: 'Chênh áp ngoài dải',
    en: 'Differential pressure out of range',
    zh: '压差超范围',
    th: 'ความดันต่างนอกช่วง',
  },
  'alarms.kindTempOutOfRange': {
    vi: 'Nhiệt độ ngoài dải',
    en: 'Temperature out of range',
    zh: '温度超范围',
    th: 'อุณหภูมินอกช่วง',
  },
  'alarms.kindHumidOutOfRange': {
    vi: 'Độ ẩm ngoài dải',
    en: 'Humidity out of range',
    zh: '湿度超范围',
    th: 'ความชื้นนอกช่วง',
  },
  'alarms.kindHvacCdu': {
    vi: 'Lỗi dàn nóng (CDU)',
    en: 'Condenser (CDU) fault',
    zh: '冷凝器(CDU)故障',
    th: 'คอนเดนเซอร์ (CDU) ขัดข้อง',
  },
  'alarms.kindHvacFan': {
    vi: 'Lỗi quạt cấp gió (AHU)',
    en: 'Supply fan fault',
    zh: '送风机故障',
    th: 'พัดลมจ่ายลมขัดข้อง',
  },
  'alarms.kindHvacHt': {
    vi: 'Lỗi dàn gia nhiệt',
    en: 'Heater fault',
    zh: '加热器故障',
    th: 'ฮีตเตอร์ขัดข้อง',
  },
  'alarms.kindHvacLoc': {
    vi: 'Bộ lọc bẩn (chênh áp cao)',
    en: 'Filter clogged (high ΔP)',
    zh: '过滤器堵塞(压差高)',
    th: 'ไส้กรองอุดตัน (ΔP สูง)',
  },

  // Chỉ số (metric)
  'alarms.metricWindSpeed': { vi: 'Tốc gió', en: 'Wind speed', zh: '风速', th: 'ความเร็วลม' },

  // Chân bảng
  'alarms.footerGateway': {
    vi: 'Hiển thị {count} cảnh báo gần nhất của gateway · tự làm mới 20s.',
    en: 'Showing {count} latest alarms for this gateway · auto-refresh 20s.',
    zh: '显示此网关最近 {count} 条报警 · 每 20 秒自动刷新。',
    th: 'แสดงการแจ้งเตือนล่าสุด {count} รายการของเกตเวย์ · รีเฟรชอัตโนมัติทุก 20 วินาที',
  },
  'alarms.footerCount': {
    vi: '{count} cảnh báo · tự làm mới 20s.',
    en: '{count} alarms · auto-refresh 20s.',
    zh: '{count} 条报警 · 每 20 秒自动刷新。',
    th: 'การแจ้งเตือน {count} รายการ · รีเฟรชอัตโนมัติทุก 20 วินาที',
  },
  'alarms.footerLog': {
    vi: '{count} dòng · ghi cả quyết định engine ở chế độ giám sát (shadow).',
    en: '{count} entries · includes engine decisions in shadow (monitoring) mode.',
    zh: '{count} 条记录 · 包含影子（监控）模式下的引擎决策。',
    th: '{count} รายการ · รวมการตัดสินใจของเอนจินในโหมดเฝ้าติดตาม (shadow)',
  },
} satisfies Dict;
