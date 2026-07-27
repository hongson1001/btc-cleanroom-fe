/**
 * ĐỊNH TUYẾN endpoint DEMO: nhận args của RTK Query (url/method/params/body) → trả dữ liệu
 * giả từ thế giới (world/signals/events). GET chiếu dữ liệu; mutation MUTATE thế giới nên
 * thao tác trong phiên có hiệu lực tới khi tải lại trang. Không khớp route → 404.
 */
import {
  getDemoSession,
  setDemoSession,
  clearDemoSession,
} from './config';
import {
  world,
  nextId,
  findGateway,
  zoneName,
  devicesOfGateway,
  particleDevRecs,
  orgTree,
  gatewayThresholdMap,
  assignableDevices,
  deviceTypes,
  meProfile,
  toGatewayDevice,
  toParticleDevice,
  toAdminDevice,
  PERMISSION_CATALOG,
  type DevRec,
} from './world';
import {
  particleLatest,
  pressureLatest,
  thLatest,
  averages,
  particleHistory,
  daily,
  pressureHistory,
  thHistory,
} from './signals';
import {
  getOpenAlarms,
  ackOpenAlarm,
  handleOpenAlarm,
  alarmHistory,
  controlLog,
} from './events';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
interface FetchArgs {
  url: string;
  method?: string;
  body?: Any;
  params?: Record<string, Any>;
}
export type DemoResult =
  | { data: unknown }
  | { error: { status: number; data: unknown } };

function fail(status: number, message: string): never {
  const e = new Error(message) as Error & { status: number };
  e.status = status;
  throw e;
}
const num = (): number => (world.seq += 1);

interface Norm {
  method: string;
  seg: string[];
  query: URLSearchParams;
  body: Any;
}
function norm(args: string | FetchArgs): Norm {
  const raw: FetchArgs = typeof args === 'string' ? { url: args } : args;
  let url = raw.url ?? '';
  let qs = '';
  const qi = url.indexOf('?');
  if (qi >= 0) {
    qs = url.slice(qi + 1);
    url = url.slice(0, qi);
  }
  const query = new URLSearchParams(qs);
  if (raw.params)
    for (const [k, v] of Object.entries(raw.params))
      if (v != null) query.set(k, String(v));
  const path = url.replace(/^\/+/, '').replace(/\/+$/, '');
  return {
    method: (raw.method ?? 'GET').toUpperCase(),
    seg: path.split('/').filter(Boolean).map(decodeURIComponent),
    query,
    body: raw.body ?? {},
  };
}

/** Điểm vào: luôn trả {data} hoặc {error}. */
export function resolveDemo(args: string | FetchArgs): DemoResult {
  const n = norm(args);
  try {
    return { data: route(n) };
  } catch (e) {
    const err = e as Error & { status?: number };
    return {
      error: {
        status: err.status ?? 404,
        data: { message: err.message ?? 'demo: unmatched route' },
      },
    };
  }
}

