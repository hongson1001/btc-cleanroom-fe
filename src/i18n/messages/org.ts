import type { Dict } from './types';

/** Trang Cơ cấu tổ chức (features/org): OrgPage, OrgFormDialog, ScopeSelector. */
export const org = {
  // Tiêu đề trang
  'org.title': { vi: 'Cơ cấu tổ chức', en: 'Organization', zh: '组织架构', th: 'โครงสร้างองค์กร' },

  // KPI tổng quan
  'org.kpiTotalGateways': {
    vi: 'Tổng gateway',
    en: 'Total gateways',
    zh: '网关总数',
    th: 'เกตเวย์ทั้งหมด',
  },
  'org.kpiRegistered': { vi: 'đã đăng ký', en: 'registered', zh: '已注册', th: 'ลงทะเบียนแล้ว' },
  'org.kpiOnline': { vi: 'Đang online', en: 'Online', zh: '在线', th: 'ออนไลน์' },
  'org.kpiReceivingBatch': {
    vi: 'nhận batch',
    en: 'receiving batch',
    zh: '接收批数据',
    th: 'กำลังรับข้อมูลชุด',
  },
  'org.kpiInScope': { vi: 'trong phạm vi', en: 'within scope', zh: '范围内', th: 'ในขอบเขต' },

  // Cây tổ chức — tiêu đề & bộ đếm
  'org.factoriesMatched': {
    vi: '({m}/{n} nhà máy khớp)',
    en: '({m}/{n} factories matched)',
    zh: '（{m}/{n} 个工厂匹配）',
    th: '(ตรงกัน {m}/{n} โรงงาน)',
  },
  'org.factoriesCount': {
    vi: '({n} nhà máy)',
    en: '({n} factories)',
    zh: '（{n} 个工厂）',
    th: '({n} โรงงาน)',
  },

  // Tìm kiếm
  'org.searchPlaceholder': {
    vi: 'Tìm nhà máy, chi nhánh, khu vực…',
    en: 'Search factories, branches, zones…',
    zh: '搜索工厂、分厂、区域…',
    th: 'ค้นหาโรงงาน สาขา โซน…',
  },
  'org.clearSearch': { vi: 'Xoá tìm kiếm', en: 'Clear search', zh: '清除搜索', th: 'ล้างการค้นหา' },

  // Nút thêm đơn vị
  'org.addFactory': { vi: 'Thêm nhà máy', en: 'Add factory', zh: '添加工厂', th: 'เพิ่มโรงงาน' },
  'org.addBranch': { vi: 'Thêm chi nhánh', en: 'Add branch', zh: '添加分厂', th: 'เพิ่มสาขา' },
  'org.addZone': { vi: 'Thêm khu vực', en: 'Add zone', zh: '添加区域', th: 'เพิ่มโซน' },

  // Trạng thái trống
  'org.noMatch': {
    vi: 'Không có nhà máy / chi nhánh / khu vực nào khớp “{q}”.',
    en: 'No factory / branch / zone matches “{q}”.',
    zh: '没有工厂／分厂／区域匹配“{q}”。',
    th: 'ไม่มีโรงงาน / สาขา / โซน ที่ตรงกับ “{q}”',
  },
  'org.emptyFactories': {
    vi: 'Chưa có nhà máy nào.',
    en: 'No factories yet.',
    zh: '暂无工厂。',
    th: 'ยังไม่มีโรงงาน',
  },
  'org.emptyBranches': {
    vi: 'Chưa có chi nhánh',
    en: 'No branches yet',
    zh: '暂无分厂',
    th: 'ยังไม่มีสาขา',
  },
  'org.emptyZones': {
    vi: 'Chưa có khu vực',
    en: 'No zones yet',
    zh: '暂无区域',
    th: 'ยังไม่มีโซน',
  },

  // Thẻ khu vực
  'org.codeLabel': { vi: 'Mã: {code}', en: 'Code: {code}', zh: '编号：{code}', th: 'รหัส: {code}' },
  'org.deviceCount': {
    vi: '{n} thiết bị',
    en: '{n} devices',
    zh: '{n} 台设备',
    th: '{n} อุปกรณ์',
  },
  'org.editZone': { vi: 'Sửa khu vực', en: 'Edit zone', zh: '编辑区域', th: 'แก้ไขโซน' },
  'org.deleteZone': { vi: 'Xoá khu vực', en: 'Delete zone', zh: '删除区域', th: 'ลบโซน' },

  // Cấp đơn vị (nhúng trong câu, viết thường)
  'org.levelFactory': { vi: 'nhà máy', en: 'factory', zh: '工厂', th: 'โรงงาน' },
  'org.levelBranch': { vi: 'chi nhánh', en: 'branch', zh: '分厂', th: 'สาขา' },
  'org.levelZone': { vi: 'khu vực', en: 'zone', zh: '区域', th: 'โซน' },

  // Xác nhận xoá / lỗi
  'org.confirmDelete': {
    vi: 'Xoá {label} "{name}"?',
    en: 'Delete {label} "{name}"?',
    zh: '删除{label}"{name}"？',
    th: 'ลบ{label} "{name}" หรือไม่?',
  },
  'org.deleteFailed': {
    vi: 'Xoá thất bại',
    en: 'Delete failed',
    zh: '删除失败',
    th: 'ลบไม่สำเร็จ',
  },
  'org.saveFailed': { vi: 'Lưu thất bại', en: 'Save failed', zh: '保存失败', th: 'บันทึกไม่สำเร็จ' },
  'org.added': { vi: 'Đã thêm', en: 'Added', zh: '已添加', th: 'เพิ่มแล้ว' },

  // Dialog thêm/sửa đơn vị
  'org.parentLevel': { vi: 'cấp cha', en: 'parent', zh: '上级', th: 'ระดับบน' },
  'org.enterName': {
    vi: 'Nhập tên {level}',
    en: 'Enter {level} name',
    zh: '请输入{level}名称',
    th: 'กรอกชื่อ{level}',
  },
  'org.selectParent': {
    vi: 'Chọn {parent} (cấp cha)',
    en: 'Select {parent} (parent)',
    zh: '请选择{parent}（上级）',
    th: 'เลือก{parent} (ระดับบน)',
  },
  'org.selectParentPlaceholder': {
    vi: 'Chọn {parent}…',
    en: 'Select {parent}…',
    zh: '请选择{parent}…',
    th: 'เลือก{parent}…',
  },
  'org.noParentYet': {
    vi: 'Chưa có {parent} — tạo {parent} trước',
    en: 'No {parent} yet — create a {parent} first',
    zh: '暂无{parent} — 请先创建{parent}',
    th: 'ยังไม่มี{parent} — สร้าง{parent}ก่อน',
  },
  'org.nameLabel': {
    vi: 'Tên {level}',
    en: '{level} name',
    zh: '{level}名称',
    th: 'ชื่อ{level}',
  },
  'org.nameEgFactory': {
    vi: 'VD: Nhà máy số 1',
    en: 'e.g. Factory No. 1',
    zh: '例如：1号工厂',
    th: 'เช่น โรงงานที่ 1',
  },
  'org.nameEgBranch': {
    vi: 'VD: Chi nhánh Hà Nội',
    en: 'e.g. Hanoi Branch',
    zh: '例如：河内分厂',
    th: 'เช่น สาขาฮานอย',
  },
  'org.nameEgZone': {
    vi: 'VD: Cleanroom',
    en: 'e.g. Cleanroom',
    zh: '例如：洁净室',
    th: 'เช่น ห้องคลีนรูม',
  },
  'org.address': { vi: 'Địa chỉ', en: 'Address', zh: '地址', th: 'ที่อยู่' },
  'org.optional': { vi: '(tùy chọn)', en: '(optional)', zh: '（可选）', th: '(ไม่บังคับ)' },
  'org.zoneCode': { vi: 'Mã khu vực', en: 'Zone code', zh: '区域编号', th: 'รหัสโซน' },
  'org.zoneCodeEg': { vi: 'VD: KV-A1', en: 'e.g. KV-A1', zh: '例如：KV-A1', th: 'เช่น KV-A1' },
  'org.zoneCodeHint': {
    vi: 'Mã định danh khu vực (tùy chọn) — hiển thị cạnh tên trên thẻ.',
    en: 'Zone identifier code (optional) — shown next to the name on the card.',
    zh: '区域标识编号（可选）——显示在卡片名称旁边。',
    th: 'รหัสระบุโซน (ไม่บังคับ) — แสดงข้างชื่อบนการ์ด',
  },

  // Bộ chọn phạm vi (ScopeSelector)
  'org.company': {
    vi: 'Công ty (nhà máy)',
    en: 'Company (factory)',
    zh: '公司（工厂）',
    th: 'บริษัท (โรงงาน)',
  },
  'org.allFactories': {
    vi: 'Tất cả nhà máy',
    en: 'All factories',
    zh: '全部工厂',
    th: 'ทุกโรงงาน',
  },
  'org.allCompanies': {
    vi: 'Tất cả công ty',
    en: 'All companies',
    zh: '全部公司',
    th: 'ทุกบริษัท',
  },
  'org.allBranches': {
    vi: 'Tất cả chi nhánh',
    en: 'All branches',
    zh: '全部分厂',
    th: 'ทุกสาขา',
  },
  'org.allZones': { vi: 'Tất cả khu vực', en: 'All zones', zh: '全部区域', th: 'ทุกโซน' },
  'org.selectCompanyFirst': {
    vi: 'Chọn công ty trước',
    en: 'Select a company first',
    zh: '请先选择公司',
    th: 'เลือกบริษัทก่อน',
  },
  'org.selectBranchFirst': {
    vi: 'Chọn chi nhánh trước',
    en: 'Select a branch first',
    zh: '请先选择分厂',
    th: 'เลือกสาขาก่อน',
  },
  'org.emptyTree': {
    vi: 'Chưa có cơ cấu tổ chức',
    en: 'No organization structure yet',
    zh: '暂无组织架构',
    th: 'ยังไม่มีโครงสร้างองค์กร',
  },
  'org.clearFilter': { vi: 'Bỏ lọc', en: 'Clear filter', zh: '清除筛选', th: 'ล้างตัวกรอง' },
  'org.filtering': { vi: 'Đang lọc…', en: 'Filtering…', zh: '筛选中…', th: 'กำลังกรอง…' },
} satisfies Dict;
