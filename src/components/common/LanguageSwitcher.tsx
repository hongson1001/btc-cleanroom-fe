'use client';
import { SelectField } from '@/components/common/SelectField';
import { FlagIcon } from '@/components/common/FlagIcon';
import { useI18n } from '@/i18n/I18nProvider';
import { LOCALES, LOCALE_LABEL, type Locale } from '@/i18n/config';

/**
 * Bộ chọn ngôn ngữ theo CỜ QUỐC GIA (🇻🇳 Việt / 🇬🇧 English / 🇨🇳 中文 / 🇹🇭 ไทย) —
 * bấm cờ là đổi TỨC THÌ cả app, lưu localStorage.
 */
export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  return (
    <SelectField
      value={locale}
      onValueChange={(v) => setLocale(v as Locale)}
      options={LOCALES.map((l) => ({
        value: l,
        label: (
          <span className="flex items-center gap-2">
            <FlagIcon locale={l} />
            <span>{LOCALE_LABEL[l]}</span>
          </span>
        ),
      }))}
      className="h-8 w-[132px] border-edge bg-bg/40"
    />
  );
}
