/** Cây cơ cấu tổ chức: Nhà máy → Chi nhánh → Khu vực. */

export interface OrgZoneDevice {
  id: string;
  name: string;
  type: string;
}

export interface OrgZone {
  id: string;
  branchId: string;
  name: string;
  /** Mã khu vực THẬT (gateway-centric) — thay cho phòng/class trong UI. */
  code: string | null;
  room: string | null;
  isoClass: string | null;
  deviceCount: number;
  devices: OrgZoneDevice[];
}

export interface OrgBranch {
  id: string;
  factoryId: string;
  name: string;
  address: string | null;
  zones: OrgZone[];
}

export interface OrgFactory {
  id: string;
  name: string;
  address: string | null;
  branches: OrgBranch[];
}

export type OrgLevel = 'factory' | 'branch' | 'zone';

/** Dữ liệu tối thiểu để sửa 1 nút bất kỳ trong cây. */
export interface OrgEditing {
  id: string;
  name: string;
  address?: string | null;
  /** Mã khu vực (gateway-centric). */
  code?: string | null;
  room?: string | null;
  isoClass?: string | null;
  /** Cấp cha hiện tại (factoryId cho chi nhánh, branchId cho khu vực) — cho phép chuyển cha khi sửa. */
  parentId?: string | null;
}