function route(n: Norm): unknown {
  const { method, seg, query, body } = n;
  const s = (i: number) => seg[i];
  const len = seg.length;

  // ============ AUTH ============
  if (seg[0] === 'auth') {
    if (method === 'GET' && s(1) === 'me') {
      const sess = getDemoSession();
      if (!sess) fail(401, 'Chưa đăng nhập (demo)');
      return meProfile(sess.username, sess.role);
    }
    if (method === 'POST' && s(1) === 'login') {
      const username = String(body.username ?? '').trim() || 'admin';
      const sess = setDemoSession(username);
      return meProfile(sess.username, sess.role);
    }
    if (method === 'POST' && s(1) === 'logout') {
      clearDemoSession();
      return { ok: true };
    }
  }

  // ============ ORG TREE + CRUD ============
  if (seg[0] === 'admin' && seg[1] === 'org') {
    if (method === 'GET' && s(2) === 'tree') return orgTree();
    // factories / branches / zones
    const kind = s(2); // factories|branches|zones
    if (method === 'POST') return orgCreate(kind, body);
    if (method === 'PATCH' && seg[3]) return orgUpdate(kind, s(3), body);
    if (method === 'DELETE' && seg[3]) return orgDelete(kind, s(3));
  }

  // ============ ADMIN THRESHOLDS ============
  if (seg[0] === 'admin' && seg[1] === 'thresholds') {
    if (method === 'GET') {
      const zoneId = query.get('zoneId');
      return zoneId
        ? world.thresholds.filter((t) => t.zoneId === zoneId)
        : world.thresholds;
    }
    if (method === 'PUT' && seg[2] && seg[3])
      return upsertThreshold(s(2), s(3), body);
    if (method === 'PUT' && seg[2]) return upsertThresholds(s(2), body);
    if (method === 'DELETE' && seg[2] && seg[3])
      return deleteThreshold(s(2), s(3));
  }

  // ============ ADMIN DEVICES ============
  if (seg[0] === 'admin' && seg[1] === 'devices') {
    if (method === 'GET') {
      const q = (query.get('search') ?? '').toLowerCase();
      return world.devices
        .filter(
          (d) =>
            !q ||
            d.id.toLowerCase().includes(q) ||
            d.name.toLowerCase().includes(q) ||
            (zoneName(d.zoneId) ?? '').toLowerCase().includes(q),
        )
        .map(toAdminDevice);
    }
    if (method === 'POST' && len === 2) return createDevice(body);
    if (method === 'PATCH' && seg[2] && s(3) === 'hidden')
      return setDeviceHidden(s(2), body);
    if (method === 'PATCH' && seg[2]) return updateDevice(s(2), body);
    if (method === 'DELETE' && seg[2]) {
      world.devices = world.devices.filter((d) => d.id !== s(2));
      return { ok: true };
    }
    if (method === 'POST' && seg[3] === 'control') {
      if (s(4) === 'power') return { ok: true, on: !!body.on };
      if (s(4) === 'zero') return { ok: true };
    }
  }

  // ============ GATEWAYS ============
  if (seg[0] === 'gateways') return gatewaysRoute(n);

  // ============ READINGS (particle dashboard 1K) ============
  if (seg[0] === 'readings') {
    if (len === 2 && s(1) === 'latest') return particleLatest();
    if (len === 2 && s(1) === 'averages')
      return averages(Number(query.get('minutes')) || 10);
    if (len === 3 && s(2) === 'history')
      return particleHistory(
        s(1),
        query.get('from') ?? undefined,
        query.get('to') ?? undefined,
        Number(query.get('bucket')) || undefined,
      );
    if (len === 3 && s(2) === 'daily')
      return daily(
        s(1),
        query.get('from') ?? undefined,
        query.get('to') ?? undefined,
      );
  }

  // ============ PRESSURE / TH readings ============
  if (seg[0] === 'pressure' && seg[1] === 'readings') {
    if (len === 3 && s(2) === 'latest') return pressureLatest();
    if (len === 4 && s(3) === 'history')
      return pressureHistory(
        s(2),
        query.get('from') ?? undefined,
        query.get('to') ?? undefined,
      );
  }
  if (seg[0] === 'th' && seg[1] === 'readings') {
    if (len === 3 && s(2) === 'latest') return thLatest();
    if (len === 4 && s(3) === 'history')
      return thHistory(
        s(2),
        query.get('from') ?? undefined,
        query.get('to') ?? undefined,
      );
  }

  // ============ DEVICES (particle) ============
  if (seg[0] === 'devices' && len === 1 && method === 'GET')
    return particleDevRecs().map(toParticleDevice);

  // ============ ALARMS ============
  if (seg[0] === 'alarms') {
    if (method === 'GET' && s(1) === 'history')
      return alarmHistory({
        status: query.get('status') ?? undefined,
        limit: Number(query.get('limit')) || undefined,
        scopeIds: query.get('scopeIds')?.split(',').filter(Boolean),
        from: query.get('from') ?? undefined,
        to: query.get('to') ?? undefined,
      });
    if (method === 'GET' && s(1) === 'control-log')
      return controlLog({
        limit: Number(query.get('limit')) || undefined,
        from: query.get('from') ?? undefined,
        to: query.get('to') ?? undefined,
      });
    if (method === 'GET' && s(1) === 'open') return getOpenAlarms();
    if (method === 'POST' && seg[2] === 'ack') {
      ackOpenAlarm(s(1), actor());
      return { ok: true };
    }
    if (method === 'POST' && seg[2] === 'handle') {
      handleOpenAlarm(s(1));
      return { ok: true };
    }
  }

  // ============ ROLES ============
  if (seg[0] === 'roles') return rolesRoute(n);
  if (seg[0] === 'permissions' && s(1) === 'catalog') return PERMISSION_CATALOG;

  // ============ USERS ============
  if (seg[0] === 'users') return usersRoute(n);

  // ============ MAIL TEST ============
  if (seg[0] === 'mail' && s(1) === 'test')
    return { ok: true, enabled: false };

  fail(404, `demo: no route ${method} /${seg.join('/')}`);
}

