'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  LineChart,
  FileSpreadsheet,
  FileText,
  FileDown,
  FilterX,
  Printer,
  Play,
  Pause,
} from 'lucide-react';
import {
  useGetDevicesQuery,
  useGetHistoryQuery,
  particleApi,
} from '@/features/particle/store/particleApi';
import type { HistoryPoint } from '@/features/particle/types';
import {
  TrendChart,
  type TrendSeriesDef,
  type LimitLine,
} from '@/components/common/TrendChart';
import { THRESHOLDS, RANGE_THRESHOLDS } from '@/lib/thresholds';
import { fmt, fmtDec } from '@/lib/format';
import { aggregateByTime, downsampleByInterval } from '@/lib/aggregate';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/common/EmptyState';
import { MotionButton } from '@/components/common/MotionButton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { DateTimePicker } from '@/components/common/DateTimePicker';
import { useAppDispatch } from '@/store/hooks';
import { deviceLabel } from '@/lib/device';
import { cn } from '@/lib/utils';
import { useT, type TFunc } from '@/i18n/I18nProvider';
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

const ALL = '__all__';

const SERIES: TrendSeriesDef<HistoryPoint>[] = [
  { key: 'p03', name: '0.3 µm', color: '#38bdf8' },
  { key: 'p05', name: '0.5 µm', color: '#22d3ee' },
  { key: 'p10', name: '1.0 µm', color: '#a78bfa' },
  { key: 'p50', name: '5.0 µm', color: '#f59e0b' },
  { key: 'p100', name: '10 µm', color: '#f472b6' },
  // Nhiệt độ + độ ẩm đi CÙNG biểu đồ (khách yêu cầu) — trục Y phụ (phải, tuyến tính),
  // nét đứt để phân biệt với các đường hạt (thang log bên trái).
  {
    key: 'temperature',
    name: 'Nhiệt độ',
    color: '#ef4444',
    yAxisIndex: 1,
    unit: '°C',
    dashed: true,
  },
  {
    key: 'humidity',
    name: 'Độ ẩm',
    color: '#10b981',
    yAxisIndex: 1,
    unit: '%',
    dashed: true,
  },
];
/** Mọi trường số cần gộp trung bình (5 cỡ hạt + nhiệt/ẩm) — dùng cho gộp mẫu & "Tất cả máy". */
const HISTORY_KEYS = SERIES.map((s) => s.key as string);

// Khoảng lấy mẫu khi vẽ/xuất: gộp trung bình theo bước cố định (0 = giữ nguyên thô).
// Khách yêu cầu tự chọn 30s/1'/5'… để báo cáo gọn thay vì mỗi mẫu ~5s.
const SAMPLE_OPTS = [
  { labelKey: 'history.sampleRaw', ms: 0 },
  { labelKey: 'history.dur30s', ms: 30_000 },
  { labelKey: 'history.dur1m', ms: 60_000 },
  { labelKey: 'history.dur5m', ms: 300_000 },
  { labelKey: 'history.dur15m', ms: 900_000 },
  { labelKey: 'history.dur1h', ms: 3_600_000 },
];

// Ưu tiên mốc NGẮN để thấy rõ biến động (khách yêu cầu ngắn hơn nữa).
const PRESETS = [
  { labelKey: 'history.dur1m', minutes: 1 },
  { labelKey: 'history.dur5m', minutes: 5 },
  { labelKey: 'history.dur15m', minutes: 15 },
  { labelKey: 'history.dur30m', minutes: 30 },
  { labelKey: 'history.dur1h', minutes: 60 },
  { labelKey: 'history.dur6h', minutes: 360 },
  { labelKey: 'history.dur24h', minutes: 1440 },
];

