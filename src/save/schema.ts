// Khuôn dữ liệu bản lưu và hàm kiểm chặt từng trường (không dùng any).
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { BANG_THIEN_ZONES } from '../data/the-gioi/bang-thien/khu';
import { WEAPONS } from '../data/weapons';
import type { Build, ElementId, OriginId, PathId, RegionId, WeaponId, ZoneId } from '../types';
import { checkNameForm } from './name';

export const SAVE_VERSION = 3 as const;
export const SLOT_IDS = [1, 2, 3] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export const MAX_IMPORT_BYTES = 200 * 1024;

export interface SaveProgress {
  realm: number;
  stage: number;
  exp: number;
  failStreak: number;
}

export interface SaveStats {
  wins: number;
  losses: number;
  kills: number;
  bossKills: number;
}

export interface SaveWorld {
  zone: ZoneId;
  x: number;
  y: number;
}

export interface SaveFile {
  version: typeof SAVE_VERSION;
  createdAt: number;
  updatedAt: number;
  playSeconds: number;
  /** Đạo hiệu. Để trống là nhân vật tạo từ trước khi có phần đặt tên. */
  name: string;
  build: Build;
  progress: SaveProgress;
  stats: SaveStats;
  world: SaveWorld;
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function createDefaultWorld(): SaveWorld {
  const home = BANG_THIEN_ZONES.bt_thon;
  return {
    zone: home.id,
    x: home.spawn.x,
    y: home.spawn.y,
  };
}

export function cloneWorld(w: SaveWorld): SaveWorld {
  return {
    zone: w.zone,
    x: w.x,
    y: w.y,
  };
}

/** Nhân vật mới: chỉ có đại lục, xuất thân, đại đạo, linh căn. Vũ khí nhận trong game. */
export function createDefaultBuild(): Build {
  return {
    reg: 'tuyet',
    org: 'tien',
    path: ['linh'],
    root: ['hoa'],
    wp: [],
  };
}

export function cloneBuild(b: Build): Build {
  return {
    reg: b.reg,
    org: b.org,
    path: [...b.path],
    root: [...b.root],
    wp: [...b.wp],
  };
}

export function cloneSave(s: SaveFile): SaveFile {
  return {
    version: s.version,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    playSeconds: s.playSeconds,
    name: s.name,
    build: cloneBuild(s.build),
    progress: {
      realm: s.progress.realm,
      stage: s.progress.stage,
      exp: s.progress.exp,
      failStreak: s.progress.failStreak,
    },
    stats: {
      wins: s.stats.wins,
      losses: s.stats.losses,
      kills: s.stats.kills,
      bossKills: s.stats.bossKills,
    },
    world: cloneWorld(s.world),
  };
}

export function createNewSave(now = Date.now(), initialBuild?: Build, name = ''): SaveFile {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    playSeconds: 0,
    name,
    build: initialBuild ? cloneBuild(initialBuild) : createDefaultBuild(),
    progress: {
      realm: 1,
      stage: 1,
      exp: 0,
      failStreak: 0,
    },
    stats: {
      wins: 0,
      losses: 0,
      kills: 0,
      bossKills: 0,
    },
    world: createDefaultWorld(),
  };
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Chỉ nhận khóa sở hữu trực tiếp để chặn constructor, __proto__, toString. */
export function hasOwnKey<T extends object>(obj: T, key: unknown): key is keyof T & string {
  return typeof key === 'string' && Object.hasOwn(obj, key);
}

export function isNonNegFinite(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

export function isNonNegInt(v: unknown): v is number {
  return isNonNegFinite(v) && Number.isInteger(v);
}

export function isPosInt(v: unknown): v is number {
  return isNonNegInt(v) && v >= 1;
}

function validateUniqueList<T extends object>(
  raw: unknown,
  dict: T,
  minLen: number,
  maxLen: number,
  label: string,
): ValidationResult<(keyof T & string)[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, error: `Danh sách ${label} phải là mảng.` };
  }
  if (raw.length < minLen || raw.length > maxLen) {
    return { ok: false, error: `Số lượng ${label} phải từ ${minLen} đến ${maxLen}.` };
  }
  const out: (keyof T & string)[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!hasOwnKey(dict, item)) {
      return { ok: false, error: `Mã ${label} không hợp lệ.` };
    }
    if (seen.has(item)) {
      return { ok: false, error: `Danh sách ${label} có mục bị trùng.` };
    }
    seen.add(item);
    out.push(item);
  }
  return { ok: true, value: out };
}

