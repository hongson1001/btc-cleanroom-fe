'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Save, Eraser, RotateCcw, Wand2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { MotionButton } from '@/components/common/MotionButton';
import { SelectField } from '@/components/common/SelectField';
import { useT } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';
import {
  useGetThresholdsQuery,
  useUpsertThresholdsMutation,
} from '../store/thresholdApi';
import { TH_METRICS } from '../thresholdMeta';
import {
  buildIsoFillRows,
  normalizeIsoClass,
  ISO_CLASS_OPTIONS,
} from '../isoStandard';
import type { ZoneThreshold } from '../types';

/** 1 dòng nháp: chỉ cần cận dưới (range) + cận trên/giới hạn (mọi loại) + lớp sạch. */
type Row = { low: string; high: string; sourceClass: string };
const EMPTY: Row = { low: '', high: '', sourceClass: '' };
const numOrNull = (s: string) => (s.trim() === '' ? null : Number(s));
const str = (v: number | null) => (v == null ? '' : String(v));

const fromServer = (data: ZoneThreshold[]): Record<string, Row> => {
  const byMetric: Record<string, ZoneThreshold> = {};
  for (const t of data) byMetric[t.metric] = t;
  const next: Record<string, Row> = {};
  for (const m of TH_METRICS) {
    const t = byMetric[m.key];
    next[m.key] = t
      ? {
          low: str(t.limitLow),
          high: str(t.limitHigh),
          sourceClass: t.sourceClass ?? '',
        }
      : { ...EMPTY };
  }
  return next;
};

/**
 * Bảng cấu hình ngưỡng 1 KHU VỰC theo mô hình khách chốt:
 * - Hạt bụi (0.3→10µm) + Chênh áp: chỉ 1 ô "Giới hạn vượt ngưỡng" (cận trên).
 * - Tốc gió/Nhiệt độ/Độ ẩm: 2 ô — cận dưới & cận trên.
 * Nhập xong bấm **Lưu tất cả** (1 lần, atomic). Ô tẩy = xoá ngưỡng dòng đó (có hiệu lực khi Lưu).
 */
