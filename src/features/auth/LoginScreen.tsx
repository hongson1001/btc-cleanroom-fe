'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { useGetMeQuery } from './authApi';
import { CleanroomHero } from './components/CleanroomHero';
import LoginForm from './components/LoginForm';

/** Màn đăng nhập — split-screen: hero phòng sạch (trái) + form glass (phải). */
export default function LoginScreen() {
  const router = useRouter();
  const { data: user } = useGetMeQuery();
  // Vừa bấm đăng xuất: cache /auth/me còn ẤM (logout chạy nền chưa xong) → ĐỪNG
  // bật lại vào '/' kẻo nhấp nháy "Đang chuyển hướng…". Cờ tắt khi phiên mới nối lại.
  const loggingOut = useAppSelector((s) => s.socket.loggingOut);

  // Đã đăng nhập rồi (và KHÔNG phải đang đăng xuất) thì vào thẳng dashboard.
  useEffect(() => {
    if (user && !loggingOut) router.replace('/');
  }, [user, loggingOut, router]);

  return (
    <main className="grid min-h-screen grid-cols-1 bg-bg lg:grid-cols-2">
      <CleanroomHero />
      <div className="relative flex items-center justify-center overflow-hidden px-4 py-12">
        {/* khối sáng trôi nhẹ phía sau form (chỉ màn phải) */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-ok/10 blur-3xl"
        />
        <LoginForm />
      </div>
    </main>
  );
}
