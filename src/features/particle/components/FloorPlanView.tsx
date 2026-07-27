'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useGetDevicesQuery } from '../store/particleApi';
import { select } from '../store/particleSlice';
import { setDetailView } from '@/store/uiSlice';
import { useParticleAverages } from '../hooks/useParticleAverages';
import FloorPlanMap from './FloorPlanMap';
import type { AverageReading } from '../types';

/** Trang /Sơ đồ vị trí — bọc sơ đồ dùng chung (FloorPlanMap) + điều hướng về dashboard khi bấm điểm. */
export default function FloorPlanView() {
  useParticleAverages();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data: devices = [] } = useGetDevicesQuery();
  const averages = useAppSelector((s) => s.particle.averages);

  const avgById = useMemo(() => {
    const m: Record<string, AverageReading> = {};
    for (const a of averages) m[a.deviceId] = a;
    return m;
  }, [averages]);

  const knownIds = useMemo(() => new Set(devices.map((d) => d.id)), [devices]);

  const onSelect = (id: string) => {
    dispatch(select(id));
    dispatch(setDetailView('calendar'));
    router.push('/');
  };

  return (
    <div className="scrollbar-thin h-full overflow-auto p-3 sm:p-5">
      <FloorPlanMap avgById={avgById} knownIds={knownIds} onSelect={onSelect} />
    </div>
  );
}
