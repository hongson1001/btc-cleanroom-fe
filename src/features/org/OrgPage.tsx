'use client';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  Building2,
  GitBranch,
  Layers,
  Router,
  Wifi,
  Cpu,
  BellRing,
  Search,
  X,
} from 'lucide-react';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { KpiCard } from '@/components/common/KpiCard';
import { MotionButton } from '@/components/common/MotionButton';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/auth/useAuth';
import { useT } from '@/i18n/I18nProvider';
import { useGetGatewaysQuery } from '@/features/gateway/store/gatewayApi';
import { GatewayList } from '@/features/gateway/components/GatewayList';
import { cn } from '@/lib/utils';
import {
  useGetOrgTreeQuery,
  useDeleteFactoryMutation,
  useDeleteBranchMutation,
  useDeleteZoneMutation,
} from './store/orgApi';
import { OrgFormDialog } from './components/OrgFormDialog';
import type { OrgLevel, OrgEditing, OrgFactory, OrgBranch } from './types';

interface DialogState {
  open: boolean;
  level: OrgLevel;
  parentId?: string;
  editing?: OrgEditing | null;
}

/** Chuẩn hoá để tìm KHÔNG cần gõ dấu (bỏ dấu + thường hoá). */
const norm = (s?: string | null) =>
  (s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');

/**
 * Cơ cấu tổ chức (gateway-centric) — Accordion Nhà máy → Chi nhánh → Khu vực.
 * Mỗi khu vực: tên + Mã + [+ Thêm Gateway] (admin) + danh sách GatewayCard.
 * Đầu trang: KPI tổng quan toàn nhà máy (tổng gateway / online / thiết bị / cảnh báo).
 */
export default function OrgPage() {
  const t = useT();
  const { has } = useAuth();
  const canManage = has('device.manage');
  const { data: tree = [], isLoading } = useGetOrgTreeQuery();
  const { data: gateways = [] } = useGetGatewaysQuery();
  const [delF] = useDeleteFactoryMutation();
  const [delB] = useDeleteBranchMutation();
  const [delZ] = useDeleteZoneMutation();
  const [dlg, setDlg] = useState<DialogState>({
    open: false,
    level: 'factory',
  });
  const [q, setQ] = useState('');

  // Gom gateway theo khu vực để đổ vào từng nhánh accordion.
  const gwByZone = useMemo(() => {
    const m: Record<string, typeof gateways> = {};
    for (const g of gateways) {
      const z = g.zoneId ?? '__none__';
      (m[z] ??= []).push(g);
    }
    return m;
  }, [gateways]);

  // KPI tổng quan: gộp mọi gateway hiện có.
  const kpi = useMemo(() => {
    const total = gateways.length;
    const online = gateways.filter((g) => g.online).length;
    const zones = tree.reduce(
      (n, f) => n + f.branches.reduce((m, b) => m + b.zones.length, 0),
      0,
    );
    return { total, online, zones };
  }, [gateways, tree]);

  // Lọc cây theo từ khoá (không dấu): khớp tên/địa chỉ nhà máy–chi nhánh,
  // tên/mã khu vực. Khớp ở cấp cha → giữ nguyên con; chỉ khớp khu vực →
  // chỉ giữ khu vực đó. Dùng cho cả danh sách lẫn auto-bung accordion.
  const nq = norm(q.trim());
  const filtered = useMemo<OrgFactory[]>(() => {
    if (!nq) return tree;
    const out: OrgFactory[] = [];
    for (const f of tree) {
      if (norm(f.name).includes(nq) || norm(f.address).includes(nq)) {
        out.push(f);
        continue;
      }
      const branches: OrgBranch[] = [];
      for (const b of f.branches) {
        if (norm(b.name).includes(nq) || norm(b.address).includes(nq)) {
          branches.push(b);
          continue;
        }
        const zones = b.zones.filter(
          (z) => norm(z.name).includes(nq) || norm(z.code).includes(nq),
        );
        if (zones.length) branches.push({ ...b, zones });
      }
      if (branches.length) out.push({ ...f, branches });
    }
    return out;
  }, [tree, nq]);

  const create = (level: OrgLevel, parentId?: string) =>
    setDlg({ open: true, level, parentId, editing: null });
  const edit = (level: OrgLevel, editing: OrgEditing) =>
    setDlg({ open: true, level, editing });

  const onDelete = async (
    level: OrgLevel,
    item: { id: string; name: string },
  ) => {
    const label =
      level === 'factory'
        ? t('org.levelFactory')
        : level === 'branch'
          ? t('org.levelBranch')
          : t('org.levelZone');
    if (!window.confirm(t('org.confirmDelete', { label, name: item.name })))
      return;
    try {
      if (level === 'factory') await delF(item.id).unwrap();
      else if (level === 'branch') await delB(item.id).unwrap();
      else await delZ(item.id).unwrap();
      toast.success(t('common.deleted'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('org.deleteFailed'));
    }
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-3 sm:p-5">
      {/* Tổng quan toàn nhà máy */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label={t('org.kpiTotalGateways')}
          value={kpi.total}
          hint={
            <span className="inline-flex items-center gap-1">
              <Router className="h-3 w-3" /> {t('org.kpiRegistered')}
            </span>
          }
        />
        <KpiCard
          label={t('org.kpiOnline')}
          value={kpi.online}
          tone="text-ok"
          hint={
            <span className="inline-flex items-center gap-1">
              <Wifi className="h-3 w-3" /> {t('org.kpiReceivingBatch')}
            </span>
          }
        />
        <KpiCard
          label={t('common.zone')}
          value={kpi.zones}
          hint={t('org.kpiInScope')}
        />
        <KpiCard
          label={t('common.factory')}
          value={tree.length}
          hint={t('org.kpiInScope')}
        />
      </div>

      {/* Cây tổ chức */}
      <div className="rounded-xl border border-edge bg-panel/40 p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {t('org.title')}{' '}
            {nq ? (
              <span className="text-muted-foreground">
                {t('org.factoriesMatched', {
                  m: filtered.length,
                  n: tree.length,
                })}
              </span>
            ) : (
              <span className="text-muted-foreground">
                {t('org.factoriesCount', { n: tree.length })}
              </span>
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('org.searchPlaceholder')}
                className="h-9 w-full rounded-lg border border-edge bg-bg/40 pl-8 pr-8 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent/60 sm:w-72"
              />
              {q && (
                <button
                  type="button"
                  title={t('org.clearSearch')}
                  onClick={() => setQ('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {canManage && (
              <MotionButton
                size="sm"
                onClick={() => create('factory')}
                className="gap-1"
              >
                <Plus className="h-4 w-4" />
                {t('org.addFactory')}
              </MotionButton>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          !isLoading && (
            <div className="rounded-lg border border-dashed border-edge p-8 text-center text-sm text-muted-foreground">
              {nq ? t('org.noMatch', { q: q.trim() }) : t('org.emptyFactories')}
            </div>
          )
        ) : (
          <Accordion
            type="multiple"
            className="space-y-2"
            key={nq ? `s:${nq}` : 'browse'}
            defaultValue={nq ? filtered.map((f) => f.id) : undefined}
          >
            {filtered.map((f) => (
              <AccordionItem
                key={f.id}
                value={f.id}
                className="rounded-xl border border-edge bg-panel2/30 px-3"
              >
                <AccordionTrigger className="hover:no-underline">
                  <NodeHead
                    icon={<Building2 className="h-4 w-4 text-accent" />}
                    title={f.name}
                    subtitle={f.address}
                  />
                </AccordionTrigger>
                <AccordionContent>
                  {canManage && (
                    <Actions
                      addLabel={t('org.addBranch')}
                      onAdd={() => create('branch', f.id)}
                      onEdit={() =>
                        edit('factory', {
                          id: f.id,
                          name: f.name,
                          address: f.address,
                        })
                      }
                      onDelete={() => onDelete('factory', f)}
                    />
                  )}

                  <Accordion
                    type="multiple"
                    className="mt-2 space-y-2 border-l border-edge/60 pl-2 sm:pl-3"
                    key={nq ? `s:${nq}` : 'browse'}
                    defaultValue={nq ? f.branches.map((b) => b.id) : undefined}
                  >
                    {f.branches.map((b) => (
                      <AccordionItem
                        key={b.id}
                        value={b.id}
                        className="rounded-lg border border-edge/70 bg-bg/20 px-3"
                      >
                        <AccordionTrigger className="hover:no-underline">
                          <NodeHead
                            icon={
                              <GitBranch className="h-4 w-4 text-muted-foreground" />
                            }
                            title={b.name}
                            subtitle={b.address}
                          />
                        </AccordionTrigger>
                        <AccordionContent>
                          {canManage && (
                            <Actions
                              addLabel={t('org.addZone')}
                              onAdd={() => create('zone', b.id)}
                              onEdit={() =>
                                edit('branch', {
                                  id: b.id,
                                  name: b.name,
                                  address: b.address,
                                  parentId: b.factoryId,
                                })
                              }
                              onDelete={() => onDelete('branch', b)}
                            />
                          )}

                          <div className="mt-2 space-y-2">
                            {b.zones.length === 0 && (
                              <p className="py-1 text-xs text-muted-foreground">
                                {t('org.emptyZones')}
                              </p>
                            )}
                            {b.zones.map((z) => {
                              const zoneLabel = `${f.name} / ${b.name} / ${z.name}`;
                              const zgws = gwByZone[z.id] ?? [];
                              const alarms = 0;
                              return (
                                <div
                                  key={z.id}
                                  className="glass-tile rounded-lg border border-edge bg-panel/40 p-3 transition-colors hover:border-accent/40"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Layers className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium text-foreground">
                                      {z.name}
                                    </span>
                                    {z.code && (
                                      <Badge
                                        variant="secondary"
                                        className="text-[10px]"
                                      >
                                        {t('org.codeLabel', { code: z.code })}
                                      </Badge>
                                    )}
                                    <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                      <Cpu className="h-3 w-3" />
                                      {t('org.deviceCount', {
                                        n: z.deviceCount,
                                      })}
                                      {alarms > 0 && (
                                        <span className="ml-1 inline-flex items-center gap-0.5 text-danger">
                                          <BellRing className="h-3 w-3" />
                                          {alarms}
                                        </span>
                                      )}
                                    </span>
                                    {canManage && (
                                      <div className="flex items-center">
                                        <button
                                          title={t('org.editZone')}
                                          onClick={() =>
                                            edit('zone', {
                                              id: z.id,
                                              name: z.name,
                                              code: z.code,
                                              parentId: z.branchId,
                                            })
                                          }
                                          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          title={t('org.deleteZone')}
                                          onClick={() => onDelete('zone', z)}
                                          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-danger"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  <div className="mt-3">
                                    <GatewayList
                                      zoneId={z.id}
                                      zoneLabel={zoneLabel}
                                      gateways={zgws}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                    {f.branches.length === 0 && (
                      <p className="py-1 text-xs text-muted-foreground">
                        {t('org.emptyBranches')}
                      </p>
                    )}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>

      <OrgFormDialog
        open={dlg.open}
        onOpenChange={(v) => setDlg((s) => ({ ...s, open: v }))}
        level={dlg.level}
        parentId={dlg.parentId}
        editing={dlg.editing}
      />
    </div>
  );
}

/** Tiêu đề 1 nút trong accordion: icon + tên + phụ đề. */
function NodeHead({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string | null;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {icon}
      <span className="truncate text-sm font-semibold text-foreground">
        {title}
      </span>
      {subtitle ? (
        <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
      ) : null}
    </span>
  );
}

/** Hàng nút quản trị (thêm con / sửa / xoá) cho nhà máy & chi nhánh. */
function Actions({
  addLabel,
  onAdd,
  onEdit,
  onDelete,
  className,
}: {
  addLabel: string;
  onAdd: () => void;
  onEdit: () => void;
  onDelete: () => void;
  className?: string;
}) {
  const t = useT();
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <button
        onClick={onAdd}
        className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
      >
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </button>
      <button
        title={t('common.edit')}
        onClick={onEdit}
        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        title={t('common.delete')}
        onClick={onDelete}
        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-danger"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
