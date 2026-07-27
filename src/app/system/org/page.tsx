'use client';
import { AppShell } from '@/components/common/AppShell';
import OrgPage from '@/features/org/OrgPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell title={t('org.title')} requiredPermission="gateway.view">
      <OrgPage />
    </AppShell>
  );
}
