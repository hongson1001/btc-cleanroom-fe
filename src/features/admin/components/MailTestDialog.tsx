'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MotionButton } from '@/components/common/MotionButton';
import { useT } from '@/i18n/I18nProvider';
import { useSendTestMailMutation } from '../store/adminApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Gửi 1 email thử tới địa chỉ nhập vào — nghiệm thu nhanh cấu hình SMTP (quyền settings.manage). */
export function MailTestDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const t = useT();
  const [send, state] = useSendTestMailMutation();
  const [to, setTo] = useState('');

  useEffect(() => {
    if (open) setTo('');
  }, [open]);

  const onSend = async () => {
    if (!EMAIL_RE.test(to.trim())) {
      toast.error(t('admin.mailTestInvalid'));
      return;
    }
    try {
      const res = await send({ to: to.trim() }).unwrap();
      if (!res.enabled) {
        toast.error(t('admin.mailTestDisabled'));
      } else if (res.ok) {
        toast.success(t('admin.mailTestSent'));
        onOpenChange(false);
      } else {
        toast.error(t('admin.mailTestFail'));
      }
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.mailTestFail'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>{t('admin.mailTestTitle')}</DialogTitle>
          <DialogDescription>{t('admin.mailTestDesc')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>{t('admin.mailTestTo')}</Label>
          <Input
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder={t('admin.emailPlaceholder')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSend();
            }}
          />
        </div>
        <DialogFooter>
          <MotionButton variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </MotionButton>
          <MotionButton onClick={onSend} disabled={state.isLoading}>
            {state.isLoading
              ? t('admin.mailTestSending')
              : t('admin.mailTestSend')}
          </MotionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
