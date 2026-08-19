import type { Dict } from './types';

/** Trang Lịch sử: HistoryPage. */
export const history = {
  // Tiêu đề trang + panel (dùng chung)
  'history.title': {
    vi: 'Lịch sử hạt bụi',
    en: 'Particle history',
    zh: '尘埃粒子历史',
    th: 'ประวัติอนุภาคฝุ่น',
  },
  // Tiêu đề header CHUNG (trang giờ gồm cả hạt + chênh áp — tiêu đề panel đổi theo loại).
  'history.pageTitle': {
    vi: 'Lịch sử',
    en: 'History',
    zh: '历史数据',
    th: 'ประวัติ',
  },
  // Chênh áp trong trang Lịch sử chung (YC khách BCT, khối H)
  'history.titlePressure': {
    vi: 'Lịch sử chênh áp',
    en: 'Differential pressure history',
    zh: '压差历史',
    th: 'ประวัติความดันต่าง',
  },
  'history.kindField': {
    vi: 'Loại dữ liệu',
    en: 'Data type',
    zh: '数据类型',
    th: 'ประเภทข้อมูล',
  },
  'history.kindParticle': {
    vi: 'Đếm hạt',
    en: 'Particles',
    zh: '尘埃粒子',
    th: 'นับอนุภาค',
  },
  'history.reportTitlePressure': {
    vi: 'BÁO CÁO LỊCH SỬ — CHÊNH ÁP',
    en: 'DIFFERENTIAL PRESSURE HISTORY REPORT',
    zh: '压差历史报表',
    th: 'รายงานประวัติความดันต่าง',
  },
  'history.colPs': {
    vi: 'Chênh áp (Pa)',
    en: 'Diff. pressure (Pa)',
    zh: '压差 (Pa)',
    th: 'ความดันต่าง (Pa)',
  },
  'history.avgPs': {
    vi: 'gộp trung bình chênh áp',
    en: 'averaged differential pressure',
    zh: '压差求平均',
    th: 'ค่าเฉลี่ยความดันต่าง',
  },
  'history.linearScale': {
    vi: 'thang tuyến tính',
    en: 'linear scale',
    zh: '线性刻度',
    th: 'สเกลเชิงเส้น',
  },

  // Bộ lọc
  'history.counterField': {
    vi: 'Máy đo',
    en: 'Particle counter',
    zh: '尘埃粒子计数器',
    th: 'เครื่องนับอนุภาค',
  },
  'history.selectCounter': {
    vi: 'Chọn máy',
    en: 'Select counter',
    zh: '选择计数器',
    th: 'เลือกเครื่องนับ',
  },
  'history.allCounters': {
    vi: 'Tất cả máy',
    en: 'All counters',
    zh: '全部计数器',
    th: 'เครื่องนับทั้งหมด',
  },
  'history.allCountersN': {
    vi: 'Tất cả máy ({count})',
    en: 'All counters ({count})',
    zh: '全部计数器 ({count})',
    th: 'เครื่องนับทั้งหมด ({count})',
  },
  'history.fromPlaceholder': {
    vi: 'Từ ngày giờ',
    en: 'From date & time',
    zh: '起始日期时间',
    th: 'จากวันและเวลา',
  },
  'history.toPlaceholder': {
    vi: 'Đến ngày giờ',
    en: 'To date & time',
    zh: '结束日期时间',
    th: 'ถึงวันและเวลา',
  },
  'history.sampleInterval': {
    vi: 'Khoảng lấy mẫu',
    en: 'Sampling interval',
    zh: '采样间隔',
    th: 'ช่วงการเก็บตัวอย่าง',
  },
  'history.resetFilterTip': {
    vi: 'Đưa bộ lọc về mặc định',
    en: 'Reset filters to default',
    zh: '将筛选恢复默认',
    th: 'รีเซ็ตตัวกรองเป็นค่าเริ่มต้น',
  },
  'history.clearFilter': {
    vi: 'Xóa bộ lọc',
    en: 'Clear filters',
    zh: '清除筛选',
    th: 'ล้างตัวกรอง',
  },

  // Khoảng lấy mẫu + mốc nhanh (chia sẻ khoá thời lượng)
  'history.sampleRaw': {
    vi: 'Thô (mỗi mẫu)',
    en: 'Raw (each sample)',
    zh: '原始（每个样本）',
    th: 'ดิบ (ทุกตัวอย่าง)',
  },
  'history.dur30s': { vi: '30 giây', en: '30 sec', zh: '30 秒', th: '30 วินาที' },
  'history.dur1m': { vi: '1 phút', en: '1 min', zh: '1 分钟', th: '1 นาที' },
  'history.dur5m': { vi: '5 phút', en: '5 min', zh: '5 分钟', th: '5 นาที' },
  'history.dur15m': { vi: '15 phút', en: '15 min', zh: '15 分钟', th: '15 นาที' },
  'history.dur30m': { vi: '30 phút', en: '30 min', zh: '30 分钟', th: '30 นาที' },
  'history.dur1h': { vi: '1 giờ', en: '1 hour', zh: '1 小时', th: '1 ชั่วโมง' },
  'history.dur6h': { vi: '6 giờ', en: '6 hours', zh: '6 小时', th: '6 ชั่วโมง' },
  'history.dur24h': { vi: '24 giờ', en: '24 hours', zh: '24 小时', th: '24 ชั่วโมง' },

  // Xuất báo cáo (thanh nút)
  'history.exportColon': { vi: 'Xuất:', en: 'Export:', zh: '导出：', th: 'ส่งออก:' },
  'history.exporting': { vi: 'Đang xuất…', en: 'Exporting…', zh: '导出中…', th: 'กำลังส่งออก…' },
  'history.sampling': { vi: 'lấy mẫu', en: 'sampling', zh: '采样', th: 'เก็บตัวอย่าง' },
  'history.aggregateN': {
    vi: 'gộp {count} máy',
    en: 'aggregating {count} counters',
    zh: '汇总 {count} 台计数器',
    th: 'รวม {count} เครื่องนับ',
  },
  'history.truncatedWarn': {
    vi: 'Vượt giới hạn {cap} dòng — chỉ lấy phần GẦN ĐÂY nhất.',
    en: 'Exceeds the {cap}-row limit — only the MOST RECENT part is shown.',
    zh: '超过 {cap} 行上限 — 仅显示最近的部分。',
    th: 'เกินขีดจำกัด {cap} แถว — แสดงเฉพาะส่วนล่าสุดเท่านั้น',
  },
  'history.truncatedHintSampled': {
    vi: 'Tăng Khoảng lấy mẫu hoặc thu hẹp thời gian để đủ.',
    en: 'Increase the sampling interval or narrow the time range to fit.',
    zh: '增大采样间隔或缩小时间范围以容纳全部数据。',
    th: 'เพิ่มช่วงการเก็บตัวอย่างหรือลดช่วงเวลาให้พอดี',
  },
  'history.truncatedHintRaw': {
    vi: 'Chọn Khoảng lấy mẫu hoặc thu hẹp thời gian để đủ.',
    en: 'Choose a sampling interval or narrow the time range to fit.',
    zh: '选择采样间隔或缩小时间范围以容纳全部数据。',
    th: 'เลือกช่วงการเก็บตัวอย่างหรือลดช่วงเวลาให้พอดี',
  },

  // Trạng thái trống + chú thích biểu đồ
  'history.emptySelectTitle': {
    vi: 'Chọn máy để xem lịch sử',
    en: 'Select a counter to view history',
    zh: '选择计数器以查看历史',
    th: 'เลือกเครื่องนับเพื่อดูประวัติ',
  },
  'history.emptySelectDesc': {
    vi: 'Chọn máy đo (hoặc Tất cả máy) và khoảng thời gian ở trên.',
    en: 'Choose a particle counter (or All counters) and a time range above.',
    zh: '请在上方选择尘埃粒子计数器（或全部计数器）及时间范围。',
    th: 'เลือกเครื่องนับอนุภาค (หรือเครื่องนับทั้งหมด) และช่วงเวลาด้านบน',
  },
  'history.loadingAllDesc': {
    vi: 'Đang lấy dữ liệu các máy.',
    en: 'Loading data from counters.',
    zh: '正在加载各计数器的数据。',
    th: 'กำลังโหลดข้อมูลจากเครื่องนับ',
  },
  'history.noReadingDesc': {
    vi: 'Không có reading trong khoảng đã chọn.',
    en: 'No readings in the selected range.',
    zh: '所选范围内没有读数。',
    th: 'ไม่มีค่าอ่านในช่วงที่เลือก',
  },
  'history.nMachines': {
    vi: '{count} máy',
    en: '{count} counters',
    zh: '{count} 台计数器',
    th: '{count} เครื่องนับ',
  },
  'history.avgBy5Sizes': {
    vi: 'gộp trung bình theo 5 cỡ hạt',
    en: 'averaged across 5 particle sizes',
    zh: '按 5 种粒径求平均',
    th: 'ค่าเฉลี่ยจาก 5 ขนาดอนุภาค',
  },
  'history.perSample': {
    vi: 'mỗi {sample}',
    en: 'every {sample}',
    zh: '每 {sample}',
    th: 'ทุก {sample}',
  },
  'history.logScale': { vi: 'thang log', en: 'log scale', zh: '对数刻度', th: 'สเกลลอการิทึม' },
  'history.nPoints': {
    vi: '{count} điểm dữ liệu',
    en: '{count} data points',
    zh: '{count} 个数据点',
    th: '{count} จุดข้อมูล',
  },
  'history.avgPerSample': {
    vi: 'gộp trung bình mỗi {sample}',
    en: 'averaged every {sample}',
    zh: '每 {sample} 求平均',
    th: 'ค่าเฉลี่ยทุก {sample}',
  },

  // Báo cáo xuất (Excel/PDF/CSV)
  'history.reportTitle': {
    vi: 'BÁO CÁO LỊCH SỬ — HẠT BỤI',
    en: 'PARTICLE HISTORY REPORT',
    zh: '尘埃粒子历史报表',
    th: 'รายงานประวัติอนุภาคฝุ่น',
  },
  'history.allWithCount': {
    vi: 'Tất cả ({count} máy)',
    en: 'All ({count} counters)',
    zh: '全部（{count} 台计数器）',
    th: 'ทั้งหมด ({count} เครื่องนับ)',
  },
  'history.timeRange': {
    vi: 'Khoảng thời gian',
    en: 'Time range',
    zh: '时间范围',
    th: 'ช่วงเวลา',
  },
  'history.rowCount': {
    vi: 'Số dòng dữ liệu',
    en: 'Number of data rows',
    zh: '数据行数',
    th: 'จำนวนแถวข้อมูล',
  },
  'history.colP03': {
    vi: '0.3 µm (hạt/m³)',
    en: '0.3 µm (particles/m³)',
    zh: '0.3 µm (颗/m³)',
    th: '0.3 µm (อนุภาค/m³)',
  },
  'history.colTemp': {
    vi: 'Nhiệt độ (°C)',
    en: 'Temperature (°C)',
    zh: '温度 (°C)',
    th: 'อุณหภูมิ (°C)',
  },
  'history.colHumidity': {
    vi: 'Độ ẩm (%)',
    en: 'Humidity (%)',
    zh: '湿度 (%)',
    th: 'ความชื้น (%)',
  },
  'history.noDataInRange': {
    vi: 'Không có dữ liệu trong khoảng đã chọn',
    en: 'No data in the selected range',
    zh: '所选范围内暂无数据',
    th: 'ไม่มีข้อมูลในช่วงที่เลือก',
  },
  'history.exportSuccess': {
    vi: 'Đã xuất báo cáo',
    en: 'Report exported',
    zh: '报表已导出',
    th: 'ส่งออกรายงานแล้ว',
  },
  'history.exportFailed': {
    vi: 'Xuất báo cáo thất bại',
    en: 'Failed to export report',
    zh: '导出报表失败',
    th: 'ส่งออกรายงานล้มเหลว',
  },
  // G2 Report Graph — đường giới hạn + thống kê + in + auto-rolling
  'history.limitLines': {
    vi: 'Đường giới hạn',
    en: 'Limit lines',
    zh: '限值线',
    th: 'เส้นขีดจำกัด',
  },
  'history.limitOff': { vi: 'Tắt', en: 'Off', zh: '关闭', th: 'ปิด' },
  'history.limitWarnHigh': { vi: 'Cảnh báo trên', en: 'Warn high', zh: '警告上限', th: 'เตือนสูง' },
  'history.limitDangerHigh': { vi: 'Giới hạn trên', en: 'Limit high', zh: '上限', th: 'ขีดจำกัดสูง' },
  'history.limitWarnLow': { vi: 'Cảnh báo dưới', en: 'Warn low', zh: '警告下限', th: 'เตือนต่ำ' },
  'history.limitDangerLow': { vi: 'Giới hạn dưới', en: 'Limit low', zh: '下限', th: 'ขีดจำกัดต่ำ' },
  'history.statTitle': {
    vi: 'Thống kê (Min / Max / Trung bình)',
    en: 'Statistics (Min / Max / Average)',
    zh: '统计（最小/最大/平均）',
    th: 'สถิติ (ต่ำสุด/สูงสุด/เฉลี่ย)',
  },
  'history.statSeries': { vi: 'Chuỗi', en: 'Series', zh: '序列', th: 'ชุดข้อมูล' },
  'history.statMin': { vi: 'Nhỏ nhất', en: 'Min', zh: '最小', th: 'ต่ำสุด' },
  'history.statMax': { vi: 'Lớn nhất', en: 'Max', zh: '最大', th: 'สูงสุด' },
  'history.statAvg': { vi: 'Trung bình', en: 'Average', zh: '平均', th: 'เฉลี่ย' },
  'history.statSamples': { vi: 'Số mẫu', en: 'Samples', zh: '样本数', th: 'จำนวน' },
  'history.print': { vi: 'In', en: 'Print', zh: '打印', th: 'พิมพ์' },
  'history.autoRoll': { vi: 'Tự cuộn', en: 'Auto-roll', zh: '自动滚动', th: 'เลื่อนอัตโนมัติ' },
} satisfies Dict;
