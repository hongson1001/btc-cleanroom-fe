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
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import {
  useCreateGatewayMutation,
  useUpdateGatewayMutation,
} from '../store/gatewayApi';
import type { Gateway } from '../types';

/** Serial hợp lệ — TRÙNG ràng buộc backend (chữ/số/._- tối đa 64). */
const SERIAL_RE = /^[A-Za-z0-9._-]{1,64}$/;

/**
 * Thêm/Sửa gateway = Tên + Serial (SERIAL_GATEWAY) gắn vào 1 khu vực.
 * Mirror styling OrgFormDialog. Khi `gateway` set → chế độ SỬA (serial khoá).
 */
export function AddGatewayDialog({
  open,
  onOpenChange,
  zoneId,
  zoneLabel,
  gateway,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Khu vực sẽ gắn gateway (khi thêm mới). */
  zoneId?: string;
  zoneLabel?: string;
  /** Có giá trị → chế độ sửa. */
  gateway?: Gateway | null;
}) {
  const t = useT();
  const isEdit = !!gateway;
  const [createGw, { isLoading: creating }] = useCreateGatewayMutation();
  const [updateGw, { isLoading: updating }] = useUpdateGatewayMutation();
  const busy = creating || updating;

  const [name, setName] = useState('');
  const [serial, setSerial] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(gateway?.name ?? '');
    setSerial(gateway?.serial ?? '');
  }, [open, gateway]);

  const onSave = async () => {
    if (!name.trim()) {
      toast.error(t('gateway.enterGatewayName'));
      return;
    }
    if (!isEdit && !SERIAL_RE.test(serial.trim())) {
      toast.error(t('gateway.serialRule'));
      return;
    }
    try {
      if (isEdit) {
        await updateGw({
          id: gateway!.id,
          body: { name: name.trim() },
        }).unwrap();
        toast.success(t('gateway.updateGatewayOk'));
      } else {
        await createGw({
          name: name.trim(),
          serial: serial.trim(),
          zoneId,
        }).unwrap();
        toast.success(t('gateway.addGatewayOk'));
      }
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('gateway.saveFail'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('gateway.editGateway') : t('gateway.addGateway')}
          </DialogTitle>
        </DialogHeader>

        {zoneLabel && !isEdit && (
          <p className="text-xs text-muted-foreground">
            {t('common.zone')}:{' '}
            <span className="text-muted-foreground">{zoneLabel}</span>
          </p>
        )}

        <div className="space-y-1.5">
          <Label>{t('gateway.gatewayName')}</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('gateway.gatewayNamePlaceholder')}
            autoFocus
          />
        </div>

        <div className="space-y-1.5">
          <Label>{t('gateway.serialGateway')}</Label>
          <Input
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            disabled={isEdit}
            placeholder={t('gateway.serialPlaceholder')}
            className="font-mono"
          />
          {!isEdit && (
            <p className="text-[11px] text-muted-foreground">
              {t('gateway.serialHint')}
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