export function validateBuild(raw: unknown): ValidationResult<Build> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Bộ nhân vật không đúng định dạng.' };
  }
  if (!hasOwnKey(REGIONS, raw.reg)) {
    return { ok: false, error: 'Mã nơi khởi đầu không hợp lệ.' };
  }
  if (!hasOwnKey(ORIGINS, raw.org)) {
    return { ok: false, error: 'Mã xuất thân không hợp lệ.' };
  }
  const pathRes = validateUniqueList(raw.path, PATHS, 1, 3, 'đại đạo');
  if ('error' in pathRes) {
    return pathRes;
  }
  const rootRes = validateUniqueList(raw.root, ELEMENTS, 1, 3, 'linh căn');
  if ('error' in rootRes) {
    return rootRes;
  }
  const wpRes = validateUniqueList(raw.wp, WEAPONS, 0, 2, 'vũ khí');
  if ('error' in wpRes) {
    return wpRes;
  }
  return {
    ok: true,
    value: {
      reg: raw.reg as RegionId,
      org: raw.org as OriginId,
      path: pathRes.value as PathId[],
      root: rootRes.value as ElementId[],
      wp: wpRes.value as WeaponId[],
    },
  };
}

export function validateWorld(raw: unknown): ValidationResult<SaveWorld> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Thiếu hoặc sai vị trí trong thế giới.' };
  }
  if (!hasOwnKey(BANG_THIEN_ZONES, raw.zone)) {
    return { ok: false, error: 'Mã khu trong thế giới không hợp lệ.' };
  }
  const z = BANG_THIEN_ZONES[raw.zone];
  if (!isNonNegFinite(raw.x) || !isNonNegFinite(raw.y) || raw.x > z.w || raw.y > z.h) {
    return { ok: false, error: 'Tọa độ trong khu không hợp lệ.' };
  }
  return {
    ok: true,
    value: {
      zone: raw.zone as ZoneId,
      x: raw.x,
      y: raw.y,
    },
  };
}

export function validateSave(raw: unknown): ValidationResult<SaveFile> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Dữ liệu bản lưu phải là đối tượng JSON.' };
  }
  if (raw.version !== SAVE_VERSION) {
    return { ok: false, error: 'Phiên bản bản lưu không khớp.' };
  }
  if (!isNonNegFinite(raw.createdAt) || !isNonNegFinite(raw.updatedAt) || !isNonNegFinite(raw.playSeconds)) {
    return { ok: false, error: 'Thời gian lưu hoặc thời gian chơi không hợp lệ.' };
  }
  if (typeof raw.name !== 'string') {
    return { ok: false, error: 'Thiếu đạo hiệu của nhân vật.' };
  }
  if (raw.name !== '') {
    const nameRes = checkNameForm(raw.name);
    if (nameRes.ok === false || nameRes.name !== raw.name) {
      return { ok: false, error: 'Đạo hiệu trong bản lưu không hợp lệ.' };
    }
  }
  const buildRes = validateBuild(raw.build);
  if ('error' in buildRes) {
    return buildRes;
  }
  if (!isRecord(raw.progress)) {
    return { ok: false, error: 'Thiếu hoặc sai phần tiến trình tu luyện.' };
  }
  const { realm, stage, exp, failStreak } = raw.progress;
  if (!isPosInt(realm) || !isPosInt(stage)) {
    return { ok: false, error: 'Cảnh giới hoặc tầng tu luyện phải là số nguyên dương.' };
  }
  if (!isNonNegFinite(exp) || !isNonNegInt(failStreak)) {
    return { ok: false, error: 'Tu vi hoặc số lần đột phá hỏng không hợp lệ.' };
  }
  if (!isRecord(raw.stats)) {
    return { ok: false, error: 'Thiếu hoặc sai phần thống kê chiến đấu.' };
  }
  const { wins, losses, kills, bossKills } = raw.stats;
  if (!isNonNegInt(wins) || !isNonNegInt(losses) || !isNonNegInt(kills) || !isNonNegInt(bossKills)) {
    return { ok: false, error: 'Chỉ số thống kê phải là số nguyên không âm.' };
  }
  const worldRes = validateWorld(raw.world);
  if ('error' in worldRes) {
    return worldRes;
  }
  return {
    ok: true,
    value: {
      version: SAVE_VERSION,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      playSeconds: raw.playSeconds,
      name: raw.name,
      build: cloneBuild(buildRes.value),
      progress: {
        realm,
        stage,
        exp,
        failStreak,
      },
      stats: {
        wins,
        losses,
        kills,
        bossKills,
      },
      world: cloneWorld(worldRes.value),
    },
  };
}

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
