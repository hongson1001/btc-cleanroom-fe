'use client';
import {
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  Wind,
  Gauge,
  Thermometer,
  Cpu,
  Save,
  Plus,
  Image as ImageIcon,
  X,
  Map as MapIcon,
} from 'lucide-react';
import { Panel } from '@/components/common/Panel';
import { MotionButton } from '@/components/common/MotionButton';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { useAppSelector } from '@/store/hooks';
import { useParticleAverages } from '@/features/particle/hooks/useParticleAverages';
import type { AverageReading } from '@/features/particle/types';
import { S_DOT, sensorState } from '@/features/layout/floor3d';
import { gridLayout } from '@/features/layout/cleanroomLayout';
import {
  useUpdateGatewayDeviceMutation,
  useGetGatewayFloorPlanQuery,
  useSetGatewayFloorPlanMutation,
} from '../../store/gatewayApi';
import type { GatewayDevice } from '../../types';

/** Đọc ảnh + thu nhỏ (max chiều rộng) → data URL JPEG, để base64 không quá nặng. */
function fileToDataUrl(
  file: File,
  maxW = 1600,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxW / img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Không tạo được canvas'));
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Không đọc được ảnh'));
    };
    img.src = url;
  });
}

interface Pt {
  x: number;
  y: number;
  /** true = toạ độ tạm (máy chưa được đặt vị trí) — viền nét đứt. */
  placed: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Parse "x,y" (%) → toạ độ hợp lệ hoặc null. */
function parsePos(s: string | null): { x: number; y: number } | null {
  if (!s) return null;
  const m = s.split(',');
  if (m.length !== 2) return null;
  const x = Number(m[0]);
  const y = Number(m[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: clamp(x, 0, 100), y: clamp(y, 0, 100) };
}

const TYPE_META: Record<string, { icon: typeof Wind; color: string }> = {
  particle_counter: { icon: Wind, color: 'text-cyan-300' },
  pressure_sensor: { icon: Gauge, color: 'text-emerald-300' },
  th_sensor: { icon: Thermometer, color: 'text-orange-300' },
};

/**
 * Sơ đồ khu vực: đặt thiết bị của gateway lên mặt bằng (kéo-thả → lưu toạ độ "x,y"%).
 * - Admin (canManage): kéo chip để định vị, bấm "Lưu sơ đồ" để ghi (PATCH device position).
 * - Người xem: chỉ thấy vị trí, không kéo được.
 * Máy chưa đặt vị trí → xếp tạm theo lưới, viền nét đứt cho tới khi lưu.
 */
export function GatewayFloorPlan({
  gatewayId,
  devices,
  canManage,
  onAddAt,
  toolbar,
}: {
  gatewayId: string;
  devices: GatewayDevice[];
  canManage: boolean;
  /** Bấm vào chỗ trống trên sơ đồ → thêm thiết bị tại toạ độ "x,y" %. */
  onAddAt?: (pos: string) => void;
  /** Nút chuyển "Xem 3D ↔ Sửa" (chèn vào đầu thanh action). */
  toolbar?: ReactNode;
}) {
  const t = useT();
  const boxRef = useRef<HTMLDivElement>(null);
  const dragId = useRef<string | null>(null);
  const justDragged = useRef(false);
  const [pos, setPos] = useState<Record<string, Pt>>({});
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [save, { isLoading: saving }] = useUpdateGatewayDeviceMutation();

  // Realtime cho MÀU + điều hướng: máy hạt (TB). Chỉ chạy khi tab Sơ đồ mở.
  const router = useRouter();
  useParticleAverages();
  const averages = useAppSelector((s) => s.particle.averages);
  const avgById = useMemo(() => {
    const m: Record<string, AverageReading> = {};
    for (const a of averages) m[a.deviceId] = a;
    return m;
  }, [averages]);

  const dotClass = (d: GatewayDevice): string => {
    if (d.type === 'particle_counter') return S_DOT[sensorState(avgById[d.id])];
    return 'bg-slate-500';
  };

  // Bấm chip (không phải vừa kéo) → vào trang lịch sử của máy hạt.
  const onChipClick = (d: GatewayDevice) => {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    if (d.type === 'particle_counter') {
      router.push(`/history?device=${encodeURIComponent(d.id)}`);
    }
  };

  // Ảnh nền sơ đồ (bản vẽ mặt bằng) — tải riêng, không kèm trong list gateway.
  const fileRef = useRef<HTMLInputElement>(null);
  const { data: fp } = useGetGatewayFloorPlanQuery(gatewayId);
  const [setFloorPlan, { isLoading: bgSaving }] =
    useSetGatewayFloorPlanMutation();
  const image = fp?.image ?? null;

  const devKey = useMemo(
    () => devices.map((d) => `${d.id}:${d.position ?? ''}`).join('|'),
    [devices],
  );

  // Đồng bộ vị trí từ server (reset khi danh sách/vị trí đổi). Máy CHƯA đặt → xếp LƯỚI ĐỀU
  // (gridLayout — giống mẫu /so-do & bản Xem 3D) rồi để nét đứt cho tới khi lưu.
  useEffect(() => {
    const next: Record<string, Pt> = {};
    const unplaced: string[] = [];
    devices.forEach((d) => {
      const p = parsePos(d.position);
      if (p) next[d.id] = { ...p, placed: true };
      else unplaced.push(d.id);
    });
    for (const g of gridLayout(unplaced))
      next[g.id] = { x: g.x, y: g.y, placed: false };
    setPos(next);
    setDirty(new Set());
  }, [devKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const moveTo = (id: string, clientX: number, clientY: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    justDragged.current = true; // đánh dấu đã kéo → bỏ qua click "thêm" ngay sau đó
    const x = +clamp(
      ((clientX - rect.left) / rect.width) * 100,
      0,
      100,
    ).toFixed(1);
    const y = +clamp(
      ((clientY - rect.top) / rect.height) * 100,
      0,
      100,
    ).toFixed(1);
    setPos((p) => ({ ...p, [id]: { x, y, placed: true } }));
    setDirty((d) => new Set(d).add(id));
  };

  // Bấm vào CHỖ TRỐNG (không phải chip) → thêm thiết bị tại đúng toạ độ đó.
  const onBoxClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!canManage || !onAddAt) return;
    if (justDragged.current) {
      justDragged.current = false;
      return; // vừa kéo chip xong → không tính là thêm
    }
    if (e.target !== e.currentTarget) return; // bấm trúng chip → bỏ qua
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = +clamp(
      ((e.clientX - rect.left) / rect.width) * 100,
      0,
      100,
    ).toFixed(1);
    const y = +clamp(
      ((e.clientY - rect.top) / rect.height) * 100,
      0,
      100,
    ).toFixed(1);
    onAddAt(`${x},${y}`);
  };

  // Chọn ảnh mặt bằng → thu nhỏ → lưu làm nền sơ đồ.
  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // cho phép chọn lại cùng ảnh
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      await setFloorPlan({ gatewayId, image: dataUrl }).unwrap();
      toast.success(t('panels.floor.bgSet'));
    } catch (err: any) {
      toast.error(err?.data?.message ?? t('panels.floor.bgSetFail'));
    }
  };
  const onClearBg = async () => {
    try {
      await setFloorPlan({ gatewayId, image: null }).unwrap();
      toast.success(t('panels.floor.bgRemoved'));
    } catch {
      toast.error(t('panels.floor.bgRemoveFail'));
    }
  };

