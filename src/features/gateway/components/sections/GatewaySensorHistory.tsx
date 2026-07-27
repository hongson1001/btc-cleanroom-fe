'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  LineChart,
  FileSpreadsheet,
  FileText,
  FileDown,
  FilterX,
} from 'lucide-react';
import {
  useGetHistoryQuery,
  particleApi,
} from '@/features/particle/store/particleApi';
import {
  useGetPressureHistoryQuery,
  useGetThHistoryQuery,
  gatewayApi,
} from '../../store/gatewayApi';
import {
  TrendChart,
  type TrendSeriesDef,
} from '@/components/common/TrendChart';
import { aggregateByTime } from '@/lib/aggregate';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { MotionButton } from '@/components/common/MotionButton';
import { SelectField } from '@/components/common/SelectField';
import { Label } from '@/components/ui/label';
import { DateTimePicker } from '@/components/common/DateTimePicker';
import { useAppDispatch } from '@/store/hooks';
import {
  exportTableXlsx,
  exportTablePdf,
  exportTableCsv,
  timeCol,
  countCol,
  decCol,
  fmtT,
  type ReportColumn,
  type ReportOptions,
} from '@/lib/report-core';
import { cn } from '@/lib/utils';
import { useT, type TFunc } from '@/i18n/I18nProvider';
import type { GatewayDevice } from '../../types';

type Kind = 'particle' | 'pressure' | 'th';

/** Giá trị bộ chọn = "tất cả máy" (gộp toàn bộ máy của loại đang xem). */
const ALL = '__all__';

// Khoá dịch tên loại cảm biến (dịch tại chỗ tiêu thụ bằng t()).
const KIND_LABEL: Record<Kind, string> = {
  particle: 'common.particles',
  pressure: 'common.pressure',
  th: 'panels.th.name',
};

const labelOf = (d: GatewayDevice) =>
  d.serialSensor ? `${d.name} — ${d.serialSensor}` : d.name;

// Khoảng thời gian — ưu tiên các mốc NGẮN để thấy rõ biến động (khách yêu cầu ngắn hơn nữa).
// label = khoá dịch (dịch bằng t() khi render).
const PRESETS = [
  { label: 'panels.hist.p1m', minutes: 1 },
  { label: 'panels.hist.p5m', minutes: 5 },
  { label: 'panels.hist.p15m', minutes: 15 },
  { label: 'panels.hist.p30m', minutes: 30 },
  { label: 'panels.hist.p1h', minutes: 60 },
  { label: 'panels.hist.p6h', minutes: 360 },
  { label: 'panels.hist.p24h', minutes: 1440 },
];

// name = chuỗi µm giữ nguyên (đơn vị) HOẶC khoá dịch (Chênh áp/Nhiệt độ/Độ ẩm) — dịch qua t() khi render.
const SERIES: Record<Kind, TrendSeriesDef<any>[]> = {
  // Đủ 5 cỡ hạt 0.3 → 10 µm (đồng bộ thẻ máy). Vẽ thang log vì các cỡ chênh nhau lớn.
  particle: [
    { key: 'p03', name: '0.3 µm', color: '#38bdf8' },
    { key: 'p05', name: '0.5 µm', color: '#22d3ee' },
    { key: 'p10', name: '1.0 µm', color: '#a78bfa' },
    { key: 'p50', name: '5.0 µm', color: '#f59e0b' },
    { key: 'p100', name: '10 µm', color: '#f472b6' },
  ],
  pressure: [{ key: 'ps', name: 'panels.field.psPa', color: '#34d399' }],
  th: [
    { key: 'temperature', name: 'panels.field.tempC', color: '#fb923c' },
    { key: 'humidity', name: 'panels.field.humiPct', color: '#38bdf8' },
  ],
};