function columnsFor(withDevice: boolean, t: TFunc): ReportColumn[] {
  const base: ReportColumn[] = [
    { ...timeCol(), header: t('common.time') },
    countCol('p03', t('history.colP03')),
    countCol('p05', '0.5 µm'),
    countCol('p10', '1.0 µm'),
    countCol('p50', '5.0 µm'),
    countCol('p100', '10 µm'),
    decCol('temperature', t('history.colTemp')),
    decCol('humidity', t('history.colHumidity')),
  ];
  return withDevice
    ? [
        base[0],
        { key: '__dev', header: t('common.machine'), align: 'left', width: 24 },
        ...base.slice(1),
      ]
    : base;
}

export default function HistoryPage() {
  const t = useT();
  const dispatch = useAppDispatch();
  const { data: devices = [] } = useGetDevicesQuery();
  const [deviceId, setDeviceId] = useState('');
  const [from, setFrom] = useState<Date | undefined>();
  const [to, setTo] = useState<Date | undefined>();
  const [sampleMs, setSampleMs] = useState(0); // 0 = thô (mỗi mẫu)
  const [exporting, setExporting] = useState(false);
  const [perMachine, setPerMachine] = useState<
    { id: string; label: string; rows: HistoryPoint[] }[] | null
  >(null);
  const [loadingAll, setLoadingAll] = useState(false);
  // G2 Report Graph: metric để vẽ đường giới hạn (đỏ/vàng) + tự cuộn dữ liệu (auto-rolling).
  const [limitMetric, setLimitMetric] = useState('p05');
  const [autoRoll, setAutoRoll] = useState(false);

  // Mặc định: máy đầu tiên + 5 phút gần nhất (ngắn để thấy rõ biến động; client tránh lệch hydrate).
  useEffect(() => {
    const now = new Date();
    setTo(now);
    setFrom(new Date(now.getTime() - 5 * 60 * 1000));
  }, []);
  // Chọn máy mặc định: ưu tiên ?device=<id> (từ Sơ đồ vị trí bấm sang), nếu hợp lệ; else máy đầu.
  useEffect(() => {
    if (deviceId || !devices.length) return;
    const param =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('device')
        : null;
    setDeviceId(
      param && devices.some((d) => d.id === param) ? param : devices[0].id,
    );
  }, [deviceId, devices]);

  const fromISO = from?.toISOString();
  const toISO = to?.toISOString();
  // Khoảng lấy mẫu → GIÂY để BE gộp server-side (time_bucket) → lấy khoảng dài mà ít dòng.
  const bucketSec = sampleMs ? sampleMs / 1000 : undefined;
  const single = deviceId !== '' && deviceId !== ALL;
  const { data: history = [], isFetching } = useGetHistoryQuery(
    { deviceId, from: fromISO, to: toISO, bucket: bucketSec },
    { skip: !single },
  );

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
    setDeviceId(devices[0]?.id ?? '');
    setSampleMs(0);
    setAutoRoll(false);
  };

  // AUTO-ROLLING (URS): giữ CỬA SỔ dài như hiện tại nhưng CUỘN tới hiện tại mỗi 10s.
  useEffect(() => {
    if (!autoRoll || !from || !to) return;
    const durMs = to.getTime() - from.getTime();
    const id = setInterval(() => {
      const now = new Date();
      setTo(now);
      setFrom(new Date(now.getTime() - durMs));
    }, 10_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRoll]);

  const fetchPerMachine = (ids: string[]) =>
    Promise.all(
      ids.map(async (id) => {
        const rows: HistoryPoint[] = await dispatch(
          particleApi.endpoints.getHistory.initiate(
            { deviceId: id, from: fromISO, to: toISO, bucket: bucketSec },
            { subscribe: false },
          ),
        ).unwrap();
        const dev = devices.find((d) => d.id === id);
        return { id, label: dev ? deviceLabel(dev) : id, rows };
      }),
    );

  const deviceIds = devices.map((d) => d.id).join(',');
  // Chế độ "Tất cả máy": tải dữ liệu mọi máy khi đổi khoảng (để VẼ + XUẤT).
  useEffect(() => {
    if (deviceId !== ALL || !fromISO || !toISO || !devices.length) {
      setPerMachine(null);
      return;
    }
    let cancelled = false;
    // Bỏ dữ liệu cũ NGAY để biểu đồ/xuất không gộp nhầm bằng bucket mới trong lúc đang tải.
    setPerMachine(null);
    setLoadingAll(true);
    fetchPerMachine(devices.map((d) => d.id))
      .then((r) => !cancelled && setPerMachine(r))
      .catch(() => !cancelled && setPerMachine([]))
      .finally(() => !cancelled && setLoadingAll(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId, fromISO, toISO, deviceIds, bucketSec]);

  // "Tất cả máy": gộp TRUNG BÌNH theo thời gian → vẽ 5 cỡ hạt như view 1 máy (chỉ khác là gộp mọi máy).
  // Chọn khoảng lấy mẫu → gộp theo bước cố định; thô → gộp động cho biểu đồ mượt.
  // Lưu ý: khi gộp, mỗi máy đóng góp 1 điểm/bucket → trung bình ĐỀU theo máy (khác chế độ thô
  // dồn mọi reading nên nặng về máy báo dày hơn). Chỉ lệch khi các máy có nhịp báo khác nhau;
  // đường này chỉ dùng cho BIỂU ĐỒ tổng hợp (file xuất giữ dòng theo TỪNG máy nên không ảnh hưởng).
  const allAgg = useMemo(() => {
    if (sampleMs && perMachine?.length)
      return downsampleByInterval(
        perMachine.flatMap((m) => m.rows),
        HISTORY_KEYS,
        sampleMs,
      );
    return aggregateByTime(perMachine ?? [], HISTORY_KEYS);
  }, [perMachine, sampleMs]);
  const allHasData = allAgg.length > 0;

  // 1 máy: áp khoảng lấy mẫu lên chuỗi thô (biểu đồ + số điểm khớp file xuất).
  const shownHistory = useMemo(
    () => downsampleByInterval(history, HISTORY_KEYS, sampleMs),
    [history, sampleMs],
  );
  // Bản đồ tên chuỗi theo ngôn ngữ (nhiệt/ẩm dịch, cỡ hạt giữ nguyên nhãn kỹ thuật).
  const series = useMemo<TrendSeriesDef<HistoryPoint>[]>(
    () =>
      SERIES.map((s) =>
        s.key === 'temperature'
          ? { ...s, name: t('common.temperature') }
          : s.key === 'humidity'
            ? { ...s, name: t('common.humidity') }
            : s,
      ),
    [t],
  );
  const sampleLabel = t(
    SAMPLE_OPTS.find((o) => o.ms === sampleMs)?.labelKey ?? 'history.sampleRaw',
  );

  // ===== G2 Report Graph: đường giới hạn + thống kê Min/Max/Avg =====
  const PARTICLE_KEYS = ['p03', 'p05', 'p10', 'p50', 'p100'];
  const { limitLines, limitAxis } = useMemo<{
    limitLines: LimitLine[] | undefined;
    limitAxis: 0 | 1;
  }>(() => {
    if (limitMetric === 'none') return { limitLines: undefined, limitAxis: 0 };
    if (PARTICLE_KEYS.includes(limitMetric)) {
      const th = THRESHOLDS[limitMetric as keyof typeof THRESHOLDS];
      return {
        limitLines: [
          { value: th.warn, color: '#f59e0b', label: t('history.limitWarnHigh') },
          { value: th.danger, color: '#ef4444', label: t('history.limitDangerHigh') },
        ],
        limitAxis: 0,
      };
    }
    const r = RANGE_THRESHOLDS[limitMetric as keyof typeof RANGE_THRESHOLDS];
    if (!r) return { limitLines: undefined, limitAxis: 0 };
    return {
      limitLines: [
        { value: r.limitLow, color: '#ef4444', label: t('history.limitDangerLow') },
        { value: r.okLow, color: '#f59e0b', label: t('history.limitWarnLow') },
        { value: r.okHigh, color: '#f59e0b', label: t('history.limitWarnHigh') },
        { value: r.limitHigh, color: '#ef4444', label: t('history.limitDangerHigh') },
      ],
      limitAxis: 1,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limitMetric, t]);

  // Thống kê Min/Max/TB (+ số mẫu) cho MỖI chuỗi trên dữ liệu đang vẽ (URS: Min/Max/Average).
  const chartData = (deviceId === ALL ? allAgg : shownHistory) as unknown as Record<
    string,
    unknown
  >[];
  const stats = useMemo(
    () =>
      series.map((s) => {
        let min = Infinity;
        let max = -Infinity;
        let sum = 0;
        let n = 0;
        for (const r of chartData) {
          const v = r[s.key as string];
          if (typeof v !== 'number' || !Number.isFinite(v)) continue;
          if (v < min) min = v;
          if (v > max) max = v;
          sum += v;
          n++;
        }
        const f = s.yAxisIndex === 1 ? (x: number) => fmtDec(x) : fmt;
        return {
          name: s.name,
          color: s.color,
          n,
          min: n ? f(min) : '—',
          max: n ? f(max) : '—',
          avg: n ? f(sum / n) : '—',
        };
      }),
    [chartData, series],
  );
  // BE giữ tối đa `cap` dòng GẦN NHẤT/máy (thô 5000 / gộp 50000). Chạm cap = ĐÃ bị cắt bớt
  // phần cũ hơn → cảnh báo dựa trên DỮ LIỆU THỰC (đúng cho cả 2 chế độ & mọi nhịp lấy mẫu),
  // không đoán theo mốc 6h cứng.
  const cap = bucketSec ? 50000 : 5000;
  const truncated = single
    ? history.length >= cap
    : (perMachine?.some((m) => m.rows.length >= cap) ?? false);

  const chartRef = useRef<HTMLDivElement>(null);
  const getChartImage = (): string | null => {
    const cv = chartRef.current?.querySelector('canvas');
    return cv ? (cv as HTMLCanvasElement).toDataURL('image/png') : null;
  };

  const gatherRows = async (): Promise<Record<string, any>[]> => {
    const ids = deviceId === ALL ? devices.map((d) => d.id) : [deviceId];
    const pm =
      deviceId === ALL && perMachine ? perMachine : await fetchPerMachine(ids);
    // Gộp mẫu THEO TỪNG MÁY (giữ cột "Máy" đúng), rồi trộn + sắp theo thời gian.
    return pm
      .flatMap((m) =>
        downsampleByInterval(m.rows, HISTORY_KEYS, sampleMs).map((r) => ({
          ...r,
          __dev: m.label,
        })),
      )
      .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  };

  const buildReport = async (): Promise<ReportOptions | null> => {
    const rows = await gatherRows();
    if (!rows.length) return null;
    const withDevice = deviceId === ALL;
    const dev = devices.find((d) => d.id === deviceId);
    return {
      title: t('history.reportTitle'),
      filename: `LichSu_hat_${withDevice ? 'TatCa' : deviceId}`,
      sheetName: t('common.particles'),
      info: [
        [
          t('common.machine'),
          withDevice
            ? t('history.allWithCount', { count: devices.length })
            : dev
              ? deviceLabel(dev)
              : deviceId,
        ],
        [t('history.timeRange'), `${fmtT(fromISO)} → ${fmtT(toISO)}`],
        [t('history.sampleInterval'), sampleLabel],
        [t('history.rowCount'), rows.length],
      ],
      columns: columnsFor(withDevice, t),
      rows,
    };
  };

  // Chặn xuất khi "Tất cả máy" đang tải (perMachine chưa khớp bucket mới) → tránh file dữ liệu cũ.
  const canExport =
    !!deviceId && !!fromISO && !!toISO && !exporting && !loadingAll;

  const runExport = async (kindOut: 'xlsx' | 'pdf' | 'csv') => {
    if (!canExport) return;
    setExporting(true);
    try {
      const o = await buildReport();
      if (!o) {
        toast.info(t('history.noDataInRange'));
        return;
      }
      if (kindOut === 'xlsx') await exportTableXlsx(o);
      else if (kindOut === 'pdf') await exportTablePdf(o, getChartImage());
      else exportTableCsv(o);
      toast.success(t('history.exportSuccess'));
    } catch {
      toast.error(t('history.exportFailed'));
    } finally {
      setExporting(false);
    }
  };

  const selectedName = devices.find((d) => d.id === deviceId);
  const titleSuffix =
    deviceId === ALL
      ? ` — ${t('history.allCounters')}`
      : selectedName
        ? ` — ${deviceLabel(selectedName)}`
        : '';

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-3 sm:p-5">
      <Panel title={`${t('history.title')}${titleSuffix}`}>
        {/* Bộ lọc */}
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {t('history.counterField')}
            </Label>
            <Select value={deviceId} onValueChange={setDeviceId}>
              <SelectTrigger className="h-9 w-[220px]">
                <SelectValue placeholder={t('history.selectCounter')} />
              </SelectTrigger>
              <SelectContent>
                {devices.length > 1 && (
                  <SelectItem value={ALL}>
                    {t('history.allCountersN', { count: devices.length })}
                  </SelectItem>
                )}
                {devices.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {deviceLabel(d)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">{t('common.from')}</Label>
            <DateTimePicker
              value={from}
              onChange={setFrom}
              placeholder={t('history.fromPlaceholder')}
              className="w-[210px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">{t('common.to')}</Label>
            <DateTimePicker
              value={to}
              onChange={setTo}
              placeholder={t('history.toPlaceholder')}
              className="w-[210px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {t('history.sampleInterval')}
            </Label>
            <Select
              value={String(sampleMs)}
              onValueChange={(v) => setSampleMs(Number(v))}
            >
              <SelectTrigger className="h-9 w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SAMPLE_OPTS.map((o) => (
                  <SelectItem key={o.ms} value={String(o.ms)}>
                    {t(o.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {t('history.limitLines')}
            </Label>
            <Select value={limitMetric} onValueChange={setLimitMetric}>
              <SelectTrigger className="h-9 w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('history.limitOff')}</SelectItem>
                <SelectItem value="p03">0.3 µm</SelectItem>
                <SelectItem value="p05">0.5 µm</SelectItem>
                <SelectItem value="p10">1.0 µm</SelectItem>
                <SelectItem value="p50">5.0 µm</SelectItem>
                <SelectItem value="p100">10 µm</SelectItem>
                <SelectItem value="temperature">
                  {t('common.temperature')}
                </SelectItem>
                <SelectItem value="humidity">{t('common.humidity')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <MotionButton
                key={p.minutes}
                variant="ghost"
                size="sm"
                onClick={() => applyPreset(p.minutes)}
              >
                {t(p.labelKey)}
              </MotionButton>
            ))}
            <MotionButton
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="gap-1 text-muted-foreground hover:text-danger"
              title={t('history.resetFilterTip')}
            >
              <FilterX className="h-3.5 w-3.5" /> {t('history.clearFilter')}
            </MotionButton>
          </div>
        </div>

        {/* Xuất báo cáo (Excel/PDF/CSV — như SPC) */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">
            {t('history.exportColon')}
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
          {/* In (URS): in biểu đồ + thống kê (print CSS ẩn header/nav). */}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-8 items-center gap-1.5 rounded-md border border-edge bg-panel2/40 px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-panel2"
          >
            <Printer className="h-4 w-4" /> {t('history.print')}
          </button>
          {/* Auto-rolling: cuộn cửa sổ tới hiện tại mỗi 10s. */}
          <button
            type="button"
            onClick={() => setAutoRoll((v) => !v)}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors',
              autoRoll
                ? 'border-accent/50 bg-accent/15 text-accent'
                : 'border-edge bg-panel2/40 text-muted-foreground hover:bg-panel2',
            )}
          >
            {autoRoll ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {t('history.autoRoll')}
          </button>
          {exporting && (
            <span className="text-[11px] text-muted-foreground">
              {t('history.exporting')}
            </span>
          )}
          <span className="text-[11px] text-muted-foreground">
            · {t('history.sampling')}: {sampleLabel}
            {deviceId === ALL
              ? ` · ${t('history.aggregateN', { count: devices.length })}`
              : ''}
          </span>
          {truncated && (
            <span className="text-[11px] text-amber-500">
              ·{' '}
              {t('history.truncatedWarn', { cap: cap.toLocaleString('en-US') })}{' '}
              {sampleMs
                ? t('history.truncatedHintSampled')
                : t('history.truncatedHintRaw')}
            </span>
          )}
        </div>

        {/* Biểu đồ */}
        {!deviceId ? (
          <EmptyState
            icon={LineChart}
            title={t('history.emptySelectTitle')}
            description={t('history.emptySelectDesc')}
          />
        ) : deviceId === ALL ? (
          loadingAll && !perMachine ? (
            <EmptyState
              icon={LineChart}
              title={t('common.loading')}
              description={t('history.loadingAllDesc')}
            />
          ) : !allHasData ? (
            <EmptyState
              icon={LineChart}
              title={t('common.noData')}
              description={t('history.noReadingDesc')}
            />
          ) : (
            <>
              <div className="mb-2 text-xs text-muted-foreground">
                {`${t('history.nMachines', { count: devices.length })} · ${t('history.avgBy5Sizes')}${sampleMs ? ` · ${t('history.perSample', { sample: sampleLabel })}` : ''} · ${t('history.logScale')}`}
              </div>
              <div ref={chartRef}>
                <TrendChart
                  data={allAgg}
                  series={series}
                  height={420}
                  logY
                  limitLines={limitLines}
                  limitAxis={limitAxis}
                />
              </div>
              <StatsStrip stats={stats} t={t} />
            </>
          )
        ) : history.length === 0 ? (
          <EmptyState
            icon={LineChart}
            title={isFetching ? t('common.loading') : t('common.noData')}
            description={t('history.noReadingDesc')}
          />
        ) : (
          <>
            <div className="mb-2 text-xs text-muted-foreground">
              {`${t('history.nPoints', { count: shownHistory.length })}${sampleMs ? ` · ${t('history.avgPerSample', { sample: sampleLabel })}` : ''} · ${t('history.logScale')}`}
            </div>
            <div ref={chartRef}>
              <TrendChart
                data={shownHistory}
                series={series}
                height={420}
                logY
                limitLines={limitLines}
                limitAxis={limitAxis}
              />
            </div>
            <StatsStrip stats={stats} t={t} />
          </>
        )}
      </Panel>
    </div>
  );
}

/** Bảng thống kê Min/Max/TB per chuỗi (URS Report Graph: Min/Max/Average). */
function StatsStrip({
  stats,
  t,
}: {
  stats: {
    name: string;
    color: string;
    n: number;
    min: string;
    max: string;
    avg: string;
  }[];
  t: TFunc;
}) {
  if (!stats.some((s) => s.n > 0)) return null;
  return (
    <div className="mt-3">
      <p className="mb-1 text-[11px] font-medium text-muted-foreground">
        {t('history.statTitle')}
      </p>
      <div className="overflow-x-auto rounded-lg border border-edge">
        <table className="w-full text-xs">
          <thead className="bg-panel2/60 text-muted-foreground">
            <tr className="text-left">
              <th className="px-3 py-1.5 font-medium">
                {t('history.statSeries')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statMin')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statMax')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statAvg')}
              </th>
              <th className="px-3 py-1.5 text-right font-medium">
                {t('history.statSamples')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge">
            {stats.map((s) => (
              <tr key={s.name}>
                <td className="px-3 py-1.5">
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                  {s.min}
                </td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                  {s.max}
                </td>
                <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-foreground">
                  {s.avg}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums text-muted-foreground">
                  {s.n}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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
