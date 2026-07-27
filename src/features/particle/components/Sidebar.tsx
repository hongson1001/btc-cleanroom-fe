'use client';
import { motion } from 'framer-motion';
import { ChevronLeft, PanelLeftOpen, Cpu } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { select } from '../store/particleSlice';
import { toggleSidebar, setDetailView } from '@/store/uiSlice';
import type { Device, AverageReading } from '../types';
import { deviceLabel } from '@/lib/device';
import { StatusDot } from '@/components/common/StatusDot';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { EASE_OUT } from '@/lib/motion';

export default function Sidebar({
  devices,
  avgById,
}: {
  devices: Device[];
  avgById: Record<string, AverageReading>;
}) {
  const t = useT();
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.particle.selected);
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 56 : 224 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className="hidden shrink-0 flex-col overflow-hidden border-r border-edge bg-panel/40 lg:flex"
    >
      <div className="flex items-center justify-between gap-2 border-b border-edge px-3 py-3">
        {!collapsed && (
          <span className="truncate text-sm font-semibold text-muted-foreground">
            {t('particle.machineList')}
          </span>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="rounded-md p-1.5 text-muted-foreground transition hover:bg-panel2 hover:text-accent"
          aria-label={
            collapsed ? t('particle.expandList') : t('particle.collapseList')
          }
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto p-2">
        {devices.map((d) => {
          const active = selected === d.id;
          const online = !!avgById[d.id];
          const btn = (
            <button
              onClick={() => {
                dispatch(select(d.id));
                dispatch(setDetailView('calendar')); // chọn máy → mở lịch chi tiết
              }}
              className={cn(
                'mb-1 flex w-full items-center rounded-md px-3 py-2 text-left text-sm transition',
                collapsed ? 'justify-center' : 'justify-between',
                active
                  ? 'bg-accent/15 text-accent ring-1 ring-accent/40'
                  : 'text-muted-foreground hover:bg-panel2',
              )}
            >
              {collapsed ? (
                <StatusDot online={online} />
              ) : (
                <>
                  <span className="truncate">{deviceLabel(d)}</span>
                  <StatusDot online={online} className="ml-2 shrink-0" />
                </>
              )}
            </button>
          );

          return collapsed ? (
            <Tooltip key={d.id}>
              <TooltipTrigger asChild>{btn}</TooltipTrigger>
              <TooltipContent side="right">{deviceLabel(d)}</TooltipContent>
            </Tooltip>
          ) : (
            <div key={d.id}>{btn}</div>
          );
        })}
        {devices.length === 0 && !collapsed && (
          <EmptyState
            compact
            icon={Cpu}
            title={t('particle.noDevices')}
            description={t('particle.waitingConnection')}
            className="mt-2"
          />
        )}
      </div>
    </motion.aside>
  );
}
