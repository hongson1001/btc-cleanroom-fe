'use client';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  Cpu,
  Wind,
  Thermometer,
  LayoutDashboard,
  Map as MapIcon,
  History as HistoryIcon,
  Bell,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { MotionButton } from '@/components/common/MotionButton';
import { useAuth } from '@/features/auth/useAuth';
import { useSocketEvent } from '@/lib/socket';
import { makeLeveler, isOnline, type Level } from '@/lib/thresholds';
import { useT } from '@/i18n/I18nProvider';
import {
  useGetGatewaysQuery,
  useGetGatewayDevicesQuery,
  useRemoveGatewayDeviceMutation,
  useGetGatewayThresholdsQuery,
} from './store/gatewayApi';
import { useGatewayParticle } from './hooks/useGatewayReadings';
import { AddDeviceDialog } from './components/AddDeviceDialog';
import { GatewayParticleBoard } from './components/panels/GatewayParticleBoard';
import { GatewayPressurePanel } from './components/panels/GatewayPressurePanel';
import { GatewayThPanel } from './components/panels/GatewayThPanel';
import { GatewayFloorPlanSection } from './components/panels/GatewayFloorPlanSection';
import { HeaderPortal } from '@/components/common/HeaderPortal';
import { GatewayCategoryTabs } from './components/panels/GatewayCategoryTabs';
import {
  GatewayWorkspaceNav,
  type WsCategory,
} from './components/panels/GatewayWorkspaceNav';
import GatewaySensorHistory from './components/sections/GatewaySensorHistory';
import { GatewayAlarmsPanel } from './components/sections/GatewayAlarmsPanel';
import GatewayThresholdsPanel from './components/sections/GatewayThresholdsPanel';
import type { Gateway, GatewayStateEvent } from './types';

// Map loại → KHOÁ dịch (dịch tại chỗ render, không gọi t() ở phạm vi module).
const TYPE_LABEL: Record<string, string> = {
  particle_counter: 'gateway.typeParticle',
  pressure_sensor: 'common.pressure',
  th_sensor: 'gateway.typeTh',
};

/** Mức cảnh báo sống của 1 loại (chấm màu trên menu). */
type CatSev = 'warn' | 'danger' | null;

/** Các tab con (tầng 2) — nhãn + icon dùng chung cho mọi loại. */
type SubKey = 'overview' | 'floorplan' | 'history' | 'alarms' | 'thresholds';
const SUB: Record<SubKey, { labelKey: string; icon: LucideIcon }> = {
  overview: { labelKey: 'common.overview', icon: LayoutDashboard },
  floorplan: { labelKey: 'gateway.floorplan', icon: MapIcon },
  history: { labelKey: 'common.history', icon: HistoryIcon },
  alarms: { labelKey: 'common.alert', icon: Bell },
  thresholds: { labelKey: 'common.threshold', icon: SlidersHorizontal },
};

/**
 * WORKSPACE dashboard của 1 GATEWAY (Lớp 3): header gateway luôn hiển thị (tên/serial/Nguồn)
 * + thanh điều hướng con (Đếm hạt: Tổng quan / Sơ đồ / Lịch sử / Cảnh báo / Ngưỡng; và
 * Nhiệt độ-Độ ẩm & Chênh áp) — mọi mục LỌC theo thiết bị của gateway này. Nút "Thoát" về màn
 * quản lý 3 mục (/system/org). Nút Nguồn (gateway.control): TẮT → thông số về "—" + "mất kết nối".
 */
