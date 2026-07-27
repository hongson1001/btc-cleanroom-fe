'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Factory, Building2, MapPin, ShieldCheck, Router } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SelectField } from '@/components/common/SelectField';
import { GatewayProjectInfo } from './GatewayProjectInfo';
import type { ZoneInfo } from '@/features/org/zoneOptions';
import type { OrgFactory, OrgBranch, OrgZone } from '@/features/org/types';
import type { Gateway } from '../types';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';

/** Sắp 1→N theo tên (natural) để "gateway đầu tiên" ổn định. */
const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, 'vi', { numeric: true });

/**
 * THÔNG TIN DỰ ÁN — dạng BỘ CHỌN NHANH (thay bản chỉ-hiển-thị): Nhà máy → Chi nhánh →
 * Khu vực → Gateway. Suy hoàn toàn từ gateway đang mở (URL); đổi cấp nào → nhảy tới gateway
 * ĐẦU TIÊN trong phạm vi đó. Chỉ hiện dropdown khi cấp đó có ≥2 lựa chọn (còn lại hiện tĩnh) →
 * ADMIN (nhiều nhà máy) chọn cả 4 cấp; KHÁCH (1 nhà máy) chỉ thấy chọn Chi nhánh/Khu vực.
 * Danh sách LỌC theo scope: chỉ nhà máy/chi nhánh/khu vực CÓ gateway user được xem.
 */
export function GatewayProjectSelector({
  tree,
  gateways,
  currentId,
  zoneInfo,
  className,
}: {
  tree: OrgFactory[];
  gateways: Gateway[];
  currentId: string;
  zoneInfo: ZoneInfo | null;
  className?: string;
}) {
  const t = useT();
  const router = useRouter();

  // Gateway (trong scope) gom theo khu vực, sắp 1→N.
  const gwByZone = useMemo(() => {
    const m = new Map<string, Gateway[]>();
    for (const g of gateways) {
      if (!g.zoneId) continue;
      const arr = m.get(g.zoneId);
      if (arr) arr.push(g);
      else m.set(g.zoneId, [g]);
    }
    for (const arr of m.values()) arr.sort(byName);
    return m;
  }, [gateways]);

  const zoneHasGw = (z: OrgZone) => (gwByZone.get(z.id)?.length ?? 0) > 0;
  const branchHasGw = (b: OrgBranch) => b.zones.some(zoneHasGw);

  // Chỉ giữ nhà máy/chi nhánh/khu vực CÓ gateway (không dẫn tới ngõ cụt rỗng).
  const navFactories = useMemo(
    () => tree.filter((f) => f.branches.some(branchHasGw)),
    [tree, gwByZone],
  );

  // Vị trí hiện tại suy từ zone của gateway đang mở.
  const cur = gateways.find((g) => g.id === currentId) ?? null;
  const curMeta = useMemo(() => {
    if (!cur?.zoneId) return null;
    for (const f of tree)
      for (const b of f.branches)
        for (const z of b.zones)
          if (z.id === cur.zoneId) return { factory: f, branch: b, zone: z };
    return null;
  }, [tree, cur?.zoneId]);

  // Gateway ĐẦU TIÊN của 1 khu vực / chi nhánh / nhà máy (theo scope).
  const firstInZone = (zid: string) => gwByZone.get(zid)?.[0] ?? null;
  const firstInBranch = (b: OrgBranch) => {
    for (const z of b.zones) {
      const g = firstInZone(z.id);
      if (g) return g;
    }
    return null;
  };
  const firstInFactory = (f: OrgFactory) => {
    for (const b of f.branches) {
      const g = firstInBranch(b);
      if (g) return g;
    }
    return null;
  };

  const go = (gid?: string | null) => {
    if (gid && gid !== currentId) router.push(`/system/org/gateways/${gid}`);
  };

  // Chưa dựng được lựa chọn nào (cây đang tải / không có gateway) → bản tĩnh cũ.
  if (navFactories.length === 0) {
    return <GatewayProjectInfo info={zoneInfo} className={className} />;
  }

  const selFactory = curMeta?.factory ?? null;
  const branchOpts = (selFactory?.branches ?? []).filter(branchHasGw);
  const selBranch = curMeta?.branch ?? null;
  const zoneOpts = (selBranch?.zones ?? []).filter(zoneHasGw);
  const selZone = curMeta?.zone ?? null;
  const gwOpts = selZone ? (gwByZone.get(selZone.id) ?? []) : [];

  const opt = <T extends { id: string; name: string }>(xs: T[]) =>
    xs.map((x) => ({ value: x.id, label: x.name }));

  // Gateway đang mở LUÔN có trong danh sách (kể cả khi chưa gán khu vực → gwOpts rỗng).
  const gwItems = gwOpts.length
    ? opt(gwOpts)
    : cur
      ? [{ value: cur.id, label: cur.name }]
      : [];

  return (
    <div
      className={cn(
        'rounded-lg border border-edge bg-bg/30 px-3 py-2',
        className,
      )}
    >
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t('gateway.projectInfo')}
      </p>
      <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        <Level
          icon={Factory}
          label={t('gateway.factoryCompany')}
          current={selFactory?.id ?? ''}
          options={opt(navFactories)}
          placeholder={t('gateway.selectFactory')}
          onChange={(v) =>
            go(firstInFactory(navFactories.find((f) => f.id === v)!)?.id)
          }
        />
        <Level
          icon={Building2}
          label={t('common.branch')}
          current={selBranch?.id ?? ''}
          options={opt(branchOpts)}
          placeholder={t('gateway.selectBranch')}
          onChange={(v) =>
            go(firstInBranch(branchOpts.find((b) => b.id === v)!)?.id)
          }
        />
        <Level
          icon={MapPin}
          label={t('common.zone')}
          current={selZone?.id ?? ''}
          options={opt(zoneOpts)}
          placeholder={t('gateway.selectZone')}
          onChange={(v) => go(firstInZone(v)?.id)}
        />
        <Level
          icon={Router}
          label={t('gateway.gatewayLabel')}
          current={currentId}
          options={gwItems}
          placeholder={t('gateway.selectGateway')}
          onChange={(v) => go(v)}
        />
      </div>
      {/* Cấp sạch = thuộc tính khu vực (đọc), không phải ô chọn. */}
      <div className="mt-1.5 flex items-start gap-2 border-t border-edge pt-1.5">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" />
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t('gateway.isoClass')}
          </p>
          <p className="truncate text-xs font-medium text-foreground">
            {selZone?.isoClass || '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * 1 cấp = 1 dropdown chọn nhanh (icon · nhãn · Select). Luôn hiển thị dạng ô chọn để
 * thấy rõ "chọn được" (kể cả khi scope chỉ có 1 lựa chọn); disable khi KHÔNG có lựa chọn nào.
 */
function Level({
  icon: Icon,
  label,
  current,
  options,
  placeholder,
  onChange,
}: {
  icon: LucideIcon;
  label: string;
  current: string;
  options: { value: string; label: string }[];
  placeholder: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-1 h-3.5 w-3.5 shrink-0 text-accent/80" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <SelectField
          value={current}
          onValueChange={onChange}
          options={options}
          placeholder={placeholder}
          disabled={options.length === 0}
          className="mt-0.5 h-7 w-full border-edge bg-bg/40 text-xs"
        />
      </div>
    </div>
  );
}
