'use client';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAppDispatch } from '@/store/hooks';
import { useAuth } from '@/features/auth/useAuth';
import { useT } from '@/i18n/I18nProvider';
import { useSocketEvent } from '@/lib/socket';
import { formatAlarmDetail } from '../alarmFormat';
import { useGetOpenAlarmsQuery } from '../store/alarmsApi';
import { seedAlarms, applyAlarm } from '../store/alarmsSlice';
import type { OpenAlarm } from '../types';

/**
 * Cảnh báo cảm biến TOÀN APP: seed REST /alarms/open (poll nhẹ 20s) + socket 'alarm',
 * để chuông (AlarmBell trên header) hiện & kêu ở MỌI trang. Gate theo quyền 'alert.view'
 * (tránh poll 403 cho user không có quyền xem cảnh báo).
 * URS slide 27: khi hạt/cảm biến VƯỢT SPEC → tự bật POPUP (sonner toast) ngay, không cần mở chuông.
 */
export function useGlobalAlarms(): void {
  const dispatch = useAppDispatch();
  const { has } = useAuth();
  const t = useT();
  const canView = has('alert.view');

  const { data: alarms } = useGetOpenAlarmsQuery(undefined, {
    skip: !canView,
    pollingInterval: 20_000,
  });
  useEffect(() => {
    if (alarms) dispatch(seedAlarms(alarms));
  }, [alarms, dispatch]);

  useSocketEvent<Partial<OpenAlarm>>('alarm', (a) => {
    dispatch(applyAlarm(a));
    if (!canView || !a.id) return;
    const tid = `alarm-${a.id}`;
    // Hết cảnh báo → gỡ popup; cảnh báo MỚI (active) → bật popup phân màu theo mức.
    if (a.status === 'resolved') {
      toast.dismiss(tid);
      return;
    }
    if (a.status === 'active' && a.kind) {
      const show = a.severity === 'danger' ? toast.error : toast.warning;
      show(t('alarms.newAlarm'), {
        id: tid,
        description: `${a.scopeId ?? ''} · ${formatAlarmDetail(a as OpenAlarm, t)}`,
        duration: a.severity === 'danger' ? 12_000 : 8_000,
      });
    }
  });
}
