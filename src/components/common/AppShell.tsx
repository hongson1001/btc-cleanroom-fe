'use client';
import { type ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Fan,
  ShieldCheck,
  Users,
  LogOut,
  Building2,
  Cpu,
  ArrowLeft,
  Table2,
} from 'lucide-react';
import AuthGate from '@/features/auth/AuthGate';
import { useAuth } from '@/features/auth/useAuth';
import { useIdleLogout } from '@/features/auth/useIdleLogout';
import { useI18n } from '@/i18n/I18nProvider';
import { LOCALE_BCP47 } from '@/i18n/config';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { useAppSelector } from '@/store/hooks';
import { useSocketStatus } from '@/lib/socket';
import { useLogout } from '@/features/auth/useLogout';
import { useConnectionToast } from '@/lib/useConnectionToast';
import { useGlobalAlarms } from '@/features/alarms/hooks/useGlobalAlarms';
import { useGetGatewaysQuery } from '@/features/gateway/store/gatewayApi';
import AlarmBell from '@/features/alarms/components/AlarmBell';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { MotionButton } from '@/components/common/MotionButton';
import { HEADER_SLOT_ID } from './HeaderPortal';
import { WaveBackground } from './WaveBackground';
import { cn } from '@/lib/utils';

const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';

interface NavItem {
  href: string;
  /** Khoá i18n cho nhãn (dịch lúc render theo ngôn ngữ đang chọn). */
  labelKey: string;
  icon: typeof Fan;
  perm?: string;
}

/**
 * Menu chính rút còn 3 mục (gateway-centric): giám sát đi vào trong (drill theo gateway).
 * Các màn 1K/FFU/SPC/Lịch sử/Cảnh báo/Sơ đồ vẫn SỐNG cho deep-link, chỉ bỏ khỏi rail.
 * Trang Cơ cấu tổ chức mở cho mọi người có quyền giám sát (gateway.view), KHÔNG gate device.manage.
 */
const NAV: NavItem[] = [
  {
    href: '/system/org',
    labelKey: 'nav.org',
    icon: Building2,
    perm: 'gateway.view',
  },
  {
    href: '/dcps',
    labelKey: 'nav.dcps',
    icon: Table2,
    perm: 'gateway.view',
  },
  {
    href: '/system/devices',
    labelKey: 'nav.devices',
    icon: Cpu,
    perm: 'device.manage',
  },
  {
    href: '/system/users',
    labelKey: 'nav.users',
    icon: Users,
    perm: 'user.manage',
  },
  {
    href: '/system/roles',
    labelKey: 'nav.roles',
    icon: ShieldCheck,
    perm: 'role.manage',
  },
];

/** Khung app dùng chung: gate đăng nhập + nav rail (lọc theo quyền) + header + nội dung. */
export function AppShell({
  title,
  requiredPermission,
  requiredAnyPermission,
  showBack = false,
  children,
}: {
  title: string;
  requiredPermission?: string;
  /** Đủ 1 TRONG các quyền là vào được (OR) — cho trang gộp nhiều feature (vd /so-do). */
  requiredAnyPermission?: string[];
  /** Hiện nút "Quay lại" ở header — cho trang deep-link (không có trong menu rail). */
  showBack?: boolean;
  children: ReactNode;
}) {
  return (
    <AuthGate>
      <Shell
        title={title}
        requiredPermission={requiredPermission}
        requiredAnyPermission={requiredAnyPermission}
        showBack={showBack}
      >
        {children}
      </Shell>
    </AuthGate>
  );
}

