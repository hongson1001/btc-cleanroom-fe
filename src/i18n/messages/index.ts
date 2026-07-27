import type { Entry } from './types';
import { lang } from './lang';
import { nav } from './nav';
import { header } from './header';
import { common } from './common';
import { login } from './login';
import { org } from './org';
import { gateway } from './gateway';
import { overview } from './overview';
import { panels } from './panels';
import { alarms } from './alarms';
import { thresholds } from './thresholds';
import { history } from './history';
import { devices } from './devices';
import { admin } from './admin';
import { particle } from './particle';
import { layout } from './layout';
import { dcp } from './dcp';

/**
 * Gộp mọi namespace thành 1 catalog phẳng. Mỗi khoá có sẵn {vi,en,zh}
 * → tách ra 3 từ điển theo ngôn ngữ cho I18nProvider tra cứu.
 * Thêm namespace mới: khai báo file messages/<ns>.ts rồi import + spread vào đây.
 */
const catalog = {
  ...lang,
  ...nav,
  ...header,
  ...common,
  ...login,
  ...org,
  ...gateway,
  ...overview,
  ...panels,
  ...alarms,
  ...thresholds,
  ...history,
  ...devices,
  ...admin,
  ...particle,
  ...layout,
  ...dcp,
};

/** Khoá hợp lệ = union mọi khoá đã khai báo (suy từ catalog). */
export type MessageKey = keyof typeof catalog;

const LOCALES = ['vi', 'en', 'zh', 'th'] as const;
type Loc = (typeof LOCALES)[number];

function build(locale: Loc): Record<MessageKey, string> {
  const out = {} as Record<MessageKey, string>;
  (Object.keys(catalog) as MessageKey[]).forEach((k) => {
    out[k] = (catalog[k] as Entry)[locale];
  });
  return out;
}

/** 4 từ điển đã tách theo ngôn ngữ. */
export const messages: Record<Loc, Record<MessageKey, string>> = {
  vi: build('vi'),
  en: build('en'),
  zh: build('zh'),
  th: build('th'),
};
