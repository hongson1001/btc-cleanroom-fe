'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSocketEvent } from '@/lib/socket';
import { useAuth } from '@/features/auth/useAuth';
import { ONLINE_WINDOW_MS } from '@/lib/thresholds';
import {
  useGetGwParticleLatestQuery,
  useGetGwPressureLatestQuery,
  useGetGwThLatestQuery,
} from '../store/gatewayApi';
import type {
  ParticleLatest,
  PressureLatest,
  ThLatest,
  TrendPoint,
} from '../types';

/**
 * Bản đồ reading MỚI NHẤT theo thiết bị cho 1 nhóm máy (của 1 gateway):
 * - Seed từ REST (đã lọc theo deviceIds), poll định kỳ;
 * - Cập nhật tức thì qua socket (chỉ nhận máy thuộc nhóm);
 * - Ưu tiên mốc thời gian mới hơn (không nháy lùi);
 * - `enabled=false` (TẮT Nguồn) → RỖNG → mọi thông số về 0 / "—".
 */
function useLatestByDevice<T extends { deviceId: string; time: string }>(
  event: string,
  seed: T[] | undefined,
  deviceIds: string[],
  enabled: boolean,
): Record<string, T> {
  const idsKey = deviceIds.join(',');
  const idSet = useMemo(() => new Set(deviceIds), [idsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [map, setMap] = useState<Record<string, T>>({});

  // Seed/làm mới từ REST; giữ lại điểm realtime mới hơn seed nếu có.
  useEffect(() => {
    if (!enabled) {
      setMap({});
      return;
    }
    setMap((prev) => {
      const next: Record<string, T> = {};
      for (const r of seed ?? [])
        if (idSet.has(r.deviceId)) next[r.deviceId] = r;
      for (const id of Object.keys(prev)) {
        const p = prev[id];
        if (
          idSet.has(id) &&
          (!next[id] ||
            new Date(p.time).getTime() > new Date(next[id].time).getTime())
        ) {
          next[id] = p;
        }
      }
      return next;
    });
  }, [seed, enabled, idSet]);

  useSocketEvent<T>(event, (payload) => {
    if (!enabled || !payload || !idSet.has(payload.deviceId)) return;
    setMap((prev) => {
      const cur = prev[payload.deviceId];
      if (
        cur &&
        new Date(cur.time).getTime() >= new Date(payload.time).getTime()
      ) {
        return prev;
      }
      return { ...prev, [payload.deviceId]: payload };
    });
  });

  return map;
}

/** Máy ngừng gửi quá ngưỡng này → loại khỏi xu hướng (rớt về null). Bằng cửa sổ online của thẻ để nhất quán. */
const TREND_STALE_MS = ONLINE_WINDOW_MS;

// Nhịp lấy mẫu + số điểm giữ lại cho biểu đồ xu hướng.
//  • SAMPLE_MS nhỏ  → nhiều điểm/nhịp dao động → đường CONG mượt (đỡ răng cưa). Lớn → thưa, gãy khúc.
//  • TREND_CAP nhỏ  → cửa sổ NGẮN → ÍT sóng, mỗi sóng RỘNG ("cong cong"). Lớn → dài, nhiều sóng sát nhau.
// Cửa sổ hiển thị ≈ SAMPLE_MS × TREND_CAP (2s × 45 ≈ 90 giây). Chỉnh 2 số này để "uốn" theo ý.
const SAMPLE_MS = 2000;
const TREND_CAP = 45;

/**
 * Đệm xu hướng (trung bình hệ thống theo thời gian) lấy mẫu mỗi 5s từ bản đồ latest.
 * Tách nhịp khỏi tốc độ socket để biểu đồ mượt + bị chặn số điểm. TẮT → rỗng.
 * Chỉ tính máy còn "tươi" → mất kết nối thì xu hướng phản ánh thực thay vì đứng yên.
 */
function useMeanTrend(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  latestById: Record<string, any>,
  keys: string[],
  enabled: boolean,
  cap = TREND_CAP,
): TrendPoint[] {
  const ref = useRef(latestById);
  ref.current = latestById;
  const [buf, setBuf] = useState<TrendPoint[]>([]);
  const keysKey = keys.join(',');

  useEffect(() => {
    if (!enabled) {
      setBuf([]);
      return;
    }
    const sample = () => {
      const rows = Object.values(ref.current);
      if (rows.length === 0) return;
      const tnow = Date.now();
      const fresh = rows.filter(
        (r) => r.time && tnow - new Date(r.time).getTime() < TREND_STALE_MS,
      );
      const point: TrendPoint = { time: new Date().toISOString() };
      for (const k of keys) {
        const vals = fresh
          .map((r) => r[k])
          .filter(
            (v): v is number => typeof v === 'number' && Number.isFinite(v),
          );
        point[k] = vals.length
          ? vals.reduce((a, b) => a + b, 0) / vals.length
          : null;
      }
      setBuf((b) => [...b, point].slice(-cap));
    };
    sample();
    const t = setInterval(sample, SAMPLE_MS);
    return () => clearInterval(t);
  }, [enabled, keysKey, cap]); // eslint-disable-line react-hooks/exhaustive-deps

  return buf;
}

/**
 * Đệm xu hướng THEO TỪNG MÁY (mỗi vị trí 1 máy) — lấy mẫu mỗi 5s giá trị hiện tại của mỗi máy.
 * Trả bản đồ deviceId → chuỗi điểm. Máy ngừng gửi quá TREND_STALE_MS → điểm null (ngắt đoạn);
 * máy bị gỡ khỏi latest → tự loại buffer. Lấy mẫu MỌI máy (kể cả máy không chọn) nên đổi máy
 * là biểu đồ có sẵn dữ liệu, không phải dựng lại từ đầu. TẮT Nguồn → rỗng.
 */
function usePerDeviceTrend(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  latestById: Record<string, any>,
  keys: string[],
  enabled: boolean,
  cap = TREND_CAP,
): Record<string, TrendPoint[]> {
  const ref = useRef(latestById);
  ref.current = latestById;
  const [bufs, setBufs] = useState<Record<string, TrendPoint[]>>({});
  const keysKey = keys.join(',');

  useEffect(() => {
    if (!enabled) {
      setBufs({});
      return;
    }
    const sample = () => {
      const map = ref.current;
      const ids = Object.keys(map);
      if (ids.length === 0) return;
      const tnow = Date.now();
      const nowIso = new Date().toISOString();
      setBufs((prev) => {
        const next: Record<string, TrendPoint[]> = {};
        for (const id of ids) {
          const r = map[id];
          const fresh =
            r?.time && tnow - new Date(r.time).getTime() < TREND_STALE_MS;
          const point: TrendPoint = { time: nowIso };
          for (const k of keys) {
            const v = r?.[k];
            point[k] =
              fresh && typeof v === 'number' && Number.isFinite(v) ? v : null;
          }
          next[id] = [...(prev[id] ?? []), point].slice(-cap);
        }
        return next;
      });
    };
    sample();
    const t = setInterval(sample, SAMPLE_MS);
    return () => clearInterval(t);
  }, [enabled, keysKey, cap]); // eslint-disable-line react-hooks/exhaustive-deps

  return bufs;
}

const PARTICLE_KEYS = ['p03', 'p05', 'p10', 'p50', 'p100'];
const PRESSURE_KEYS = ['ps'];
const TH_KEYS = ['temperature', 'humidity'];

/** Dữ liệu sống cho panel ĐẾM HẠT của 1 gateway (5 bin). */
export function useGatewayParticle(deviceIds: string[], enabled: boolean) {
  const { has } = useAuth();
  const canView = has('particle.view');
  const { data, isLoading } = useGetGwParticleLatestQuery(undefined, {
    skip: !canView || deviceIds.length === 0 || !enabled,
    pollingInterval: 7000,
  });
  const latestById = useLatestByDevice<ParticleLatest>(
    'reading',
    data,
    deviceIds,
    enabled,
  );
  // Biểu đồ theo TỪNG MÁY (mỗi vị trí 1 máy) — khách yêu cầu, thay cho trung bình gộp.
  const trendByDevice = usePerDeviceTrend(latestById, PARTICLE_KEYS, enabled);
  return { latestById, trendByDevice, canView, isLoading };
}

/**
 * Kết quả `useGatewayParticle` — gọi 1 LẦN ở trang dashboard (luôn mounted) rồi truyền xuống
 * board (Tổng quan) + panel (Đếm hạt) qua prop, để xu hướng CHẠY NỀN LIÊN TỤC và KHÔNG mất khi đổi tab.
 */
export type GatewayParticleData = ReturnType<typeof useGatewayParticle>;

/** Dữ liệu sống cho panel CHÊNH ÁP của 1 gateway. */
export function useGatewayPressure(deviceIds: string[], enabled: boolean) {
  const { has } = useAuth();
  const canView = has('pressure.view');
  const { data, isLoading } = useGetGwPressureLatestQuery(undefined, {
    skip: !canView || deviceIds.length === 0 || !enabled,
    pollingInterval: 7000,
  });
  const latestById = useLatestByDevice<PressureLatest>(
    'pressure:reading',
    data,
    deviceIds,
    enabled,
  );
  const trend = useMeanTrend(latestById, PRESSURE_KEYS, enabled);
  return { latestById, trend, canView, isLoading };
}

/** Dữ liệu sống cho panel NHIỆT-ẨM của 1 gateway. */
export function useGatewayTh(deviceIds: string[], enabled: boolean) {
  const { has } = useAuth();
  const canView = has('th.view');
  const { data, isLoading } = useGetGwThLatestQuery(undefined, {
    skip: !canView || deviceIds.length === 0 || !enabled,
    pollingInterval: 7000,
  });
  const latestById = useLatestByDevice<ThLatest>(
    'th:reading',
    data,
    deviceIds,
    enabled,
  );
  const trend = useMeanTrend(latestById, TH_KEYS, enabled);
  return { latestById, trend, canView, isLoading };
}
