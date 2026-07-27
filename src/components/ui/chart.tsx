'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { EChartsOption } from 'echarts';

import { cn } from '@/lib/utils';

// echarts-for-react phải chạy client-only (no SSR).
const ReactECharts = dynamic(() => import('echarts-for-react'), {
  ssr: false,
}) as unknown as React.ComponentType<{
  option: EChartsOption;
  style?: React.CSSProperties;
  notMerge?: boolean;
  lazyUpdate?: boolean;
  theme?: string;
  onEvents?: Record<string, (params: unknown) => void>;
}>;

/**
 * Chart — base ECharts dùng chung (KHÔNG dùng recharts).
 * SSR-safe; consumer chỉ truyền `option`.
 */
export interface ChartProps {
  option: EChartsOption;
  className?: string;
  height?: number | string;
  /** Ghi đè toàn bộ option thay vì merge. */
  notMerge?: boolean;
  theme?: string;
  onEvents?: Record<string, (params: unknown) => void>;
}

export function Chart({
  option,
  className,
  height = 300,
  notMerge = false,
  theme,
  onEvents,
}: ChartProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ReactECharts
        option={option}
        notMerge={notMerge}
        lazyUpdate
        theme={theme}
        onEvents={onEvents}
        style={{ height: '100%', width: '100%' }}
      />
    </div>
  );
}
