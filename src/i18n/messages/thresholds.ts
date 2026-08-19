import type { Dict } from './types';

/** Ngưỡng cảnh báo: ThresholdSettingsPage, ThresholdEditor, ThresholdPanel (common). */
export const thresholds = {
  // Trang / tiêu đề
  'thresholds.pageTitle': {
    vi: 'Cấu hình ngưỡng',
    en: 'Threshold settings',
    zh: '阈值配置',
    th: 'ตั้งค่าเกณฑ์',
  },
  'thresholds.settingsTitle': {
    vi: 'CẤU HÌNH NGƯỠNG THEO KHU VỰC',
    en: 'THRESHOLD SETTINGS BY ZONE',
    zh: '按区域配置阈值',
    th: 'ตั้งค่าเกณฑ์ตามโซน',
  },
  'thresholds.noZonePlaceholder': {
    vi: '(chưa có khu vực)',
    en: '(no zones yet)',
    zh: '（尚无区域）',
    th: '(ยังไม่มีโซน)',
  },
  'thresholds.noZoneTitle': {
    vi: 'Chưa có khu vực',
    en: 'No zones yet',
    zh: '尚无区域',
    th: 'ยังไม่มีโซน',
  },
  'thresholds.noZoneDesc': {
    vi: 'Tạo Nhà máy → Chi nhánh → Khu vực ở trang Cơ cấu tổ chức trước khi đặt ngưỡng.',
    en: 'Create Factory → Branch → Zone on the Organization page before setting thresholds.',
    zh: '在设置阈值前，请先在组织结构页面创建 工厂 → 分厂 → 区域。',
    th: 'สร้าง โรงงาน → สาขา → โซน ในหน้าโครงสร้างองค์กรก่อนตั้งค่าเกณฑ์',
  },

  // Editor — hành động / nhãn
  'thresholds.saveAll': {
    vi: 'Lưu tất cả',
    en: 'Save all',
    zh: '保存全部',
    th: 'บันทึกทั้งหมด',
  },
  'thresholds.unsavedChanges': {
    vi: 'Có thay đổi chưa lưu',
    en: 'Unsaved changes',
    zh: '有未保存的更改',
    th: 'มีการเปลี่ยนแปลงที่ยังไม่บันทึก',
  },
  'thresholds.quickFillLabel': {
    vi: 'Điền nhanh theo chuẩn',
    en: 'Quick-fill per standard',
    zh: '按标准快速填充',
    th: 'เติมค่าอย่างรวดเร็วตามมาตรฐาน',
  },
  'thresholds.fillByStandard': {
    vi: 'Điền theo chuẩn',
    en: 'Fill by standard',
    zh: '按标准填充',
    th: 'เติมตามมาตรฐาน',
  },
  'thresholds.fillHintPre': {
    vi: 'Điền 4 cỡ hạt (0.3/0.5/1.0/5.0µm) theo',
    en: 'Fill 4 particle sizes (0.3/0.5/1.0/5.0µm) as',
    zh: '填充 4 种粒径 (0.3/0.5/1.0/5.0µm)，单位为',
    th: 'เติมอนุภาค 4 ขนาด (0.3/0.5/1.0/5.0µm) เป็น',
  },
  'thresholds.fillHintBold': {
    vi: 'hạt/m³, tích luỹ ≥ cỡ',
    en: 'particles/m³, cumulative ≥ size',
    zh: '颗粒/m³，累积 ≥ 该粒径',
    th: 'อนุภาค/m³, สะสม ≥ ขนาด',
  },
  'thresholds.fillHintPost': {
    vi: '10µm không thuộc ISO. Kiểm tra đơn vị máy = /m³ trước khi lưu.',
    en: '10µm is not part of ISO. Verify the device unit = /m³ before saving.',
    zh: '10µm 不属于 ISO。保存前请确认设备单位 = /m³。',
    th: '10µm ไม่อยู่ในมาตรฐาน ISO ตรวจสอบหน่วยของอุปกรณ์ = /m³ ก่อนบันทึก',
  },

  // Editor — bảng
  'thresholds.colParameter': {
    vi: 'Tham số',
    en: 'Parameter',
    zh: '参数',
    th: 'พารามิเตอร์',
  },
  'thresholds.colLowerLimit': {
    vi: 'Giới hạn dưới',
    en: 'Lower limit',
    zh: '下限',
    th: 'ขีดจำกัดล่าง',
  },
  'thresholds.colUpperLimit': {
    vi: 'Giới hạn vượt ngưỡng',
    en: 'Over-limit threshold',
    zh: '超限上限',
    th: 'เกณฑ์เกินขีดจำกัด',
  },
  'thresholds.colClass': {
    vi: 'Lớp sạch',
    en: 'ISO class',
    zh: 'ISO 洁净度等级',
    th: 'ระดับความสะอาด ISO',
  },
  'thresholds.classPlaceholder': {
    vi: 'vd ISO7',
    en: 'e.g. ISO7',
    zh: '例如 ISO7',
    th: 'เช่น ISO7',
  },
  'thresholds.clearRowTitle': {
    vi: 'Xoá ngưỡng dòng này (có hiệu lực khi Lưu tất cả)',
    en: 'Clear this row’s threshold (takes effect on Save all)',
    zh: '清除此行阈值（在保存全部时生效）',
    th: 'ลบเกณฑ์ของแถวนี้ (มีผลเมื่อบันทึกทั้งหมด)',
  },

  // Editor — toast
  'thresholds.toastIsoFilled': {
    vi: 'Đã điền ngưỡng hạt theo ISO {cls} (hạt/m³, tích luỹ). Kiểm tra rồi bấm "Lưu tất cả".',
    en: 'Particle thresholds filled per ISO {cls} (particles/m³, cumulative). Review then click "Save all".',
    zh: '已按 ISO {cls} 填充尘埃粒子阈值（颗粒/m³，累积）。请检查后点击“保存全部”。',
    th: 'เติมเกณฑ์อนุภาคตาม ISO {cls} แล้ว (อนุภาค/m³, สะสม) ตรวจสอบแล้วกด "บันทึกทั้งหมด"',
  },
  'thresholds.toastSaved': {
    vi: 'Đã lưu tất cả ngưỡng',
    en: 'All thresholds saved',
    zh: '已保存全部阈值',
    th: 'บันทึกเกณฑ์ทั้งหมดแล้ว',
  },
  'thresholds.toastSaveFailed': {
    vi: 'Lưu ngưỡng thất bại',
    en: 'Failed to save thresholds',
    zh: '保存阈值失败',
    th: 'บันทึกเกณฑ์ไม่สำเร็จ',
  },

  // Editor — dòng đếm tham số
  'thresholds.help.setCountPre': {
    vi: 'Đã đặt',
    en: 'Set',
    zh: '已设置',
    th: 'ตั้งแล้ว',
  },
  'thresholds.help.setCountPost': {
    vi: 'tham số · nhập xong bấm',
    en: 'parameters · when done, click',
    zh: '项参数 · 完成后点击',
    th: 'พารามิเตอร์ · เมื่อเสร็จแล้วกด',
  },

  // Editor — chú thích chân bảng
  'thresholds.help.emptyMeans': {
    vi: 'Bỏ trống = không đặt ngưỡng đó.',
    en: 'Empty = that threshold is not set.',
    zh: '留空 = 不设置该阈值。',
    th: 'เว้นว่าง = ไม่ตั้งเกณฑ์นั้น',
  },
  'thresholds.help.dustRule': {
    vi: 'chỉ 1 ô Giới hạn vượt ngưỡng (vượt → cảnh báo + còi báo).',
    en: 'only one Over-limit cell (exceed → alert + siren).',
    zh: '仅一个超限上限单元格（超出 → 报警 + 蜂鸣器）。',
    th: 'มีเพียงช่องเกินขีดจำกัดช่องเดียว (เกิน → แจ้งเตือน + ไซเรน)',
  },
  'thresholds.help.rangeMetrics': {
    vi: 'Chênh áp / Tốc gió / Nhiệt độ / Độ ẩm',
    en: 'Diff. pressure / Wind speed / Temperature / Humidity',
    zh: '压差 / 风速 / 温度 / 湿度',
    th: 'ความดันต่าง / ความเร็วลม / อุณหภูมิ / ความชื้น',
  },
  'thresholds.help.rangeRule': {
    vi: '2 ô — cận dưới & cận trên (ra ngoài dải → cảnh báo).',
    en: 'two cells — lower & upper limits (out of range → alert).',
    zh: '两个单元格 — 下限和上限（超出范围 → 报警）。',
    th: '2 ช่อง — ขีดจำกัดล่างและบน (นอกช่วง → แจ้งเตือน)',
  },
  'thresholds.help.posRoom': {
    vi: 'Phòng dương áp',
    en: 'Positive-pressure room',
    zh: '正压洁净室',
    th: 'ห้องความดันบวก',
  },
  'thresholds.help.posRoomRule': {
    vi: 'đặt cận DƯỚI cho Chênh áp để kêu khi áp TỤT.',
    en: 'set the LOWER limit for differential pressure to alert when pressure DROPS.',
    zh: '为压差设置下限，以便压力下降时报警。',
    th: 'ตั้งขีดจำกัดล่างของความดันต่างเพื่อแจ้งเตือนเมื่อความดันลดลง',
  },

  // Nhãn tham số (đồng bộ TH_METRICS.key)
  'thresholds.metric.p03': {
    vi: 'Hạt 0.3 µm',
    en: 'Particle 0.3 µm',
    zh: '0.3 µm 粒子',
    th: 'อนุภาค 0.3 µm',
  },
  'thresholds.metric.p05': {
    vi: 'Hạt 0.5 µm',
    en: 'Particle 0.5 µm',
    zh: '0.5 µm 粒子',
    th: 'อนุภาค 0.5 µm',
  },
  'thresholds.metric.p10': {
    vi: 'Hạt 1.0 µm',
    en: 'Particle 1.0 µm',
    zh: '1.0 µm 粒子',
    th: 'อนุภาค 1.0 µm',
  },
  'thresholds.metric.p50': {
    vi: 'Hạt 5.0 µm',
    en: 'Particle 5.0 µm',
    zh: '5.0 µm 粒子',
    th: 'อนุภาค 5.0 µm',
  },
  'thresholds.metric.p100': {
    vi: 'Hạt 10 µm',
    en: 'Particle 10 µm',
    zh: '10 µm 粒子',
    th: 'อนุภาค 10 µm',
  },
  'thresholds.metric.wind_speed': {
    vi: 'Tốc độ gió',
    en: 'Wind speed',
    zh: '风速',
    th: 'ความเร็วลม',
  },
  'thresholds.metric.static_pressure': {
    vi: 'Chênh áp',
    en: 'Diff. pressure',
    zh: '压差',
    th: 'ความดันต่าง',
  },
  'thresholds.metric.temperature': {
    vi: 'Nhiệt độ',
    en: 'Temperature',
    zh: '温度',
    th: 'อุณหภูมิ',
  },
  'thresholds.metric.humidity': {
    vi: 'Độ ẩm',
    en: 'Humidity',
    zh: '湿度',
    th: 'ความชื้น',
  },

  // Gợi ý tham chiếu tham số (chỉ metric có hint trong TH_METRICS)
  'thresholds.hint.wind_speed': {
    vi: 'TC: 0.35 – 0.55',
    en: 'Std: 0.35 – 0.55',
    zh: '标准: 0.35 – 0.55',
    th: 'มาตรฐาน: 0.35 – 0.55',
  },
  'thresholds.hint.static_pressure': {
    vi: 'phòng dương áp: đặt cận DƯỚI',
    en: 'positive-pressure room: set LOWER limit',
    zh: '正压洁净室：设置下限',
    th: 'ห้องความดันบวก: ตั้งขีดจำกัดล่าง',
  },
  'thresholds.hint.temperature': {
    vi: 'TC: 20 – 30',
    en: 'Std: 20 – 30',
    zh: '标准: 20 – 30',
    th: 'มาตรฐาน: 20 – 30',
  },
  'thresholds.hint.humidity': {
    vi: 'TC: 40 – 60',
    en: 'Std: 40 – 60',
    zh: '标准: 40 – 60',
    th: 'มาตรฐาน: 40 – 60',
  },

  // ThresholdPanel (dùng chung 1K & FFU)
  'thresholds.exceed': {
    vi: 'Vượt',
    en: 'Exceed',
    zh: '超限',
    th: 'เกิน',
  },

  // Chu kỳ LƯU mẫu tầng thu thập (URS 7.2.6)
  'thresholds.samplingTitle': {
    vi: 'Chu kỳ lưu mẫu (tầng thu thập)',
    en: 'Sampling interval (collection layer)',
    zh: '采样保存周期（采集层）',
    th: 'รอบการบันทึกตัวอย่าง (ชั้นเก็บข้อมูล)',
  },
  'thresholds.samplingDesc': {
    vi: 'Áp cho MỌI cảm biến (hạt bụi, chênh áp, nhiệt-ẩm): thiết bị gửi dày cỡ nào thì màn hình thời gian thực vẫn cập nhật đủ, nhưng cơ sở dữ liệu chỉ LƯU 1 mẫu mỗi chu kỳ đã chọn — giảm dung lượng khi lưu 5 năm. Chọn "Lưu mọi mẫu" để tắt.',
    en: 'Applies to ALL sensors (particles, pressure, temp-humidity): however fast devices push, the realtime screen still updates fully, but the database only STORES one sample per chosen interval — reducing storage for 5-year retention. Choose "Store every sample" to disable.',
    zh: '适用于所有传感器（尘埃粒子、压差、温湿度）：无论设备推送多快，实时画面仍完整更新，但数据库每个周期只保存一个样本——降低 5 年存储量。选择“保存每个样本”即关闭。',
    th: 'ใช้กับเซ็นเซอร์ทุกตัว (อนุภาค ความดันต่าง อุณหภูมิ-ความชื้น): อุปกรณ์ส่งถี่แค่ไหน หน้าจอเรียลไทม์ยังอัปเดตครบ แต่ฐานข้อมูลบันทึกเพียง 1 ตัวอย่างต่อรอบที่เลือก — ลดพื้นที่จัดเก็บ 5 ปี เลือก "บันทึกทุกตัวอย่าง" เพื่อปิด',
  },
  'thresholds.samplingOff': {
    vi: 'Lưu mọi mẫu',
    en: 'Store every sample',
    zh: '保存每个样本',
    th: 'บันทึกทุกตัวอย่าง',
  },
  'thresholds.samplingMin': {
    vi: '{n} phút / mẫu',
    en: '{n} min / sample',
    zh: '{n} 分钟／样本',
    th: '{n} นาที / ตัวอย่าง',
  },
  'thresholds.samplingHour': {
    vi: '{n} giờ / mẫu',
    en: '{n} hour / sample',
    zh: '{n} 小时／样本',
    th: '{n} ชั่วโมง / ตัวอย่าง',
  },
  'thresholds.samplingSaved': {
    vi: 'Đã lưu chu kỳ lưu mẫu',
    en: 'Sampling interval saved',
    zh: '采样周期已保存',
    th: 'บันทึกรอบการบันทึกตัวอย่างแล้ว',
  },
  'thresholds.samplingFailed': {
    vi: 'Lưu chu kỳ thất bại',
    en: 'Failed to save interval',
    zh: '保存周期失败',
    th: 'บันทึกรอบไม่สำเร็จ',
  },
} satisfies Dict;
