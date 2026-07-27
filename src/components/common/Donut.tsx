'use client';
import * as React from 'react';

/** 1 phần của donut: giá trị (tỉ lệ) + màu CSS. */
export interface DonutSegment {
  value: number;
  color: string;
}

/**
 * Donut SVG dùng chung (không cần thư viện biểu đồ) — vẽ vòng tròn chia theo `segments`,
 * có vòng nền mờ + nội dung canh giữa (số tổng/nhãn). Dùng cho "TỔNG QUAN HỆ THỐNG"
 * (online/cảnh báo/ngoại tuyến) bám ảnh dashboard 1K.
 */
export function Donut({
  segments,
  size = 116,
  thickness = 13,
  children,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  children?: React.ReactNode;
}) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* vòng nền */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={thickness}
          className="stroke-edge"
        />
        {segments.map((s, i) => {
          const len = (s.value / total) * circ;
          const seg = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={`${len} ${circ - len}`}
              strokeDashoffset={-acc}
              style={{ filter: `drop-shadow(0 0 7px ${s.color})` }}
            />
          );
          acc += len;
          return seg;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        {children}
      </div>
    </div>
  );
}
