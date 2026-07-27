'use client';
import { AppShell } from '@/components/common/AppShell';
import RolesPage from '@/features/admin/RolesPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('admin.rolesPageTitle')}
      requiredPermission="role.manage"
    >
      <RolesPage />
    </AppShell>
  );
}
