import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/utils';

/**
 * Cờ quốc gia dạng SVG nội tuyến (KHÔNG dùng emoji cờ vì Windows/Chrome không vẽ được
 * regional-indicator, chỉ hiện chữ "VN"). Mỗi locale → 1 lá cờ nhỏ, bo góc nhẹ.
 *   vi → 🇻🇳 Việt Nam · en → 🇬🇧 Anh · zh → 🇨🇳 Trung Quốc (giản thể) · th → 🇹🇭 Thái Lan
 */

// Ngôi sao 5 cánh chuẩn tại gốc toạ độ (bán kính ngoài = 1) — tái dùng cho cờ VN/CN.
const STAR =
  '0,-1 0.2245,-0.309 0.951,-0.309 0.363,0.118 0.588,0.809 0,0.4 -0.588,0.809 -0.363,0.118 -0.951,-0.309 -0.2245,-0.309';

function VN() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="#DA251D" />
      <polygon
        points={STAR}
        transform="translate(15 10) scale(6)"
        fill="#FFFF00"
      />
    </svg>
  );
}

function GB() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="#012169" />
      {/* Chéo trắng rồi chéo đỏ mảnh hơn */}
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
      {/* Thập trắng rồi thập đỏ */}
      <rect x="12" width="6" height="20" fill="#FFFFFF" />
      <rect y="7" width="30" height="6" fill="#FFFFFF" />
      <rect x="13" width="4" height="20" fill="#C8102E" />
      <rect y="8" width="30" height="4" fill="#C8102E" />
    </svg>
  );
}

function CN() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="#DE2910" />
      <polygon
        points={STAR}
        transform="translate(6 5) scale(3.4)"
        fill="#FFDE00"
      />
      <polygon
        points={STAR}
        transform="translate(12 2.5) scale(1.1)"
        fill="#FFDE00"
      />
      <polygon
        points={STAR}
        transform="translate(14.5 5) scale(1.1)"
        fill="#FFDE00"
      />
      <polygon
        points={STAR}
        transform="translate(14.5 8.5) scale(1.1)"
        fill="#FFDE00"
      />
      <polygon
        points={STAR}
        transform="translate(12 11) scale(1.1)"
        fill="#FFDE00"
      />
    </svg>
  );
}

// Cờ Thái Lan (ธงไตรรงค์): 5 dải ngang đỏ / trắng / lam (đôi) / trắng / đỏ — tỉ lệ 1:1:2:1:1.
function TH() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="#A51931" />
      <rect y="3.333" width="30" height="13.334" fill="#F4F5F8" />
      <rect y="6.667" width="30" height="6.666" fill="#2D2A4A" />
    </svg>
  );
}

const FLAG: Record<Locale, () => React.ReactElement> = {
  vi: VN,
  en: GB,
  zh: CN,
  th: TH,
};

/** Lá cờ theo ngôn ngữ; bọc trong khung bo góc + viền mảnh cho gọn gàng. */
export function FlagIcon({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const Flag = FLAG[locale];
  return (
    <span
      className={cn(
        'inline-block h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-black/20',
        className,
      )}
    >
      <Flag />
    </span>
  );
}
