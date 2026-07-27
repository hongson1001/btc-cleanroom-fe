'use client';
import { AppShell } from '@/components/common/AppShell';
import CleanroomLayoutView from '@/features/layout/CleanroomLayoutView';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('layout.pageTitle')}
      requiredAnyPermission={['particle.view']}
      showBack
    >
      <CleanroomLayoutView />
    </AppShell>
  );
}
