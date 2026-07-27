'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useGetMeQuery } from './authApi';

/** Dev: bỏ chặn login (đặt NEXT_PUBLIC_SKIP_AUTH=false để bật bảo mật thật). */
const SKIP_AUTH = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true';

/** Chặn truy cập khi chưa đăng nhập → đẩy về /login. Nguồn phiên: /auth/me. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const {
    data: user,
    isLoading,
    isError,
  } = useGetMeQuery(undefined, {
    skip: SKIP_AUTH,
  });

  useEffect(() => {
    if (!SKIP_AUTH && !isLoading && (isError || !user)) {
      router.replace('/login');
    }
  }, [isLoading, isError, user, router]);

  if (SKIP_AUTH) return <>{children}</>;

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return <>{children}</>;
}
