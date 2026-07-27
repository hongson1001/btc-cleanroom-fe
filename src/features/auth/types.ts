/** Hồ sơ user trả từ /api/auth/me (đồng bộ AuthService.UserProfile của BE). */
export interface AuthProfile {
  id: number;
  username: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  role: { code: string; name: string } | null;
  permissions: string[];
  /** Phạm vi: 'factory'|'branch'|'zone'|'device'|null (null = admin toàn quyền).
   *  'device' = tài khoản GÁN THIẾT BỊ → khoá kiosk vào đúng màn thiết bị của họ. */
  scopeType: string | null;
  scopeId: string | null;
}
