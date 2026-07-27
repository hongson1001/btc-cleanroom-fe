'use client';
import { useMemo } from 'react';
import { useTheme } from 'next-themes';
import type { EChartsOption } from 'echarts';
import { Chart } from '@/components/ui/chart';

/** Bảng màu cho nhiều đường (1 đường/máy). */
export const SERIES_PALETTE = [
  '#38bdf8',
  '#f59e0b',
  '#a78bfa',
  '#f472b6',
  '#34d399',
  '#fb923c',
  '#22d3ee',
  '#e879f9',
  '#4ade80',
  '#facc15',
  '#60a5fa',
  '#fb7185',
];

export interface MachineSeries {
  name: string;
  color: string;
  /** Điểm [thời_gian_ms, giá_trị] — trục X kiểu 'time' xử lý mốc lệch nhau giữa các máy. */
  points: [number, number | null][];
}

/**
 * Biểu đồ NHIỀU ĐƯỜNG theo thời gian (mỗi đường 1 máy) — dùng cho chế độ "Tất cả máy"
 * ở tab Lịch sử. Trục X kiểu 'time' nên không cần các máy trùng mốc thời gian.
 */
export function MultiLineTimeChart({
  series,
  height = 420,
  logY = false,
}: {
  series: MachineSeries[];
  height?: number;
  logY?: boolean;
}) {
  // Màu trục/lưới theo TÔNG (giống TrendChart): tối = navy; sáng = xám nhạt.
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const axisColor = dark ? '#1c3a63' : '#cbd5e1';
  const splitColor = dark ? 'rgba(28,58,99,0.5)' : 'rgba(100,116,139,0.18)';
  const labelColor = '#64748b';
  const legendColor = dark ? '#94a3b8' : '#475569';

  const option = useMemo<EChartsOption>(
    () => ({
      backgroundColor: 'transparent',
      grid: { left: 60, right: 16, top: 36, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: {
        type: 'scroll',
        data: series.map((s) => s.name),
        textStyle: { color: legendColor, fontSize: 10 },
        top: 4,
      },
      xAxis: {
        type: 'time',
        axisLine: { lineStyle: { color: axisColor } },
        axisLabel: { color: labelColor },
      },
      yAxis: {
        type: logY ? 'log' : 'value',
        scale: true,
        splitLine: { lineStyle: { color: splitColor } },
        axisLabel: { color: labelColor },
      },
      series: series.map((s) => ({
        name: s.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 1.5, color: s.color },
        itemStyle: { color: s.color },
        data: s.points,
      })),
    }),
    [series, logY, axisColor, splitColor, labelColor, legendColor],
  );

  return <Chart option={option} height={height} notMerge />;
}