  const onSave = async () => {
    const ids = [...dirty];
    if (ids.length === 0) return;
    try {
      for (const id of ids) {
        const p = pos[id];
        await save({
          gatewayId,
          deviceId: id,
          body: { position: `${p.x},${p.y}` },
        }).unwrap();
      }
      toast.success(t('panels.floor.savedPositions', { count: ids.length }));
      setDirty(new Set());
    } catch (e: any) {
      toast.error(e?.data?.message ?? t('panels.floor.saveFail'));
    }
  };

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <MapIcon className="h-4 w-4 text-accent" />
          {t('panels.floor.title')}
          <span className="text-[11px] font-normal text-muted-foreground">
            {canManage
              ? onAddAt
                ? t('panels.floor.hintAdd')
                : t('panels.floor.hintDrag')
              : t('panels.floor.viewOnly')}
          </span>
        </span>
      }
      action={
        canManage && (
          <div className="flex flex-wrap items-center gap-2">
            {toolbar}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickFile}
            />
            <MotionButton
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={bgSaving}
              className="gap-1"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {bgSaving
                ? t('common.loading')
                : image
                  ? t('panels.floor.changeBg')
                  : t('panels.floor.setBg')}
            </MotionButton>
            {image && (
              <MotionButton
                variant="ghost"
                size="sm"
                onClick={onClearBg}
                disabled={bgSaving}
                className="gap-1 text-muted-foreground hover:text-danger"
              >
                <X className="h-3.5 w-3.5" />
                {t('panels.floor.removeBg')}
              </MotionButton>
            )}
            <MotionButton
              size="sm"
              onClick={onSave}
              disabled={saving || dirty.size === 0}
              className="gap-1"
            >
              <Save className="h-3.5 w-3.5" />
              {saving
                ? t('common.saving')
                : `${t('panels.floor.savePlan')}${dirty.size ? ` (${dirty.size})` : ''}`}
            </MotionButton>
          </div>
        )
      }
    >
      <div
        ref={boxRef}
        onClick={onBoxClick}
        onPointerMove={(e) => {
          if (dragId.current) moveTo(dragId.current, e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragId.current = null;
        }}
        onPointerLeave={() => {
          dragId.current = null;
        }}
        className={cn(
          'relative h-72 w-full overflow-hidden rounded-lg border border-edge sm:h-96',
          image
            ? 'bg-bg'
            : 'bg-[linear-gradient(rgba(56,189,248,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.06)_1px,transparent_1px)] bg-[size:32px_32px]',
          canManage && onAddAt && 'cursor-copy',
        )}
        style={{
          touchAction: 'none',
          ...(image
            ? {
                backgroundImage: `url(${image})`,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
              }
            : {}),
        }}
      >
        {/* Gợi ý khi chưa có máy nào trên sơ đồ */}
        {devices.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-4 text-center text-xs text-muted-foreground">
            <Plus className="h-6 w-6 text-muted-foreground" />
            {canManage && onAddAt
              ? t('panels.floor.emptyAddHint')
              : t('panels.floor.emptyNoDevice')}
          </div>
        )}
        {devices.map((d) => {
          const p = pos[d.id];
          if (!p) return null;
          const meta = TYPE_META[d.type] ?? {
            icon: Cpu,
            color: 'text-muted-foreground',
          };
          const Icon = meta.icon;
          return (
            <div
              key={d.id}
              onPointerDown={(e) => {
                if (!canManage) return;
                e.preventDefault();
                dragId.current = d.id;
              }}
              onClick={() => onChipClick(d)}
              title={t('panels.floor.chipTitle', { name: d.name })}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className={cn(
                'absolute flex -translate-x-1/2 -translate-y-1/2 select-none items-center gap-1 rounded-lg border bg-panel/90 px-2 py-1 shadow-glow transition-transform hover:z-10 hover:scale-110',
                canManage
                  ? 'cursor-grab active:cursor-grabbing'
                  : 'cursor-pointer',
                p.placed
                  ? 'border-accent/40'
                  : 'border-dashed border-edge',
              )}
            >
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full', dotClass(d))}
              />
              <Icon className={cn('h-3.5 w-3.5 shrink-0', meta.color)} />
              <span className="max-w-[7rem] truncate text-[11px] text-foreground">
                {d.name}
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
