'use client';
import { AppShell } from '@/components/common/AppShell';
import DevicesPage from '@/features/devices/DevicesPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell title={t('devices.pageTitle')} requiredPermission="device.manage">
      <DevicesPage />
    </AppShell>
  );
}
