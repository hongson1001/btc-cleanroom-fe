'use client';
import { useState } from 'react';
import DashboardTabs, { type DashboardTab } from './components/DashboardTabs';
import ParticleView from './components/ParticleView';

/**
 * Host bộ giám sát (bám bản gốc 粒子/FFU/SPC). "Cảm biến hạt" dựng tại chỗ;
 * FFU/SPC là tab điều hướng sang trang riêng. Chênh áp/Nhiệt-Ẩm THẬT ở dashboard gateway.
 */
export default function ParticleDashboard() {
  const [tab, setTab] = useState<DashboardTab>('particle');

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <DashboardTabs active={tab} onChange={setTab} />
      <div className="min-h-0 flex-1">
        {tab === 'particle' && <ParticleView />}
      </div>
    </div>
  );
}
