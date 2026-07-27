import type { Dict } from './types';

/** Khung workspace gateway: header/tab, ProjectSelector, Sidebar, dialog thêm gateway/thiết bị. */
export const gateway = {
  // Loại thiết bị (nhãn tab tầng 1 + label-map)
  'gateway.typeParticle': {
    vi: 'Đếm hạt',
    en: 'Particle counting',
    zh: '尘埃粒子计数',
    th: 'การนับอนุภาค',
  },
  'gateway.typeTh': { vi: 'Nhiệt-Ẩm', en: 'Temp. & humidity', zh: '温湿度', th: 'อุณหภูมิ-ความชื้น' },
  'gateway.typeHvac': { vi: 'HVAC', en: 'HVAC', zh: '暖通空调', th: 'HVAC' },
  'gateway.typeClimate': {
    vi: 'Nhiệt độ-Độ ẩm & Chênh áp',
    en: 'Temp-Humidity & Pressure',
    zh: '温湿度与压差',
    th: 'อุณหภูมิ-ความชื้น และความดันต่าง',
  },

  // Tab con (tầng 2)
  'gateway.floorplan': { vi: 'Sơ đồ', en: 'Layout', zh: '平面图', th: 'ผังพื้นที่' },
  'gateway.spc': { vi: 'SPC', en: 'SPC', zh: 'SPC', th: 'SPC' },

  // Badge trạng thái gateway
  'gateway.badgeOnline': { vi: 'ĐANG ONLINE', en: 'ONLINE', zh: '在线', th: 'ออนไลน์' },
  'gateway.badgeOffline': { vi: 'OFFLINE', en: 'OFFLINE', zh: '离线', th: 'ออฟไลน์' },

  // Nút Nguồn (giám sát)
  'gateway.power': { vi: 'Nguồn', en: 'Power', zh: '电源', th: 'เปิด/ปิด' },
  'gateway.powerMonitoring': {
    vi: 'Nguồn (giám sát)',
    en: 'Power (monitoring)',
    zh: '电源（监控）',
    th: 'เปิด/ปิด (การเฝ้าติดตาม)',
  },
  'gateway.monitoring': { vi: 'Đang giám sát', en: 'Monitoring', zh: '监控中', th: 'กำลังเฝ้าติดตาม' },
  'gateway.powerOff': { vi: 'Đã tắt', en: 'Off', zh: '已关闭', th: 'ปิดแล้ว' },
  'gateway.receivingData': {
    vi: 'Đang nhận dữ liệu',
    en: 'Receiving data',
    zh: '正在接收数据',
    th: 'กำลังรับข้อมูล',
  },
  'gateway.offReadingsZero': {
    vi: 'Đã tắt — thông số về 0',
    en: 'Off — readings reset to 0',
    zh: '已关闭 — 参数归零',
    th: 'ปิดแล้ว — ค่าถูกรีเซ็ตเป็น 0',
  },
  'gateway.toggleTitle': {
    vi: 'Bật/tắt giám sát',
    en: 'Toggle monitoring',
    zh: '开启/关闭监控',
    th: 'เปิด/ปิดการเฝ้าติดตาม',
  },
  'gateway.noControlPerm': {
    vi: 'Không có quyền điều khiển',
    en: 'No control permission',
    zh: '无控制权限',
    th: 'ไม่มีสิทธิ์ควบคุม',
  },
  'gateway.enableOk': {
    vi: 'Đã bật giám sát gateway',
    en: 'Gateway monitoring enabled',
    zh: '已开启网关监控',
    th: 'เปิดการเฝ้าติดตามเกตเวย์แล้ว',
  },
  'gateway.disableOk': {
    vi: 'Đã tắt giám sát gateway',
    en: 'Gateway monitoring disabled',
    zh: '已关闭网关监控',
    th: 'ปิดการเฝ้าติดตามเกตเวย์แล้ว',
  },
  'gateway.toggleFail': {
    vi: 'Đổi trạng thái thất bại',
    en: 'Failed to change status',
    zh: '状态切换失败',
    th: 'เปลี่ยนสถานะไม่สำเร็จ',
  },

  // Điều hướng / trạng thái
  'gateway.exitToOrg': {
    vi: 'Thoát ra Cơ cấu tổ chức',
    en: 'Back to organization',
    zh: '返回组织架构',
    th: 'กลับสู่โครงสร้างองค์กร',
  },
  'gateway.notFound': {
    vi: 'Không tìm thấy gateway',
    en: 'Gateway not found',
    zh: '未找到网关',
    th: 'ไม่พบเกตเวย์',
  },
  'gateway.disabledWarn': {
    vi: 'Đã TẮT giám sát — mất kết nối gateway, mọi thông số về 0.',
    en: 'Monitoring is OFF — gateway disconnected, all readings reset to 0.',
    zh: '监控已关闭 — 网关连接中断，所有参数归零。',
    th: 'ปิดการเฝ้าติดตามแล้ว — เกตเวย์ขาดการเชื่อมต่อ ค่าทั้งหมดถูกรีเซ็ตเป็น 0',
  },
  'gateway.offlineWarn': {
    vi: 'Mất kết nối gateway — chưa nhận dữ liệu gần đây.',
    en: 'Gateway disconnected — no recent data received.',
    zh: '网关连接中断 — 近期未收到数据。',
    th: 'เกตเวย์ขาดการเชื่อมต่อ — ยังไม่ได้รับข้อมูลล่าสุด',
  },
  'gateway.exceedThreshold': {
    vi: 'Vượt ngưỡng',
    en: 'Threshold exceeded',
    zh: '超过阈值',
    th: 'เกินเกณฑ์',
  },

  // Danh sách thiết bị / gỡ thiết bị
  'gateway.noDevices': {
    vi: 'Gateway chưa có thiết bị nào.',
    en: 'This gateway has no devices yet.',
    zh: '该网关暂无任何设备。',
    th: 'เกตเวย์นี้ยังไม่มีอุปกรณ์',
  },
  'gateway.devicesTitle': {
    vi: 'Thiết bị ({count})',
    en: 'Devices ({count})',
    zh: '设备 ({count})',
    th: 'อุปกรณ์ ({count})',
  },
  'gateway.removeDevice': {
    vi: 'Gỡ thiết bị',
    en: 'Remove device',
    zh: '移除设备',
    th: 'นำอุปกรณ์ออก',
  },
  'gateway.removeConfirm': {
    vi: 'Gỡ thiết bị "{name}" khỏi gateway? (xoá cả dữ liệu)',
    en: 'Remove device "{name}" from gateway? (its data will also be deleted)',
    zh: '将设备"{name}"从网关移除？（同时删除其数据）',
    th: 'นำอุปกรณ์ "{name}" ออกจากเกตเวย์หรือไม่? (ข้อมูลจะถูกลบด้วย)',
  },
  'gateway.removeDeviceOk': {
    vi: 'Đã gỡ thiết bị',
    en: 'Device removed',
    zh: '已移除设备',
    th: 'นำอุปกรณ์ออกแล้ว',
  },
  'gateway.removeDeviceFail': {
    vi: 'Gỡ thiết bị thất bại',
    en: 'Failed to remove device',
    zh: '移除设备失败',
    th: 'นำอุปกรณ์ออกไม่สำเร็จ',
  },

  // THÔNG TIN DỰ ÁN (selector + info)
  'gateway.projectInfo': {
    vi: 'Thông tin dự án',
    en: 'Project information',
    zh: '项目信息',
    th: 'ข้อมูลโครงการ',
  },
  'gateway.factoryCompany': {
    vi: 'Nhà máy / Công ty',
    en: 'Factory / Company',
    zh: '工厂 / 公司',
    th: 'โรงงาน / บริษัท',
  },
  'gateway.selectFactory': {
    vi: 'Chọn nhà máy…',
    en: 'Select factory…',
    zh: '选择工厂…',
    th: 'เลือกโรงงาน…',
  },
  'gateway.selectBranch': {
    vi: 'Chọn chi nhánh…',
    en: 'Select branch…',
    zh: '选择分厂…',
    th: 'เลือกสาขา…',
  },
  'gateway.selectZone': {
    vi: 'Chọn khu vực…',
    en: 'Select zone…',
    zh: '选择区域…',
    th: 'เลือกโซน…',
  },
  'gateway.gatewayLabel': { vi: 'Gateway', en: 'Gateway', zh: '网关', th: 'เกตเวย์' },
  'gateway.selectGateway': {
    vi: 'Chọn gateway…',
    en: 'Select gateway…',
    zh: '选择网关…',
    th: 'เลือกเกตเวย์…',
  },
  'gateway.isoClass': {
    vi: 'Cấp sạch',
    en: 'ISO class',
    zh: 'ISO 洁净度等级',
    th: 'ระดับความสะอาด ISO',
  },
  'gateway.noZoneAssigned': {
    vi: 'Chưa gán khu vực — vào Cơ cấu tổ chức để gán gateway vào khu vực.',
    en: 'No zone assigned — go to Organization to assign this gateway to a zone.',
    zh: '尚未分配区域 — 请前往组织架构将网关分配到区域。',
    th: 'ยังไม่ได้กำหนดโซน — ไปที่โครงสร้างองค์กรเพื่อกำหนดเกตเวย์ให้กับโซน',
  },
  'gateway.codePrefix': {
    vi: 'Mã: {code}',
    en: 'Code: {code}',
    zh: '编号：{code}',
    th: 'รหัส: {code}',
  },
  'gateway.roomPrefix': {
    vi: 'Phòng: {room}',
    en: 'Room: {room}',
    zh: '房间：{room}',
    th: 'ห้อง: {room}',
  },

  // Sidebar danh sách máy
  'gateway.machineList': {
    vi: 'Danh sách máy',
    en: 'Machine list',
    zh: '设备列表',
    th: 'รายการเครื่อง',
  },
  'gateway.searchMachine': {
    vi: 'Tìm máy…',
    en: 'Search machine…',
    zh: '搜索设备…',
    th: 'ค้นหาเครื่อง…',
  },
  'gateway.noMachine': { vi: 'Không có máy', en: 'No machines', zh: '无设备', th: 'ไม่มีเครื่อง' },
  'gateway.noMatch': {
    vi: 'Không khớp từ khoá.',
    en: 'No matching keyword.',
    zh: '无匹配关键词。',
    th: 'ไม่พบคำค้นที่ตรงกัน',
  },
  'gateway.noParticleMachine': {
    vi: 'Chưa có máy đếm hạt.',
    en: 'No particle counters yet.',
    zh: '暂无尘埃粒子计数器。',
    th: 'ยังไม่มีเครื่องนับอนุภาค',
  },

  // Dialog thêm/sửa gateway
  'gateway.enterGatewayName': {
    vi: 'Nhập tên gateway',
    en: 'Enter gateway name',
    zh: '请输入网关名称',
    th: 'กรอกชื่อเกตเวย์',
  },
  'gateway.serialRule': {
    vi: 'Serial chỉ gồm chữ/số/ . _ - (tối đa 64 ký tự)',
    en: 'Serial may contain letters/digits/ . _ - (max 64 characters)',
    zh: '序列号仅可包含字母/数字/ . _ -（最多64个字符）',
    th: 'ซีเรียลใช้ได้เฉพาะตัวอักษร/ตัวเลข/ . _ - (สูงสุด 64 ตัวอักษร)',
  },
  'gateway.updateGatewayOk': {
    vi: 'Đã cập nhật gateway',
    en: 'Gateway updated',
    zh: '已更新网关',
    th: 'อัปเดตเกตเวย์แล้ว',
  },
  'gateway.addGatewayOk': {
    vi: 'Đã thêm gateway',
    en: 'Gateway added',
    zh: '已添加网关',
    th: 'เพิ่มเกตเวย์แล้ว',
  },
  'gateway.saveFail': { vi: 'Lưu thất bại', en: 'Save failed', zh: '保存失败', th: 'บันทึกไม่สำเร็จ' },
  'gateway.editGateway': {
    vi: 'Cập nhật gateway',
    en: 'Update gateway',
    zh: '更新网关',
    th: 'อัปเดตเกตเวย์',
  },
  'gateway.addGateway': {
    vi: 'Thêm gateway',
    en: 'Add gateway',
    zh: '添加网关',
    th: 'เพิ่มเกตเวย์',
  },
  'gateway.gatewayName': {
    vi: 'Tên gateway',
    en: 'Gateway name',
    zh: '网关名称',
    th: 'ชื่อเกตเวย์',
  },
  'gateway.gatewayNamePlaceholder': {
    vi: 'VD: Gateway phòng sạch A',
    en: 'e.g. Cleanroom A gateway',
    zh: '例：洁净室A网关',
    th: 'เช่น เกตเวย์ห้องคลีนรูม A',
  },
  'gateway.serialGateway': {
    vi: 'Serial (SERIAL_GATEWAY)',
    en: 'Serial (SERIAL_GATEWAY)',
    zh: '序列号 (SERIAL_GATEWAY)',
    th: 'ซีเรียล (SERIAL_GATEWAY)',
  },
  'gateway.serialPlaceholder': {
    vi: 'VD: 028...3341',
    en: 'e.g. 028...3341',
    zh: '例：028...3341',
    th: 'เช่น 028...3341',
  },
  'gateway.serialHint': {
    vi: 'Card hiện ONLINE khi batch MQTT của serial này về.',
    en: 'The card shows ONLINE when an MQTT batch for this serial arrives.',
    zh: '当此序列号的 MQTT 批次数据到达时，卡片显示在线。',
    th: 'การ์ดจะแสดงออนไลน์เมื่อชุดข้อมูล MQTT ของซีเรียลนี้เข้ามา',
  },

  // Dialog thêm thiết bị (3 bước)
  'gateway.addDevice': {
    vi: 'Thêm thiết bị',
    en: 'Add device',
    zh: '添加设备',
    th: 'เพิ่มอุปกรณ์',
  },
  'gateway.selectDeviceType': {
    vi: 'Chọn loại thiết bị',
    en: 'Select device type',
    zh: '请选择设备类型',
    th: 'เลือกประเภทอุปกรณ์',
  },
  'gateway.selectOrEnterSerial': {
    vi: 'Chọn hoặc nhập serial cảm biến',
    en: 'Select or enter sensor serial',
    zh: '请选择或输入传感器序列号',
    th: 'เลือกหรือกรอกซีเรียลเซนเซอร์',
  },
  'gateway.deviceIdRule': {
    vi: 'Mã thiết bị chỉ gồm chữ/số/ . _ - (tối đa 64 ký tự)',
    en: 'Device ID may contain letters/digits/ . _ - (max 64 characters)',
    zh: '设备编号仅可包含字母/数字/ . _ -（最多64个字符）',
    th: 'รหัสอุปกรณ์ใช้ได้เฉพาะตัวอักษร/ตัวเลข/ . _ - (สูงสุด 64 ตัวอักษร)',
  },
  'gateway.enterDeviceName': {
    vi: 'Nhập tên thiết bị',
    en: 'Enter device name',
    zh: '请输入设备名称',
    th: 'กรอกชื่ออุปกรณ์',
  },
  'gateway.addDeviceAtPosOk': {
    vi: 'Đã thêm thiết bị vào đúng vị trí trên sơ đồ',
    en: 'Device added at the selected position on the layout',
    zh: '已在平面图所选位置添加设备',
    th: 'เพิ่มอุปกรณ์ที่ตำแหน่งที่เลือกบนผังพื้นที่แล้ว',
  },
  'gateway.addDeviceOk': {
    vi: 'Đã thêm thiết bị vào gateway',
    en: 'Device added to gateway',
    zh: '已将设备添加到网关',
    th: 'เพิ่มอุปกรณ์เข้าเกตเวย์แล้ว',
  },
  'gateway.addDeviceFail': {
    vi: 'Thêm thiết bị thất bại',
    en: 'Failed to add device',
    zh: '添加设备失败',
    th: 'เพิ่มอุปกรณ์ไม่สำเร็จ',
  },
  'gateway.serial': { vi: 'Serial', en: 'Serial', zh: '序列号', th: 'ซีเรียล' },
  'gateway.info': { vi: 'Thông tin', en: 'Info', zh: '信息', th: 'ข้อมูล' },
  'gateway.deviceType': {
    vi: 'Loại thiết bị',
    en: 'Device type',
    zh: '设备类型',
    th: 'ประเภทอุปกรณ์',
  },
  'gateway.selectTypePlaceholder': {
    vi: 'Chọn loại…',
    en: 'Select type…',
    zh: '选择类型…',
    th: 'เลือกประเภท…',
  },
  'gateway.savedToTable': {
    vi: 'Lưu vào bảng',
    en: 'Saved to table',
    zh: '存入数据表',
    th: 'บันทึกลงตาราง',
  },
  'gateway.sensorSerial': {
    vi: 'Serial cảm biến (SERIAL_SENSOR)',
    en: 'Sensor serial (SERIAL_SENSOR)',
    zh: '传感器序列号 (SERIAL_SENSOR)',
    th: 'ซีเรียลเซนเซอร์ (SERIAL_SENSOR)',
  },
  'gateway.pickFromScan': {
    vi: 'Chọn từ tự-dò',
    en: 'Pick from scan',
    zh: '从扫描结果选择',
    th: 'เลือกจากผลสแกน',
  },
  'gateway.typeManually': {
    vi: 'Gõ tay',
    en: 'Type manually',
    zh: '手动输入',
    th: 'พิมพ์เอง',
  },
  'gateway.scanning': { vi: 'Đang dò…', en: 'Scanning…', zh: '扫描中…', th: 'กำลังสแกน…' },
  'gateway.serialsFound': {
    vi: '{count} serial phát hiện',
    en: '{count} serials found',
    zh: '发现 {count} 个序列号',
    th: 'พบ {count} ซีเรียล',
  },
  'gateway.noSerialFound': {
    vi: 'Chưa phát hiện serial',
    en: 'No serial detected',
    zh: '未检测到序列号',
    th: 'ไม่พบซีเรียล',
  },
  'gateway.rescan': { vi: 'Dò lại', en: 'Rescan', zh: '重新扫描', th: 'สแกนใหม่' },
  'gateway.noSerialInBatch': {
    vi: 'Chưa thấy serial nào trong batch — chuyển sang “Gõ tay”.',
    en: 'No serial found in the batch — switch to "Type manually".',
    zh: '批次中未发现序列号 — 请切换到"手动输入"。',
    th: 'ไม่พบซีเรียลในชุดข้อมูล — สลับไปที่ "พิมพ์เอง"',
  },
  'gateway.serialSensorPlaceholder': {
    vi: 'VD: IST-000001',
    en: 'e.g. IST-000001',
    zh: '例：IST-000001',
    th: 'เช่น IST-000001',
  },
  'gateway.deviceId': {
    vi: 'Mã thiết bị (id nội bộ)',
    en: 'Device ID (internal)',
    zh: '设备编号（内部ID）',
    th: 'รหัสอุปกรณ์ (ID ภายใน)',
  },
  'gateway.deviceIdPlaceholder': {
    vi: 'VD: MIC-09',
    en: 'e.g. MIC-09',
    zh: '例：MIC-09',
    th: 'เช่น MIC-09',
  },
  'gateway.displayName': {
    vi: 'Tên hiển thị',
    en: 'Display name',
    zh: '显示名称',
    th: 'ชื่อที่แสดง',
  },
  'gateway.deviceNamePlaceholder': {
    vi: 'VD: Máy đếm hạt 09',
    en: 'e.g. Particle counter 09',
    zh: '例：尘埃粒子计数器 09',
    th: 'เช่น เครื่องนับอนุภาค 09',
  },
  'gateway.willPlaceAtPos': {
    vi: '📍 Sẽ đặt tại vị trí vừa chọn trên sơ đồ.',
    en: '📍 Will be placed at the selected position on the layout.',
    zh: '📍 将放置在平面图上所选的位置。',
    th: '📍 จะวางที่ตำแหน่งที่เลือกบนผังพื้นที่',
  },
  'gateway.back': { vi: 'Quay lại', en: 'Back', zh: '返回', th: 'ย้อนกลับ' },
  'gateway.next': { vi: 'Tiếp', en: 'Next', zh: '下一步', th: 'ถัดไป' },

  // Thẻ gateway (GatewayCard)
  'gateway.copyFail': {
    vi: 'Không sao chép được serial',
    en: 'Failed to copy serial',
    zh: '复制序列号失败',
    th: 'คัดลอกซีเรียลไม่สำเร็จ',
  },
  'gateway.copySerial': {
    vi: 'Sao chép serial',
    en: 'Copy serial',
    zh: '复制序列号',
    th: 'คัดลอกซีเรียล',
  },
  'gateway.editGatewayTitle': {
    vi: 'Sửa gateway',
    en: 'Edit gateway',
    zh: '编辑网关',
    th: 'แก้ไขเกตเวย์',
  },
  'gateway.deleteGatewayTitle': {
    vi: 'Xoá gateway',
    en: 'Delete gateway',
    zh: '删除网关',
    th: 'ลบเกตเวย์',
  },
  'gateway.notAssigned': {
    vi: '— chưa gán —',
    en: '— not assigned —',
    zh: '— 未分配 —',
    th: '— ยังไม่กำหนด —',
  },
  'gateway.viewMore': {
    vi: 'Xem thêm thông tin',
    en: 'View more',
    zh: '查看更多信息',
    th: 'ดูข้อมูลเพิ่มเติม',
  },

  // Danh sách gateway (GatewayList)
  'gateway.deleteGatewayConfirm': {
    vi: 'Xoá gateway "{name}"? (không xoá thiết bị)',
    en: 'Delete gateway "{name}"? (devices are not deleted)',
    zh: '删除网关"{name}"？（不会删除设备）',
    th: 'ลบเกตเวย์ "{name}" หรือไม่? (จะไม่ลบอุปกรณ์)',
  },
  'gateway.deleteGatewayOk': {
    vi: 'Đã xoá gateway',
    en: 'Gateway deleted',
    zh: '已删除网关',
    th: 'ลบเกตเวย์แล้ว',
  },
  'gateway.deleteFail': {
    vi: 'Xoá thất bại',
    en: 'Delete failed',
    zh: '删除失败',
    th: 'ลบไม่สำเร็จ',
  },
  'gateway.gatewayCount': {
    vi: '{count} gateway',
    en: '{count} gateways',
    zh: '{count} 个网关',
    th: '{count} เกตเวย์',
  },
  'gateway.noGatewayInZone': {
    vi: 'Chưa có gateway trong khu vực này.',
    en: 'No gateways in this zone yet.',
    zh: '该区域暂无网关。',
    th: 'ยังไม่มีเกตเวย์ในโซนนี้',
  },
} satisfies Dict;
