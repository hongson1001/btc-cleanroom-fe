'use client';
import { AppShell } from '@/components/common/AppShell';
import AlarmsPage from '@/features/alarms/AlarmsPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('alarms.pageTitle')}
      requiredPermission="alert.view"
      showBack
    >
      <AlarmsPage />
    </AppShell>
  );
}
