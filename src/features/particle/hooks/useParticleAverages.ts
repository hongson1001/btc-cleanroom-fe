'use client';
import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getSocket, useSocketEvent } from '@/lib/socket';
import { useGetAveragesQuery } from '../store/particleApi';
import { setAverages } from '../store/particleSlice';
import type { AverageReading } from '../types';

/**
 * Nguồn số liệu TB N phút cho dashboard — REALTIME PUSH 100% qua Socket.IO (không polling).
 * - Seed tức thì 1 lần qua REST khi đổi cửa sổ.
 * - Báo server cửa sổ mong muốn (`particle:setWindow`) khi đổi + mỗi lần (re)connect.
 * - Nhận `particle:averages` → cập nhật store (khi đang bật "Tự động cập nhật" + đúng cửa sổ).
 */
export function useParticleAverages(): void {
  const dispatch = useAppDispatch();
  const avgWindow = useAppSelector((s) => s.ui.avgWindow);
  const autoUpdate = useAppSelector((s) => s.ui.autoUpdate);
  const winRef = useRef(avgWindow);
  winRef.current = avgWindow;

  // Seed REST (cache theo cửa sổ; refetch khi đổi cửa sổ → cập nhật ngay).
  const { data: seed } = useGetAveragesQuery(avgWindow);
  useEffect(() => {
    if (seed) dispatch(setAverages(seed));
  }, [seed, dispatch]);

  // Đổi cửa sổ → báo server (Socket.IO tự buffer nếu chưa connect).
  useEffect(() => {
    getSocket().emit('particle:setWindow', avgWindow);
  }, [avgWindow]);

  // Gắn listener 'connect' MỘT LẦN (đọc winRef) → gửi lại cửa sổ sau mỗi (re)connect,
  // tránh tích lũy listener mỗi lần đổi cửa sổ.
  useEffect(() => {
    const s = getSocket();
    const onConnect = () => s.emit('particle:setWindow', winRef.current);
    s.on('connect', onConnect);
    return () => {
      s.off('connect', onConnect);
    };
  }, []);

  // Nhận push realtime (đúng cửa sổ hiện tại + đang bật tự cập nhật).
  useSocketEvent<{ minutes: number; data: AverageReading[] }>(
    'particle:averages',
    (payload) => {
      if (autoUpdate && payload.minutes === avgWindow) {
        dispatch(setAverages(payload.data));
      }
    },
  );
}
