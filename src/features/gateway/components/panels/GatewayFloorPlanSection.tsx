'use client';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { GatewayFloorPlan } from './GatewayFloorPlan';
import { GatewayFloorPlan3D } from './GatewayFloorPlan3D';
import type { GatewayDevice } from '../../types';

/**
 * Tab "Sơ đồ" của gateway — 1 khối, 2 chế độ (nút chuyển):
 * - "Xem 3D": mặt sàn nghiêng phối cảnh (GatewayFloorPlan3D) — giống /so-do, chỉ xem, bấm→trang con.
 * - "Sửa": mặt phẳng kéo-thả/lưu/add + ảnh nền (GatewayFloorPlan) — cần cho toạ độ chính xác.
 * 3D nghiêng KHÔNG kéo-thả được (rotateX phá toạ độ con trỏ) nên tách 2 chế độ, dùng chung vị trí đã lưu.
 * Người xem (không quản lý): chỉ có chế độ Xem 3D (không nút chuyển).
 */
export function GatewayFloorPlanSection({
  gatewayId,
  devices,
  canManage,
  onAddAt,
}: {
  gatewayId: string;
  devices: GatewayDevice[];
  canManage: boolean;
  onAddAt?: (pos: string) => void;
}) {
  const t = useT();
  const [mode, setMode] = useState<'view' | 'edit'>('view');

  if (!canManage) {
    return <GatewayFloorPlan3D gatewayId={gatewayId} devices={devices} />;
  }

  const toggle = (
    <div className="inline-flex rounded-lg border border-edge bg-bg/40 p-0.5 text-xs">
      <ToggleBtn active={mode === 'view'} onClick={() => setMode('view')}>
        {t('panels.floor.view3d')}
      </ToggleBtn>
      <ToggleBtn active={mode === 'edit'} onClick={() => setMode('edit')}>
        {t('panels.floor.editMode')}
      </ToggleBtn>
    </div>
  );

  return mode === 'view' ? (
    <GatewayFloorPlan3D
      gatewayId={gatewayId}
      devices={devices}
      toolbar={toggle}
    />
  ) : (
    <GatewayFloorPlan
      gatewayId={gatewayId}
      devices={devices}
      canManage={canManage}
      onAddAt={onAddAt}
      toolbar={toggle}
    />
  );
}

function ToggleBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-md px-2.5 py-1 font-medium transition-all active:scale-95',
        active
          ? 'glow-accent bg-gradient-to-b from-accent/25 to-accent/10 text-accent ring-1 ring-accent/40'
          : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}
