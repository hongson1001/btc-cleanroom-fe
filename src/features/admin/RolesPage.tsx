'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Lock, Unlock, Search } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { MotionButton } from '@/components/common/MotionButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetRolesQuery,
  useDeleteRoleMutation,
  useLockRoleMutation,
} from './store/adminApi';
import { RoleFormDialog } from './components/RoleFormDialog';
import type { Role } from './types';

export default function RolesPage() {
  const t = useT();
  const [search, setSearch] = useState('');
  const { data: roles = [], isLoading } = useGetRolesQuery(
    search.trim() || undefined,
  );
  const [del] = useDeleteRoleMutation();
  const [lock] = useLockRoleMutation();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);

  const onDelete = async (r: Role) => {
    if (
      !window.confirm(
        t('admin.confirmDeleteRole', { name: r.name, code: r.code }),
      )
    )
      return;
    try {
      await del(r.id).unwrap();
      toast.success(t('admin.roleDeleted'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.deleteFailed'));
    }
  };

  const onLock = async (r: Role) => {
    try {
      await lock({ id: r.id, isActive: !r.isActive }).unwrap();
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.toggleStatusFailed'));
    }
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-3 sm:p-5">
      <Panel
        title={t('admin.rolesTitle', { n: roles.length })}
        action={
          <MotionButton
            size="sm"
            className="gap-1.5"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            {t('admin.addRole')}
          </MotionButton>
        }
      >
        <div className="relative mb-3 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.searchRolePlaceholder')}
            className="pl-9"
          />
        </div>

        <div className="overflow-x-auto rounded-lg border border-edge">
          <table className="data-table w-full text-sm">
            <thead className="bg-foreground/5 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">{t('admin.colRoleCode')}</th>
                <th className="px-3 py-2">{t('admin.colRoleName')}</th>
                <th className="px-3 py-2">{t('admin.description')}</th>
                <th className="px-3 py-2">{t('admin.colPermCount')}</th>
                <th className="px-3 py-2">{t('common.status')}</th>
                <th className="px-3 py-2 text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {roles.map((r) => (
                <tr key={r.id} className="hover:bg-foreground/5">
                  <td className="px-3 py-2 font-mono text-accent">{r.code}</td>
                  <td className="px-3 py-2 text-foreground">{r.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.description}</td>
                  <td className="px-3 py-2 tabular-nums text-muted-foreground">
                    {r.permissions.length}
                  </td>
                  <td className="px-3 py-2">
                    {r.isActive ? (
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
                          setEditing(r);
                          setOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        title={r.isActive ? t('admin.lock') : t('admin.unlock')}
                        onClick={() => onLock(r)}
                      >
                        {r.isActive ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                      </IconBtn>
                      <IconBtn
                        title={t('common.delete')}
                        danger
                        onClick={() => onDelete(r)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && roles.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t('admin.emptyRoles')}
            </div>
          )}
        </div>
      </Panel>

      <RoleFormDialog open={open} onOpenChange={setOpen} role={editing} />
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
