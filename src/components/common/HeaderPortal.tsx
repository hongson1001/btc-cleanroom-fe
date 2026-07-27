'use client';
import { type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/** Id ô trống GIỮA header app — nơi trang con "gắn" bộ chọn của mình vào. */
export const HEADER_SLOT_ID = 'app-header-slot';

/**
 * Đưa nội dung của TRANG CON lên GIỮA HEADER app (vd bộ chọn LOẠI thiết bị của workspace gateway)
 * mà KHÔNG phải nâng state lên toàn app: dùng portal vào <div id={HEADER_SLOT_ID}> do AppShell vẽ.
 * Nhờ vậy trang con giữ nguyên state (loại đang chọn) còn header chỉ mượn chỗ hiển thị.
 * Mục đích: bỏ hàng LOẠI trong trang → nhường chiều cao cho nội dung "vừa 1 màn".
 */
export function HeaderPortal({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  // DOM header đã commit trước khi effect chạy → tìm thấy ngay lần mount đầu.
  useEffect(() => {
    setEl(document.getElementById(HEADER_SLOT_ID));
  }, []);
  return el ? createPortal(children, el) : null;
}
