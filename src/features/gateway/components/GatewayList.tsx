'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Router } from 'lucide-react';
import { MotionButton } from '@/components/common/MotionButton';
import { Pagination } from '@/components/common/Pagination';
import { useAuth } from '@/features/auth/useAuth';
import { useT } from '@/i18n/I18nProvider';
import { GatewayCard } from './GatewayCard';
import { AddGatewayDialog } from './AddGatewayDialog';
import { AddDeviceDialog } from './AddDeviceDialog';
import { useDeleteGatewayMutation } from '../store/gatewayApi';
import type { Gateway } from '../types';

/**
 * Danh sách GATEWAY của 1 khu vực + nút [+ Thêm Gateway] (admin) + các dialog
 * thêm/sửa gateway và thêm thiết bị. Dùng trong Accordion khu vực.
 */
export function GatewayList({
  zoneId,
  zoneLabel,
  gateways,
}: {
  zoneId: string;
  zoneLabel: string;
  gateways: Gateway[];
}) {
  const t = useT();
  const { has } = useAuth();
  const canManage = has('device.manage');
  const [delGw] = useDeleteGatewayMutation();

  const [addOpen, setAddOpen] = useState(false);
  const [editGw, setEditGw] = useState<Gateway | null>(null);
  const [deviceGw, setDeviceGw] = useState<Gateway | null>(null);

  // Phân trang: 8 gateway/trang (lưới tối đa 4 cột × 2 hàng).
  const PAGE_SIZE = 8;
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(gateways.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageItems = gateways.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE,
  );

  const onDelete = async (gw: Gateway) => {
    if (!window.confirm(t('gateway.deleteGatewayConfirm', { name: gw.name })))
      return;
    try {
      await delGw(gw.id).unwrap();
      toast.success(t('gateway.deleteGatewayOk'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('gateway.deleteFail'));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Router className="h-3.5 w-3.5" />
          {t('gateway.gatewayCount', { count: gateways.length })}
        </span>
        {canManage && (
          <MotionButton
            size="sm"
            onClick={() => setAddOpen(true)}
            className="gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('gateway.addGateway')}
          </MotionButton>
        )}
      </div>

      {gateways.length === 0 ? (
        <p className="rounded-lg border border-dashed border-edge p-4 text-center text-xs text-muted-foreground">
          {t('gateway.noGatewayInZone')}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageItems.map((gw) => (
              <GatewayCard
                key={gw.id}
                gateway={gw}
                zoneLabel={zoneLabel}
                onEdit={canManage ? () => setEditGw(gw) : undefined}
                onDelete={canManage ? () => onDelete(gw) : undefined}
                onAddDevice={canManage ? () => setDeviceGw(gw) : undefined}
              />
            ))}
          </div>
          <Pagination
            page={safePage}
            pageCount={pageCount}
            onChange={setPage}
            className="pt-1"
          />
        </>
      )}

      {/* Thêm gateway mới vào khu vực */}
      <AddGatewayDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        zoneId={zoneId}
        zoneLabel={zoneLabel}
      />
      {/* Sửa gateway */}
      <AddGatewayDialog
        open={!!editGw}
        onOpenChange={(v) => !v && setEditGw(null)}
        gateway={editGw}
      />
      {/* Thêm thiết bị vào gateway */}
      <AddDeviceDialog
        open={!!deviceGw}
        onOpenChange={(v) => !v && setDeviceGw(null)}
        gateway={deviceGw}
      />
    </div>
  );
}
