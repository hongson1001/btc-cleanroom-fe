import type { OrgFactory } from './types';

/** 1 lựa chọn khu vực với nhãn đầy đủ "Nhà máy / Chi nhánh / Khu vực". */
export interface ZoneOption {
  id: string;
  label: string;
}

/** Làm phẳng cây tổ chức thành danh sách khu vực (để chọn gán thiết bị). */
export function flattenZones(tree: OrgFactory[]): ZoneOption[] {
  const out: ZoneOption[] = [];
  for (const f of tree) {
    for (const b of f.branches) {
      for (const z of b.zones) {
        out.push({ id: z.id, label: `${f.name} / ${b.name} / ${z.name}` });
      }
    }
  }
  return out;
}

/** Map zoneId → nhãn đầy đủ (để hiển thị khu vực của thiết bị). */
export function zoneLabelMap(tree: OrgFactory[]): Record<string, string> {
  const m: Record<string, string> = {};
  for (const o of flattenZones(tree)) m[o.id] = o.label;
  return m;
}

/** Thông tin dự án ĐẦY ĐỦ của 1 khu vực (nhà máy/chi nhánh/khu vực + chi tiết). */
export interface ZoneInfo {
  factoryName: string;
  factoryAddress: string | null;
  branchName: string;
  branchAddress: string | null;
  zoneName: string;
  code: string | null;
  room: string | null;
  isoClass: string | null;
}

/** Map zoneId → thông tin dự án đầy đủ (để hiển thị "phòng sạch này của khu nào / công ty nào"). */
export function zoneInfoMap(tree: OrgFactory[]): Record<string, ZoneInfo> {
  const m: Record<string, ZoneInfo> = {};
  for (const f of tree) {
    for (const b of f.branches) {
      for (const z of b.zones) {
        m[z.id] = {
          factoryName: f.name,
          factoryAddress: f.address,
          branchName: b.name,
          branchAddress: b.address,
          zoneName: z.name,
          code: z.code,
          room: z.room,
          isoClass: z.isoClass,
        };
      }
    }
  }
  return m;
}

/** Danh sách nhà máy (để chọn cha cho chi nhánh). */
export function factoryOptions(tree: OrgFactory[]): ZoneOption[] {
  return tree.map((f) => ({ id: f.id, label: f.name }));
}

/** Làm phẳng chi nhánh thành "Nhà máy / Chi nhánh" (để chọn cha cho khu vực). */
export function flattenBranches(tree: OrgFactory[]): ZoneOption[] {
  const out: ZoneOption[] = [];
  for (const f of tree) {
    for (const b of f.branches) {
      out.push({ id: b.id, label: `${f.name} / ${b.name}` });
    }
  }
  return out;
}
