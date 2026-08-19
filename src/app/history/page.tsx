'use client';
import { AppShell } from '@/components/common/AppShell';
import HistoryPage from '@/features/history/HistoryPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('history.pageTitle')}
      requiredPermission="particle.view"
      showBack
    >
      <HistoryPage />
    </AppShell>
  );
}
