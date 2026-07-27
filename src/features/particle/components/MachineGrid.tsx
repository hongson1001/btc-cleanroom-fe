'use client';
import { motion } from 'framer-motion';
import { Clock, Cpu, CalendarDays } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { select } from '../store/particleSlice';
import { setDetailView } from '@/store/uiSlice';
import type { Device, AverageReading } from '../types';
import { fmt, fmtTime } from '@/lib/format';
import { LEVEL_TEXT, level, rangeLevel, type Level } from '@/lib/thresholds';
import { deviceLabel } from '@/lib/device';
import { DeviceStatusBadge } from '@/components/common/DeviceStatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { DeviceGrid } from '@/components/common/DeviceGrid';
import { fadeUp } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * 7 chỉ số/thẻ — bám ảnh Luxshare: 5 cỡ hạt (0.3 → 10 µm) rồi nhiệt độ, độ ẩm.
 * `divider` = đường kẻ tách nhóm hạt với nhóm nhiệt-ẩm.
 */
type RowDef = {
  tag: string;
  tagKey?: string; // khoá i18n nếu nhãn cần dịch (nhiệt/ẩm); cỡ hạt giữ nguyên
  unit: string;
  unitKey?: string; // khoá i18n nếu đơn vị cần dịch (hạt/m³)
  read: (a?: AverageReading) => number | null;
  lvl: (v: number | null) => Level;
  digits?: number; // số chữ số thập phân (nhiệt/ẩm); particle để nguyên + ngăn cách nghìn
  divider?: boolean;
};
const ROWS: RowDef[] = [
  {
    tag: '0.3 µm',
    unit: 'hạt/m³',
    unitKey: 'particle.unitParticles',
    read: (a) => a?.p03 ?? null,
    lvl: (v) => level('p03', v),
  },
  {
    tag: '0.5 µm',
    unit: 'hạt/m³',
    unitKey: 'particle.unitParticles',
    read: (a) => a?.p05 ?? null,
    lvl: (v) => level('p05', v),
  },
  {
    tag: '1.0 µm',
    unit: 'hạt/m³',
    unitKey: 'particle.unitParticles',
    read: (a) => a?.p10 ?? null,
    lvl: (v) => level('p10', v),
  },
  {
    tag: '5.0 µm',
    unit: 'hạt/m³',
    unitKey: 'particle.unitParticles',
    read: (a) => a?.p50 ?? null,
    lvl: (v) => level('p50', v),
  },
  {
    tag: '10 µm',
    unit: 'hạt/m³',
    unitKey: 'particle.unitParticles',
    read: (a) => a?.p100 ?? null,
    lvl: (v) => level('p100', v),
  },
  {
    tag: 'Nhiệt độ',
    tagKey: 'common.temperature',
    unit: '°C',
    read: (a) => a?.temperature ?? null,
    lvl: (v) => rangeLevel('temperature', v),
    digits: 1,
    divider: true,
  },
  {
    tag: 'Độ ẩm',
    tagKey: 'common.humidity',
    unit: '%',
    read: (a) => a?.humidity ?? null,
    lvl: (v) => rangeLevel('humidity', v),
    digits: 1,
  },
];

const showVal = (v: number | null, digits?: number) =>
  v == null ? '—' : digits != null ? v.toFixed(digits) : fmt(v);

/** Số thứ tự ngắn cho thẻ (từ vị trí "09#" → "09", hoặc số đếm). */
function seqOf(d: Device, i: number): string {
  const fromPos = (d.position ?? '').replace(/\D/g, '');
  return fromPos || String(i + 1).padStart(2, '0');
}

/**
 * Lưới thẻ máy đo (1K) — mỗi thẻ hiện 4 chỉ số như bản gốc, tô màu theo ngưỡng.
 * Bấm 1 thẻ → mở lịch chi tiết tháng. Hiển thị TẤT CẢ máy được truyền vào (không phân trang —
 * ParticleView tự chia dải trên/dưới quanh sơ đồ line).
 */
export default function MachineGrid({
  devices,
  avgById,
}: {
  devices: Device[];
  avgById: Record<string, AverageReading>;
}) {
  const t = useT();
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.particle.selected);

  if (devices.length === 0) {
    return (
      <EmptyState
        icon={Cpu}
        title={t('particle.noCounters')}
        description={t('particle.counterAutoAppear')}
      />
    );
  }

  return (
    <DeviceGrid className="sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {devices.map((d, i) => {
        const avg = avgById[d.id];
        const active = selected === d.id;
        return (
          <motion.button
            key={d.id}
            variants={fadeUp}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={() => {
              dispatch(select(d.id));
              dispatch(setDetailView('calendar'));
            }}
            className={cn(
              'group cursor-pointer rounded-lg border bg-panel2/60 p-2.5 text-left transition-colors',
              active
                ? 'border-accent shadow-glow'
                : 'border-edge hover:border-accent/50',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="shrink-0 rounded bg-accent/15 px-1.5 py-0.5 text-xs font-bold tabular-nums text-accent">
                  {seqOf(d, i)}
                </span>
                <span className="truncate text-xs font-semibold text-foreground">
                  {deviceLabel(d)}
                </span>
              </div>
              <DeviceStatusBadge avg={avg} />
            </div>

            <div className="mt-2 space-y-0.5 border-t border-edge/60 pt-1.5">
              {ROWS.map((r) => {
                const v = r.read(avg);
                return (
                  <div
                    key={r.tag}
                    className={cn(
                      'flex items-baseline justify-between gap-2',
                      r.divider && 'mt-1.5 border-t border-edge/60 pt-1.5',
                    )}
                  >
                    <span className="text-[11px] text-muted-foreground">
                      {r.tagKey ? t(r.tagKey) : r.tag}
                    </span>
                    <span className="flex items-baseline gap-1">
                      <span
                        className={cn(
                          'text-sm font-bold tabular-nums',
                          LEVEL_TEXT[r.lvl(v)],
                        )}
                      >
                        {showVal(v, r.digits)}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {r.unitKey ? t(r.unitKey) : r.unit}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground transition-colors group-hover:text-accent">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {avg ? fmtTime(avg.time) : '—'}
              </span>
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3 w-3" />
                {t('particle.monthlyCalendar')}
              </span>
            </div>
          </motion.button>
        );
      })}
    </DeviceGrid>
  );
}
