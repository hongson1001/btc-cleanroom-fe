'use client';
import { useMemo, useState } from 'react';
import { useTheme } from 'next-themes';
import type { EChartsOption, LineSeriesOption } from 'echarts';

import { Chart } from '@/components/ui/chart';
import { fmt, fmtDec, fmtTime } from '@/lib/format';

export interface TrendSeriesDef<T> {
  /** Khóa trường số trong mỗi điểm dữ liệu. */
  key: keyof T;
  name: string;
  color: string;
  /** 0 = trục chính (trái, có thể log); 1 = trục phụ (phải, tuyến tính) — cho nhiệt độ/độ ẩm. */
  yAxisIndex?: 0 | 1;
  /** Đơn vị hiển thị trong tooltip (vd '°C', '%'). Có unit → format 1 số thập phân. */
  unit?: string;
  /** Đường nét đứt — phân biệt series trục phụ với các đường hạt. */
  dashed?: boolean;
}

/**
 * TrendChart — biểu đồ đường xu hướng SCADA (nền tối) dùng chung.
 * 1K: hạt 0.3/0.5/1.0; FFU: gió/RPM... — chỉ đổi `series`.
 */
/** 1 đường giới hạn ngang (markLine) — đỏ = giới hạn, vàng = cảnh báo (URS Report Graph). */
export interface LimitLine {
  value: number;
  color: string;
  label?: string;
}

