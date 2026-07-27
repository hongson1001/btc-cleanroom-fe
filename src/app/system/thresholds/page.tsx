'use client';
import { AppShell } from '@/components/common/AppShell';
import ThresholdSettingsPage from '@/features/thresholds/ThresholdSettingsPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('thresholds.pageTitle')}
      requiredPermission="settings.manage"
      showBack
    >
      <ThresholdSettingsPage />
    </AppShell>
  );
}
