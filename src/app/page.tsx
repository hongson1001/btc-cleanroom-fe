'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/useAuth';
import { useLogout } from '@/features/auth/useLogout';
import { useGetGatewaysQuery } from '@/features/gateway/store/gatewayApi';
import { useT } from '@/i18n/I18nProvider';

const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';

/**
 * Bảng ĐÍCH sau đăng nhập, ưu tiên TỪ TRÊN XUỐNG: đưa user tới trang ĐẦU TIÊN mà họ CÓ
 * quyền vào. App gateway-centric nên /system/org (gateway.view) đứng đầu; kế đó là các
 * dashboard/độc lập rồi tới trang quản trị. Nhờ phủ HẾT catalog quyền, trang '/' KHÔNG còn
 * treo ở "Đang chuyển hướng…" khi role thiếu 3 quyền cũ (gateway.view/user.manage/role.manage).
 * Thêm feature mới có trang riêng → thêm 1 dòng ở đây.
 */
const LANDING: { perm: string; path: string }[] = [
  { perm: 'gateway.view', path: '/system/org' },
  { perm: 'particle.view', path: '/history' },
  { perm: 'alert.view', path: '/alarms' },
  { perm: 'settings.manage', path: '/system/thresholds' },
  { perm: 'device.manage', path: '/system/devices' },
  { perm: 'user.manage', path: '/system/users' },
  { perm: 'role.manage', path: '/system/roles' },
];

/**
 * Gateway-centric: vào app là về trang đầu tiên user có quyền (thường Cơ cấu tổ chức).
 * Chưa đăng nhập → /login. Đăng nhập nhưng KHÔNG được cấp màn nào → thông báo rõ + đăng xuất
 * (không treo).
 */
export default function Page() {
  const t = useT();
  const router = useRouter();
  const { isLoading, isAuthenticated, has } = useAuth();
  const doLogout = useLogout();

  // KHÁCH XEM (có gateway.view nhưng KHÔNG quản lý) → vào THẲNG workspace 1 gateway
  // (trang tổng quan) thay vì cây Cơ cấu tổ chức. Quản lý (device.manage) giữ /system/org.
  const isViewerOnly =
    !SKIP_AUTH &&
    isAuthenticated &&
    has('gateway.view') &&
    !has('device.manage');
  const { data: gateways, isLoading: gwLoading } = useGetGatewaysQuery(
    undefined,
    { skip: !isViewerOnly },
  );
  const firstGateway = isViewerOnly
    ? ([...(gateways ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name, 'vi', { numeric: true }),
      )[0] ?? null)
    : null;

  // Đích: khách xem → gateway đầu (chờ tải xong); còn lại → màn đầu theo quyền.
  const target = isViewerOnly
    ? gwLoading
      ? null // đang tải danh sách gateway → chờ, chưa điều hướng
      : firstGateway
        ? `/system/org/gateways/${firstGateway.id}`
        : '/system/org' // không có gateway trong scope → về cây (rỗng theo scope)
    : (LANDING.find((l) => has(l.perm))?.path ?? null);

  useEffect(() => {
    if (SKIP_AUTH) {
      router.replace('/system/org');
      return;
    }
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (target) router.replace(target);
    // Không có màn nào được cấp → KHÔNG điều hướng, hiện thông báo bên dưới.
  }, [isLoading, isAuthenticated, target, router]);

  // Đã đăng nhập nhưng tài khoản chưa được cấp quyền vào bất kỳ màn nào.
  // (đang tải danh sách gateway của khách xem thì KHÔNG coi là "chưa cấp quyền")
  if (!SKIP_AUTH && !isLoading && !gwLoading && isAuthenticated && !target) {
    return (
      <div className="grid h-screen place-items-center bg-bg px-6">
        <div className="max-w-sm text-center">
          <p className="text-base font-semibold text-foreground">
            {t('common.noPermission')}
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t('common.noPermissionHint')}
          </p>
          <button
            onClick={doLogout}
            className="mt-5 rounded-lg border border-edge px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-danger/50 hover:text-danger"
          >
            {t('common.logout')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-screen place-items-center bg-bg px-6 text-center text-sm text-muted-foreground">
      {t('common.redirecting')}
    </div>
  );
}
