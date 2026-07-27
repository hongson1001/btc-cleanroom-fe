import type { Dict } from './types';

/** Quản lý thiết bị: DevicesPage, DeviceFormDialog. */
export const devices = {
  // Tiêu đề trang (thanh header AppShell)
  'devices.pageTitle': { vi: 'Thiết bị', en: 'Devices', zh: '设备', th: 'อุปกรณ์' },
  // Panel / tiêu đề trang
  'devices.manageTitle': {
    vi: 'Quản lý thiết bị ({n})',
    en: 'Device management ({n})',
    zh: '设备管理（{n}）',
    th: 'จัดการอุปกรณ์ ({n})',
  },
  'devices.addDevice': {
    vi: 'Thêm thiết bị',
    en: 'Add device',
    zh: '添加设备',
    th: 'เพิ่มอุปกรณ์',
  },

  // Đoạn giới thiệu (bọc quanh nhãn "Auto")
  'devices.introBefore': {
    vi: 'Máy đếm hạt tự được nhận khi gửi dữ liệu lần đầu (gắn nhãn',
    en: 'Particle counters are auto-registered on first data (labeled',
    zh: '尘埃粒子计数器首次发送数据时自动注册（标记为',
    th: 'เครื่องนับอนุภาคจะถูกลงทะเบียนอัตโนมัติเมื่อส่งข้อมูลครั้งแรก (ป้ายกำกับ',
  },
  'devices.introAfter': {
    vi: '). Đặt tên/phòng cho gọn, ẩn máy rác khỏi dashboard, hoặc xoá hẳn.',
    en: '). Give them a short name/room, hide junk devices from the dashboard, or delete them entirely.',
    zh: '）。可为其命名／分配房间，将无用设备从仪表盘隐藏，或彻底删除。',
    th: ') ตั้งชื่อ/ห้องให้กระชับ ซ่อนอุปกรณ์ที่ไม่ใช้จากแดชบอร์ด หรือลบทิ้งทั้งหมด',
  },

  // Tìm kiếm
  'devices.searchPlaceholder': {
    vi: 'Tìm mã, tên, phòng…',
    en: 'Search code, name, room…',
    zh: '搜索编号、名称、房间…',
    th: 'ค้นหารหัส ชื่อ ห้อง…',
  },

  // Tiêu đề cột bảng
  'devices.colCode': { vi: 'Mã', en: 'Code', zh: '编号', th: 'รหัส' },
  'devices.displayName': {
    vi: 'Tên hiển thị',
    en: 'Display name',
    zh: '显示名称',
    th: 'ชื่อที่แสดง',
  },
  'devices.colRoom': { vi: 'Phòng', en: 'Room', zh: '房间', th: 'ห้อง' },
  'devices.position': { vi: 'Vị trí', en: 'Position', zh: '位置', th: 'ตำแหน่ง' },

  // Nhãn / badge trạng thái
  'devices.autoTitle': {
    vi: 'Tự nhận từ MQTT — nên đặt tên',
    en: 'Auto-registered from MQTT — please name it',
    zh: '通过 MQTT 自动注册 — 建议命名',
    th: 'ลงทะเบียนอัตโนมัติจาก MQTT — ควรตั้งชื่อ',
  },
  'devices.hidden': { vi: 'Đã ẩn', en: 'Hidden', zh: '已隐藏', th: 'ซ่อนแล้ว' },
  'devices.visible': { vi: 'Hiển thị', en: 'Visible', zh: '显示', th: 'แสดง' },

  // Tooltip thao tác
  'devices.editTooltip': {
    vi: 'Sửa tên/phòng/vị trí',
    en: 'Edit name/room/position',
    zh: '编辑名称／房间／位置',
    th: 'แก้ไขชื่อ/ห้อง/ตำแหน่ง',
  },
  'devices.showOnDashboard': {
    vi: 'Hiện trên dashboard',
    en: 'Show on dashboard',
    zh: '在仪表盘显示',
    th: 'แสดงบนแดชบอร์ด',
  },
  'devices.hideFromDashboard': {
    vi: 'Ẩn khỏi dashboard',
    en: 'Hide from dashboard',
    zh: '从仪表盘隐藏',
    th: 'ซ่อนจากแดชบอร์ด',
  },

  // Trạng thái trống
  'devices.emptyList': {
    vi: 'Chưa có thiết bị. Máy sẽ tự xuất hiện khi gửi dữ liệu lên MQTT.',
    en: 'No devices yet. They will appear automatically when they publish data over MQTT.',
    zh: '暂无设备。设备通过 MQTT 发送数据时将自动出现。',
    th: 'ยังไม่มีอุปกรณ์ อุปกรณ์จะปรากฏโดยอัตโนมัติเมื่อส่งข้อมูลผ่าน MQTT',
  },

  // Toast / xác nhận (bảng)
  'devices.toggleStatusFailed': {
    vi: 'Lỗi đổi trạng thái',
    en: 'Failed to change status',
    zh: '更改状态失败',
    th: 'เปลี่ยนสถานะไม่สำเร็จ',
  },
  'devices.confirmDelete': {
    vi: 'Xoá thiết bị "{name}" ({id}) và TOÀN BỘ dữ liệu của nó? Nếu máy còn gửi dữ liệu, nó sẽ tự xuất hiện lại.',
    en: 'Delete device "{name}" ({id}) and ALL of its data? If the device keeps sending data, it will reappear automatically.',
    zh: '删除设备“{name}”（{id}）及其全部数据？如果设备继续发送数据，它将自动重新出现。',
    th: 'ลบอุปกรณ์ "{name}" ({id}) และข้อมูลทั้งหมดของอุปกรณ์นี้หรือไม่? หากอุปกรณ์ยังส่งข้อมูลอยู่ อุปกรณ์จะปรากฏขึ้นใหม่โดยอัตโนมัติ',
  },
  'devices.deleted': {
    vi: 'Đã xoá thiết bị',
    en: 'Device deleted',
    zh: '设备已删除',
    th: 'ลบอุปกรณ์แล้ว',
  },
  'devices.deleteFailed': {
    vi: 'Xoá thất bại',
    en: 'Delete failed',
    zh: '删除失败',
    th: 'ลบไม่สำเร็จ',
  },

  // Dialog thêm/sửa
  'devices.updateTitle': {
    vi: 'Cập nhật thiết bị',
    en: 'Update device',
    zh: '更新设备',
    th: 'อัปเดตอุปกรณ์',
  },
  'devices.codeLabel': {
    vi: 'Mã thiết bị',
    en: 'Device code',
    zh: '设备编号',
    th: 'รหัสอุปกรณ์',
  },
  'devices.codeEg': { vi: 'VD: MIC-33', en: 'e.g. MIC-33', zh: '例如：MIC-33', th: 'เช่น MIC-33' },
  'devices.codeHint': {
    vi: 'Phải TRÙNG mã máy gửi MQTT (cleanroom/<mã>/particle) thì dữ liệu mới khớp vào máy này.',
    en: 'Must EXACTLY match the ID the device publishes on MQTT (cleanroom/<id>/particle) so its data maps to this device.',
    zh: '必须与设备通过 MQTT 发送的编号完全一致（cleanroom/<id>/particle），数据才能匹配到此设备。',
    th: 'ต้องตรงกับรหัสที่อุปกรณ์ส่งผ่าน MQTT (cleanroom/<id>/particle) ทุกตัวอักษร ข้อมูลจึงจะจับคู่กับอุปกรณ์นี้',
  },
  'devices.displayNameEg': {
    vi: 'VD: Particle Counter 33',
    en: 'e.g. Particle Counter 33',
    zh: '例如：Particle Counter 33',
    th: 'เช่น Particle Counter 33',
  },
  'devices.roomLabel': {
    vi: 'Phòng / khu vực',
    en: 'Room / area',
    zh: '房间／区域',
    th: 'ห้อง / พื้นที่',
  },
  'devices.roomEg': {
    vi: 'VD: Phòng sạch A',
    en: 'e.g. Cleanroom A',
    zh: '例如：洁净室 A',
    th: 'เช่น ห้องคลีนรูม A',
  },
  'devices.positionEg': { vi: 'VD: 33#', en: 'e.g. 33#', zh: '例如：33#', th: 'เช่น 33#' },
  'devices.zoneLabel': {
    vi: 'Khu vực (Nhà máy / Chi nhánh / Khu vực)',
    en: 'Zone (Factory / Branch / Zone)',
    zh: '区域（工厂／分厂／区域）',
    th: 'โซน (โรงงาน / สาขา / โซน)',
  },
  'devices.noZone': {
    vi: '— Chưa gán khu vực —',
    en: '— No zone assigned —',
    zh: '— 未分配区域 —',
    th: '— ยังไม่ได้กำหนดโซน —',
  },
  'devices.noZonesHint': {
    vi: 'Chưa có khu vực nào — tạo ở trang “Cơ cấu tổ chức” trước.',
    en: 'No zones yet — create one on the “Organization” page first.',
    zh: '暂无区域 — 请先在“组织架构”页面创建。',
    th: 'ยังไม่มีโซน — กรุณาสร้างที่หน้า “โครงสร้างองค์กร” ก่อน',
  },

  // Validate / toast (dialog)
  'devices.codeInvalid': {
    vi: 'Mã chỉ gồm chữ/số/ . _ - (tối đa 64 ký tự)',
    en: 'Code may contain only letters/digits/ . _ - (max 64 characters)',
    zh: '编号只能包含字母／数字／ . _ - （最多 64 个字符）',
    th: 'รหัสประกอบด้วยตัวอักษร/ตัวเลข/ . _ - เท่านั้น (สูงสุด 64 อักขระ)',
  },
  'devices.nameRequired': {
    vi: 'Nhập tên thiết bị',
    en: 'Enter a device name',
    zh: '请输入设备名称',
    th: 'กรอกชื่ออุปกรณ์',
  },
  'devices.updated': {
    vi: 'Đã cập nhật thiết bị',
    en: 'Device updated',
    zh: '设备已更新',
    th: 'อัปเดตอุปกรณ์แล้ว',
  },
  'devices.added': {
    vi: 'Đã thêm thiết bị',
    en: 'Device added',
    zh: '设备已添加',
    th: 'เพิ่มอุปกรณ์แล้ว',
  },
  'devices.saveFailed': {
    vi: 'Lưu thất bại',
    en: 'Save failed',
    zh: '保存失败',
    th: 'บันทึกไม่สำเร็จ',
  },
  'devices.addFailed': {
    vi: 'Thêm thất bại',
    en: 'Add failed',
    zh: '添加失败',
    th: 'เพิ่มไม่สำเร็จ',
  },
  // Điều khiển sensor (URS 7.1.6 / 7.3.6)
  'devices.powerOn': { vi: 'Bật sensor', en: 'Turn on', zh: '开启', th: 'เปิด' },
  'devices.powerOff': { vi: 'Tắt sensor', en: 'Turn off', zh: '关闭', th: 'ปิด' },
  'devices.zero': { vi: 'Đặt Zero-count', en: 'Zero count', zh: '归零', th: 'ตั้งค่าศูนย์' },
  'devices.powerSent': {
    vi: 'Đã gửi lệnh nguồn tới {name}',
    en: 'Power command sent to {name}',
    zh: '已向 {name} 发送电源指令',
    th: 'ส่งคำสั่งเปิด/ปิดไปยัง {name} แล้ว',
  },
  'devices.zeroSent': {
    vi: 'Đã gửi lệnh zero-count tới {name}',
    en: 'Zero-count command sent to {name}',
    zh: '已向 {name} 发送归零指令',
    th: 'ส่งคำสั่งตั้งค่าศูนย์ไปยัง {name} แล้ว',
  },
  'devices.controlFailed': {
    vi: 'Gửi lệnh điều khiển thất bại',
    en: 'Failed to send control command',
    zh: '发送控制指令失败',
    th: 'ส่งคำสั่งควบคุมไม่สำเร็จ',
  },
  'devices.confirmZero': {
    vi: 'Đặt ZERO-COUNT cho {name}? (dùng trước vận hành / khi báo động kéo dài)',
    en: 'Zero-count {name}? (before operation / after prolonged alarm)',
    zh: '对 {name} 归零？',
    th: 'ตั้งค่าศูนย์ {name}?',
  },
} satisfies Dict;