export default function GatewayDashboardPage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const { has } = useAuth();
  const canManage = has('device.manage');
  // Mỗi LOẠI thiết bị trong workspace ẩn/hiện theo quyền XEM tương ứng (phân quyền đầy đủ) — không
  // chỉ theo việc gateway có thiết bị loại đó.
  const canViewParticle = has('particle.view');
  const canViewPressure = has('pressure.view');
  const canViewTh = has('th.view');
  const canViewClimate = canViewPressure || canViewTh;
  // Tab con DÙNG CHUNG (Cảnh báo/Ngưỡng) gate theo quyền RIÊNG, KHÔNG chỉ theo quyền xem loại:
  // nội dung các panel này đã fail-closed, nhưng nếu không lọc thì NÚT/TAB vẫn lộ cho tài khoản
  // view-only (rò affordance). Lọc ngay ở builder subs bên dưới để ẩn cả tab.
  const canViewAlert = has('alert.view');
  const canEditThreshold = has('settings.manage');

  const { data: gateways = [] } = useGetGatewaysQuery();
  const gw = gateways.find((g) => g.id === id);

  const { data: devices = [] } = useGetGatewayDevicesQuery(id, { skip: !id });

  // Trạng thái BẬT/TẮT giám sát của gateway — dùng để lọc/hiển thị dữ liệu (đã bỏ nút Nguồn
  // + thẻ header, chỉ theo dõi giá trị thật từ gateway + socket, không có UI đổi ở trang này).
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (gw) setEnabled(gw.enabled);
  }, [gw?.enabled]);

  useSocketEvent<GatewayStateEvent>('device:state', (s) => {
    if (s?.kind === 'gateway' && s.id === id) setEnabled(s.enabled);
  });

  const [removeDevice] = useRemoveGatewayDeviceMutation();
  const [addOpen, setAddOpen] = useState(false);
  // Vị trí "x,y" % khi thêm máy TỪ sơ đồ (bấm vào 1 chỗ); null = thêm thường (không đặt vị trí).
  const [addPos, setAddPos] = useState<string | null>(null);
  const openAdd = (pos: string | null = null) => {
    setAddPos(pos);
    setAddOpen(true);
  };
  const visible = useMemo(() => devices.filter((d) => !d.hidden), [devices]);
  const particle = visible.filter((d) => d.type === 'particle_counter');
  const pressure = visible.filter((d) => d.type === 'pressure_sensor');
  const th = visible.filter((d) => d.type === 'th_sensor');

  // Dữ liệu đếm hạt gọi Ở ĐÂY (trang luôn mounted khi còn ở gateway) rồi truyền xuống tab Tổng quan.
  // → xu hướng CHẠY NỀN liên tục, đổi tab qua lại KHÔNG mất chu trình, quay về là có sẵn.
  const particleIds = useMemo(() => particle.map((d) => d.id), [particle]);
  const particleData = useGatewayParticle(particleIds, enabled);
  // Màu đếm hạt KHỚP thẻ/donut Dashboard 1K: ngưỡng KHU VỰC (makeLeveler) + BỎ máy đã offline.
  const { data: thMap } = useGetGatewayThresholdsQuery(id, { skip: !id });
  const lvl = useMemo(() => makeLeveler(thMap), [thMap]);
  const particleSev = useMemo<CatSev>(() => {
    const now = Date.now();
    let w: CatSev = null;
    for (const d of particle) {
      const r = particleData.latestById[d.id];
      if (!r || !isOnline(r.time, now)) continue; // chưa / hết gửi số liệu → không tính
      const ls: Level[] = [
        lvl.level('p05', r.p05),
        lvl.level('p50', r.p50),
        lvl.rangeLevel('temperature', r.temperature),
        lvl.rangeLevel('humidity', r.humidity),
      ];
      if (ls.includes('danger')) return 'danger';
      if (ls.includes('warn')) w = 'warn';
    }
    return w;
  }, [particle, particleData.latestById, lvl]);

  // MENU 2 TẦNG: tầng 1 = loại thiết bị thực có; mỗi loại có bộ tab riêng (tầng 2),
  // mở đầu luôn là "Tổng quan" (dashboard của chính loại đó). Cảnh báo/Ngưỡng/Lịch sử
  // hiện dùng chung, lọc theo thiết bị của loại đang chọn.
  const categories = useMemo<WsCategory[]>(() => {
    // Quyền RIÊNG cho tab con dùng chung — undefined = luôn hiện (overview/floorplan/history
    // đã phủ bởi quyền xem loại ở cấp category). false = ẩn tab (thiếu quyền).
    const subPerm: Partial<Record<SubKey, boolean>> = {
      alarms: canViewAlert,
      thresholds: canEditThreshold,
    };
    const mk = (keys: SubKey[]) =>
      keys
        .filter((k) => subPerm[k] !== false)
        .map((k) => ({
          key: k,
          label: t(SUB[k].labelKey),
          icon: SUB[k].icon,
        }));
    const out: WsCategory[] = [];
    if (particle.length && canViewParticle)
      out.push({
        key: 'particle',
        label: t('gateway.typeParticle'),
        icon: Wind,
        sev: particleSev,
        subs: mk(['overview', 'floorplan', 'history', 'alarms', 'thresholds']),
      });
    // GỘP Chênh áp + Nhiệt-Ẩm thành 1 loại "Nhiệt độ-Độ ẩm & Chênh áp" (khách chốt).
    if ((pressure.length || th.length) && canViewClimate)
      out.push({
        key: 'climate',
        label: t('gateway.typeClimate'),
        icon: Thermometer,
        sev: null,
        subs: mk(['overview', 'history', 'alarms', 'thresholds']),
      });
    return out;
  }, [
    particle.length,
    pressure.length,
    th.length,
    particleSev,
    canViewParticle,
    canViewClimate,
    canViewAlert,
    canEditThreshold,
    t,
  ]);

  // Loại/tab đang chọn — tự chốt về hợp lệ khi danh sách thiết bị đổi (mặc định Đếm hạt › Tổng quan).
  const [cat, setCat] = useState('particle');
  const [sub, setSub] = useState<string>('overview');
  const activeCat = categories.some((c) => c.key === cat)
    ? cat
    : (categories[0]?.key ?? '');
  const activeCatDef = categories.find((c) => c.key === activeCat);
  const activeSub = activeCatDef?.subs.some((s) => s.key === sub)
    ? sub
    : (activeCatDef?.subs[0]?.key ?? 'overview');
  useEffect(() => {
    if (cat !== activeCat) setCat(activeCat);
  }, [activeCat, cat]);
  useEffect(() => {
    if (sub !== activeSub) setSub(activeSub);
  }, [activeSub, sub]);
  const onCat = (k: string) => {
    setCat(k);
    setSub(categories.find((c) => c.key === k)?.subs[0]?.key ?? 'overview');
  };

  const onRemove = async (deviceId: string, name: string) => {
    if (!window.confirm(t('gateway.removeConfirm', { name }))) return;
    try {
      await removeDevice({ gatewayId: id, deviceId }).unwrap();
      toast.success(t('gateway.removeDeviceOk'));
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('gateway.removeDeviceFail'));
    }
  };

  // Nội dung theo (loại, tab con). Loại chưa có thiết bị nào → danh sách + nút thêm.
  const renderSection = (g: Gateway) => {
    if (!activeCatDef) {
      return (
        <OverviewSection
          devices={visible}
          canManage={canManage}
          onAdd={() => openAdd()}
          onRemove={onRemove}
        />
      );
    }
    const key = activeCat;
    const s = activeSub;
    const catDevices = key === 'particle' ? particle : [...pressure, ...th];

    // Tab RIÊNG theo loại (dashboard của chính loại đó).
    if (key === 'particle' && s === 'overview')
      return (
        <GatewayParticleBoard
          gatewayId={id}
          devices={particle}
          particleData={particleData}
          canManage={canManage}
          onRemove={onRemove}
          onAdd={() => openAdd()}
        />
      );
    // Nhiệt độ-Độ ẩm & Chênh áp: overview gộp 2 panel (loại nào có thiết bị thì hiện).
    if (key === 'climate' && s === 'overview')
      return (
        <div className="space-y-4">
          {pressure.length > 0 && (
            <GatewayPressurePanel
              gatewayId={id}
              devices={pressure}
              enabled={enabled}
            />
          )}
          {th.length > 0 && <GatewayThPanel devices={th} enabled={enabled} />}
        </div>
      );

    // Tab DÙNG CHUNG — lọc theo thiết bị của loại đang chọn.
    if (s === 'floorplan')
      return (
        <GatewayFloorPlanSection
          gatewayId={id}
          devices={catDevices}
          canManage={canManage}
          onAddAt={(pos) => openAdd(pos)}
        />
      );
    if (s === 'history')
      return (
        <GatewaySensorHistory
          particle={key === 'particle' ? particle : []}
          pressure={key === 'climate' && canViewPressure ? pressure : []}
          th={key === 'climate' && canViewTh ? th : []}
        />
      );
    if (s === 'alarms')
      return <GatewayAlarmsPanel gateway={g} devices={catDevices} />;
    if (s === 'thresholds') return <GatewayThresholdsPanel gateway={g} />;
    return null;
  };

  return (
    // KHUNG KIOSK: nút thêm + menu LOẠI ĐỨNG YÊN (shrink-0), NỘI DUNG TAB chiếm hết chiều cao còn lại
    // → tab nào đã "fill 1 màn" (Đếm hạt/HVAC) thì khít không cuộn; tab dài vẫn cuộn TRONG vùng nội
    // dung (không đẩy vỡ khung). overflow-hidden ở ngoài chặn cuộn cả trang.
    <div className="flex h-full flex-col gap-4 overflow-hidden p-3 sm:p-5 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
      {/* ĐÃ BỎ thẻ header gateway + nút "Thêm thiết bị" ở góc phải (khách chốt) — thêm thiết bị
          giờ nằm TRONG bộ chọn tên thiết bị (dropdown AHU / danh sách máy) để bớt 1 hàng. */}

      {/* Bộ chọn LOẠI (tầng 1) GẮN LÊN GIỮA HEADER app — không chiếm chiều cao của trang. */}
      {gw && (
        <HeaderPortal>
          <GatewayCategoryTabs
            categories={categories}
            activeCat={activeCat}
            onCat={onCat}
          />
        </HeaderPortal>
      )}

      {/* MENU tab con của loại đang chọn. ẨN khi loại đó chỉ có 1 tab (vd HVAC) → vào thẳng nội dung. */}
      {gw && (activeCatDef?.subs.length ?? 0) > 1 && (
        <div className="shrink-0">
          <GatewayWorkspaceNav
            categories={categories}
            activeCat={activeCat}
            activeSub={activeSub}
            onSub={setSub}
          />
        </div>
      )}

      {/* NỘI DUNG TAB ĐANG CHỌN — vùng cuộn dự phòng, chiếm hết chiều cao còn lại */}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        {gw && renderSection(gw)}
      </div>

      {gw && (
        <AddDeviceDialog
          open={addOpen}
          onOpenChange={(v) => {
            setAddOpen(v);
            if (!v) setAddPos(null);
          }}
          gateway={gw}
          initialPosition={addPos}
        />
      )}
    </div>
  );
}