function actor(): string {
  return getDemoSession()?.username ?? 'admin';
}

// ===================== ORG =====================
function orgCreate(kind: string, body: Any): unknown {
  if (kind === 'factories') {
    const f = { id: nextId('F'), name: body.name, address: body.address ?? null };
    world.factories.push(f);
    return f;
  }
  if (kind === 'branches') {
    const b = {
      id: nextId('B'),
      factoryId: body.factoryId,
      name: body.name,
      address: body.address ?? null,
    };
    world.branches.push(b);
    return b;
  }
  if (kind === 'zones') {
    const z = {
      id: nextId('Z'),
      branchId: body.branchId,
      name: body.name,
      code: body.code ?? null,
      room: body.room ?? null,
      isoClass: body.isoClass ?? null,
    };
    // ZoneRec yêu cầu string; ép mềm cho demo.
    world.zones.push(z as Any);
    return z;
  }
  fail(404, `demo org create: ${kind}`);
}
function orgUpdate(kind: string, id: string, body: Any): unknown {
  const arr =
    kind === 'factories'
      ? world.factories
      : kind === 'branches'
        ? world.branches
        : world.zones;
  const node = (arr as Any[]).find((x) => x.id === id);
  if (!node) fail(404, 'demo org: not found');
  Object.assign(node, body);
  return node;
}
function orgDelete(kind: string, id: string): unknown {
  if (kind === 'factories')
    world.factories = world.factories.filter((x) => x.id !== id);
  else if (kind === 'branches')
    world.branches = world.branches.filter((x) => x.id !== id);
  else world.zones = world.zones.filter((x) => x.id !== id);
  return { ok: true };
}

// ===================== THRESHOLDS =====================
function upsertThreshold(zoneId: string, metric: string, body: Any): unknown {
  const existing = world.thresholds.find(
    (t) => t.zoneId === zoneId && t.metric === metric,
  );
  const patch = {
    warnLow: body.warnLow ?? null,
    warnHigh: body.warnHigh ?? null,
    limitLow: body.limitLow ?? null,
    limitHigh: body.limitHigh ?? null,
    sourceClass: body.sourceClass ?? null,
    updatedAt: new Date().toISOString(),
  };
  if (existing) Object.assign(existing, patch);
  else
    world.thresholds.push({
      zoneId,
      zoneName: zoneName(zoneId),
      metric,
      ...patch,
    });
  return { ok: true };
}
function upsertThresholds(zoneId: string, body: Any): unknown {
  for (const it of body.items ?? [])
    upsertThreshold(zoneId, it.metric, it);
  return { ok: true };
}
function deleteThreshold(zoneId: string, metric: string): unknown {
  world.thresholds = world.thresholds.filter(
    (t) => !(t.zoneId === zoneId && t.metric === metric),
  );
  return { ok: true };
}

