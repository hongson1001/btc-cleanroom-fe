/** Thiết bị (góc nhìn quản trị) — gồm cả máy đã ẩn + cờ auto-nhận. */
export interface AdminDevice {
  id: string;
  name: string;
  room: string | null;
  position: string | null;
  type: string;
  zoneId: string | null;
  hidden: boolean;
  auto: boolean;
  createdAt: string;
}

export interface UpdateDeviceBody {
  name?: string;
  room?: string;
  position?: string;
  zoneId?: string;
}

export interface CreateDeviceBody {
  id: string;
  name: string;
  room?: string;
  position?: string;
  type?: string;
  zoneId?: string;
}