/** Cột báo cáo theo loại cảm biến (kèm cột Máy khi xuất tất cả). */
function columnsFor(kind: Kind, withDevice: boolean, t: TFunc): ReportColumn[] {
  const dev: ReportColumn = {
    key: '__dev',
    header: t('common.machine'),
    align: 'left',
    width: 24,
  };
  const base: ReportColumn[] =
    kind === 'particle'
      ? [
          timeCol(),
          countCol('p03', t('panels.hist.colP03')),
          countCol('p05', '0.5 µm'),
          countCol('p10', '1.0 µm'),
          countCol('p50', '5.0 µm'),
          countCol('p100', '10 µm'),
          decCol('temperature', t('panels.field.tempC')),
          decCol('humidity', t('panels.field.humiPct')),
        ]
      : kind === 'pressure'
        ? [timeCol(), decCol('ps', t('panels.field.psPa'))]
        : [
            timeCol(),
            decCol('temperature', t('panels.field.tempC')),
            decCol('humidity', t('panels.field.humiPct')),
          ];
  return withDevice ? [base[0], dev, ...base.slice(1)] : base;
}

/**
 * LỊCH SỬ CẢM BIẾN cho 1 gateway — gộp 3 loại qua sub-tab: Hạt bụi · Chênh áp · Nhiệt-Ẩm.
 * Chọn 1 máy (biểu đồ đủ chỉ số) HOẶC "Tất cả máy" (gộp TRUNG BÌNH mọi máy, cùng bộ chỉ số) + khoảng thời gian.
 * XUẤT Excel/PDF/CSV (báo cáo căn lề chuẩn như SPC; file "tất cả" có thêm cột Máy).
 */