export function TrendChart<T extends { time: string }>({
  data,
  series,
  height = 300,
  logY = false,
  zoomable = true,
  limitLines,
  limitAxis = 0,
}: {
  data: T[];
  series: TrendSeriesDef<T>[];
  /** px (số) hoặc CSS (vd '100%') — dùng '100%' để biểu đồ FILL vùng flex-1 (bố cục "vừa 1 màn"). */
  height?: number | string;
  /** Trục Y thang log — dùng khi vẽ nhiều cỡ hạt chênh nhau nhiều bậc (xem "Tất cả"). */
  logY?: boolean;
  /** GIỮ CTRL + lăn chuột để phóng to/thu nhỏ theo trục thời gian (không zoom cả trang). */
  zoomable?: boolean;
  /** Đường giới hạn ngang đỏ/vàng (theo ngưỡng) — vẽ trên trục `limitAxis`. */
  limitLines?: LimitLine[];
  /** Trục Y cho đường giới hạn: 0 = chính (hạt, có thể log), 1 = phụ (nhiệt/ẩm). */
  limitAxis?: 0 | 1;
}) {
  // Màu trục/lưới theo TÔNG: nền tối = navy đậm; nền sáng = xám nhạt (chữ #64748b đọc tốt cả 2).
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const axisColor = dark ? '#1c3a63' : '#cbd5e1';
  const splitColor = dark ? 'rgba(28,58,99,0.5)' : 'rgba(100,116,139,0.18)';
  const labelColor = '#64748b';
  const legendColor = dark ? '#94a3b8' : '#475569';

  // Giữ mức zoom (%) qua các lần vẽ lại — vì biểu đồ cập nhật mỗi vài giây + notMerge, không lưu sẽ MẤT zoom.
  const [zoom, setZoom] = useState<{ start: number; end: number }>({
    start: 0,
    end: 100,
  });
  const onEvents = useMemo(
    () => ({
      datazoom: (p: unknown) => {
        const e = p as {
          start?: number;
          end?: number;
          batch?: { start: number; end: number }[];
        };
        const b = e.batch ? e.batch[0] : e;
        if (b && typeof b.start === 'number' && typeof b.end === 'number') {
          setZoom({ start: b.start, end: b.end });
        }
      },
    }),
    [],
  );

  const option = useMemo<EChartsOption>(() => {
    const times = data.map((r) => fmtTime(r.time));
    // Có series nào ở trục phụ (phải)? → thêm trục Y thứ 2 tuyến tính cho nhiệt/ẩm.
    const hasRight = series.some((s) => s.yAxisIndex === 1);
    const lines: LineSeriesOption[] = series.map((def) => {
      const axis = def.yAxisIndex ?? 0;
      const onLog = logY && axis === 0; // guard ≤0 CHỈ cho trục log (nhiệt/ẩm tuyến tính không cần)
      return {
        name: def.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        yAxisIndex: axis,
        lineStyle: {
          width: 2,
          color: def.color,
          type: def.dashed ? 'dashed' : 'solid',
        },
        // Chỉ tô nền cho series trục chính (hạt) — trục phụ để đường trơn, đỡ rối.
        areaStyle: axis === 0 ? { opacity: 0.08, color: def.color } : undefined,
        data: data.map((r) => {
          const raw = r[def.key] as unknown as number | null | undefined;
          if (raw == null) return null;
          // Trục log KHÔNG nhận giá trị ≤ 0 (hạt 5/10µm thường = 0) → null (ngắt đoạn) tránh vỡ trục.
          return onLog && raw <= 0 ? null : raw;
        }),
      };
    });
    // Tooltip có đơn vị theo series — CHỈ bật khi có trục phụ (giữ nguyên tooltip mặc định cho biểu đồ khác).
    const fmtVal = (v: number, unit?: string) =>
      unit ? `${fmtDec(v, 1)} ${unit}` : fmt(v);
    const yPrimary = {
      type: logY ? ('log' as const) : ('value' as const),
      scale: true,
      // Chừa lề trên/dưới ~12% để đỉnh/đáy sóng không chạm mép khung. Log bỏ qua.
      boundaryGap: logY ? undefined : (['12%', '12%'] as [string, string]),
      splitLine: { lineStyle: { color: splitColor } },
      axisLabel: { color: labelColor },
    };
    const yRight = {
      type: 'value' as const,
      scale: true,
      position: 'right' as const,
      name: '°C / %',
      nameTextStyle: { color: labelColor },
      splitLine: { show: false },
      axisLabel: { color: labelColor },
    };
    return {
      backgroundColor: 'transparent',
      grid: { left: 56, right: hasRight ? 52 : 16, top: 36, bottom: 28 },
      tooltip: hasRight
        ? {
            trigger: 'axis',
            formatter: (params: unknown) => {
              const arr = (Array.isArray(params) ? params : [params]) as Array<{
                axisValueLabel?: string;
                seriesIndex: number;
                seriesName?: string;
                marker?: string;
                value: number | null;
              }>;
              const head = arr.length ? (arr[0].axisValueLabel ?? '') : '';
              const body = arr
                .map((p) => {
                  const def = series[p.seriesIndex];
                  const v = p.value == null ? '—' : fmtVal(p.value, def?.unit);
                  return `${p.marker ?? ''}${p.seriesName}: <b>${v}</b>`;
                })
                .join('<br/>');
              return `${head}<br/>${body}`;
            },
          }
        : { trigger: 'axis' },
      legend: {
        data: series.map((s) => s.name),
        textStyle: { color: legendColor },
        top: 4,
      },
      xAxis: {
        type: 'category',
        data: times,
        axisLine: { lineStyle: { color: axisColor } },
        axisLabel: { color: labelColor },
      },
      yAxis: hasRight ? [yPrimary, yRight] : yPrimary,
      series:
        limitLines && limitLines.length
          ? [
              ...lines,
              // Series ẨN chỉ để gắn markLine giới hạn (đỏ/vàng) lên trục limitAxis.
              {
                name: '__limits__',
                type: 'line' as const,
                data: [],
                yAxisIndex: limitAxis,
                silent: true,
                markLine: {
                  silent: true,
                  symbol: 'none',
                  data: limitLines.map((l) => ({
                    yAxis: l.value,
                    lineStyle: { color: l.color, type: 'dashed', width: 1.5 },
                    label: {
                      formatter: l.label ?? '',
                      color: l.color,
                      position: 'insideEndTop' as const,
                      fontSize: 10,
                    },
                  })),
                },
              } as LineSeriesOption,
            ]
          : lines,
      dataZoom: zoomable
        ? [
            {
              type: 'inside',
              // Chỉ zoom khi GIỮ CTRL + lăn chuột; lăn thường → không zoom (để trang cuộn bình thường).
              zoomOnMouseWheel: 'ctrl',
              moveOnMouseWheel: false,
              moveOnMouseMove: true,
              start: zoom.start,
              end: zoom.end,
              throttle: 60,
            },
          ]
        : undefined,
    };
  }, [
    data,
    series,
    logY,
    zoomable,
    zoom.start,
    zoom.end,
    axisColor,
    splitColor,
    labelColor,
    legendColor,
    limitLines,
    limitAxis,
  ]);

  return <Chart option={option} height={height} notMerge onEvents={onEvents} />;
}
