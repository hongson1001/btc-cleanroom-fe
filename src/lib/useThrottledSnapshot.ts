'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Điều tiết HIỂN THỊ: chỉ "chốt" một ảnh chụp của `source` mỗi `intervalMs`
 * (0 = tức thì — bám mọi thay đổi). Mỗi lần chốt LUÔN lấy giá trị mới nhất hiện có.
 *
 * Trả kèm `at` = mốc thời gian của lần chốt, để nơi dùng tính "online" ĐỒNG BỘ với số liệu
 * đang hiện (dùng `at` thay cho Date.now() sống) → không nháy offline giả khi chu kỳ cập nhật
 * dài hơn cửa sổ online, mà máy ngừng gửi vẫn bị phát hiện ở lần chốt kế tiếp.
 */
export function useThrottledSnapshot<T>(
  source: T,
  intervalMs: number,
): { snap: T; at: number } {
  const srcRef = useRef(source);
  srcRef.current = source;
  const [state, setState] = useState<{ snap: T; at: number }>(() => ({
    snap: source,
    at: Date.now(),
  }));

  // Chốt ngay khi đổi chu kỳ / mount, rồi lặp theo chu kỳ (nếu > 0).
  useEffect(() => {
    setState({ snap: srcRef.current, at: Date.now() });
    if (intervalMs <= 0) return;
    const t = setInterval(
      () => setState({ snap: srcRef.current, at: Date.now() }),
      intervalMs,
    );
    return () => clearInterval(t);
  }, [intervalMs]);

  // Tức thì (0): bám theo mọi thay đổi của source.
  useEffect(() => {
    if (intervalMs <= 0) setState({ snap: source, at: Date.now() });
  }, [source, intervalMs]);

  return state;
}
