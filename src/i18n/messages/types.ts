/**
 * Kiểu 1 mục dịch: MỖI khoá phải có ĐỦ 4 ngôn ngữ (vi/en/zh/th) ngay tại chỗ.
 * Nhờ vậy TS ép không được quên bản dịch nào, và mỗi namespace là 1 file độc lập
 * (nhiều người/agent sửa song song không đè lên nhau).
 */
export type Entry = { vi: string; en: string; zh: string; th: string };

/** Bảng khoá của 1 namespace. */
export type Dict = Record<string, Entry>;