// ===================== DEVICES =====================
function baseFor(type: string): DevRec['base'] {
  if (type === 'pressure_sensor') return { ps: 14 };
  if (type === 'th_sensor') return { temp: 23, hum: 50 };
  return { p05: 10_000, p50: 50, temp: 23, hum: 50 };
}
function createDevice(body: Any): unknown {
  const type = (body.type ?? 'particle_counter') as DevRec['type'];
  const zoneId = body.zoneId ?? null;
  const gw = zoneId
    ? world.gateways.find((g) => g.zoneId === zoneId)
    : undefined;
  const rec: DevRec = {
    id: body.id,
    name: body.name,
    type,
    serialSensor: String(body.id).replace(/-/g, '_'),
    model: '',
    position: body.position ?? '50,50',
    hidden: false,
    zoneId: zoneId ?? '',
    gatewayId: gw?.id ?? '',
    createdAt: new Date().toISOString(),
    auto: false,
    base: baseFor(type),
  };
  world.devices.push(rec);
  return toAdminDevice(rec);
}
function updateDevice(id: string, body: Any): unknown {
  const d = world.devices.find((x) => x.id === id);
  if (!d) fail(404, 'demo device: not found');
  if (body.name != null) d.name = body.name;
  if (body.position != null) d.position = body.position;
  if (body.zoneId != null) d.zoneId = body.zoneId;
  return toAdminDevice(d);
}
function setDeviceHidden(id: string, body: Any): unknown {
  const d = world.devices.find((x) => x.id === id);
  if (!d) fail(404, 'demo device: not found');
  d.hidden = !!body.hidden;
  return toAdminDevice(d);
}

// ===================== GATEWAYS =====================
function gatewaysRoute(n: Norm): unknown {
  const { method, seg, query, body } = n;
  const s = (i: number) => seg[i];
  const len = seg.length;

  if (method === 'GET') {
    if (len === 1) {
      const zoneId = query.get('zoneId');
      return zoneId
        ? world.gateways.filter((g) => g.zoneId === zoneId)
        : world.gateways;
    }
    if (len === 2 && s(1) === 'device-types') return deviceTypes();
    const gw = findGateway(s(1));
    if (len === 3 && s(2) === 'summary') {
      if (!gw) fail(404, 'gateway not found');
      const devs = devicesOfGateway(gw.id);
      const alarmCount = getOpenAlarms().filter(
        (a) => a.scopeId === gw.zoneId,
      ).length;
      return {
        deviceCount: devs.length,
        onlineCount: gw.enabled ? devs.length : 0,
        alarmCount,
      };
    }
    if (len === 3 && s(2) === 'live-serials') {
      if (!gw) return [];
      const now = Date.now();
      return devicesOfGateway(gw.id).map((d) => ({
        serialSensor: d.serialSensor,
        sensorCode: null,
        lastSeen: now,
      }));
    }
    if (len === 3 && s(2) === 'devices') {
      if (!gw) return [];
      return devicesOfGateway(gw.id).map(toGatewayDevice);
    }
    if (len === 3 && s(2) === 'thresholds')
      return gw ? gatewayThresholdMap(gw.id) : {};
    if (len === 3 && s(2) === 'floor-plan')
      return { image: gw ? (world.floorPlans[gw.id] ?? null) : null };
  }

  if (method === 'POST') {
    if (len === 1) {
      const gw = {
        id: nextId('GW'),
        serial: body.serial,
        name: body.name,
        zoneId: body.zoneId ?? null,
        enabled: true,
        lastSeenAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        online: true,
      };
      world.gateways.push(gw);
      return gw;
    }
    if (len === 3 && s(2) === 'devices') {
      const gw = findGateway(s(1));
      const rec: DevRec = {
        id: body.id,
        name: body.name,
        type: (body.type ?? 'particle_counter') as DevRec['type'],
        serialSensor: body.serialSensor ?? String(body.id),
        model: body.model ?? '',
        position: body.position ?? '50,50',
        hidden: false,
        zoneId: gw?.zoneId ?? '',
        gatewayId: gw?.id ?? '',
        createdAt: new Date().toISOString(),
        auto: false,
        base: baseFor(body.type ?? 'particle_counter'),
      };
      world.devices.push(rec);
      return toGatewayDevice(rec);
    }
  }

  if (method === 'PATCH') {
    const gw = findGateway(s(1));
    if (!gw) fail(404, 'gateway not found');
    if (len === 2) {
      if (body.name != null) gw.name = body.name;
      if (body.zoneId !== undefined) gw.zoneId = body.zoneId;
      return gw;
    }
    if (len === 3 && s(2) === 'enabled') {
      gw.enabled = !!body.enabled;
      gw.online = gw.enabled;
      return gw;
    }
    if (len === 4 && s(2) === 'devices') {
      const d = world.devices.find((x) => x.id === s(3));
      if (d) {
        if (body.name != null) d.name = body.name;
        if (body.position != null) d.position = body.position;
      }
      return { ok: true };
    }
    if (len === 3 && s(2) === 'floor-plan') {
      world.floorPlans[gw.id] = body.image ?? null;
      return { ok: true };
    }
  }

  if (method === 'DELETE') {
    if (len === 2) {
      const gw = findGateway(s(1));
      world.gateways = world.gateways.filter((g) => g.id !== gw?.id);
      if (gw) world.devices = world.devices.filter((d) => d.gatewayId !== gw.id);
      return { ok: true };
    }
    if (len === 4 && s(2) === 'devices') {
      world.devices = world.devices.filter((d) => d.id !== s(3));
      return { ok: true };
    }
  }
  fail(404, `demo gateways: ${method} /${seg.join('/')}`);
}

