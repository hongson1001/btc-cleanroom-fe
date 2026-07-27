'use client';
import { useEffect, useRef, useState } from 'react';

/** 1 đốm ripple đang chạy (id để React quản lý + xoá khi xong). */
interface Spark {
  id: number;
  x: number;
  y: number;
}

/** Các phần tử ĐƯỢC coi là "bấm được" → mới nổ ripple (tránh nổ khi bôi chữ/ô nhập). */
const INTERACTIVE =
  'button, a[href], [role="button"], [role="menuitem"], [role="tab"], [role="switch"], [role="option"], label, summary, .ripple-target';

/**
 * Lớp hiệu ứng CLICK toàn cục — gắn 1 lần ở root. Bấm vào BẤT KỲ nút/menu/tab/dropdown
 * nào cũng có gợn sóng accent toả ra tại con trỏ. Không cần sửa từng nút.
 * Tự bỏ qua phần tử bị vô hiệu (disabled / aria-disabled) và khi người dùng tắt hiệu ứng.
 */
export function ClickFx() {
  const [sparks, setSparks] = useState<Spark[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const onDown = (e: PointerEvent) => {
      // chỉ chuột trái / chạm (bỏ chuột phải, giữa)
      if (e.button !== 0) return;
      const target = e.target as Element | null;
      const el = target?.closest?.(INTERACTIVE) as HTMLElement | null;
      if (!el) return;
      if (
        el.hasAttribute('disabled') ||
        el.getAttribute('aria-disabled') === 'true'
      )
        return;

      const id = idRef.current++;
      setSparks((s) => [...s, { id, x: e.clientX, y: e.clientY }]);
    };

    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const remove = (id: number) =>
    setSparks((s) => s.filter((sp) => sp.id !== id));

  if (sparks.length === 0) return null;

  return (
    <div className="clickfx-layer" aria-hidden>
      {sparks.map((s) => (
        <span
          key={s.id}
          className="clickfx-spark"
          style={{ left: s.x, top: s.y }}
          onAnimationEnd={() => remove(s.id)}
        />
      ))}
    </div>
  );
}
