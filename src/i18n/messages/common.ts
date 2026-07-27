import type { Dict } from './types';

/**
 * TỪ VỰNG DÙNG CHUNG toàn app — nút, nhãn, đơn vị, trạng thái lặp lại ở nhiều màn.
 * Mọi feature ưu tiên DÙNG LẠI khoá common.* thay vì tự định nghĩa lại
 * (Lưu/Huỷ/Đang tải/Không có dữ liệu/nhiệt độ/độ ẩm…). Chỉ agent common được thêm khoá vào đây.
 */
export const common = {
  // Hành động (nút)
  'common.save': { vi: 'Lưu', en: 'Save', zh: '保存', th: 'บันทึก' },
  'common.cancel': { vi: 'Huỷ', en: 'Cancel', zh: '取消', th: 'ยกเลิก' },
  'common.close': { vi: 'Đóng', en: 'Close', zh: '关闭', th: 'ปิด' },
  'common.apply': { vi: 'Áp dụng', en: 'Apply', zh: '应用', th: 'ใช้งาน' },
  'common.confirm': { vi: 'Xác nhận', en: 'Confirm', zh: '确认', th: 'ยืนยัน' },
  'common.delete': { vi: 'Xoá', en: 'Delete', zh: '删除', th: 'ลบ' },
  'common.edit': { vi: 'Sửa', en: 'Edit', zh: '编辑', th: 'แก้ไข' },
  'common.add': { vi: 'Thêm', en: 'Add', zh: '添加', th: 'เพิ่ม' },
  'common.create': { vi: 'Tạo mới', en: 'Create', zh: '新建', th: 'สร้างใหม่' },
  'common.update': { vi: 'Cập nhật', en: 'Update', zh: '更新', th: 'อัปเดต' },
  'common.search': { vi: 'Tìm kiếm', en: 'Search', zh: '搜索', th: 'ค้นหา' },
  'common.refresh': { vi: 'Làm mới', en: 'Refresh', zh: '刷新', th: 'รีเฟรช' },
  'common.retry': { vi: 'Thử lại', en: 'Retry', zh: '重试', th: 'ลองใหม่' },
  'common.reset': { vi: 'Đặt lại', en: 'Reset', zh: '重置', th: 'รีเซ็ต' },
  'common.export': { vi: 'Xuất', en: 'Export', zh: '导出', th: 'ส่งออก' },
  'common.exportCsv': { vi: 'Xuất CSV', en: 'Export CSV', zh: '导出 CSV', th: 'ส่งออก CSV' },
  'common.select': { vi: 'Chọn', en: 'Select', zh: '选择', th: 'เลือก' },
  'common.viewAll': { vi: 'Xem tất cả', en: 'View all', zh: '查看全部', th: 'ดูทั้งหมด' },
  'common.viewDetail': {
    vi: 'Xem chi tiết',
    en: 'View details',
    zh: '查看详情',
    th: 'ดูรายละเอียด',
  },

  // Trạng thái / kết quả
  'common.loading': { vi: 'Đang tải…', en: 'Loading…', zh: '加载中…', th: 'กำลังโหลด…' },
  'common.saving': { vi: 'Đang lưu…', en: 'Saving…', zh: '保存中…', th: 'กำลังบันทึก…' },
  'common.processing': { vi: 'Đang xử lý…', en: 'Processing…', zh: '处理中…', th: 'กำลังดำเนินการ…' },
  'common.noData': { vi: 'Không có dữ liệu', en: 'No data', zh: '暂无数据', th: 'ไม่มีข้อมูล' },
  'common.empty': { vi: 'Trống', en: 'Empty', zh: '空', th: 'ว่างเปล่า' },
  'common.success': { vi: 'Thành công', en: 'Success', zh: '成功', th: 'สำเร็จ' },
  'common.error': {
    vi: 'Có lỗi xảy ra',
    en: 'An error occurred',
    zh: '发生错误',
    th: 'เกิดข้อผิดพลาด',
  },
  'common.saved': { vi: 'Đã lưu', en: 'Saved', zh: '已保存', th: 'บันทึกแล้ว' },
  'common.deleted': { vi: 'Đã xoá', en: 'Deleted', zh: '已删除', th: 'ลบแล้ว' },
  'common.created': { vi: 'Đã tạo', en: 'Created', zh: '已创建', th: 'สร้างแล้ว' },
  'common.updated': { vi: 'Đã cập nhật', en: 'Updated', zh: '已更新', th: 'อัปเดตแล้ว' },
  'common.required': { vi: 'Bắt buộc', en: 'Required', zh: '必填', th: 'จำเป็น' },
  'common.rtConnected': {
    vi: 'Đã kết nối máy chủ realtime',
    en: 'Connected to realtime server',
    zh: '已连接实时服务器',
    th: 'เชื่อมต่อเซิร์ฟเวอร์เรียลไทม์แล้ว',
  },
  'common.rtDisconnected': {
    vi: 'Mất kết nối máy chủ realtime',
    en: 'Disconnected from realtime server',
    zh: '与实时服务器断开连接',
    th: 'ขาดการเชื่อมต่อเซิร์ฟเวอร์เรียลไทม์',
  },

  // Trạng thái thiết bị / cảnh báo
  'common.online': { vi: 'Trực tuyến', en: 'Online', zh: '在线', th: 'ออนไลน์' },
  'common.offline': { vi: 'Ngoại tuyến', en: 'Offline', zh: '离线', th: 'ออฟไลน์' },
  'common.alert': { vi: 'Cảnh báo', en: 'Alert', zh: '报警', th: 'การแจ้งเตือน' },
  'common.warning': { vi: 'Cảnh báo', en: 'Warning', zh: '警告', th: 'คำเตือน' },
  'common.normal': { vi: 'Bình thường', en: 'Normal', zh: '正常', th: 'ปกติ' },
  'common.danger': { vi: 'Nguy hiểm', en: 'Critical', zh: '危险', th: 'อันตราย' },

  // Nhãn bảng / trường
  'common.status': { vi: 'Trạng thái', en: 'Status', zh: '状态', th: 'สถานะ' },
  'common.name': { vi: 'Tên', en: 'Name', zh: '名称', th: 'ชื่อ' },
  'common.type': { vi: 'Loại', en: 'Type', zh: '类型', th: 'ประเภท' },
  'common.time': { vi: 'Thời gian', en: 'Time', zh: '时间', th: 'เวลา' },
  'common.value': { vi: 'Giá trị', en: 'Value', zh: '数值', th: 'ค่า' },
  'common.actions': { vi: 'Thao tác', en: 'Actions', zh: '操作', th: 'การดำเนินการ' },
  'common.note': { vi: 'Ghi chú', en: 'Note', zh: '备注', th: 'หมายเหตุ' },
  'common.all': { vi: 'Tất cả', en: 'All', zh: '全部', th: 'ทั้งหมด' },
  'common.from': { vi: 'Từ', en: 'From', zh: '从', th: 'จาก' },
  'common.to': { vi: 'Đến', en: 'To', zh: '至', th: 'ถึง' },
  'common.today': { vi: 'Hôm nay', en: 'Today', zh: '今天', th: 'วันนี้' },
  'common.yesterday': { vi: 'Hôm qua', en: 'Yesterday', zh: '昨天', th: 'เมื่อวาน' },
  'common.selectPlaceholder': { vi: 'Chọn…', en: 'Select…', zh: '请选择…', th: 'เลือก…' },
  'common.searchPlaceholder': { vi: 'Tìm kiếm…', en: 'Search…', zh: '搜索…', th: 'ค้นหา…' },

  // Phân trang
  'common.page': { vi: 'Trang', en: 'Page', zh: '页', th: 'หน้า' },
  'common.prev': { vi: 'Trước', en: 'Previous', zh: '上一页', th: 'ก่อนหน้า' },
  'common.next': { vi: 'Sau', en: 'Next', zh: '下一页', th: 'ถัดไป' },

  // Đơn vị thời gian
  'common.minute': { vi: 'phút', en: 'min', zh: '分钟', th: 'นาที' },
  'common.hour': { vi: 'giờ', en: 'hour', zh: '小时', th: 'ชั่วโมง' },
  'common.day': { vi: 'ngày', en: 'day', zh: '天', th: 'วัน' },
  'common.second': { vi: 'giây', en: 'sec', zh: '秒', th: 'วินาที' },

  // Thực thể miền phòng sạch
  'common.factory': { vi: 'Nhà máy', en: 'Factory', zh: '工厂', th: 'โรงงาน' },
  'common.branch': { vi: 'Chi nhánh', en: 'Branch', zh: '分厂', th: 'สาขา' },
  'common.zone': { vi: 'Khu vực', en: 'Zone', zh: '区域', th: 'โซน' },
  'common.device': { vi: 'Thiết bị', en: 'Device', zh: '设备', th: 'อุปกรณ์' },
  'common.machine': { vi: 'Máy', en: 'Machine', zh: '设备', th: 'เครื่อง' },
  'common.temperature': { vi: 'Nhiệt độ', en: 'Temperature', zh: '温度', th: 'อุณหภูมิ' },
  'common.humidity': { vi: 'Độ ẩm', en: 'Humidity', zh: '湿度', th: 'ความชื้น' },
  'common.pressure': { vi: 'Chênh áp', en: 'Diff. pressure', zh: '压差', th: 'ความดันต่าง' },
  'common.particles': { vi: 'Hạt bụi', en: 'Particles', zh: '尘埃粒子', th: 'อนุภาคฝุ่น' },
  'common.overview': { vi: 'Tổng quan', en: 'Overview', zh: '总览', th: 'ภาพรวม' },
  'common.history': { vi: 'Lịch sử', en: 'History', zh: '历史', th: 'ประวัติ' },
  'common.settings': { vi: 'Cài đặt', en: 'Settings', zh: '设置', th: 'การตั้งค่า' },
  'common.threshold': { vi: 'Ngưỡng', en: 'Threshold', zh: '阈值', th: 'ค่าเกณฑ์' },

  // Trạng thái trống / sắp có
  'common.comingSoon': {
    vi: 'Màn hình này sẽ được dựng ở giai đoạn tiếp theo theo phạm vi báo giá.',
    en: 'This screen will be built in a later phase per the quotation scope.',
    zh: '此界面将根据报价范围在后续阶段构建。',
    th: 'หน้าจอนี้จะถูกสร้างในระยะถัดไปตามขอบเขตใบเสนอราคา',
  },

  // Trang landing (điều hướng theo quyền)
  'common.redirecting': {
    vi: 'Đang chuyển hướng…',
    en: 'Redirecting…',
    zh: '正在跳转…',
    th: 'กำลังเปลี่ยนเส้นทาง…',
  },
  'common.noPermission': {
    vi: 'Chưa được cấp quyền',
    en: 'No permission granted',
    zh: '尚未授权',
    th: 'ยังไม่ได้รับสิทธิ์',
  },
  'common.noPermissionHint': {
    vi: 'Tài khoản của bạn chưa được cấp quyền vào màn hình nào. Liên hệ quản trị viên.',
    en: 'Your account has no access to any screen yet. Contact your administrator.',
    zh: '您的账户尚无任何界面访问权限，请联系管理员。',
    th: 'บัญชีของคุณยังไม่มีสิทธิ์เข้าถึงหน้าจอใด ๆ โปรดติดต่อผู้ดูแลระบบ',
  },
  'common.logout': { vi: 'Đăng xuất', en: 'Log out', zh: '退出登录', th: 'ออกจากระบบ' },

  // Thanh điều khiển & ngưỡng môi trường (EnvControlBar)
  'common.envControlTitle': {
    vi: 'ĐIỀU KHIỂN & NGƯỠNG',
    en: 'CONTROLS & THRESHOLDS',
    zh: '控制与阈值',
    th: 'การควบคุมและค่าเกณฑ์',
  },
  'common.lighting': { vi: 'Chiếu sáng', en: 'Lighting', zh: '照明', th: 'แสงสว่าง' },
  'common.on': { vi: 'Bật', en: 'On', zh: '开', th: 'เปิด' },
  'common.off': { vi: 'Tắt', en: 'Off', zh: '关', th: 'ปิด' },
  'common.manual': { vi: 'Thủ công', en: 'Manual', zh: '手动', th: 'ด้วยตนเอง' },
  'common.auto': { vi: 'Tự động', en: 'Auto', zh: '自动', th: 'อัตโนมัติ' },
  'common.peopleFlow': {
    vi: 'Lưu lượng người',
    en: 'People flow',
    zh: '人员流量',
    th: 'ปริมาณคน',
  },
  'common.entering': { vi: 'Vào', en: 'In', zh: '进入', th: 'เข้า' },
  'common.exiting': { vi: 'Ra', en: 'Out', zh: '离开', th: 'ออก' },
  'common.inRoom': { vi: 'Trong phòng', en: 'In room', zh: '室内', th: 'ในห้อง' },
  'common.resetCounter': {
    vi: 'Đặt lại bộ đếm',
    en: 'Reset counter',
    zh: '重置计数器',
    th: 'รีเซ็ตตัวนับ',
  },
  'common.pressureAndWind': {
    vi: 'Chênh áp & Gió',
    en: 'Diff. pressure & Wind',
    zh: '压差与风速',
    th: 'ความดันต่างและลม',
  },
  'common.pressureHint': { vi: 'dưới ≥ 8', en: 'lower ≥ 8', zh: '下方 ≥ 8', th: 'ด้านล่าง ≥ 8' },
  'common.windSpeed': { vi: 'Tốc độ gió', en: 'Wind speed', zh: '风速', th: 'ความเร็วลม' },
  'common.monitorPressureAirflow': {
    vi: 'Theo dõi áp suất & lưu lượng gió phòng sạch',
    en: 'Monitor cleanroom pressure & airflow',
    zh: '监测洁净室压力与气流',
    th: 'ตรวจสอบความดันและการไหลของอากาศในห้องคลีนรูม',
  },
  'common.alarmThreshold': {
    vi: 'Ngưỡng cảnh báo',
    en: 'Alarm threshold',
    zh: '报警阈值',
    th: 'ค่าเกณฑ์สัญญาณเตือน',
  },

  // Phân trang (aria)
  'common.prevPage': { vi: 'Trang trước', en: 'Previous page', zh: '上一页', th: 'หน้าก่อนหน้า' },
  'common.nextPage': { vi: 'Trang sau', en: 'Next page', zh: '下一页', th: 'หน้าถัดไป' },

  // Chọn ngày giờ (DateTimePicker)
  'common.pickDateTime': {
    vi: 'Chọn ngày giờ',
    en: 'Pick date & time',
    zh: '选择日期时间',
    th: 'เลือกวันที่และเวลา',
  },
  'common.hourLabel': { vi: 'Giờ', en: 'Hour', zh: '小时', th: 'ชั่วโมง' },
  'common.minuteLabel': { vi: 'Phút', en: 'Minute', zh: '分钟', th: 'นาที' },
  'common.done': { vi: 'Xong', en: 'Done', zh: '完成', th: 'เสร็จสิ้น' },

  // Lịch tháng (MonthCalendar)
  'common.mon': { vi: 'T2', en: 'Mon', zh: '一', th: 'จ.' },
  'common.tue': { vi: 'T3', en: 'Tue', zh: '二', th: 'อ.' },
  'common.wed': { vi: 'T4', en: 'Wed', zh: '三', th: 'พ.' },
  'common.thu': { vi: 'T5', en: 'Thu', zh: '四', th: 'พฤ.' },
  'common.fri': { vi: 'T6', en: 'Fri', zh: '五', th: 'ศ.' },
  'common.sat': { vi: 'T7', en: 'Sat', zh: '六', th: 'ส.' },
  'common.sun': { vi: 'CN', en: 'Sun', zh: '日', th: 'อา.' },
  'common.monthYear': {
    vi: 'Tháng {month}/{year}',
    en: '{month}/{year}',
    zh: '{year}年{month}月',
    th: 'เดือน {month}/{year}',
  },
  'common.prevMonth': { vi: 'Tháng trước', en: 'Previous month', zh: '上个月', th: 'เดือนก่อนหน้า' },
  'common.nextMonth': { vi: 'Tháng sau', en: 'Next month', zh: '下个月', th: 'เดือนถัดไป' },

  // Chu kỳ chốt mẫu hiển thị (SampleRateSelect)
  'common.instant': { vi: 'Tức thì', en: 'Instant', zh: '实时', th: 'ทันที' },
  'common.nSeconds': { vi: '{n} giây', en: '{n} sec', zh: '{n} 秒', th: '{n} วินาที' },
  'common.nMinutes': { vi: '{n} phút', en: '{n} min', zh: '{n} 分钟', th: '{n} นาที' },
  'common.sampleRateTitle': {
    vi: 'Chu kỳ cập nhật số liệu hiển thị',
    en: 'Display data refresh interval',
    zh: '显示数据刷新周期',
    th: 'รอบการอัปเดตข้อมูลที่แสดง',
  },
} satisfies Dict;
