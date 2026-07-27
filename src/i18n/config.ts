import { messages as builtMessages, type MessageKey } from './messages';

/** Ngôn ngữ hỗ trợ. */
export const LOCALES = ['vi', 'en', 'zh', 'th'] as const;
export type Locale = (typeof LOCALES)[number];

/** Khoá dịch hợp lệ (suy từ toàn bộ namespace trong messages/). */
export type { MessageKey };
export type Messages = Record<MessageKey, string>;

/** 3 từ điển đã tách theo ngôn ngữ (gộp từ messages/<ns>.ts). */
export const messages: Record<Locale, Messages> = builtMessages;

/** Nhãn hiển thị trong bộ chọn (bản ngữ). */
export const LOCALE_LABEL: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  zh: '中文',
  th: 'ไทย',
};

/** Nhãn ngắn (chip). */
export const LOCALE_SHORT: Record<Locale, string> = {
  vi: 'VI',
  en: 'EN',
  zh: '中',
  th: 'ไทย',
};

/** Mã BCP-47 để định dạng ngày/giờ/số theo ngôn ngữ. */
export const LOCALE_BCP47: Record<Locale, string> = {
  vi: 'vi-VN',
  en: 'en-GB',
  zh: 'zh-CN',
  th: 'th-TH',
};

export const DEFAULT_LOCALE: Locale = 'vi';