export default function ThresholdEditor({
  zoneId,
  defaultClass,
}: {
  zoneId: string;
  /** Cấp sạch của khu vực (vd "ISO 5") — mặc định cho nút "Điền theo chuẩn". */
  defaultClass?: string | null;
}) {
  const t = useT();
  const { data, isFetching } = useGetThresholdsQuery(zoneId, {
    skip: !zoneId,
  });
  const [saveAll, saveS] = useUpsertThresholdsMutation();
  const [draft, setDraft] = useState<Record<string, Row>>({});
  const [dirty, setDirty] = useState(false);
  // Class chọn cho nút "Điền theo chuẩn ISO" — ưu tiên cấp sạch khai báo của khu vực.
  const [fillClass, setFillClass] = useState<string>(
    normalizeIsoClass(defaultClass) ?? '5',
  );
  // Gương của `dirty` để effect đọc mà không cần đưa vào deps (tránh nạp lại đè edit).
  const dirtyRef = useRef(false);
  const flagDirty = (v: boolean) => {
    dirtyRef.current = v;
    setDirty(v);
  };

  // Đổi khu vực → xoá nháp cũ + bỏ cờ sửa (chờ data khu vực mới nạp ở effect dưới).
  useEffect(() => {
    setDraft({});
    dirtyRef.current = false;
    setDirty(false);
  }, [zoneId]);

  // Cấp sạch khu vực đổi → cập nhật mặc định cho bộ chọn "Điền theo chuẩn" (không đè khi khách tự chọn khác).
  useEffect(() => {
    const c = normalizeIsoClass(defaultClass);
    if (c) setFillClass(c);
  }, [defaultClass]);

  // Data server về / refetch (vd sau khi lưu) → nạp vào nháp NHƯNG chỉ khi CHƯA sửa dở,
  // tránh ghi đè ký tự đang gõ. Cố tình KHÔNG đưa `dirty` vào deps (đọc qua ref).
  useEffect(() => {
    if (data && !dirtyRef.current) setDraft(fromServer(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const set = (metric: string, field: keyof Row, value: string) => {
    setDraft((d) => ({
      ...d,
      [metric]: { ...(d[metric] ?? EMPTY), [field]: value },
    }));
    flagDirty(true);
  };

  const clearRow = (metric: string) => {
    setDraft((d) => ({ ...d, [metric]: { ...EMPTY } }));
    flagDirty(true);
  };

  // Điền 4 cỡ hạt (p03/p05/p10/p50) theo bảng ISO 14644-1 của class đang chọn (hạt/m³, tích luỹ).
  // Cỡ mà class không định nghĩa (vd 0.3µm ở ISO 7/8) → xoá dòng đó. 10µm KHÔNG thuộc ISO nên bỏ qua.
  const fillFromIso = () => {
    const rows = buildIsoFillRows(fillClass);
    if (!rows) return;
    setDraft((d) => {
      const next = { ...d };
      for (const r of rows) {
        next[r.metric] = { low: '', high: r.high, sourceClass: r.sourceClass };
      }
      return next;
    });
    flagDirty(true);
    toast.success(t('thresholds.toastIsoFilled', { cls: fillClass }));
  };

  const reset = () => {
    setDraft(fromServer(data ?? []));
    flagDirty(false);
  };

  const save = async () => {
    const items = TH_METRICS.map((m) => {
      const r = draft[m.key] ?? EMPTY;
      return {
        metric: m.key,
        warnLow: null,
        warnHigh: null,
        limitLow: m.kind === 'range' ? numOrNull(r.low) : null,
        limitHigh: numOrNull(r.high),
        sourceClass: r.sourceClass.trim() || null,
      };
    });
    try {
      await saveAll({ zoneId, body: { items } }).unwrap();
      flagDirty(false);
      toast.success(t('thresholds.toastSaved'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('thresholds.toastSaveFailed'));
    }
  };

  const count = useMemo(
    () =>
      TH_METRICS.filter((m) => {
        const r = draft[m.key];
        return r && (r.low.trim() || r.high.trim() || r.sourceClass.trim());
      }).length,
    [draft],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {t('thresholds.help.setCountPre')}{' '}
          <span className="text-accent">{count}</span>/{TH_METRICS.length}{' '}
          {t('thresholds.help.setCountPost')}{' '}
          <b className="text-foreground">{t('thresholds.saveAll')}</b>
        </p>
        <div className="flex items-center gap-2">
          {dirty && (
            <span className="text-[11px] text-warn">
              ● {t('thresholds.unsavedChanges')}
            </span>
          )}
          <MotionButton
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={!dirty || saveS.isLoading}
            className="h-8 gap-1 text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {t('common.reset')}
          </MotionButton>
          <MotionButton
            size="sm"
            onClick={save}
            disabled={saveS.isLoading}
            className="h-8 gap-1"
          >
            <Save className="h-3.5 w-3.5" />
            {saveS.isLoading ? t('common.saving') : t('thresholds.saveAll')}
          </MotionButton>
        </div>
      </div>

      {/* Điền nhanh theo chuẩn ISO 14644-1 (chống gõ tay sai giá trị hạt) */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2">
        <Wand2 className="h-4 w-4 shrink-0 text-accent" />
        <span className="text-xs text-foreground">
          {t('thresholds.quickFillLabel')} <b>ISO 14644-1</b>:
        </span>
        <SelectField
          value={fillClass}
          onValueChange={setFillClass}
          options={ISO_CLASS_OPTIONS}
          className="h-8 w-[104px]"
        />
        <MotionButton
          size="sm"
          variant="outline"
          onClick={fillFromIso}
          className="h-8 gap-1"
        >
          <Wand2 className="h-3.5 w-3.5" /> {t('thresholds.fillByStandard')}
        </MotionButton>
        <span className="text-[11px] text-muted-foreground">
          {t('thresholds.fillHintPre')} <b>{t('thresholds.fillHintBold')}</b>.{' '}
          {t('thresholds.fillHintPost')}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-edge">
        <Table className="text-xs">
          <TableHeader className="bg-panel2">
            <TableRow>
              <TableHead className="min-w-[140px]">
                {t('thresholds.colParameter')}
              </TableHead>
              <TableHead className="text-center">
                {t('thresholds.colLowerLimit')}
              </TableHead>
              <TableHead className="text-center text-danger">
                {t('thresholds.colUpperLimit')}
              </TableHead>
              <TableHead className="min-w-[110px]">
                {t('thresholds.colClass')}
              </TableHead>
              <TableHead className="text-right">{t('common.delete')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TH_METRICS.map((m) => {
              const r = draft[m.key] ?? EMPTY;
              const twoSide = m.kind === 'range';
              return (
                <TableRow key={m.key} className="text-muted-foreground">
                  <TableCell>
                    <div className="font-semibold text-foreground">
                      {t('thresholds.metric.' + m.key)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {m.unit}
                      {m.hint ? ` · ${t('thresholds.hint.' + m.key)}` : ''}
                    </div>
                  </TableCell>
                  <Cell>
                    {twoSide ? (
                      <Num
                        value={r.low}
                        onChange={(v) => set(m.key, 'low', v)}
                      />
                    ) : (
                      <Dash />
                    )}
                  </Cell>
                  <Cell>
                    <Num
                      value={r.high}
                      onChange={(v) => set(m.key, 'high', v)}
                      tone="danger"
                    />
                  </Cell>
                  <TableCell>
                    <Input
                      value={r.sourceClass}
                      onChange={(e) =>
                        set(m.key, 'sourceClass', e.target.value)
                      }
                      placeholder={t('thresholds.classPlaceholder')}
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <MotionButton
                        variant="ghost"
                        size="sm"
                        onClick={() => clearRow(m.key)}
                        className="h-8 gap-1 text-muted-foreground hover:text-danger"
                        title={t('thresholds.clearRowTitle')}
                      >
                        <Eraser className="h-3.5 w-3.5" />
                      </MotionButton>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <p
          className={cn(
            'px-3 py-2 text-[11px] text-muted-foreground',
            isFetching && 'opacity-60',
          )}
        >
          {t('thresholds.help.emptyMeans')} <b>{t('common.particles')}</b>:{' '}
          {t('thresholds.help.dustRule')}{' '}
          <b>{t('thresholds.help.rangeMetrics')}</b>:{' '}
          {t('thresholds.help.rangeRule')} <b>{t('thresholds.help.posRoom')}</b>
          : {t('thresholds.help.posRoomRule')}
        </p>
      </div>
    </div>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return <TableCell className="text-center">{children}</TableCell>;
}
function Dash() {
  return <span className="text-muted-foreground">—</span>;
}
function Num({
  value,
  onChange,
  tone,
}: {
  value: string;
  onChange: (v: string) => void;
  tone?: 'warn' | 'danger';
}) {
  return (
    <Input
      type="number"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        'h-8 w-28 text-center text-xs tabular-nums',
        tone === 'warn' && 'focus-visible:ring-warn/40',
        tone === 'danger' && 'focus-visible:ring-danger/40',
      )}
      placeholder="—"
    />
  );
}