export default function GatewaySensorHistory({
  particle,
  pressure,
  th,
}: {
  particle: GatewayDevice[];
  pressure: GatewayDevice[];
  th: GatewayDevice[];
}) {
  const t = useT();
  const dispatch = useAppDispatch();
  // label = khoá dịch (dịch bằng t() khi render tab).
  const tabs = useMemo(() => {
    const list: { kind: Kind; label: string; devices: GatewayDevice[] }[] = [];
    if (particle.length)
      list.push({
        kind: 'particle',
        label: 'common.particles',
        devices: particle,
      });
    if (pressure.length)
      list.push({
        kind: 'pressure',
        label: 'common.pressure',
        devices: pressure,
      });
    if (th.length)
      list.push({ kind: 'th', label: 'panels.th.name', devices: th });
    return list;
  }, [particle, pressure, th]);

  const [kind, setKind] = useState<Kind>('particle');
  useEffect(() => {
    if (tabs.length && !tabs.some((tab) => tab.kind === kind))
      setKind(tabs[0].kind);
  }, [tabs, kind]);

  const activeDevices = tabs.find((tab) => tab.kind === kind)?.devices ?? [];
  const activeIds = activeDevices.map((d) => d.id).join(',');
  const [deviceId, setDeviceId] = useState('');
  const [from, setFrom] = useState<Date | undefined>();
  const [to, setTo] = useState<Date | undefined>();
  const [exporting, setExporting] = useState(false);
  // Chế độ "Tất cả máy": dữ liệu từng máy + chỉ số đang vẽ.
  const [perMachine, setPerMachine] = useState<
    { id: string; label: string; rows: any[] }[] | null
  >(null);
  const [loadingAll, setLoadingAll] = useState(false);

  // Mặc định 5 phút gần nhất (ngắn để thấy rõ biến động; client để tránh lệch hydrate SSR).
  useEffect(() => {
    const now = new Date();
    setTo(now);
    setFrom(new Date(now.getTime() - 5 * 60 * 1000));
  }, []);
  // Giữ máy hợp lệ khi đổi tab/danh sách (ALL luôn hợp lệ).
  useEffect(() => {
    if (!activeDevices.length) return;
    if (deviceId !== ALL && !activeDevices.some((d) => d.id === deviceId))
      setDeviceId(activeDevices[0].id);
  }, [activeDevices, deviceId]);
  const fromISO = from?.toISOString();
  const toISO = to?.toISOString();
  const single = deviceId !== '' && deviceId !== ALL;
  const partQ = useGetHistoryQuery(
    { deviceId, from: fromISO, to: toISO },
    { skip: kind !== 'particle' || !single },
  );
  const presQ = useGetPressureHistoryQuery(
    { deviceId, from: fromISO, to: toISO },
    { skip: kind !== 'pressure' || !single },
  );
  const thQ = useGetThHistoryQuery(
    { deviceId, from: fromISO, to: toISO },
    { skip: kind !== 'th' || !single },
  );

  const active =
    kind === 'particle' ? partQ : kind === 'pressure' ? presQ : thQ;
  const data: any[] = active.data ?? [];
  const isFetching = active.isFetching;

  const options = useMemo(() => {
    const opts = activeDevices.map((d) => ({ value: d.id, label: labelOf(d) }));
    return activeDevices.length > 1
      ? [
          {
            value: ALL,
            label: t('panels.hist.allDevicesOption', {
              count: activeDevices.length,
            }),
          },
          ...opts,
        ]
      : opts;
  }, [activeDevices, t]);

  const applyPreset = (minutes: number) => {
    const now = new Date();
    setTo(now);
    setFrom(new Date(now.getTime() - minutes * 60 * 1000));
  };

  // Xóa bộ lọc → về mặc định: máy đầu tiên + 5 phút gần nhất + chỉ số mặc định.
  const resetFilters = () => {
    const now = new Date();
    setTo(now);
    setFrom(new Date(now.getTime() - 5 * 60 * 1000));
    setDeviceId(activeDevices[0]?.id ?? '');
  };

  // Lấy lịch sử 1 máy theo loại đang xem (dùng cache RTK, không tạo subscription mới).
  const fetchOne = (id: string): Promise<any[]> => {
    const arg = { deviceId: id, from: fromISO, to: toISO };
    if (kind === 'particle')
      return dispatch(
        particleApi.endpoints.getHistory.initiate(arg, { subscribe: false }),
      ).unwrap();
    if (kind === 'pressure')
      return dispatch(
        gatewayApi.endpoints.getPressureHistory.initiate(arg, {
          subscribe: false,
        }),
      ).unwrap();
    return dispatch(
      gatewayApi.endpoints.getThHistory.initiate(arg, { subscribe: false }),
    ).unwrap();
  };

  const fetchPerMachine = (ids: string[]) =>
    Promise.all(
      ids.map(async (id) => {
        const rows = await fetchOne(id);
        const dev = activeDevices.find((d) => d.id === id);
        return { id, label: dev ? labelOf(dev) : id, rows };
      }),
    );

  // Chế độ "Tất cả máy": tải dữ liệu mọi máy khi đổi loại/khoảng (để VẼ + XUẤT).
  useEffect(() => {
    if (deviceId !== ALL || !fromISO || !toISO || !activeDevices.length) {
      setPerMachine(null);
      return;
    }
    let cancelled = false;
    setLoadingAll(true);
    fetchPerMachine(activeDevices.map((d) => d.id))
      .then((r) => !cancelled && setPerMachine(r))
      .catch(() => !cancelled && setPerMachine([]))
      .finally(() => !cancelled && setLoadingAll(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId, kind, fromISO, toISO, activeIds]);

  // "Tất cả máy": gộp TRUNG BÌNH theo thời gian → vẽ đúng các chỉ số như view 1 máy (gộp mọi máy).
  const allAgg = useMemo(
    () =>
      aggregateByTime(
        perMachine ?? [],
        SERIES[kind].map((s) => String(s.key)),
      ),
    [perMachine, kind],
  );
  const allHasData = allAgg.length > 0;

  // Series đã dịch tên (đơn vị µm giữ nguyên; nhãn Chênh áp/Nhiệt độ/Độ ẩm → t()).
  const chartSeries = useMemo(
    () => SERIES[kind].map((s) => ({ ...s, name: t(s.name) })),
    [kind, t],
  );

  // Ảnh biểu đồ (canvas ECharts) → nhúng PDF.
  const chartRef = useRef<HTMLDivElement>(null);
  const getChartImage = (): string | null => {
    const cv = chartRef.current?.querySelector('canvas');
    return cv ? (cv as HTMLCanvasElement).toDataURL('image/png') : null;
  };

  // Gom dữ liệu để xuất: 1 máy hoặc TẤT CẢ máy (gắn cột Máy), gộp + sắp theo thời gian.
  const gatherRows = async (): Promise<Record<string, any>[]> => {
    const ids = deviceId === ALL ? activeDevices.map((d) => d.id) : [deviceId];
    const pm =
      deviceId === ALL && perMachine ? perMachine : await fetchPerMachine(ids);
    return pm
      .flatMap((m) => m.rows.map((r) => ({ ...r, __dev: m.label })))
      .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  };

  const buildReport = async (): Promise<ReportOptions | null> => {
    const rows = await gatherRows();
    if (!rows.length) return null;
    const withDevice = deviceId === ALL;
    const dev = activeDevices.find((d) => d.id === deviceId);
    const devName = withDevice
      ? t('panels.hist.allNMachines', { count: activeDevices.length })
      : dev
        ? labelOf(dev)
        : deviceId;
    return {
      title: `${t('panels.hist.reportTitle')} — ${t(KIND_LABEL[kind])}`,
      filename: `LichSu_${kind}_${withDevice ? 'TatCa' : deviceId}`,
      sheetName: t(KIND_LABEL[kind]),
      info: [
        [t('panels.hist.infoSensorType'), t(KIND_LABEL[kind])],
        [t('common.machine'), devName],
        [t('panels.hist.infoRange'), `${fmtT(fromISO)} → ${fmtT(toISO)}`],
        [t('panels.hist.infoRows'), rows.length],
      ],
      columns: columnsFor(kind, withDevice, t),
      rows,
    };
  };

  const canExport = !!deviceId && !!fromISO && !!toISO && !exporting;

  const runExport = async (kindOut: 'xlsx' | 'pdf' | 'csv') => {
    if (!canExport) return;
    setExporting(true);
    try {
      const o = await buildReport();
      if (!o) {
        toast.info(t('panels.hist.noDataRange'));
        return;
      }
      if (kindOut === 'xlsx') await exportTableXlsx(o);
      else if (kindOut === 'pdf') await exportTablePdf(o, getChartImage());
      else exportTableCsv(o);
      toast.success(t('panels.hist.exported'));
    } catch {
      toast.error(t('panels.hist.exportFail'));
    } finally {
      setExporting(false);
    }
  };

  if (!tabs.length) return null;

  return (
    <Panel
      title={t('panels.hist.title')}
      className="flex h-full min-h-0 flex-col"
    >
      {/* Sub-tab theo loại cảm biến có thật */}
      <div className="mb-3 flex shrink-0 flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.kind}
            onClick={() => setKind(tab.kind)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm transition-colors',
              kind === tab.kind
                ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
            )}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {/* Bộ lọc */}
      <div className="mb-3 flex shrink-0 flex-wrap items-end gap-3 [@media(max-height:800px)]:mb-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            {t('panels.hist.deviceLabel')}
          </Label>
          <SelectField
            value={deviceId}
            onValueChange={setDeviceId}
            options={options}
            placeholder={t('panels.hist.selectDevice')}
            className="h-9 w-[220px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t('common.from')}</Label>
          <DateTimePicker
            value={from}
            onChange={setFrom}
            placeholder={t('panels.hist.fromPlaceholder')}
            className="w-[210px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t('common.to')}</Label>
          <DateTimePicker
            value={to}
            onChange={setTo}
            placeholder={t('panels.hist.toPlaceholder')}
            className="w-[210px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <MotionButton
              key={p.label}
              variant="ghost"
              size="sm"
              onClick={() => applyPreset(p.minutes)}
            >
              {t(p.label)}
            </MotionButton>
          ))}
          <MotionButton
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="gap-1 text-muted-foreground hover:text-danger"
            title={t('panels.hist.resetFilterTip')}
          >
            <FilterX className="h-3.5 w-3.5" /> {t('panels.hist.clearFilter')}
          </MotionButton>
        </div>
      </div>

      {/* Xuất báo cáo (Excel/PDF/CSV — như SPC) */}
      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-1.5 [@media(max-height:800px)]:mb-2">
        <span className="text-[11px] text-muted-foreground">
          {t('panels.hist.exportLabel')}
        </span>
        <ExportBtn
          onClick={() => runExport('xlsx')}
          disabled={!canExport}
          tone="emerald"
          icon={<FileSpreadsheet className="h-4 w-4" />}
          label="Excel"
        />
        <ExportBtn
          onClick={() => runExport('pdf')}
          disabled={!canExport}
          tone="rose"
          icon={<FileText className="h-4 w-4" />}
          label="PDF"
        />
        <ExportBtn
          onClick={() => runExport('csv')}
          disabled={!canExport}
          tone="slate"
          icon={<FileDown className="h-4 w-4" />}
          label="CSV"
        />
        {exporting && (
          <span className="text-[11px] text-muted-foreground">
            {t('panels.hist.exporting')}
          </span>
        )}
        {deviceId === ALL && (
          <span className="text-[11px] text-muted-foreground">
            {t('panels.hist.mergeAllHint', { count: activeDevices.length })}
          </span>
        )}
      </div>

      {/* Biểu đồ — FILL hết chiều cao còn lại (bố cục "vừa 1 màn") */}
      <div className="flex min-h-0 flex-1 flex-col">
      {!deviceId ? (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <EmptyState
            icon={LineChart}
            title={t('panels.hist.emptyPickTitle')}
            description={t('panels.hist.emptyPickDesc')}
          />
        </div>
      ) : deviceId === ALL ? (
        loadingAll && !perMachine ? (
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <EmptyState
              icon={LineChart}
              title={t('common.loading')}
              description={t('panels.hist.loadingDesc')}
            />
          </div>
        ) : !allHasData ? (
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <EmptyState
              icon={LineChart}
              title={t('common.noData')}
              description={t('panels.hist.noDataDesc')}
            />
          </div>
        ) : (
          <>
            <div className="mb-2 shrink-0 text-xs text-muted-foreground">
              {t('panels.hist.mergedAvg', { count: activeDevices.length })}
              {kind === 'particle' && (
                <span className="text-muted-foreground">
                  {' · '}
                  {t('panels.hist.logScale')}
                </span>
              )}
            </div>
            <div ref={chartRef} className="min-h-0 flex-1">
              <TrendChart
                data={allAgg}
                series={chartSeries}
                height="100%"
                logY={kind === 'particle'}
              />
            </div>
          </>
        )
      ) : data.length === 0 ? (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <EmptyState
            icon={LineChart}
            title={isFetching ? t('common.loading') : t('common.noData')}
            description={t('panels.hist.noDataDesc')}
          />
        </div>
      ) : (
        <>
          <div className="mb-2 shrink-0 text-xs text-muted-foreground">
            {t('panels.hist.dataPoints', { count: data.length })}
            {kind === 'particle' && (
              <span className="text-muted-foreground">
                {' · '}
                {t('panels.hist.logScale')}
              </span>
            )}
          </div>
          <div ref={chartRef} className="min-h-0 flex-1">
            <TrendChart
              data={data}
              series={chartSeries}
              height="100%"
              logY={kind === 'particle'}
            />
          </div>
        </>
      )}
      </div>
    </Panel>
  );
}

/** Nút xuất file (màu theo loại). */
function ExportBtn({
  onClick,
  disabled,
  tone,
  icon,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  tone: 'emerald' | 'rose' | 'slate';
  icon: React.ReactNode;
  label: string;
}) {
  const cls =
    tone === 'emerald'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
      : tone === 'rose'
        ? 'border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
        : 'border-edge bg-panel2/40 text-muted-foreground hover:bg-panel2';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors disabled:opacity-40',
        cls,
      )}
    >
      {icon} {label}
    </button>
  );
}
