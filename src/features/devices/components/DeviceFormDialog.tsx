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
  useCreateDeviceMutation,
  useUpdateDeviceMutation,
} from '../store/devicesApi';
import { useGetOrgTreeQuery } from '@/features/org/store/orgApi';
import { flattenZones } from '@/features/org/zoneOptions';
import type { AdminDevice } from '../types';

const NO_ZONE = '__none__';

const DEVICE_ID_RE = /^[A-Za-z0-9._-]{1,64}$/;

/**
 * Tạo MỚI (device = null → nhập Mã) hoặc SỬA (device set → Mã khoá) thiết bị.
 * Máy thật vẫn auto-register; tạo tay để khai báo trước (auto=false).
 */
export function DeviceFormDialog({
  open,
  onOpenChange,
  device,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  device: AdminDevice | null;
}) {
  const t = useT();
  const isEdit = !!device;
  const [create, { isLoading: creating }] = useCreateDeviceMutation();
  const [update, { isLoading: updating }] = useUpdateDeviceMutation();
  const busy = creating || updating;

  const { data: tree = [] } = useGetOrgTreeQuery();
  const zoneOptions = flattenZones(tree);

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [position, setPosition] = useState('');
  const [zoneId, setZoneId] = useState(NO_ZONE);

  useEffect(() => {
    if (!open) return;
    setId(device?.id ?? '');
    setName(device?.name ?? '');
    setRoom(device?.room ?? '');
    setPosition(device?.position ?? '');
    setZoneId(device?.zoneId ?? NO_ZONE);
  }, [open, device]);

  const onSave = async () => {
    if (!isEdit && !DEVICE_ID_RE.test(id.trim())) {
      toast.error(t('devices.codeInvalid'));
      return;
    }
    if (!name.trim()) {
      toast.error(t('devices.nameRequired'));
      return;
    }
    const zone = zoneId === NO_ZONE ? '' : zoneId;
    try {
      if (isEdit) {
        await update({
          id: device!.id,
          body: { name, room, position, zoneId: zone },
        }).unwrap();
        toast.success(t('devices.updated'));
      } else {
        await create({
          id: id.trim(),
          name: name.trim(),
          room,
          position,
          zoneId: zone,
        }).unwrap();
        toast.success(t('devices.added'));
      }
      onOpenChange(false);
    } catch (e: any) {
      toast.error(
        e?.data?.message ??
          (isEdit ? t('devices.saveFailed') : t('devices.addFailed')),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('devices.updateTitle') : t('devices.addDevice')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label>{t('devices.codeLabel')}</Label>
          <Input
            value={id}
            onChange={(e) => setId(e.target.value)}
            disabled={isEdit}
            placeholder={t('devices.codeEg')}
            className="font-mono"
          />
          {!isEdit && (
            <p className="text-[11px] text-muted-foreground">
              {t('devices.codeHint')}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{t('devices.displayName')}</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('devices.displayNameEg')}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>{t('devices.roomLabel')}</Label>
            <Input
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder={t('devices.roomEg')}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t('devices.position')}</Label>
            <Input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder={t('devices.positionEg')}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>{t('devices.zoneLabel')}</Label>
          <Select value={zoneId} onValueChange={setZoneId}>
            <SelectTrigger>
              <SelectValue placeholder={t('devices.noZone')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_ZONE}>{t('devices.noZone')}</SelectItem>
              {zoneOptions.map((z) => (
                <SelectItem key={z.id} value={z.id}>
                  {z.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {zoneOptions.length === 0 && (
            <p className="text-[11px] text-muted-foreground">
              {t('devices.noZonesHint')}
            </p>
          )}
        </div>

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
