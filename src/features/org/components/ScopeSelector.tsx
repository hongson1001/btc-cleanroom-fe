'use client';
import { useMemo, useState } from 'react';
import { Building2, ChevronsUpDown, Loader2 } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setOrgScope, type OrgScope } from '@/store/uiSlice';
import { useAuth } from '@/features/auth/useAuth';
import { useT } from '@/i18n/I18nProvider';
import { useGetOrgTreeQuery } from '../store/orgApi';
import { scopeLabel, resolveScopePath } from '../scope';

const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';
const ALL = '__all__'; // sentinel (Radix Select không nhận value rỗng)

type Draft = {
  factoryId: string | null;
  branchId: string | null;
  zoneId: string | null;
};

/** Cấp sâu nhất đã chọn trong bản nháp → OrgScope. */
function draftToScope(d: Draft): OrgScope {
  if (d.zoneId) return { type: 'zone', id: d.zoneId };
  if (d.branchId) return { type: 'branch', id: d.branchId };
  if (d.factoryId) return { type: 'factory', id: d.factoryId };
  return { type: 'all', id: null };
}

/**
 * Bộ chọn PHẠM VI ở header — ĐỔ TẦNG: Công ty (nhà máy) → Chi nhánh → Khu vực.
 * Chọn là CHỌN NHÁP (chưa lọc); bấm "Xác nhận" mới áp vào dashboard (loading 1 nhịp ngắn).
 * "Bỏ lọc" xoá phạm vi (về tất cả). Cấp con tự reset khi đổi cấp cha.
 */
export function ScopeSelector() {
  const t = useT();
  const { has } = useAuth();
  // Tree đọc mức particle.view → thiếu quyền thì khỏi gọi (tránh 403 thừa).
  const { data: tree = [] } = useGetOrgTreeQuery(undefined, {
    skip: !SKIP_AUTH && !has('particle.view'),
  });
  const scope = useAppSelector((s) => s.ui.orgScope);
  const dispatch = useAppDispatch();

  const [open, setOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    factoryId: null,
    branchId: null,
    zoneId: null,
  });

  // Nhãn nút = phạm vi ĐANG ÁP (không phải bản nháp).
  const label = scopeLabel(tree, scope);

  // Khi mở panel → nạp bản nháp từ phạm vi đang áp (đồng bộ đúng cấp đang xem).
  const handleOpen = (o: boolean) => {
    if (o) setDraft(resolveScopePath(tree, scope));
    setOpen(o);
  };

  const draftFactory = useMemo(
    () => tree.find((f) => f.id === draft.factoryId) ?? null,
    [tree, draft.factoryId],
  );
  const draftBranch = useMemo(
    () => draftFactory?.branches.find((b) => b.id === draft.branchId) ?? null,
    [draftFactory, draft.branchId],
  );

  // Đổi cấp cha → reset cấp con (chỉ sửa bản nháp, chưa áp).
  const pickFactory = (v: string) =>
    setDraft({ factoryId: v === ALL ? null : v, branchId: null, zoneId: null });
  const pickBranch = (v: string) =>
    setDraft((d) => ({ ...d, branchId: v === ALL ? null : v, zoneId: null }));
  const pickZone = (v: string) =>
    setDraft((d) => ({ ...d, zoneId: v === ALL ? null : v }));

  // Xác nhận → áp bản nháp (loading 1 nhịp ngắn cho rõ "đã lọc"), rồi đóng panel.
  const confirm = () => {
    const next = draftToScope(draft);
    setApplying(true);
    window.setTimeout(() => {
      dispatch(setOrgScope(next));
      setApplying(false);
      setOpen(false);
    }, 350);
  };

  // Bỏ lọc → về tất cả + đóng.
  const clear = () => {
    setDraft({ factoryId: null, branchId: null, zoneId: null });
    dispatch(setOrgScope({ type: 'all', id: null }));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-9 w-[180px] items-center gap-2 rounded-md border border-edge bg-panel2/60 px-3 text-sm text-foreground transition-colors hover:bg-panel2 sm:w-[260px]"
        >
          <Building2 className="h-4 w-4 shrink-0 text-accent" />
          <span className="min-w-0 flex-1 truncate text-left">
            {scope.type === 'all' || !scope.id ? t('org.allFactories') : label}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[280px] border-edge bg-panel p-3 text-foreground"
      >
        <div className="space-y-3">
          {/* Cấp 1 — Công ty (nhà máy) */}
          <Field label={t('org.company')}>
            <Select value={draft.factoryId ?? ALL} onValueChange={pickFactory}>
              <SelectTrigger className="border-edge bg-panel2/60">
                <SelectValue placeholder={t('org.allCompanies')} />
              </SelectTrigger>
              <SelectContent className="border-edge bg-panel text-foreground">
                <SelectItem value={ALL}>{t('org.allCompanies')}</SelectItem>
                {tree.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {/* Cấp 2 — Chi nhánh (lọc theo công ty nháp) */}
          <Field label={t('common.branch')}>
            <Select
              value={draft.branchId ?? ALL}
              onValueChange={pickBranch}
              disabled={!draftFactory}
            >
              <SelectTrigger className="border-edge bg-panel2/60">
                <SelectValue
                  placeholder={
                    draftFactory
                      ? t('org.allBranches')
                      : t('org.selectCompanyFirst')
                  }
                />
              </SelectTrigger>
              <SelectContent className="border-edge bg-panel text-foreground">
                <SelectItem value={ALL}>{t('org.allBranches')}</SelectItem>
                {draftFactory?.branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {/* Cấp 3 — Khu vực (lọc theo chi nhánh nháp) */}
          <Field label={t('common.zone')}>
            <Select
              value={draft.zoneId ?? ALL}
              onValueChange={pickZone}
              disabled={!draftBranch}
            >
              <SelectTrigger className="border-edge bg-panel2/60">
                <SelectValue
                  placeholder={
                    draftBranch ? t('org.allZones') : t('org.selectBranchFirst')
                  }
                />
              </SelectTrigger>
              <SelectContent className="border-edge bg-panel text-foreground">
                <SelectItem value={ALL}>{t('org.allZones')}</SelectItem>
                {draftBranch?.zones.map((z) => (
                  <SelectItem key={z.id} value={z.id}>
                    {z.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {tree.length === 0 && (
            <p className="text-center text-xs text-muted-foreground">
              {t('org.emptyTree')}
            </p>
          )}

          {/* 2 nút: Bỏ lọc (trái) — Xác nhận (phải) */}
          <div className="flex items-center justify-between gap-2 border-t border-edge pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clear}
              disabled={applying}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('org.clearFilter')}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={confirm}
              disabled={applying}
              className="min-w-[96px] bg-accent text-bg hover:bg-accent/90"
            >
              {applying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t('org.filtering')}
                </>
              ) : (
                t('common.confirm')
              )}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
