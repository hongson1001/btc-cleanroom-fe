'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  Lock,
  Unlock,
  KeyRound,
  Search,
  Mail,
} from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { MotionButton } from '@/components/common/MotionButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetUsersQuery,
  useDeleteUserMutation,
  useLockUserMutation,
} from './store/adminApi';
import { UserFormDialog } from './components/UserFormDialog';
import { ResetPasswordDialog } from './components/ResetPasswordDialog';
import { MailTestDialog } from './components/MailTestDialog';
import { useAuth } from '@/features/auth/useAuth';
import type { AdminUser } from './types';

export default function UsersPage() {
  const t = useT();
  const { has } = useAuth();
  const [search, setSearch] = useState('');
  const [mailTestOpen, setMailTestOpen] = useState(false);
  const { data: users = [], isLoading } = useGetUsersQuery(
    search.trim() || undefined,
  );
  const [del] = useDeleteUserMutation();
  const [lock] = useLockUserMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwUser, setPwUser] = useState<AdminUser | null>(null);

  const onDelete = async (u: AdminUser) => {
    if (!window.confirm(t('admin.confirmDeleteUser', { name: u.username })))
      return;
    try {
      await del(u.id).unwrap();
      toast.success(t('admin.userDeleted'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.deleteFailed'));
    }
  };

  const onLock = async (u: AdminUser) => {
    try {
      await lock({ id: u.id, isActive: !u.isActive }).unwrap();
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.toggleStatusFailed'));
    }
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-3 sm:p-5">
      <Panel
        title={t('admin.usersTitle', { n: users.length })}
        action={
          <div className="flex items-center gap-2">
            {has('settings.manage') && (
              <MotionButton
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setMailTestOpen(true)}
              >
                <Mail className="h-4 w-4" />
                {t('admin.mailTest')}
              </MotionButton>
            )}
            <MotionButton
              size="sm"
              className="gap-1.5"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              {t('admin.addUser')}
            </MotionButton>
          </div>
        }
      >
        <div className="relative mb-3 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.searchUserPlaceholder')}
            className="pl-9"
          />
        </div>

        <div className="overflow-x-auto rounded-lg border border-edge">
          <table className="data-table w-full text-sm">
            <thead className="bg-foreground/5 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">{t('admin.account')}</th>
                <th className="px-3 py-2">{t('admin.fullName')}</th>
                <th className="px-3 py-2">{t('admin.email')}</th>
                <th className="px-3 py-2">{t('admin.colPhone')}</th>
                <th className="px-3 py-2">{t('admin.role')}</th>
                <th className="px-3 py-2">{t('common.status')}</th>
                <th className="px-3 py-2 text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-foreground/5">
                  <td className="px-3 py-2 font-medium text-foreground">
                    {u.username}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{u.fullName}</td>
                  <td className="px-3 py-2 text-muted-foreground">{u.email}</td>
                  <td className="px-3 py-2 text-muted-foreground">{u.phone}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {u.role?.name ?? '—'}
                  </td>
                  <td className="px-3 py-2">
                    {u.isActive ? (
                      <Badge className="bg-ok/20 text-ok hover:bg-ok/20">
                        {t('admin.active')}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">{t('admin.locked')}</Badge>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <IconBtn
                        title={t('common.edit')}
                        onClick={() => {
                          setEditing(u);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        title={t('admin.resetPassword')}
                        onClick={() => {
                          setPwUser(u);
                          setPwOpen(true);
                        }}
                      >
                        <KeyRound className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        title={u.isActive ? t('admin.lock') : t('admin.unlock')}
                        onClick={() => onLock(u)}
                      >
                        {u.isActive ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                      </IconBtn>
                      <IconBtn
                        title={t('common.delete')}
                        danger
                        onClick={() => onDelete(u)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && users.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t('admin.emptyUsers')}
            </div>
          )}
        </div>
      </Panel>

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editing}
      />
      <ResetPasswordDialog
        open={pwOpen}
        onOpenChange={setPwOpen}
        user={pwUser}
      />
      <MailTestDialog open={mailTestOpen} onOpenChange={setMailTestOpen} />
    </div>
  );
}

function IconBtn({
  children,
  title,
  danger,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={cn(
        'rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10',
        danger ? 'hover:text-danger' : 'hover:text-accent',
      )}
    >
      {children}
    </button>
  );
}
