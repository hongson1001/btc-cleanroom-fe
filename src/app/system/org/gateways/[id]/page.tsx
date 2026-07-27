'use client';
import { AppShell } from '@/components/common/AppShell';
import GatewayDashboardPage from '@/features/gateway/GatewayDashboardPage';

export default function Page() {
  // title="" → header BỎ chữ "Gateway" (khách chốt); breadcrumb LOẠI/thiết bị trong slot header
  // đã đủ ngữ cảnh nên không cần tiêu đề trang.
  return (
    <AppShell title="" requiredPermission="gateway.view">
      <GatewayDashboardPage />
    </AppShell>
  );
}
