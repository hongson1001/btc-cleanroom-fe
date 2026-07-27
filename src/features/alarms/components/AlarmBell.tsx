'use client';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertTriangle,
  BellOff,
  Bell,
  BellRing,
  Check,
  Send,
  Wrench,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useT } from '@/i18n/I18nProvider';
import { useAuth } from '@/features/auth/useAuth';
import { formatAlarmDetail } from '../alarmFormat';
import { toggleAlarmMute } from '../store/alarmsSlice';
import { useAckAlarmMutation, useHandleAlarmMutation } from '../store/alarmsApi';
import { cn } from '@/lib/utils';

/** Hoạt động xử lý định sẵn (URS slide 27: "select activity") — bấm là điền vào ô ghi chú. */
const HANDLE_ACTIVITIES = [
  'alarms.actChecked',
  'alarms.actCleaned',
  'alarms.actProcess',
  'alarms.actFalse',
] as const;

const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';

/**
 * CHUÔNG CẢNH BÁO trên header (đếm hạt / nhiệt-ẩm / chênh áp). Còi beep 2s/lần khi có cảnh báo
 * active + chưa tắt tiếng, nút Xác nhận (quyền alert.view), nút Tắt/Bật tiếng. Bấm chuông →
 * danh sách cảnh báo. Chuông LUÔN mount ở header nên còi vẫn kêu dù không mở danh sách.
 */
export default function AlarmBell() {
  const t = useT();
  const dispatch = useAppDispatch();
  const { has } = useAuth();
  const canAck = SKIP_AUTH || has('alert.view');
  const alarms = useAppSelector((s) => s.alarms.alarms);
  const muted = useAppSelector((s) => s.alarms.muted);
  const [ack] = useAckAlarmMutation();
  const [handle, { isLoading: handling }] = useHandleAlarmMutation();
  // Cảnh báo đang mở ô "Xử lý" (id) + nội dung đang gõ.
  const [openHandleId, setOpenHandleId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const submitHandle = async (id: string) => {
    const text = note.trim();
    if (!text) return;
    try {
      await handle({ id, note: text }).unwrap();
      toast.success(t('alarms.handled'));
      setOpenHandleId(null);
      setNote('');
    } catch {
      /* lỗi mạng → giữ nguyên form để thử lại */
    }
  };

  const active = alarms.filter((a) => a.status === 'active');
  const danger = active.some((a) => a.severity === 'danger');

  // Còi: beep 2s/lần khi có cảnh báo active + chưa tắt tiếng (Web Audio, fail an toàn).
  const ctxRef = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!active.length || muted) return;
    let stop = false;
    const beep = () => {
      if (stop) return;
      try {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = ctxRef.current ?? (ctxRef.current = new Ctor());
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 880;
        gain.gain.value = 0.05;
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      } catch {
        /* trình duyệt chặn autoplay → bỏ qua, chuông vẫn hiện */
      }
    };
    beep();
    const id = setInterval(beep, 2000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [active.length, muted]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={
            active.length
              ? t('alarms.alarmsOpen', { count: active.length })
              : t('alarms.noActiveAlarms')
          }
          aria-label={t('common.alert')}
          className={cn(
            'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
            active.length
              ? danger
                ? 'text-danger hover:bg-danger/15'
                : 'text-warn hover:bg-warn/15'
              : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
          )}
        >
          {active.length ? (
            <BellRing className={cn('h-5 w-5', danger && 'animate-pulse')} />
          ) : (
            <Bell className="h-5 w-5" />
          )}
          {/* Badge SỐ cảnh báo đang mở — liếc là biết, không cần mở danh sách. */}
          {active.length > 0 && (
            <span
              className={cn(
                'absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white',
                danger ? 'bg-danger' : 'bg-warn',
              )}
            >
              {active.length > 99 ? '99+' : active.length}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[360px] p-0">
        <div className="flex items-center justify-between gap-2 border-b border-edge px-3 py-2">
          <span className="text-sm font-semibold text-foreground">
            {t('common.alert')}
          </span>
          <button
            type="button"
            onClick={() => dispatch(toggleAlarmMute())}
            title={muted ? t('alarms.unmute') : t('alarms.mute')}
            className="rounded-md border border-edge p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10"
          >
            {muted ? (
              <BellOff className="h-4 w-4" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
          </button>
        </div>

        {active.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">
            {t('alarms.noActiveAlarms')}
          </p>
        ) : (
          <ul className="scrollbar-thin max-h-[320px] divide-y divide-edge overflow-y-auto">
            {active.map((a) => (
              <li key={a.id} className="px-3 py-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0',
                      a.severity === 'danger' ? 'text-danger' : 'text-warn',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {a.scopeId}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatAlarmDetail(a, t)}
                    </p>
                  </div>
                  {canAck && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHandleId((cur) =>
                            cur === a.id ? null : a.id,
                          )
                        }
                        title={t('alarms.handle')}
                        className={cn(
                          'flex items-center gap-1 rounded-md border px-1.5 py-1 text-[11px] transition-colors',
                          openHandleId === a.id
                            ? 'border-accent/50 bg-accent/10 text-accent'
                            : 'border-edge text-muted-foreground hover:bg-foreground/10',
                        )}
                      >
                        <Wrench className="h-3 w-3" />
                        {t('alarms.handle')}
                      </button>
                      <button
                        type="button"
                        onClick={() => ack(a.id)}
                        title={t('alarms.acknowledge')}
                        className="flex items-center gap-1 rounded-md border border-edge px-1.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-foreground/10"
                      >
                        <Check className="h-3 w-3" />
                        {t('alarms.acknowledge')}
                      </button>
                    </div>
                  )}
                </div>

                {/* Ô XỬ LÝ: chọn hoạt động định sẵn hoặc gõ comment → ghi người xử lý + nội dung. */}
                {canAck && openHandleId === a.id && (
                  <div className="mt-2 rounded-md border border-edge bg-panel2/40 p-2">
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {HANDLE_ACTIVITIES.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setNote(t(k))}
                          className="rounded-full border border-edge px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
                        >
                          {t(k)}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder={t('alarms.handleNote')}
                      className="w-full resize-none rounded-md border border-edge bg-bg/40 px-2 py-1 text-[11px] text-foreground outline-none placeholder:text-muted-foreground focus:border-accent/50"
                    />
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        disabled={handling || !note.trim()}
                        onClick={() => submitHandle(a.id)}
                        className="flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                      >
                        <Send className="h-3 w-3" />
                        {t('alarms.handleSend')}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
