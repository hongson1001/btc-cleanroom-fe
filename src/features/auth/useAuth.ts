'use client';
import { useGetMeQuery, useLoginMutation, useLogoutMutation } from './authApi';

const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';

/** Phiên đăng nhập + quyền (nguồn: GET /auth/me, cache RTK Query). */
export function useAuth() {
  const {
    data: user,
    isLoading,
    isError,
  } = useGetMeQuery(undefined, {
    skip: SKIP_AUTH,
  });
  const [loginMut, loginState] = useLoginMutation();
  const [logoutMut] = useLogoutMutation();

  const permissions = user?.permissions ?? [];
  // SKIP_AUTH (dev) bỏ qua /auth/me → coi như đủ MỌI quyền, đồng nhất isAuthenticated.
  const has = (p: string) => SKIP_AUTH || permissions.includes(p);
  const hasAny = (ps: string[]) =>
    SKIP_AUTH || ps.some((p) => permissions.includes(p));

  // KIOSK = tài khoản GÁN THIẾT BỊ (scope_type='device'): khoá vào đúng 1 màn thiết bị được gán,
  // ẩn hết menu/đường thoát (dùng ở AppShell + workspace). Admin (scopeType=null) và quản lý theo
  // khu vực (factory/branch/zone) KHÔNG bị khoá. SKIP_AUTH (dev) coi như admin → không kiosk.
  const scopeType = user?.scopeType ?? null;
  const isKiosk = !SKIP_AUTH && scopeType === 'device';

  return {
    user: user ?? null,
    isAuthenticated: SKIP_AUTH || (!!user && !isError),
    isLoading,
    permissions,
    scopeType,
    isKiosk,
    has,
    hasAny,
    /** Đăng nhập; throw nếu sai (RTK unwrap). */
    login: (username: string, password: string) =>
      loginMut({ username, password }).unwrap(),
    loginState,
    logout: () => logoutMut().unwrap(),
  };
}
