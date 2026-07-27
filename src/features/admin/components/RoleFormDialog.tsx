'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetPermissionCatalogQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
} from '../store/adminApi';
import type { Role } from '../types';

// Quyền chỉ dùng ĐƯỢC bên trong workspace gateway (không có trang riêng) → cần 'gateway.view' làm
// cửa vào. Giữ ĐỒNG BỘ với backend permissions.catalog.ts (PERMS_REQUIRING_GATEWAY_DOOR).
const GATEWAY_DOOR = 'gateway.view';
const PERMS_REQUIRING_DOOR = ['pressure.view', 'th.view'];

export function RoleFormDialog({
  open,
  onOpenChange,
  role,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  role: Role | null;
}) {
  const t = useT();
  const isEdit = !!role;
  const { data: catalog = [] } = useGetPermissionCatalogQuery();
  const [createRole, createState] = useCreateRoleMutation();
  const [updateRole, updateState] = useUpdateRoleMutation();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) {
      setCode(role?.code ?? '');
      setName(role?.name ?? '');
      setDescription(role?.description ?? '');
      setSelected(new Set(role?.permissions ?? []));
    }
  }, [open, role]);

  // Tự bật 'gateway.view' (cửa vào workspace) khi có Chênh áp/Nhiệt-Ẩm — nếu không, tài khoản
  // đăng nhập sẽ "không vào được màn nào". Khớp logic ensureGatewayDoor ở backend.
  const needsDoor = [...selected].some((p) => PERMS_REQUIRING_DOOR.includes(p));
  useEffect(() => {
    if (needsDoor)
      setSelected((prev) =>
        prev.has(GATEWAY_DOOR) ? prev : new Set(prev).add(GATEWAY_DOOR),
      );
  }, [needsDoor]);

  const toggle = (key: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });

  const toggleModule = (keys: string[], allSelected: boolean) =>
    setSelected((prev) => {
      const n = new Set(prev);
      keys.forEach((k) => (allSelected ? n.delete(k) : n.add(k)));
      return n;
    });

  const saving = createState.isLoading || updateState.isLoading;

  const onSave = async () => {
    if (!name.trim() || (!isEdit && !code.trim())) {
      toast.error(t('admin.errRoleCodeName'));
      return;
    }
    const permissions = [...selected];
    try {
      if (isEdit) {
        await updateRole({
          id: role!.id,
          body: { name, description, permissions },
        }).unwrap();
      } else {
        await createRole({ code, name, description, permissions }).unwrap();
      }
      toast.success(isEdit ? t('admin.roleUpdated') : t('admin.roleCreated'));
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.saveFailed'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('admin.editRoleTitle') : t('admin.addRole')}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>{t('admin.roleCode')}</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              disabled={isEdit}
              placeholder={t('admin.roleCodePlaceholder')}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t('admin.roleName')}</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('admin.roleNamePlaceholder')}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>{t('admin.description')}</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder={t('admin.roleDescPlaceholder')}
          />
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t('admin.selectPermissions')}
          </div>
          {catalog.length > 0 && (
            <Tabs defaultValue={catalog[0].key}>
              <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
                {catalog.map((m) => (
                  <TabsTrigger
                    key={m.key}
                    value={m.key}
                    className="border border-edge data-[state=active]:border-accent/40"
                  >
                    {m.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {catalog.map((m) => {
                const keys = m.permissions.map((p) => p.key);
                const allSel = keys.every((k) => selected.has(k));
                return (
                  <TabsContent
                    key={m.key}
                    value={m.key}
                    className="rounded-lg border border-edge p-3"
                  >
                    <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Checkbox
                        checked={allSel}
                        onCheckedChange={() => toggleModule(keys, allSel)}
                      />
                      {t('admin.selectAllModule', { label: m.label })}
                    </label>
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {m.permissions.map((p) => (
                        <label
                          key={p.key}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-foreground/5"
                        >
                          <Checkbox
                            checked={selected.has(p.key)}
                            onCheckedChange={() => toggle(p.key)}
                          />
                          {p.label}
                        </label>
                      ))}
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          )}
          <div className="mt-2 text-xs text-muted-foreground">
            {t('admin.permSelectedCount', { n: selected.size })}
          </div>
          {needsDoor && (
            <div className="mt-1 text-xs text-accent/80">
              {t('admin.gatewayDoorNote')}
            </div>
          )}
        </div>

        <DialogFooter>
          <MotionButton variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </MotionButton>
          <MotionButton onClick={onSave} disabled={saving}>
            {saving
              ? t('common.saving')
              : isEdit
                ? t('common.update')
                : t('common.create')}
          </MotionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
