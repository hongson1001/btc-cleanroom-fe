import type { Metadata } from 'next';
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ClickFx } from '@/components/common/ClickFx';

// Nhận diện BCT: IBM Plex Sans (thân) + IBM Plex Mono (SỐ ĐO kiểu đồng hồ thiết bị).
// subset 'vietnamese' để dấu tiếng Việt hiển thị đúng.
const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'], // chỉ dùng cho SỐ/dữ liệu → không cần subset tiếng Việt
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BCT Cleanroom — Giám sát hạt bụi',
  description: 'Hệ thống giám sát phòng sạch realtime',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${plexSans.variable} ${plexMono.variable} font-sans`}>
        <Providers>{children}</Providers>
        <ClickFx />
      </body>
    </html>
  );
}
