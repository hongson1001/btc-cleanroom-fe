'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, User, LogIn, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../useAuth';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MotionButton } from '@/components/common/MotionButton';
import { pop } from '@/lib/motion';
import { useT } from '@/i18n/I18nProvider';
import { DEMO } from '@/lib/demo/config';

export default function LoginForm() {
  const t = useT();
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError(t('login.emptyFields'));
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      router.replace('/'); // giữ loading khi đang điều hướng
    } catch (err: any) {
      const msg = err?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || t('login.failed'));
      setLoading(false);
    }
  };

  return (
    <motion.div
      variants={pop}
      initial="hidden"
      animate="show"
      className="w-full max-w-sm rounded-2xl border border-edge bg-panel/70 p-8 shadow-2xl backdrop-blur-xl"
    >
      <div className="mb-7 flex flex-col items-center text-center">
        {/* Logo công ty + tên (nền trắng vì file logo là JPG nền đặc). TODO: thay logo BCT khi có asset. */}
        <div className="mb-3 inline-flex items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-md ring-1 ring-accent/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/logo/bct-logo.svg"
            alt="BCT Enterprise"
            className="h-14 w-auto object-contain"
          />
        </div>
        <p className="text-lg font-bold uppercase tracking-widest text-accent">
          {t('login.centerName')}
        </p>
      </div>

      {DEMO && (
        <div className="mb-4 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-[11px] leading-relaxed">
          <p className="font-semibold text-accent">Bản DEMO — dữ liệu mô phỏng</p>
          <p className="mt-0.5 text-muted-foreground">
            Đăng nhập bằng tài khoản bất kỳ. Gõ{' '}
            <b className="font-mono text-accent">admin</b> để vào quyền quản trị,
            hoặc <b className="font-mono text-accent">khach</b> để xem theo vai
            khách.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-muted-foreground">
            {t('login.username')}
          </Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="username"
              value={username}
              // Tài khoản KHÔNG có khoảng trắng → bỏ mọi whitespace ngay khi gõ
              // (chống dấu cách thừa do copy-paste / bàn phím mobile tự thêm).
              onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
              placeholder={t('login.usernamePlaceholder')}
              autoComplete="username"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-muted-foreground">
            {t('login.password')}
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="px-9"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground"
              aria-label={
                show ? t('login.hidePassword') : t('login.showPassword')
              }
            >
              {show ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-md bg-danger/10 px-3 py-2 text-xs text-danger"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <MotionButton
          type="submit"
          disabled={loading}
          className="w-full gap-2 uppercase tracking-wide"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={loading ? 'loading' : 'idle'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />{' '}
                  {t('login.submitting')}
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" /> {t('login.submit')}
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </MotionButton>
      </form>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
        {t('login.internalNote')}
      </p>
    </motion.div>
  );
}
