'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LOCALE,
  LOCALES,
  messages,
  type Locale,
  type MessageKey,
} from './config';

const STORAGE_KEY = 'sc_locale';

/** Hàm dịch: khoá (+ biến `{name}`) → chuỗi theo locale hiện tại; thiếu → lùi vi → lùi chính khoá. */
export type TFunc = (
  key: MessageKey | string,
  vars?: Record<string, string | number>,
) => string;

interface I18nCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: TFunc;
}

const I18nContext = createContext<I18nCtx | null>(null);

function interpolate(
  msg: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return msg;
  return msg.replace(/\{(\w+)\}/g, (_m, k: string) =>
    k in vars ? String(vars[k]) : `{${k}}`,
  );
}

/**
 * Nhà cung cấp i18n toàn app (client): giữ locale (localStorage, mặc định 'vi'),
 * đổi ngôn ngữ TỨC THÌ không reload. `t()` tra theo locale, thiếu khoá thì lùi về tiếng Việt.
 * Khởi tạo = 'vi' cho khớp SSR (tránh mismatch), rồi hydrate localStorage ở effect.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && (LOCALES as readonly string[]).includes(saved)) {
        setLocaleState(saved as Locale);
      }
    } catch {
      /* localStorage bị chặn → giữ mặc định */
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* bỏ qua */
    }
  }, []);

  const t = useCallback<TFunc>(
    (key, vars) => {
      const dict = messages[locale] as Record<string, string>;
      const msg = dict[key] ?? messages.vi[key as MessageKey] ?? key;
      return interpolate(msg, vars);
    },
    [locale],
  );

  const value = useMemo<I18nCtx>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nCtx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n phải dùng trong <I18nProvider>');
  return ctx;
}

/** Hook gọn chỉ lấy hàm dịch. */
export function useT(): TFunc {
  return useI18n().t;
}
