import type { Dict } from './types';

/** Quản trị tài khoản & phân quyền: UsersPage, RolesPage, UserFormDialog, RoleFormDialog, ResetPasswordDialog, ScopeDevicePicker. */
export const admin = {
  // Tiêu đề trang (thanh header AppShell)
  'admin.usersPageTitle': { vi: 'Tài khoản', en: 'Accounts', zh: '账户', th: 'บัญชี' },
  'admin.rolesPageTitle': {
    vi: 'Nhóm quyền',
    en: 'Permission groups',
    zh: '权限组',
    th: 'บทบาท',
  },
  // Nhãn / trường dùng chung trong màn quản trị
  'admin.account': { vi: 'Tài khoản', en: 'Account', zh: '账户', th: 'บัญชี' },
  'admin.fullName': { vi: 'Họ và tên', en: 'Full name', zh: '姓名', th: 'ชื่อ-นามสกุล' },
  'admin.email': { vi: 'Email', en: 'Email', zh: '邮箱', th: 'อีเมล' },
  'admin.emailPlaceholder': {
    vi: 'vd: user@congty.com',
    en: 'e.g. user@company.com',
    zh: '例如：user@company.com',
    th: 'เช่น user@company.com',
  },
  'admin.emailHint': {
    vi: 'Dùng để nhận email cảnh báo (khi tài khoản có quyền “Nhận email cảnh báo”).',
    en: 'Used to receive alarm emails (when the account has the “Receive alarm emails” permission).',
    zh: '用于接收报警邮件（当账户拥有“接收报警邮件”权限时）。',
    th: 'ใช้สำหรับรับอีเมลแจ้งเตือน (เมื่อบัญชีมีสิทธิ์ “รับอีเมลแจ้งเตือน”)',
  },
  'admin.phone': { vi: 'Số điện thoại', en: 'Phone number', zh: '电话号码', th: 'หมายเลขโทรศัพท์' },
  // Gửi email thử (nghiệm thu SMTP)
  'admin.mailTest': {
    vi: 'Gửi email thử',
    en: 'Send test email',
    zh: '发送测试邮件',
    th: 'ส่งอีเมลทดสอบ',
  },
  'admin.mailTestTitle': {
    vi: 'Gửi email thử',
    en: 'Send test email',
    zh: '发送测试邮件',
    th: 'ส่งอีเมลทดสอบ',
  },
  'admin.mailTestDesc': {
    vi: 'Gửi 1 email thử để kiểm tra cấu hình máy chủ SMTP.',
    en: 'Send a test email to verify the SMTP server configuration.',
    zh: '发送一封测试邮件以验证 SMTP 服务器配置。',
    th: 'ส่งอีเมลทดสอบ 1 ฉบับเพื่อตรวจสอบการตั้งค่าเซิร์ฟเวอร์ SMTP',
  },
  'admin.mailTestTo': {
    vi: 'Email nhận thử',
    en: 'Recipient email',
    zh: '收件邮箱',
    th: 'อีเมลผู้รับทดสอบ',
  },
  'admin.mailTestSend': { vi: 'Gửi', en: 'Send', zh: '发送', th: 'ส่ง' },
  'admin.mailTestSending': { vi: 'Đang gửi…', en: 'Sending…', zh: '发送中…', th: 'กำลังส่ง…' },
  'admin.mailTestSent': {
    vi: 'Đã gửi email thử. Kiểm tra hộp thư (kể cả Spam).',
    en: 'Test email sent. Check your inbox (and Spam).',
    zh: '测试邮件已发送。请检查收件箱（含垃圾邮件）。',
    th: 'ส่งอีเมลทดสอบแล้ว ตรวจสอบกล่องจดหมาย (รวมถึงสแปม)',
  },
  'admin.mailTestFail': {
    vi: 'Gửi thất bại — kiểm tra log backend (sai SMTP hoặc cổng bị chặn).',
    en: 'Send failed — check backend logs (wrong SMTP or blocked port).',
    zh: '发送失败——请检查后端日志（SMTP 错误或端口被封）。',
    th: 'ส่งไม่สำเร็จ — ตรวจสอบบันทึกแบ็กเอนด์ (SMTP ผิดหรือพอร์ตถูกบล็อก)',
  },
  'admin.mailTestDisabled': {
    vi: 'Email đang TẮT — cần đặt MAIL_ENABLED=true + MAIL_HOST/MAIL_FROM rồi khởi động lại backend.',
    en: 'Email is OFF — set MAIL_ENABLED=true + MAIL_HOST/MAIL_FROM, then restart backend.',
    zh: '邮件功能已关闭——请设置 MAIL_ENABLED=true 及 MAIL_HOST/MAIL_FROM，然后重启后端。',
    th: 'อีเมลถูกปิดอยู่ — ต้องตั้งค่า MAIL_ENABLED=true + MAIL_HOST/MAIL_FROM แล้วรีสตาร์ทแบ็กเอนด์',
  },
  'admin.mailTestInvalid': {
    vi: 'Nhập email hợp lệ.',
    en: 'Enter a valid email.',
    zh: '请输入有效邮箱。',
    th: 'กรอกอีเมลที่ถูกต้อง',
  },
  'admin.colPhone': { vi: 'SĐT', en: 'Phone', zh: '电话', th: 'โทร.' },
  'admin.role': { vi: 'Nhóm quyền', en: 'Role', zh: '权限组', th: 'บทบาท' },
  'admin.password': { vi: 'Mật khẩu', en: 'Password', zh: '密码', th: 'รหัสผ่าน' },
  'admin.newPassword': { vi: 'Mật khẩu mới', en: 'New password', zh: '新密码', th: 'รหัสผ่านใหม่' },
  'admin.passwordHint': {
    vi: '≥ 6 ký tự',
    en: '≥ 6 characters',
    zh: '≥ 6 个字符',
    th: '≥ 6 ตัวอักษร',
  },
  'admin.description': { vi: 'Mô tả', en: 'Description', zh: '描述', th: 'คำอธิบาย' },

  // Trạng thái tài khoản / nhóm quyền
  'admin.active': { vi: 'Hoạt động', en: 'Active', zh: '启用', th: 'ใช้งาน' },
  'admin.locked': { vi: 'Đã khoá', en: 'Locked', zh: '已锁定', th: 'ถูกล็อก' },
  'admin.lock': { vi: 'Khoá', en: 'Lock', zh: '锁定', th: 'ล็อก' },
  'admin.unlock': { vi: 'Mở khoá', en: 'Unlock', zh: '解锁', th: 'ปลดล็อก' },
  'admin.resetPassword': {
    vi: 'Đặt lại mật khẩu',
    en: 'Reset password',
    zh: '重置密码',
    th: 'รีเซ็ตรหัสผ่าน',
  },

  // Thông báo lỗi chung
  'admin.deleteFailed': {
    vi: 'Xoá thất bại',
    en: 'Delete failed',
    zh: '删除失败',
    th: 'ลบไม่สำเร็จ',
  },
  'admin.saveFailed': { vi: 'Lưu thất bại', en: 'Save failed', zh: '保存失败', th: 'บันทึกไม่สำเร็จ' },
  'admin.toggleStatusFailed': {
    vi: 'Lỗi đổi trạng thái',
    en: 'Failed to change status',
    zh: '状态切换失败',
    th: 'เปลี่ยนสถานะไม่สำเร็จ',
  },

  // UsersPage — bảng tài khoản
  'admin.usersTitle': {
    vi: 'Quản lý tài khoản ({n})',
    en: 'Account management ({n})',
    zh: '账户管理（{n}）',
    th: 'จัดการบัญชี ({n})',
  },
  'admin.addUser': { vi: 'Thêm tài khoản', en: 'Add account', zh: '添加账户', th: 'เพิ่มบัญชี' },
  'admin.searchUserPlaceholder': {
    vi: 'Tìm username, họ tên, email…',
    en: 'Search username, name, email…',
    zh: '搜索用户名、姓名、邮箱…',
    th: 'ค้นหาชื่อผู้ใช้ ชื่อ อีเมล…',
  },
  'admin.confirmDeleteUser': {
    vi: 'Xoá tài khoản "{name}"?',
    en: 'Delete account "{name}"?',
    zh: '删除账户"{name}"？',
    th: 'ลบบัญชี "{name}"?',
  },
  'admin.userDeleted': {
    vi: 'Đã xoá tài khoản',
    en: 'Account deleted',
    zh: '已删除账户',
    th: 'ลบบัญชีแล้ว',
  },
  'admin.emptyUsers': {
    vi: 'Chưa có tài khoản.',
    en: 'No accounts yet.',
    zh: '暂无账户。',
    th: 'ยังไม่มีบัญชี',
  },

  // UserFormDialog — dialog tạo/sửa tài khoản
  'admin.editUserTitle': {
    vi: 'Cập nhật tài khoản',
    en: 'Update account',
    zh: '更新账户',
    th: 'อัปเดตบัญชี',
  },
  'admin.accountPlaceholder': {
    vi: 'vd: operator01',
    en: 'e.g. operator01',
    zh: '例如：operator01',
    th: 'เช่น operator01',
  },
  'admin.selectRole': {
    vi: 'Chọn nhóm quyền',
    en: 'Select role',
    zh: '选择权限组',
    th: 'เลือกบทบาท',
  },
  'admin.errUserPassword': {
    vi: 'Nhập username + mật khẩu ≥ 6 ký tự',
    en: 'Enter username + password ≥ 6 characters',
    zh: '请输入用户名 + 密码（≥ 6 个字符）',
    th: 'กรอกชื่อผู้ใช้ + รหัสผ่าน ≥ 6 ตัวอักษร',
  },
  'admin.userUpdated': {
    vi: 'Đã cập nhật tài khoản',
    en: 'Account updated',
    zh: '已更新账户',
    th: 'อัปเดตบัญชีแล้ว',
  },
  'admin.userCreated': {
    vi: 'Đã tạo tài khoản',
    en: 'Account created',
    zh: '已创建账户',
    th: 'สร้างบัญชีแล้ว',
  },

  // UserFormDialog — bộ chọn phạm vi (cascade nhà máy/chi nhánh/khu vực)
  'admin.scopeAllFactories': {
    vi: '— Toàn bộ (không giới hạn) —',
    en: '— All (unlimited) —',
    zh: '— 全部（不限）—',
    th: '— ทั้งหมด (ไม่จำกัด) —',
  },
  'admin.scopeAllBranches': {
    vi: '— Cả nhà máy —',
    en: '— Entire factory —',
    zh: '— 整个工厂 —',
    th: '— ทั้งโรงงาน —',
  },
  'admin.scopeAllZones': {
    vi: '— Cả chi nhánh —',
    en: '— Entire branch —',
    zh: '— 整个分厂 —',
    th: '— ทั้งสาขา —',
  },
  'admin.scopeLabel': {
    vi: 'Phạm vi được giao (để trống = toàn bộ)',
    en: 'Assigned scope (empty = all)',
    zh: '分配范围（留空 = 全部）',
    th: 'ขอบเขตที่ได้รับมอบหมาย (เว้นว่าง = ทั้งหมด)',
  },
  'admin.scopeByZone': { vi: 'Theo khu vực', en: 'By zone', zh: '按区域', th: 'ตามโซน' },
  'admin.scopeByDevice': { vi: 'Theo thiết bị', en: 'By device', zh: '按设备', th: 'ตามอุปกรณ์' },
  'admin.scopeZoneHint': {
    vi: 'Chỉ thấy & điều khiển thiết bị thuộc cấp sâu nhất được chọn (và cấp con). Quản trị nên để trống.',
    en: 'Only sees & controls devices under the deepest selected level (and its children). Admins should leave it empty.',
    zh: '仅可查看和控制所选最深层级（及其子级）下的设备。管理员应留空。',
    th: 'เห็นและควบคุมได้เฉพาะอุปกรณ์ในระดับที่เลือกลึกสุด (และระดับย่อย) ผู้ดูแลควรเว้นว่าง',
  },
  'admin.scopeDeviceHintPrefix': {
    vi: 'Chỉ THẤY (xem) đúng các thiết bị đã chọn — không quản lý cấp khu vực. Đã chọn ',
    en: 'Only these selected devices are visible (view only) — no zone-level management. Selected ',
    zh: '仅可见（查看）所选设备 — 不做区域级管理。已选择 ',
    th: 'เห็น (ดู) ได้เฉพาะอุปกรณ์ที่เลือก — ไม่จัดการระดับโซน เลือกแล้ว ',
  },
  'admin.scopeDeviceHintSuffix': {
    vi: ' thiết bị.',
    en: ' devices.',
    zh: ' 台设备。',
    th: ' อุปกรณ์',
  },
  // "Gán máy là XONG" — báo admin không cần chọn Vai trò cho tài khoản gán-thiết-bị.
  'admin.scopeDeviceAuto': {
    vi: 'Gán máy là XONG: tài khoản tự có quyền xem đúng loại máy được gán và đăng nhập vào THẲNG màn đó (khoá 1 màn). Không cần chọn Vai trò.',
    en: 'Assigning devices is enough: the account auto-gets view access to those device types and logs straight into that screen (locked to it). No role needed.',
    zh: '分配设备即可：账号自动获得所分配设备类型的查看权限，并直接进入该画面（锁定单屏）。无需选择角色。',
    th: 'มอบหมายอุปกรณ์ก็เพียงพอ: บัญชีจะได้สิทธิ์ดูอุปกรณ์ประเภทที่มอบหมายโดยอัตโนมัติ และเข้าสู่ระบบตรงไปยังหน้าจอนั้น (ล็อกหน้าจอเดียว) ไม่ต้องเลือกบทบาท',
  },
  'admin.scopeReloginPrefix': {
    vi: 'Đổi phạm vi có hiệu lực khi người dùng ',
    en: 'Scope changes take effect when the user ',
    zh: '范围变更在用户',
    th: 'การเปลี่ยนขอบเขตจะมีผลเมื่อผู้ใช้ ',
  },
  'admin.scopeReloginBold': {
    vi: 'đăng nhập lại',
    en: 'logs in again',
    zh: '重新登录',
    th: 'เข้าสู่ระบบอีกครั้ง',
  },
  'admin.scopeReloginSuffix': { vi: '.', en: '.', zh: '后生效。', th: '.' },

  // RolesPage — bảng nhóm quyền
  'admin.rolesTitle': {
    vi: 'Quản lý nhóm quyền ({n})',
    en: 'Role management ({n})',
    zh: '权限组管理（{n}）',
    th: 'จัดการบทบาท ({n})',
  },
  'admin.addRole': { vi: 'Thêm nhóm quyền', en: 'Add role', zh: '添加权限组', th: 'เพิ่มบทบาท' },
  'admin.searchRolePlaceholder': {
    vi: 'Tìm mã, tên nhóm…',
    en: 'Search code, role name…',
    zh: '搜索编号、组名…',
    th: 'ค้นหารหัส ชื่อบทบาท…',
  },
  'admin.confirmDeleteRole': {
    vi: 'Xoá nhóm quyền "{name}" ({code})?',
    en: 'Delete role "{name}" ({code})?',
    zh: '删除权限组"{name}"（{code}）？',
    th: 'ลบบทบาท "{name}" ({code})?',
  },
  'admin.roleDeleted': {
    vi: 'Đã xoá nhóm quyền',
    en: 'Role deleted',
    zh: '已删除权限组',
    th: 'ลบบทบาทแล้ว',
  },
  'admin.colRoleCode': { vi: 'Mã nhóm', en: 'Role code', zh: '组编号', th: 'รหัสบทบาท' },
  'admin.colRoleName': { vi: 'Tên nhóm', en: 'Role name', zh: '组名称', th: 'ชื่อบทบาท' },
  'admin.colPermCount': { vi: 'Số quyền', en: 'Permissions', zh: '权限数', th: 'จำนวนสิทธิ์' },
  'admin.emptyRoles': {
    vi: 'Chưa có nhóm quyền.',
    en: 'No roles yet.',
    zh: '暂无权限组。',
    th: 'ยังไม่มีบทบาท',
  },

  // RoleFormDialog — dialog tạo/sửa nhóm quyền
  'admin.editRoleTitle': {
    vi: 'Cập nhật nhóm quyền',
    en: 'Update role',
    zh: '更新权限组',
    th: 'อัปเดตบทบาท',
  },
  'admin.errRoleCodeName': {
    vi: 'Nhập mã + tên nhóm quyền',
    en: 'Enter role code + name',
    zh: '请输入权限组编号 + 名称',
    th: 'กรอกรหัส + ชื่อบทบาท',
  },
  'admin.roleUpdated': {
    vi: 'Đã cập nhật nhóm quyền',
    en: 'Role updated',
    zh: '已更新权限组',
    th: 'อัปเดตบทบาทแล้ว',
  },
  'admin.roleCreated': {
    vi: 'Đã tạo nhóm quyền',
    en: 'Role created',
    zh: '已创建权限组',
    th: 'สร้างบทบาทแล้ว',
  },
  'admin.roleCode': {
    vi: 'Mã nhóm quyền',
    en: 'Role code',
    zh: '权限组编号',
    th: 'รหัสบทบาท',
  },
  'admin.roleCodePlaceholder': {
    vi: 'VD: OPERATOR',
    en: 'e.g. OPERATOR',
    zh: '例如：OPERATOR',
    th: 'เช่น OPERATOR',
  },
  'admin.roleName': {
    vi: 'Tên nhóm quyền',
    en: 'Role name',
    zh: '权限组名称',
    th: 'ชื่อบทบาท',
  },
  'admin.roleNamePlaceholder': {
    vi: 'VD: Vận hành',
    en: 'e.g. Operator',
    zh: '例如：运行操作',
    th: 'เช่น ผู้ปฏิบัติงาน',
  },
  'admin.roleDescPlaceholder': {
    vi: 'Mô tả ngắn về nhóm quyền',
    en: 'Short description of the role',
    zh: '权限组简短描述',
    th: 'คำอธิบายสั้นๆ ของบทบาท',
  },
  'admin.selectPermissions': {
    vi: 'Chọn các quyền sử dụng',
    en: 'Select permissions',
    zh: '选择使用权限',
    th: 'เลือกสิทธิ์การใช้งาน',
  },
  'admin.selectAllModule': {
    vi: 'Chọn tất cả — {label}',
    en: 'Select all — {label}',
    zh: '全选 — {label}',
    th: 'เลือกทั้งหมด — {label}',
  },
  'admin.permSelectedCount': {
    vi: '{n} quyền được chọn',
    en: '{n} permissions selected',
    zh: '已选择 {n} 项权限',
    th: 'เลือกแล้ว {n} สิทธิ์',
  },
  'admin.gatewayDoorNote': {
    vi: 'Đã tự bật "Xem cơ cấu tổ chức / gateway" (cửa vào để xem HVAC / Chênh áp / Nhiệt-Ẩm trong workspace).',
    en: 'Auto-enabled "View org / gateway" (the door to see HVAC / Pressure / Temp-Humidity inside the workspace).',
    zh: '已自动启用"查看组织架构 / 网关"（在工作区查看 HVAC / 压差 / 温湿度的入口）。',
    th: 'เปิดใช้ "ดูโครงสร้างองค์กร / เกตเวย์" โดยอัตโนมัติ (ทางเข้าเพื่อดู HVAC / ความดันต่าง / อุณหภูมิ-ความชื้น ในพื้นที่ทำงาน)',
  },

  // ResetPasswordDialog
  'admin.errPasswordMin': {
    vi: 'Mật khẩu phải ≥ 6 ký tự',
    en: 'Password must be ≥ 6 characters',
    zh: '密码必须 ≥ 6 个字符',
    th: 'รหัสผ่านต้อง ≥ 6 ตัวอักษร',
  },
  'admin.passwordReset': {
    vi: 'Đã đặt lại mật khẩu cho {name}',
    en: 'Password reset for {name}',
    zh: '已为 {name} 重置密码',
    th: 'รีเซ็ตรหัสผ่านสำหรับ {name} แล้ว',
  },
  'admin.resetFailed': {
    vi: 'Đặt lại thất bại',
    en: 'Reset failed',
    zh: '重置失败',
    th: 'รีเซ็ตไม่สำเร็จ',
  },

  // ScopeDevicePicker — nhãn loại thiết bị + trạng thái trống
  'admin.typeParticle': { vi: 'Hạt', en: 'Particle', zh: '粒子', th: 'อนุภาค' },
  'admin.typeFfu': { vi: 'FFU', en: 'FFU', zh: 'FFU', th: 'FFU' },
  'admin.typeTh': { vi: 'Nhiệt-Ẩm', en: 'Temp-Humid', zh: '温湿度', th: 'อุณหภูมิ-ความชื้น' },
  'admin.noAssignableDevices': {
    vi: 'Chưa có thiết bị nào để gán. Thêm thiết bị vào gateway trước.',
    en: 'No devices to assign. Add devices to a gateway first.',
    zh: '暂无可分配的设备。请先向网关添加设备。',
    th: 'ยังไม่มีอุปกรณ์ให้มอบหมาย เพิ่มอุปกรณ์เข้าเกตเวย์ก่อน',
  },
} satisfies Dict;
