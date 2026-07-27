import type { OrgScope } from '@/store/uiSlice';
import type { OrgFactory } from './types';

/**
 * Tra NGƯỢC đường dẫn factory/branch/zone từ scope hiện tại (cho bộ chọn đổ tầng).
 * Scope chỉ lưu cấp sâu nhất (type+id) → cần tìm cha để đổ select Công ty/Chi nhánh/Khu vực.
 */
export function resolveScopePath(
  tree: OrgFactory[],
  scope: OrgScope,
): {
  factoryId: string | null;
  branchId: string | null;
  zoneId: string | null;
} {
  const empty = { factoryId: null, branchId: null, zoneId: null };
  if (scope.type === 'all' || !scope.id) return empty;
  for (const f of tree) {
    if (scope.type === 'factory' && f.id === scope.id)
      return { factoryId: f.id, branchId: null, zoneId: null };
    for (const b of f.branches) {
      if (scope.type === 'branch' && b.id === scope.id)
        return { factoryId: f.id, branchId: b.id, zoneId: null };
      for (const z of b.zones) {
        if (scope.type === 'zone' && z.id === scope.id)
          return { factoryId: f.id, branchId: b.id, zoneId: z.id };
      }
    }
  }
  return empty;
}

/**
 * Tập zone-id NẰM TRONG phạm vi (để lọc thiết bị theo zoneId).
 * Trả null = "tất cả" (không lọc). Node không tồn tại (vd vừa xoá) → null (về tất cả).
 */
export function scopeZoneIds(
  tree: OrgFactory[],
  scope: OrgScope,
): Set<string> | null {
  if (scope.type === 'all' || !scope.id) return null;
  const ids = new Set<string>();
  let found = false;
  for (const f of tree) {
    const fHit = scope.type === 'factory' && f.id === scope.id;
    if (fHit) found = true;
    for (const b of f.branches) {
      const bHit = scope.type === 'branch' && b.id === scope.id;
      if (bHit) found = true;
      for (const z of b.zones) {
        if (scope.type === 'zone' && z.id === scope.id) {
          found = true;
          ids.add(z.id);
        } else if (fHit || bHit) {
          ids.add(z.id);
        }
      }
    }
  }
  return found ? ids : null;
}

/** Nhãn phạm vi để hiển thị (Nhà máy › Chi nhánh › Khu vực). */
export function scopeLabel(tree: OrgFactory[], scope: OrgScope): string {
  if (scope.type === 'all' || !scope.id) return 'Tất cả nhà máy';
  for (const f of tree) {
    if (scope.type === 'factory' && f.id === scope.id) return f.name;
    for (const b of f.branches) {
      if (scope.type === 'branch' && b.id === scope.id)
        return `${f.name} › ${b.name}`;
      for (const z of b.zones) {
        if (scope.type === 'zone' && z.id === scope.id)
          return `${f.name} › ${b.name} › ${z.name}`;
      }
    }
  }
  return 'Tất cả nhà máy';
}