/** Tổng quan: danh sách thiết bị của gateway + quản lý (admin gỡ thiết bị). */
function OverviewSection({
  devices,
  canManage,
  onAdd,
  onRemove,
}: {
  devices: {
    id: string;
    name: string;
    type: string;
    serialSensor: string | null;
  }[];
  canManage: boolean;
  onAdd: () => void;
  onRemove: (deviceId: string, name: string) => void;
}) {
  const t = useT();
  if (devices.length === 0) {
    return (
      <Panel>
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Cpu className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t('gateway.noDevices')}</p>
          {canManage && (
            <MotionButton size="sm" onClick={onAdd} className="gap-1">
              <Plus className="h-3.5 w-3.5" />
              {t('gateway.addDevice')}
            </MotionButton>
          )}
        </div>
      </Panel>
    );
  }

  return (
    <Panel title={t('gateway.devicesTitle', { count: devices.length })}>
      <div className="space-y-1.5">
        {devices.map((d) => (
          <div
            key={d.id}
            className="flex items-center gap-2 rounded-lg border border-edge bg-bg/30 px-3 py-2 text-xs"
          >
            <span className="min-w-0 flex-1 truncate text-foreground">
              {d.name}
            </span>
            <span className="shrink-0 text-muted-foreground">
              {TYPE_LABEL[d.type] ? t(TYPE_LABEL[d.type]) : d.type}
            </span>
            <code className="shrink-0 font-mono text-[10px] text-muted-foreground">
              {d.serialSensor ?? '—'}
            </code>
            {canManage && (
              <button
                title={t('gateway.removeDevice')}
                onClick={() => onRemove(d.id, d.name)}
                className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
