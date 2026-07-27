'use client';
import { useState } from 'react';
import {
  Lightbulb,
  Users,
  Gauge,
  Wind,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { KpiCard } from '@/components/common/KpiCard';
import { cn } from '@/lib/utils';
import ThresholdPanel from './ThresholdPanel';
import { useT } from '@/i18n/I18nProvider';

/** Khung 1 nhóm điều khiển; `demo` = chưa nối thiết bị (hiển thị tham chiếu). */
function ControlGroup({
  icon: Icon,
  title,
  demo,
  children,
}: {
  icon: LucideIcon;
  title: string;
  demo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-edge bg-panel2/40 p-3">
      <div className="mb-2.5 flex items-center gap-2">
        <Icon className="h-4 w-4 text-accent" />
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </span>
        {demo && (
          <span className="ml-auto rounded bg-edge/70 px-1.5 py-px text-[9px] font-semibold uppercase text-muted-foreground">
            demo
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/** Cụm nút 2 lựa chọn (đèn bật/tắt, chế độ thủ công/tự động). */
function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-md border border-edge p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'flex-1 rounded px-2 py-1 text-xs font-medium transition-colors',
            value === o.value
              ? 'bg-accent/20 text-accent'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Thanh điều khiển & ngưỡng MÔI TRƯỜNG phòng sạch — DÙNG CHUNG cho 1K & FFU
 * (2 ảnh gốc 千级 có cụm này giống hệt): Chiếu sáng · Lưu lượng người ·
 * Chênh áp & Tốc độ gió · Ngưỡng cảnh báo. Các nhóm "demo" là điều khiển/giá trị
 * tham chiếu (hệ chưa thu thập) — Ngưỡng cảnh báo dùng số THẬT từ cấu hình.
 * `leading` = chèn dải tuỳ biến lên đầu (vd dải điều khiển FFU ở màn FFU).
 */
export default function EnvControlBar({
  title,
  leading,
}: {
  title?: string;
  leading?: React.ReactNode;
}) {
  const t = useT();
  const [lightOn, setLightOn] = useState<'on' | 'off'>('on');
  const [lightMode, setLightMode] = useState<'manual' | 'auto'>('auto');

  return (
    <Panel title={title ?? t('common.envControlTitle')}>
      <div className="space-y-3">
        {leading}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Chiếu sáng */}
          <ControlGroup icon={Lightbulb} title={t('common.lighting')} demo>
            <div className="space-y-2">
              <Seg
                value={lightOn}
                onChange={setLightOn}
                options={[
                  { value: 'on', label: t('common.on') },
                  { value: 'off', label: t('common.off') },
                ]}
              />
              <Seg
                value={lightMode}
                onChange={setLightMode}
                options={[
                  { value: 'manual', label: t('common.manual') },
                  { value: 'auto', label: t('common.auto') },
                ]}
              />
            </div>
          </ControlGroup>

          {/* Lưu lượng người */}
          <ControlGroup icon={Users} title={t('common.peopleFlow')} demo>
            <div className="grid grid-cols-3 gap-1.5">
              <KpiCard
                compact
                align="center"
                tone="text-accent"
                label={t('common.entering')}
                value="534"
              />
              <KpiCard
                compact
                align="center"
                tone="text-accent"
                label={t('common.exiting')}
                value="367"
              />
              <KpiCard
                compact
                align="center"
                tone="text-accent"
                label={t('common.inRoom')}
                value="167"
              />
            </div>
            <button className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-edge py-1 text-xs text-muted-foreground transition-colors hover:text-accent">
              <RotateCcw className="h-3 w-3" />
              {t('common.resetCounter')}
            </button>
          </ControlGroup>

          {/* Chênh áp & Tốc độ gió */}
          <ControlGroup icon={Gauge} title={t('common.pressureAndWind')} demo>
            <div className="grid grid-cols-2 gap-1.5">
              <KpiCard
                compact
                align="center"
                tone="text-accent"
                label={t('common.pressure')}
                value="5"
                unit="Pa"
                hint={t('common.pressureHint')}
              />
              <KpiCard
                compact
                align="center"
                tone="text-accent"
                label={t('common.windSpeed')}
                value="0,45"
                unit="m/s"
                hint="0,3 – 0,6"
              />
            </div>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Wind className="h-3 w-3" />
              {t('common.monitorPressureAirflow')}
            </div>
          </ControlGroup>
        </div>

        {/* Ngưỡng cảnh báo (số thật) — full-width bên dưới */}
        <ControlGroup
          icon={SlidersHorizontal}
          title={t('common.alarmThreshold')}
        >
          <ThresholdPanel />
        </ControlGroup>
      </div>
    </Panel>
  );
}
