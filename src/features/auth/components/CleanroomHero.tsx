'use client';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/I18nProvider';

/**
 * Hero panel trái cho màn login — minh hoạ PHÒNG SẠCH ĐẾM HẠT:
 * cảnh 3D (three.js) hạt bụi bay + node cảm biến wireframe, phủ trên luồng khí FFU.
 * THEME-AWARE: nền gradient + chữ đổi theo tông sáng/tối (panel đặc biệt nên dùng dark:).
 * Canvas 3D nạp client-only (ssr:false) vì WebGL không SSR; vị trí hạt tất định → không lệch hydrate.
 */
const CleanroomParticles3D = dynamic(
  () => import('@/components/three/CleanroomParticles3D'),
  { ssr: false },
);

const FFUS = [12, 32, 52, 72]; // % vị trí ngang của các FFU trên trần

export function CleanroomHero() {
  const t = useT();
  return (
    <div className="relative hidden h-full w-full overflow-hidden bg-gradient-to-br from-teal-100 via-white to-emerald-50 dark:from-[#071c22] dark:via-[#0a2830] dark:to-[#04141a] lg:block">
      {/* lưới nền mờ (teal, đọc được cả 2 tông) */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.08] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(#14b8a6 1px, transparent 1px), linear-gradient(90deg, #14b8a6 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* dãy FFU trên trần + luồng khí thổi xuống */}
      <div className="absolute inset-x-0 top-0 h-full">
        {FFUS.map((x, i) => (
          <div key={i} className="absolute top-0" style={{ left: `${x}%` }}>
            <div className="h-3 w-20 rounded-b-md bg-accent/70 shadow-[0_0_18px_rgba(45,212,191,0.7)]" />
            <motion.div
              aria-hidden
              className="mx-auto w-20 origin-top bg-gradient-to-b from-accent/25 to-transparent"
              style={{
                height: '70vh',
                clipPath: 'polygon(18% 0, 82% 0, 100% 100%, 0 100%)',
              }}
              animate={{ opacity: [0.25, 0.5, 0.25] }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </div>
        ))}
      </div>

      {/* CẢNH 3D: trường hạt bụi bay + node cảm biến (three.js, theme-aware). */}
      <CleanroomParticles3D className="absolute inset-0 h-full w-full" />

      {/* branding — logo trên tấm nền trắng bo góc */}
      <div className="absolute left-10 top-10 z-10">
        <div className="inline-flex items-center justify-center overflow-hidden rounded-2xl bg-white p-3 shadow-lg ring-1 ring-accent/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/logo/bct-logo.svg"
            alt="BCT Enterprise"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </div>
      </div>

      <div className="absolute bottom-10 left-10 right-10 z-10">
        <h2 className="max-w-md text-2xl font-bold leading-snug text-slate-800 dark:text-slate-100">
          {t('login.heroTitle')}
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {t('login.heroSubtitle')}
        </p>
        <p className="mt-6 text-[11px] text-slate-400 dark:text-slate-600">
          © 2026 Smart Cleanroom.
        </p>
      </div>
    </div>
  );
}
