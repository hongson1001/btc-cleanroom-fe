'use client';
import { AppShell } from '@/components/common/AppShell';
import UsersPage from '@/features/admin/UsersPage';
import { useT } from '@/i18n/I18nProvider';

export default function Page() {
  const t = useT();
  return (
    <AppShell
      title={t('admin.usersPageTitle')}
      requiredPermission="user.manage"
    >
      <UsersPage />
    </AppShell>
  );
}
