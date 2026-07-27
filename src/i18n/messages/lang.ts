import type { Dict } from './types';

/** Nhãn ngôn ngữ (hiển thị dạng bản ngữ — thường GIỮ NGUYÊN qua mọi locale). */
export const lang = {
  'lang.vi': { vi: 'Tiếng Việt', en: 'Tiếng Việt', zh: 'Tiếng Việt', th: 'Tiếng Việt' },
  'lang.en': { vi: 'English', en: 'English', zh: 'English', th: 'English' },
  'lang.zh': { vi: '中文', en: '中文', zh: '中文', th: '中文' },
  'lang.th': { vi: 'ไทย', en: 'ไทย', zh: 'ไทย', th: 'ไทย' },
  'lang.label': { vi: 'Ngôn ngữ', en: 'Language', zh: '语言', th: 'ภาษา' },
} satisfies Dict;
