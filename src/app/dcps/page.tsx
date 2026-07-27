'use client';
import { AppShell } from '@/components/common/AppShell';
import { DcpTablePage } from '@/features/dcps/DcpTablePage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('dcp.pageTitle')}
      requiredPermission="gateway.view"
      showBack
    >
      <DcpTablePage />
    </AppShell>
  );
}
