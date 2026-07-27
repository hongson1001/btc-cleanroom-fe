'use client';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { RefreshCw, Radar } from 'lucide-react';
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
import { SelectField } from '@/components/common/SelectField';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetGatewayDeviceTypesQuery,
  useGetLiveSerialsQuery,
  useAddGatewayDeviceMutation,
} from '../store/gatewayApi';
import type { Gateway } from '../types';

/** Mã thiết bị / serial hợp lệ — TRÙNG ràng buộc backend. */
const ID_RE = /^[A-Za-z0-9._-]{1,64}$/;

/**
 * Thêm thiết bị vào gateway theo 3 bước:
 *  1) Chọn LOẠI (catalog từ BE — nguồn chuẩn, tránh lệch mã).
 *  2) Chọn SERIAL cảm biến: tự-dò (live-serials) HOẶC gõ tay (luôn có fallback).
 *  3) Mã thiết bị + Tên → addGatewayDevice.
 */
export function AddDeviceDialog({
  open,
  onOpenChange,
  gateway,
  initialPosition,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  gateway: Gateway | null;
  /** Toạ độ "x,y" % khi mở từ sơ đồ (bấm vào 1 chỗ) — thiết bị tạo ra đặt sẵn tại đó. */
  initialPosition?: string | null;
}) {
  const t = useT();
  const { data: types = [] } = useGetGatewayDeviceTypesQuery();
  const {
    data: detected = [],
    refetch: refetchSerials,
    isFetching: scanning,
  } = useGetLiveSerialsQuery(gateway?.serial ?? '', {
    skip: !open || !gateway,
  });
  const [addDevice, { isLoading: saving }] = useAddGatewayDeviceMutation();

  const [step, setStep] = useState(1);
  const [type, setType] = useState('');
  const [serialSensor, setSerialSensor] = useState('');
  const [manualSerial, setManualSerial] = useState(false);
  const [id, setId] = useState('');
  const [name, setName] = useState('');

  // cảm biến (sensor) + thiết bị điều khiển (control = FFU, khách chốt 2026-07-02 đi qua gateway).
  const sensorTypes = useMemo(
    () => types.filter((st) => st.kind === 'sensor' || st.kind === 'control'),
    [types],
  );

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setType('');
    setSerialSensor('');
    setManualSerial(false);
    setId('');
    setName('');
  }, [open]);

  const selectedType = types.find((st) => st.typeCode === type);

  const next = () => {
    if (step === 1 && !type) {
      toast.error(t('gateway.selectDeviceType'));
      return;
    }
    if (step === 2) {
      if (!serialSensor.trim()) {
        toast.error(t('gateway.selectOrEnterSerial'));
        return;
      }
      if (!ID_RE.test(serialSensor.trim())) {
        toast.error(t('gateway.serialRule'));
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  const onSave = async () => {
    if (!gateway) return;
    if (!ID_RE.test(id.trim())) {
      toast.error(t('gateway.deviceIdRule'));
      return;
    }
    if (!name.trim()) {
      toast.error(t('gateway.enterDeviceName'));
      return;
    }
    try {
      await addDevice({
        gatewayId: gateway.id,
        id: id.trim(),
        name: name.trim(),
        type,
        serialSensor: serialSensor.trim(),
        position: initialPosition ?? undefined,
      }).unwrap();
      toast.success(
        initialPosition
          ? t('gateway.addDeviceAtPosOk')
          : t('gateway.addDeviceOk'),
      );
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('gateway.addDeviceFail'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {t('gateway.addDevice')} {gateway ? `· ${gateway.name}` : ''}
          </DialogTitle>
        </DialogHeader>

        {/* chỉ báo bước */}
        <div className="flex items-center gap-2 text-[11px]">
          {['common.type', 'gateway.serial', 'gateway.info'].map((k, i) => (
            <span
              key={k}
              className={cn(
                'rounded-full px-2 py-0.5',
                step === i + 1
                  ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                  : step > i + 1
                    ? 'text-ok'
                    : 'text-muted-foreground',
              )}
            >
              {i + 1}. {t(k)}
            </span>
          ))}
        </div>

        {/* Bước 1: loại */}
        {step === 1 && (
          <div className="space-y-1.5">
            <Label>{t('gateway.deviceType')}</Label>
            <SelectField
              value={type}
              onValueChange={setType}
              options={sensorTypes.map((st) => ({
                value: st.typeCode,
                label: st.label,
              }))}
              placeholder={t('gateway.selectTypePlaceholder')}
              className="h-9 w-full"
            />
            {selectedType && (
              <p className="text-[11px] text-muted-foreground">
                {t('gateway.savedToTable')}{' '}
                <code className="text-muted-foreground">
                  {selectedType.storageTable}
                </code>{' '}
                · {selectedType.metrics.map((m) => m.label).join(', ')}
              </p>
            )}
          </div>
        )}

        {/* Bước 2: serial */}
        {step === 2 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{t('gateway.sensorSerial')}</Label>
              <button
                onClick={() => setManualSerial((v) => !v)}
                className="text-[11px] text-accent hover:underline"
              >
                {manualSerial
                  ? t('gateway.pickFromScan')
                  : t('gateway.typeManually')}
              </button>
            </div>

            {!manualSerial ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Radar className="h-3.5 w-3.5" />
                    {scanning
                      ? t('gateway.scanning')
                      : detected.length > 0
                        ? t('gateway.serialsFound', { count: detected.length })
                        : t('gateway.noSerialFound')}
                  </span>
                  <button
                    onClick={() => refetchSerials()}
                    className="flex items-center gap-1 text-[11px] text-accent hover:underline"
                  >
                    <RefreshCw
                      className={cn('h-3 w-3', scanning && 'animate-spin')}
                    />
                    {t('gateway.rescan')}
                  </button>
                </div>
                {detected.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-edge p-3 text-center text-[11px] text-muted-foreground">
                    {t('gateway.noSerialInBatch')}
                  </p>
                ) : (
                  <div className="max-h-44 space-y-1.5 overflow-y-auto">
                    {detected.map((d) => (
                      <button
                        key={d.serialSensor}
                        onClick={() => setSerialSensor(d.serialSensor)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors',
                          serialSensor === d.serialSensor
                            ? 'border-accent/40 bg-accent/10'
                            : 'border-edge bg-bg/30 hover:bg-foreground/5',
                        )}
                      >
                        <span className="font-mono text-xs text-foreground">
                          {d.serialSensor}
                        </span>
                        {d.sensorCode && (
                          <span className="text-[10px] text-muted-foreground">
                            {d.sensorCode}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Input
                value={serialSensor}
                onChange={(e) => setSerialSensor(e.target.value)}
                placeholder={t('gateway.serialSensorPlaceholder')}
                className="font-mono"
              />
            )}
          </div>
        )}

        {/* Bước 3: mã + tên */}
        {step === 3 && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>{t('gateway.deviceId')}</Label>
              <Input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder={t('gateway.deviceIdPlaceholder')}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('gateway.displayName')}</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('gateway.deviceNamePlaceholder')}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {t('common.type')}:{' '}
              <span className="text-muted-foreground">{selectedType?.label}</span> ·{' '}
              {t('gateway.serial')}:{' '}
              <span className="font-mono text-muted-foreground">{serialSensor}</span>
            </p>
            {initialPosition && (
              <p className="rounded-md border border-accent/30 bg-accent/10 px-2 py-1 text-[11px] text-accent">
                {t('gateway.willPlaceAtPos')}
              </p>
            )}
          </div>
        )}

        <DialogFooter className="flex-wrap gap-2">
          {step > 1 ? (
            <MotionButton variant="ghost" onClick={back}>
              {t('gateway.back')}
            </MotionButton>
          ) : (
            <MotionButton variant="ghost" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </MotionButton>
          )}
          {step < 3 ? (
            <MotionButton onClick={next}>{t('gateway.next')}</MotionButton>
          ) : (
            <MotionButton onClick={onSave} disabled={saving}>
              {saving ? t('common.saving') : t('gateway.addDevice')}
            </MotionButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