function Shell({
  title,
  requiredPermission,
  requiredAnyPermission,
  showBack,
  children,
}: {
  title: string;
  requiredPermission?: string;
  requiredAnyPermission?: string[];
  showBack?: boolean;
  children: ReactNode;
}) {
  useSocketStatus();
  useConnectionToast();
  useGlobalAlarms(); // cảnh báo cảm biến (còi/đèn) kêu ở MỌI trang
  const { user, has, hasAny, isKiosk } = useAuth();
  // Tự đăng xuất khi rảnh (URS 7.4.6) — KHÔNG áp cho kiosk (màn treo tường không có người đăng nhập lại).
  useIdleLogout(!isKiosk);
  const { t, locale } = useI18n();
  const onLogout = useLogout();
  const router = useRouter();
  const pathname = usePathname();

  // Nút Quay lại: về trang trước (lịch sử điều hướng); nếu vào thẳng (không có lịch sử,
  // vd mở app desktop) → về trang chủ theo quyền ('/').
  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1)
      router.back();
    else router.push('/');
  };
  const connected = useAppSelector((s) => s.socket.connected);
  const loggingOut = useAppSelector((s) => s.socket.loggingOut);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleString(LOCALE_BCP47[locale]));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [locale]);

  const allowed =
    SKIP_AUTH ||
    ((!requiredPermission || has(requiredPermission)) &&
      (!requiredAnyPermission || hasAny(requiredAnyPermission)));
  useEffect(() => {
    // Đang đăng xuất thì đích đã là /login rồi → ĐỪNG bắn thêm redirect '/'
    // (quyền vừa bị xoá làm allowed=false), tránh nhấp nháy qua "Đang chuyển hướng…".
    if (!allowed && !loggingOut) router.replace('/');
  }, [allowed, loggingOut, router]);

  // ===== KIOSK (tài khoản GÁN THIẾT BỊ) — khoá cứng 1 màn =====
  // BE đã lọc GET /gateways theo scope → gateway đầu = gateway CHỨA máy được giao. Chốt user vào
  // đúng workspace đó; mọi path khác (deep-link /system/*, gateway khác…) tự kéo về. Không kiosk
  // thì skip query (không tốn request).
  const { data: kioskGateways } = useGetGatewaysQuery(undefined, {
    skip: !isKiosk,
  });
  const kioskGatewayId = isKiosk
    ? ([...(kioskGateways ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name, 'vi', { numeric: true }),
      )[0]?.id ?? null)
    : null;
  const kioskPath = kioskGatewayId
    ? `/system/org/gateways/${kioskGatewayId}`
    : null;
  useEffect(() => {
    if (isKiosk && kioskPath && pathname !== kioskPath && !loggingOut) {
      router.replace(kioskPath);
    }
  }, [isKiosk, kioskPath, pathname, loggingOut, router]);

  // Kiosk: ẩn TOÀN BỘ menu điều hướng ở header (chỉ còn nội dung + đổi ngôn ngữ + đăng xuất).
  const items = isKiosk
    ? []
    : NAV.filter((n) => SKIP_AUTH || !n.perm || has(n.perm));

  if (!allowed) return null;

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-bg">
      <WaveBackground />

      {/* HEADER — đã BỎ SIDEBAR: logo + tiêu đề (trái); menu điều hướng dạng ICON + tiện ích
          (phải). Content bên dưới nhờ đó rộng full màn → dễ bố cục "vừa 1 màn hình". */}
      <header className="relative z-10 flex items-center justify-between gap-2 border-b border-edge bg-panel/60 px-3 py-2.5 backdrop-blur sm:px-5">
        {/* TRÁI: logo (về trang chủ) + nút quay lại + tiêu đề trang */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href={isKiosk ? (kioskPath ?? '/') : '/'}
            title="BCT Cleanroom"
            className="flex shrink-0 items-center gap-2"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-accent/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/logo/bct-logo.svg"
                alt="BCT Enterprise"
                className="h-full w-full object-contain p-0.5"
              />
            </div>
            <span className="hidden text-sm font-bold tracking-wide text-foreground xl:inline">
              BCT CLEANROOM
            </span>
          </Link>
          <span className="hidden h-6 w-px bg-edge sm:block" />
          {showBack && !isKiosk && (
            <button
              type="button"
              onClick={goBack}
              title={t('header.back')}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-edge px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('header.back')}</span>
            </button>
          )}
          {/* title rỗng (vd workspace gateway đã bỏ chữ "Gateway") → KHÔNG vẽ h1, để breadcrumb
              LOẠI/thiết bị trong slot bên phải nối thẳng sau brand. */}
          {title && (
            <h1 className="min-w-0 truncate text-base font-semibold tracking-wide text-foreground sm:text-lg">
              {title}
            </h1>
          )}
        </div>

        {/* Ô GẮN của trang con — workspace gateway đưa bộ chọn LOẠI (Đếm hạt/HVAC) LÊN ĐÂY
            (khách chốt) để bỏ hàng LOẠI trong trang → nhường chiều cao cho nội dung "vừa 1 màn".
            Trang không dùng thì ô rỗng, header giữ nguyên bố cục. */}
        <div
          id={HEADER_SLOT_ID}
          /* justify-START (không center): nội dung tràn thì cuộn sang phải bình thường. Dùng
             justify-center thì phần TRÁI bị cắt mất và không cuộn tới được (tên máy cụt còn "1"). */
          className="scrollbar-thin flex min-w-0 flex-1 items-center justify-start gap-1.5 overflow-x-auto"
        />

        {/* PHẢI: menu điều hướng (icon, lọc theo quyền) + tiện ích hệ thống */}
        <div className="flex shrink-0 items-center gap-1.5 text-sm sm:gap-2">
          {items.length > 0 && (
            <>
              <nav className="flex items-center gap-1">
                {items.map((n) => {
                  const active =
                    n.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(n.href);
                  const Icon = n.icon;
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      title={t(n.labelKey)}
                      aria-label={t(n.labelKey)}
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                        active
                          ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                          : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </Link>
                  );
                })}
              </nav>
              <span className="hidden h-6 w-px bg-edge sm:block" />
            </>
          )}
          {/* Nút chuyển tông sáng/tối. */}
          <ThemeToggle />
          {/* CHUÔNG cảnh báo (thay banner full-width) — badge số cảnh báo, bấm ra danh sách. */}
          <AlarmBell />
          {/* Đồng hồ chỉ hiện ở màn RỘNG — header giờ còn chứa tên máy + bộ chọn LOẠI. */}
          <span className="hidden tabular-nums text-muted-foreground 2xl:inline">
            {clock}
          </span>
          <span className="flex items-center gap-2 rounded-full border border-edge px-2 py-1 sm:px-3">
            <span
              className={cn(
                'h-2.5 w-2.5 rounded-full',
                connected ? 'animate-pulse bg-ok' : 'bg-danger',
              )}
            />
            <span className="hidden sm:inline">
              {connected ? t('header.online') : t('header.offline')}
            </span>
          </span>
          <LanguageSwitcher />
          {user && (
            <div className="hidden text-right leading-tight md:block">
              <div className="text-foreground">
                {user.fullName || user.username}
              </div>
              <div className="text-[11px] text-accent/80">
                {user.role?.name ?? '—'}
              </div>
            </div>
          )}
          <MotionButton
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="gap-1.5 text-muted-foreground hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t('header.logout')}</span>
          </MotionButton>
        </div>
      </header>

      {/* Banner cảnh báo full-width ĐÃ BỎ (khách chốt) → chuyển thành CHUÔNG trên header
          (<FfuAlarmBell/>): còi + xác nhận + tắt tiếng giữ nguyên, trang được thêm 1 hàng chiều cao. */}
      <main className="relative z-10 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
