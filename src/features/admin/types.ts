export interface Role {
  id: number;
  code: string;
  name: string;
  description: string | null;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Kiểu phạm vi: node tổ chức, 'device' = theo thiết bị (marker). */
export type ScopeType = 'factory' | 'branch' | 'zone' | 'device';

export interface AdminUser {
  id: number;
  username: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: { id: number; code: string; name: string } | null;
  scopeType: ScopeType | null;
  scopeId: string | null;
  /** Phạm vi tới từng thiết bị (user_devices). Rỗng = theo scope node/toàn quyền. */
  deviceIds: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 1 nhóm thiết bị gán được (gom theo gateway) cho bộ chọn phạm vi theo thiết bị. */
export interface AssignableDeviceGroup {
  gatewaySerial: string | null;
  gatewayId: string | null;
  gatewayName: string;
  devices: { id: string; name: string; type: string }[];
}

export interface PermissionDef {
  key: string;
  label: string;
}
export interface PermissionModule {
  key: string;
  label: string;
  permissions: PermissionDef[];
}

export interface CreateUserBody {
  username: string;
  password: string;
  fullName?: string;
  email?: string;
  phone?: string;
  roleId?: number;
  scopeType?: ScopeType | null;
  scopeId?: string | null;
  /** Phạm vi tới từng thiết bị (ghi đè scope node khi có phần tử). */
  deviceIds?: string[];
}
export interface UpdateUserBody {
  fullName?: string;
  email?: string;
  phone?: string;
  roleId?: number;
  scopeType?: ScopeType | null;
  scopeId?: string | null;
  /** Mảng có phần tử = theo thiết bị; rỗng = gỡ; bỏ trống = giữ nguyên. */
  deviceIds?: string[];
}
export interface CreateRoleBody {
  code: string;
  name: string;
  description?: string;
  permissions: string[];
}
export interface UpdateRoleBody {
  name?: string;
  description?: string;
  permissions?: string[];
  isActive?: boolean;
}
