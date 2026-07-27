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
import { useResetUserPasswordMutation } from '../store/adminApi';
import type { AdminUser } from '../types';

export function ResetPasswordDialog({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: AdminUser | null;
}) {
  const t = useT();
  const [reset, state] = useResetUserPasswordMutation();
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (open) setPassword('');
  }, [open]);

  const onSave = async () => {
    if (password.length < 6) {
      toast.error(t('admin.errPasswordMin'));
      return;
    }
    if (!user) return;
    try {
      await reset({ id: user.id, password }).unwrap();
      toast.success(t('admin.passwordReset', { name: user.username }));
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('admin.resetFailed'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm border-edge bg-panel text-foreground">
        <DialogHeader>
          <DialogTitle>
            {t('admin.resetPassword')} — {user?.username}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>{t('admin.newPassword')}</Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('admin.passwordHint')}
          />
        </div>
        <DialogFooter>
          <MotionButton variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </MotionButton>
          <MotionButton onClick={onSave} disabled={state.isLoading}>
            {state.isLoading ? t('common.saving') : t('common.reset')}
          </MotionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
