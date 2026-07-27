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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetOrgTreeQuery,
  useCreateFactoryMutation,
  useUpdateFactoryMutation,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useCreateZoneMutation,
  useUpdateZoneMutation,
} from '../store/orgApi';
import { factoryOptions, flattenBranches } from '../zoneOptions';
import type { OrgLevel, OrgEditing } from '../types';

// Khoá i18n cho tên cấp (resolve bằng t() trong component, KHÔNG dịch ở module).
const LABEL: Record<OrgLevel, string> = {
  factory: 'org.levelFactory',
  branch: 'org.levelBranch',
  zone: 'org.levelZone',
};

/** Nhãn cấp cha theo cấp đang tạo/sửa (khoá i18n). */
const PARENT_LABEL: Record<OrgLevel, string> = {
  factory: '',
  branch: 'org.levelFactory',
  zone: 'org.levelBranch',
};

/** Tạo/sửa 1 nút bất kỳ trong cây tổ chức. `parentId` = cha khi tạo mới. */
export function OrgFormDialog({
  open,
  onOpenChange,
  level,
  parentId,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  level: OrgLevel;
  parentId?: string;
  editing?: OrgEditing | null;
}) {
  const t = useT();
  const isEdit = !!editing;
  // Tên cấp đang thao tác + tên cấp cha (đã dịch) để nhúng vào câu.
  const levelWord = t(LABEL[level]);
  const parentWord = level === 'factory' ? '' : t(PARENT_LABEL[level]);
  const { data: tree = [] } = useGetOrgTreeQuery();
  const [createF, fc] = useCreateFactoryMutation();
  const [updateF, fu] = useUpdateFactoryMutation();
  const [createB, bc] = useCreateBranchMutation();
  const [updateB, bu] = useUpdateBranchMutation();
  const [createZ, zc] = useCreateZoneMutation();
  const [updateZ, zu] = useUpdateZoneMutation();
  const busy =
    fc.isLoading ||
    fu.isLoading ||
    bc.isLoading ||
    bu.isLoading ||
    zc.isLoading ||
    zu.isLoading;

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [parent, setParent] = useState('');

  // Lựa chọn cấp cha: chi nhánh chọn nhà máy, khu vực chọn chi nhánh.
  const parentChoices =
    level === 'branch'
      ? factoryOptions(tree)
      : level === 'zone'
        ? flattenBranches(tree)
        : [];

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setAddress(editing?.address ?? '');
    setCode(editing?.code ?? '');
    // Sửa → cha hiện tại; Tạo → cha theo ngữ cảnh nút "+" đã bấm.
    setParent(editing?.parentId ?? parentId ?? '');
  }, [open, editing, parentId]);

  const onSave = async () => {
    if (!name.trim()) {
      toast.error(t('org.enterName', { level: levelWord }));
      return;
    }
    if (level !== 'factory' && !parent) {
      toast.error(t('org.selectParent', { parent: parentWord }));
      return;
    }
    try {
      if (level === 'factory') {
        if (isEdit)
          await updateF({ id: editing!.id, body: { name, address } }).unwrap();
        else await createF({ name, address }).unwrap();
      } else if (level === 'branch') {
        if (isEdit)
          await updateB({
            id: editing!.id,
            body: { name, address, factoryId: parent },
          }).unwrap();
        else await createB({ factoryId: parent, name, address }).unwrap();
      } else {
        if (isEdit)
          await updateZ({
            id: editing!.id,
            body: { name, code, branchId: parent },
          }).unwrap();
        else await createZ({ branchId: parent, name, code }).unwrap();
      }
      toast.success(isEdit ? t('common.updated') : t('org.added'));
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('org.saveFailed'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('common.update') : t('common.add')} {levelWord}
          </DialogTitle>
        </DialogHeader>

        {level !== 'factory' && (
          <div className="space-y-1.5">
            <Label>
              {level === 'branch' ? t('common.factory') : t('common.branch')} (
              {t('org.parentLevel')})
            </Label>
            <Select value={parent || undefined} onValueChange={setParent}>
              <SelectTrigger className="border-edge bg-panel2/60">
                <SelectValue
                  placeholder={t('org.selectParentPlaceholder', {
                    parent: parentWord,
                  })}
                />
              </SelectTrigger>
              <SelectContent className="border-edge bg-panel text-foreground">
                {parentChoices.length === 0 ? (
                  <div className="px-2 py-1.5 text-xs text-muted-foreground">
                    {t('org.noParentYet', { parent: parentWord })}
                  </div>
                ) : (
                  parentChoices.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-1.5">
          <Label>{t('org.nameLabel', { level: levelWord })}</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(
              level === 'factory'
                ? 'org.nameEgFactory'
                : level === 'branch'
                  ? 'org.nameEgBranch'
                  : 'org.nameEgZone',
            )}
            autoFocus
          />
        </div>

        {level !== 'zone' && (
          <div className="space-y-1.5">
            <Label>{t('org.address')}</Label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t('org.optional')}
            />
          </div>
        )}

        {level === 'zone' && (
          <div className="space-y-1.5">
            <Label>{t('org.zoneCode')}</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t('org.zoneCodeEg')}
            />
            <p className="text-[11px] text-muted-foreground">
              {t('org.zoneCodeHint')}
            </p>
          </div>
        )}

        <DialogFooter>
          <MotionButton variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </MotionButton>
          <MotionButton onClick={onSave} disabled={busy}>
            {busy
              ? t('common.saving')
              : isEdit
                ? t('common.update')
                : t('common.add')}
          </MotionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
