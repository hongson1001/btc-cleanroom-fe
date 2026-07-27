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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MotionButton } from '@/components/common/MotionButton';
import { SelectField } from '@/components/common/SelectField';
import { useT } from '@/i18n/I18nProvider';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import {
  useGetRolesQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
} from '../store/adminApi';
import { ScopeDevicePicker } from './ScopeDevicePicker';
import { cn } from '@/lib/utils';
import type { AdminUser, ScopeType } from '../types';

type ScopeMode = 'zone' | 'device';

const ALL = '__all__'; // sentinel: không chọn ở cấp này

export function UserFormDialog({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: AdminUser | null;
}) {
  const t = useT();
  const isEdit = !!user;
  const { data: roles = [] } = useGetRolesQuery();
  const { data: tree = [] } = useGetOrgTreeQuery();
  const [createUser, createState] = useCreateUserMutation();
  const [updateUser, updateState] = useUpdateUserMutation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState<string>('');
  // Phạm vi: chế độ theo KHU VỰC (cascade) hay theo THIẾT BỊ cụ thể (tập device_id).
  const [scopeMode, setScopeMode] = useState<ScopeMode>('zone');
  const [deviceIds, setDeviceIds] = useState<Set<string>>(new Set());
  // Cascade Nhà máy → Chi nhánh → Khu vực; cấp sâu nhất được chọn = scope.
  const [factoryId, setFactoryId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [zoneId, setZoneId] = useState('');

  useEffect(() => {
    if (open) {
      setUsername(user?.username ?? '');
      setPassword('');
      setFullName(user?.fullName ?? '');
      setEmail(user?.email ?? '');
      setPhone(user?.phone ?? '');
      setRoleId(user?.role ? String(user.role.id) : '');
      // scope_type='device' (marker) → chế độ 'device'; ngược lại 'zone'.
      setScopeMode(user?.scopeType === 'device' ? 'device' : 'zone');
      setDeviceIds(new Set(user?.deviceIds ?? []));
    }
  }, [open, user]);

  // Suy ngược cây để điền cascade phạm vi từ scope đã lưu (cần tree đã tải).
  useEffect(() => {
    if (!open) return;
    let fId = '',
      bId = '',
      zId = '';
    const st = user?.scopeType;
    const sid = user?.scopeId;
    if (st && sid) {
      for (const f of tree) {
        if (st === 'factory' && f.id === sid) fId = f.id;
        for (const b of f.branches) {
          if (st === 'branch' && b.id === sid) {
            fId = f.id;
            bId = b.id;
          }
          for (const z of b.zones) {
            if (st === 'zone' && z.id === sid) {
              fId = f.id;
              bId = b.id;
              zId = z.id;
            }
          }
        }
      }
    }
    setFactoryId(fId);
    setBranchId(bId);
    setZoneId(zId);
  }, [open, user, tree]);

  const factory = tree.find((f) => f.id === factoryId);
  const branch = factory?.branches.find((b) => b.id === branchId);
  const factoryOpts = [
    { value: ALL, label: t('admin.scopeAllFactories') },
    ...tree.map((f) => ({ value: f.id, label: f.name })),
  ];
  const branchOpts = [
    { value: ALL, label: t('admin.scopeAllBranches') },
    ...(factory?.branches ?? []).map((b) => ({ value: b.id, label: b.name })),
  ];
  const zoneOpts = [
    { value: ALL, label: t('admin.scopeAllZones') },
    ...(branch?.zones ?? []).map((z) => ({ value: z.id, label: z.name })),
  ];

  const saving = createState.isLoading || updateState.isLoading;

  const onSave = async () => {
    if (!isEdit && (!username.trim() || password.length < 6)) {
      toast.error(t('admin.errUserPassword'));
      return;
    }
    const role = roleId ? Number(roleId) : undefined;
    const isDevice = scopeMode === 'device';
    // Theo THIẾT BỊ → scope_type='device' + tập máy. Theo KHU VỰC → cascade node + gỡ device.
    const scopeType: ScopeType | null = isDevice
      ? 'device'
      : zoneId
        ? 'zone'
        : branchId
          ? 'branch'
          : factoryId
            ? 'factory'
            : null;
    const scopeId = isDevice ? null : zoneId || branchId || factoryId || null;
    const devList = isDevice ? [...deviceIds] : [];
    try {
      if (isEdit) {
        await updateUser({
          id: user!.id,
          body: {
            fullName,
            email,
            phone,
            roleId: role,
            scopeType,
            scopeId,
            deviceIds: devList,
          },
        }).unwrap();
      } else {
        await createUser({
          username: username.trim(),
          password,
          fullName,
          email,
          phone,
          roleId: role,
          scopeType,
          scopeId,
          deviceIds: devList,
        }).unwrap();
      }
      toast.success(isEdit ? t('admin.userUpdated') : t('admin.userCreated'));
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.saveFailed'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('admin.editUserTitle') : t('admin.addUser')}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>{t('admin.account')}</Label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isEdit}
              placeholder={t('admin.accountPlaceholder')}
            />
          </div>
          {!isEdit && (
            <div className="space-y-1.5">
              <Label>{t('admin.password')}</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('admin.passwordHint')}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>{t('admin.fullName')}</Label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t('admin.email')}</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('admin.emailPlaceholder')}
            />
            <p className="text-[11px] text-muted-foreground">{t('admin.emailHint')}</p>
          </div>
          <div className="space-y-1.5">
            <Label>{t('admin.phone')}</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>{t('admin.role')}</Label>
            <Select value={roleId} onValueChange={setRoleId}>
              <SelectTrigger>
                <SelectValue placeholder={t('admin.selectRole')} />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={String(r.id)}>
                    {r.name} ({r.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Phạm vi được giao — 2 chế độ: theo KHU VỰC (cascade) hoặc theo THIẾT BỊ cụ thể. */}
        <div className="space-y-2 rounded-lg border border-edge bg-panel2/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              {t('admin.scopeLabel')}
            </Label>
            <div className="flex rounded-lg border border-edge bg-panel p-0.5 text-xs">
              {(
                [
                  ['zone', t('admin.scopeByZone')],
                  ['device', t('admin.scopeByDevice')],
                ] as [ScopeMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setScopeMode(m)}
                  className={cn(
                    'rounded-md px-2.5 py-1 transition-colors',
                    scopeMode === m
                      ? 'bg-accent/20 text-accent'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {scopeMode === 'zone' ? (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <SelectField
                  value={factoryId || ALL}
                  onValueChange={(v) => {
                    setFactoryId(v === ALL ? '' : v);
                    setBranchId('');
                    setZoneId('');
                  }}
                  options={factoryOpts}
                  placeholder={t('common.factory')}
                />
                <SelectField
                  value={branchId || ALL}
                  onValueChange={(v) => {
                    setBranchId(v === ALL ? '' : v);
                    setZoneId('');
                  }}
                  options={branchOpts}
                  placeholder={t('common.branch')}
                />
                <SelectField
                  value={zoneId || ALL}
                  onValueChange={(v) => setZoneId(v === ALL ? '' : v)}
                  options={zoneOpts}
                  placeholder={t('common.zone')}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                {t('admin.scopeZoneHint')}
              </p>
            </>
          ) : (
            <>
              {/* "Gán máy là XONG" — tài khoản tự có quyền + vào thẳng màn, không cần Vai trò. */}
              <p className="rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1.5 text-[11px] leading-snug text-accent">
                {t('admin.scopeDeviceAuto')}
              </p>
              <ScopeDevicePicker selected={deviceIds} onChange={setDeviceIds} />
              <p className="text-[11px] text-muted-foreground">
                {t('admin.scopeDeviceHintPrefix')}
                <b>{deviceIds.size}</b>
                {t('admin.scopeDeviceHintSuffix')}
              </p>
            </>
          )}
          <p className="text-[11px] text-muted-foreground">
            {t('admin.scopeReloginPrefix')}
            <b>{t('admin.scopeReloginBold')}</b>
            {t('admin.scopeReloginSuffix')}
          </p>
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
