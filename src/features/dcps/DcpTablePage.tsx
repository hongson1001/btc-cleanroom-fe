'use client';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { LOCALE_BCP47 } from '@/i18n/config';
import { fmt, fmtDec } from '@/lib/format';
import { useGetDevicesQuery } from '@/features/particle/store/particleApi';
import { useGetGwParticleLatestQuery } from '@/features/gateway/store/gatewayApi';
import type { ParticleLatest } from '@/features/gateway/types';
import { EmptyState } from '@/components/common/EmptyState';

/** Cửa sổ coi máy còn "sống" (khớp BE deviceOnlineTtlMs ~15s). */
const ONLINE_MS = 15_000;

type MetricKey =
  | 'p03'
  | 'p05'
  | 'p10'
  | 'p50'
  | 'p100'
  | 'temperature'
  | 'humidity';

/**
 * Bảng trạng thái DCP (Data Collection Point) — URS slide 26: liệt kê MỌI điểm đo với
 * Tên / Thời điểm / Giá trị / Đơn vị / Mô tả + ô tìm tên. Mỗi "điểm đo" = 1 chỉ số của 1 máy
 * (device × metric) → đúng nghĩa data collection point. Lấy latest tức thời (poll 10s).
 */
export function DcpTablePage() {
  const { t, locale } = useI18n();
  const [q, setQ] = useState('');

  const { data: devices = [] } = useGetDevicesQuery();
  const { data: latest = [] } = useGetGwParticleLatestQuery(undefined, {
    pollingInterval: 10_000,
  });

  const metrics: { key: MetricKey; label: string; unit: string; dec: boolean }[] =
    useMemo(
      () => [
        { key: 'p03', label: '0.3 µm', unit: t('overview.particlesPerM3'), dec: false },
        { key: 'p05', label: '0.5 µm', unit: t('overview.particlesPerM3'), dec: false },
        { key: 'p10', label: '1.0 µm', unit: t('overview.particlesPerM3'), dec: false },
        { key: 'p50', label: '5.0 µm', unit: t('overview.particlesPerM3'), dec: false },
        { key: 'p100', label: '10 µm', unit: t('overview.particlesPerM3'), dec: false },
        { key: 'temperature', label: t('common.temperature'), unit: '°C', dec: true },
        { key: 'humidity', label: t('common.humidity'), unit: '%', dec: true },
      ],
      [t],
    );

  const rows = useMemo(() => {
    const map = new Map<string, ParticleLatest>();
    latest.forEach((l) => map.set(l.deviceId, l));
    const now = Date.now();
    return devices.flatMap((d) => {
      const l = map.get(d.id);
      if (!l) return [];
      const desc = [d.room, d.position].filter(Boolean).join(' · ') || '—';
      const stale = now - new Date(l.time).getTime() > ONLINE_MS;
      const time = new Date(l.time).toLocaleString(LOCALE_BCP47[locale]);
      return metrics.flatMap((m) => {
        const v = l[m.key];
        if (v == null) return [];
        return [
          {
            id: `${d.id}:${m.key}`,
            name: `${d.name} · ${m.label}`,
            time,
            stale,
            value: m.dec ? fmtDec(v) : fmt(v),
            unit: m.unit,
            desc,
          },
        ];
      });
    });
  }, [devices, latest, metrics, locale]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(s));
  }, [rows, q]);

  return (
    <div className="flex h-full flex-col gap-3 p-3 sm:p-4">
      {/* Ô tìm tên điểm đo (URS: "Find name") + đếm */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('dcp.search')}
            className="w-full rounded-lg border border-edge bg-panel2/40 py-2 pl-8 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent/50"
          />
        </div>
        <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
          {t('dcp.count', { count: filtered.length })}
        </span>
      </div>

      <div className="glass-panel min-h-0 flex-1 overflow-auto rounded-xl">
        {rows.length === 0 ? (
          <EmptyState title={t('dcp.empty')} />
        ) : filtered.length === 0 ? (
          <EmptyState title={t('dcp.noMatch')} />
        ) : (
          <table className="data-table w-full text-sm">
            <thead className="sticky top-0 z-10 bg-panel2/80 backdrop-blur">
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-2 font-medium">{t('dcp.colName')}</th>
                <th className="px-3 py-2 font-medium">{t('dcp.colTime')}</th>
                <th className="px-3 py-2 text-right font-medium">
                  {t('dcp.colValue')}
                </th>
                <th className="px-3 py-2 font-medium">{t('dcp.colUnit')}</th>
                <th className="px-3 py-2 font-medium">{t('dcp.colDesc')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {filtered.map((r) => (
                <tr key={r.id} className={r.stale ? 'opacity-60' : undefined}>
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                    {r.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {r.time}
                    {r.stale && (
                      <span className="ml-1.5 text-[10px] text-warn">
                        ({t('dcp.offline')})
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums font-semibold text-foreground">
                    {r.value}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {r.unit}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