// ===================== ROLES =====================
function rolesRoute(n: Norm): unknown {
  const { method, seg, query, body } = n;
  const s = (i: number) => seg[i];
  const len = seg.length;
  if (method === 'GET' && len === 1) {
    const q = (query.get('search') ?? '').toLowerCase();
    return world.roles.filter(
      (r) => !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q),
    );
  }
  if (method === 'POST' && len === 1) {
    const role = {
      id: num(),
      code: body.code,
      name: body.name,
      description: body.description ?? null,
      permissions: body.permissions ?? [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    world.roles.push(role);
    return role;
  }
  const role = world.roles.find((r) => r.id === Number(s(1)));
  if (method === 'PATCH' && len === 2) {
    if (!role) fail(404, 'role not found');
    Object.assign(role, body, { updatedAt: new Date().toISOString() });
    return role;
  }
  if (method === 'PATCH' && s(2) === 'lock') {
    if (!role) fail(404, 'role not found');
    role.isActive = !!body.isActive;
    return role;
  }
  if (method === 'DELETE' && len === 2) {
    world.roles = world.roles.filter((r) => r.id !== Number(s(1)));
    return { ok: true };
  }
  fail(404, `demo roles: ${method} /${seg.join('/')}`);
}

// ===================== USERS =====================
function usersRoute(n: Norm): unknown {
  const { method, seg, query, body } = n;
  const s = (i: number) => seg[i];
  const len = seg.length;
  if (method === 'GET' && len === 1) {
    const q = (query.get('search') ?? '').toLowerCase();
    return world.users.filter(
      (u) =>
        !q ||
        u.username.toLowerCase().includes(q) ||
        (u.fullName ?? '').toLowerCase().includes(q),
    );
  }
  if (method === 'GET' && s(1) === 'assignable-devices')
    return assignableDevices();
  if (method === 'POST' && len === 1) {
    const role = world.roles.find((r) => r.id === Number(body.roleId));
    const u = {
      id: num(),
      username: body.username,
      fullName: body.fullName ?? null,
      email: body.email ?? null,
      phone: body.phone ?? null,
      role: role ? { id: role.id, code: role.code, name: role.name } : null,
      scopeType: body.scopeType ?? null,
      scopeId: body.scopeId ?? null,
      deviceIds: body.deviceIds ?? [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    world.users.push(u);
    return u;
  }
  const user = world.users.find((u) => u.id === Number(s(1)));
  if (method === 'POST' && s(2) === 'reset-password') return { ok: true };
  if (method === 'PATCH' && s(2) === 'lock') {
    if (!user) fail(404, 'user not found');
    user.isActive = !!body.isActive;
    return user;
  }
  if (method === 'PATCH' && len === 2) {
    if (!user) fail(404, 'user not found');
    if (body.roleId != null) {
      const role = world.roles.find((r) => r.id === Number(body.roleId));
      user.role = role
        ? { id: role.id, code: role.code, name: role.name }
        : user.role;
    }
    const { roleId: _omit, ...rest } = body;
    Object.assign(user, rest, { updatedAt: new Date().toISOString() });
    return user;
  }
  if (method === 'DELETE' && len === 2) {
    world.users = world.users.filter((u) => u.id !== Number(s(1)));
    return { ok: true };
  }
  fail(404, `demo users: ${method} /${seg.join('/')}`);
}
