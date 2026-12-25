// Cập nhật và vẽ dân làng, trẻ con, thú và nhân vật có tên (chỉ để nhìn, không dùng RNG của lõi, không cấp phát mỗi khung).
import { reducedMotion } from '../core/env';
import { clamp } from '../core/math';
import { npcHere } from '../core/packs';
import { game } from '../core/state';
import { world } from '../core/world';
import { NPCS } from '../data/the-gioi/nguoi';
import type { Folk, SpriteOptions, Zone, ZoneNpc } from '../types';
import { drawSprite, toPxX, toPxY, viewH, viewW } from './view';

export const FOLK_SPEED: Record<Folk['kind'], number> = {
  dan: 22,
  tre: 55,
  thu: 30,
};

const FLEE_SPEED = 68;
const FLEE_RETURN_WAIT = 20;

export interface FolkAgent {
  index: number;
  art: string;
  kind: Folk['kind'];
  path: [number, number][];
  waitMin: number;
  waitMax: number;
  shy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: boolean;
  wp: number;
  waitT: number;
  phase: number;
  /** trạng thái thú nhát người bỏ chạy: 0 = bình thường, 1 = đang chạy trốn, 2 = đang trốn chờ 20s mới về */
  fleeState: 0 | 1 | 2;
  fleeT: number;
  fleeX: number;
  fleeY: number;
}

export interface LiveFolkPos {
  index: number;
  kind: Folk['kind'];
  x: number;
  y: number;
}

let activeZoneId = '';
let activeFolkRef: Folk[] | null = null;
let activeFolkLen = -1;
let agents: FolkAgent[] = [];
let liveOut: LiveFolkPos[] = [];
let rngState = 13579;

// Đối tượng tùy chọn tái sử dụng khi vẽ để không tạo object mới mỗi khung hình
const SHADOW_OPT: SpriteOptions = { d: 20, a: 0.28, sx: 0.72, sy: 0.65 };
const BODY_OPT: SpriteOptions = { lit: 1, fx: false, z: 0, sx: 1, sy: 1, r: 0 };

function nextRand(): number {
  rngState = (rngState * 16807) % 2147483647;
  return (rngState - 1) / 2147483646;
}

function randRange(a: number, b: number): number {
  return a + (b - a) * nextRand();
}

export function resetFolkRuntime(): void {
  activeZoneId = '';
  activeFolkRef = null;
  activeFolkLen = -1;
  agents = [];
  liveOut = [];
}

/** Khởi tạo danh sách thực thể dân làng/thú một lần khi vào khu mới. */
export function syncZoneFolk(zone: Zone | undefined): void {
  if (!zone) {
    if (activeZoneId !== '') {
      resetFolkRuntime();
    }
    return;
  }
  const src = zone.folk ?? [];
  if (activeZoneId === zone.id && activeFolkRef === src && activeFolkLen === src.length) {
    return;
  }
  activeZoneId = zone.id;
  activeFolkRef = src;
  activeFolkLen = src.length;
  rngState = 9713;
  for (let i = 0; i < zone.id.length; i++) {
    rngState = (rngState * 31 + zone.id.charCodeAt(i)) % 2147483647;
  }
  if (rngState < 1) {
    rngState = 9713;
  }

  agents = [];
  liveOut = [];
  for (let i = 0; i < src.length; i++) {
    const f = src[i];
    const p0 = f.path[0];
    if (!p0) {
      continue;
    }
    const x0 = p0[0];
    const y0 = p0[1];
    agents.push({
      index: i,
      art: f.art,
      kind: f.kind,
      path: f.path,
      waitMin: f.wait[0],
      waitMax: f.wait[1],
      shy: f.shy ?? 0,
      x: x0,
      y: y0,
      vx: 0,
      vy: 0,
      fx: nextRand() < 0.5,
      wp: f.path.length > 1 ? 1 : 0,
      waitT: f.path.length > 1 ? randRange(0, f.wait[0] * 0.5) : randRange(f.wait[0], f.wait[1]),
      phase: nextRand() * Math.PI * 2,
      fleeState: 0,
      fleeT: 0,
      fleeX: x0,
      fleeY: y0,
    });
    liveOut.push({ index: i, kind: f.kind, x: x0, y: y0 });
  }
}

function isBlockedForFolk(x: number, y: number): boolean {
  if (x < 44 || x > world.w - 44 || y < 66 || y > world.h - 36) {
    return true;
  }
  if (world.wet?.(x, y)) {
    return true;
  }
  const obs = world.obs;
  if (obs) {
    for (let i = 0; i < obs.length; i++) {
      const q = obs[i];
      if (q.r >= 16) {
        const dx = x - q.x;
        const dy = (y - q.y) * 1.35;
        if (dx * dx + dy * dy < (q.r + 6) * (q.r + 6)) {
          return true;
        }
      }
    }
  }
  return false;
}

function pickFleeTarget(a: FolkAgent, px: number, py: number): void {
  const dx = a.x - px;
  const dy = a.y - py;
  const baseAng = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : nextRand() * Math.PI * 2;
  const distTarget = a.shy + 100;
  // Thử hướng thẳng ngược người chơi trước, rồi xoay dần nếu vướng nước/nhà
  for (let k = 0; k < 7; k++) {
    const off = k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) * Math.ceil(k / 2) * 0.48;
    const ang = baseAng + off;
    const tx = clamp(a.x + Math.cos(ang) * distTarget, 52, world.w - 52);
    const ty = clamp(a.y + Math.sin(ang) * distTarget, 72, world.h - 44);
    if (!isBlockedForFolk(tx, ty)) {
      a.fleeX = tx;
      a.fleeY = ty;
      return;
    }
  }
  a.fleeX = clamp(a.x + Math.cos(baseAng) * 70, 52, world.w - 52);
  a.fleeY = clamp(a.y + Math.sin(baseAng) * 70, 72, world.h - 44);
}

/** Bước mô phỏng thuần cho dân làng & thú (tách riêng để kiểm thử được cả trong unit test). */
export function stepFolkAgents(dt: number, heroX: number, heroY: number): void {
  if (agents.length === 0 || dt <= 0) {
    return;
  }
  const stepDt = Math.min(0.1, dt);
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    const dHero = Math.hypot(a.x - heroX, a.y - heroY);

    // Thú nhát người (shy > 0): lại gần hơn shy thì bỏ chạy, 20 giây sau mới về
    if (a.shy > 0 && dHero < a.shy) {
      if (a.fleeState !== 1) {
        pickFleeTarget(a, heroX, heroY);
        a.fleeState = 1;
        a.fleeT = 2.6;
      }
    }

    let moving = false;
    if (a.fleeState === 1) {
      const dx = a.fleeX - a.x;
      const dy = a.fleeY - a.y;
      const d = Math.hypot(dx, dy);
      a.fleeT -= stepDt;
      if (d <= 6 || a.fleeT <= 0) {
        a.vx = 0;
        a.vy = 0;
        a.fleeState = 2;
        a.fleeT = FLEE_RETURN_WAIT;
      } else {
        const move = Math.min(d, FLEE_SPEED * stepDt);
        const nx = a.x + (dx / d) * move;
        const ny = a.y + (dy / d) * move;
        if (!isBlockedForFolk(nx, ny)) {
          a.vx = (dx / d) * FLEE_SPEED;
          a.vy = (dy / d) * FLEE_SPEED;
          a.x = nx;
          a.y = ny;
          if (Math.abs(a.vx) > 1) {
            a.fx = a.vx < 0;
          }
          moving = true;
        } else {
          a.vx = 0;
          a.vy = 0;
          a.fleeState = 2;
          a.fleeT = FLEE_RETURN_WAIT;
        }
      }
    } else if (a.fleeState === 2) {
      a.vx = 0;
      a.vy = 0;
      a.fleeT -= stepDt;
      if (a.fleeT <= 0) {
        a.fleeState = 0;
        a.waitT = 0;
      }
    } else if (a.path.length > 1) {
      if (a.waitT > 0) {
        a.waitT -= stepDt;
        a.vx = 0;
        a.vy = 0;
      } else {
        const target = a.path[a.wp];
        const dx = target[0] - a.x;
        const dy = target[1] - a.y;
        const d = Math.hypot(dx, dy);
        const spd = FOLK_SPEED[a.kind];
        if (d <= 2.5) {
          a.x = target[0];
          a.y = target[1];
          a.vx = 0;
          a.vy = 0;
          a.wp = (a.wp + 1) % a.path.length;
          a.waitT = randRange(a.waitMin, a.waitMax);
        } else {
          const move = Math.min(d, spd * stepDt);
          a.vx = (dx / d) * spd;
          a.vy = (dy / d) * spd;
          a.x += (dx / d) * move;
          a.y += (dy / d) * move;
          if (Math.abs(a.vx) > 0.5) {
            a.fx = a.vx < 0;
          }
          moving = true;
        }
      }
    } else {
      // Đứng một chỗ: nếu trước đó chạy trốn giờ đã hết 20 giây thì đi chậm về điểm gốc path[0]
      const home = a.path[0];
      const dx = home[0] - a.x;
      const dy = home[1] - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 2.5) {
        const spd = FOLK_SPEED[a.kind];
        const move = Math.min(d, spd * stepDt);
        a.vx = (dx / d) * spd;
        a.vy = (dy / d) * spd;
        a.x += (dx / d) * move;
        a.y += (dy / d) * move;
        if (Math.abs(a.vx) > 0.5) {
          a.fx = a.vx < 0;
        }
        moving = true;
      } else {
        a.vx = 0;
        a.vy = 0;
      }
    }

    a.phase += stepDt * (moving ? (a.kind === 'tre' ? 13 : 9) : 2.6);
    const live = liveOut[i];
    if (live) {
      live.x = a.x;
      live.y = a.y;
    }
  }
}

/** Vị trí đang đứng thật của dân làng và thú trong khu hiện tại (dùng cho bản đồ nhỏ và lớn). */
export function getFolkLivePositions(zoneId: string): readonly LiveFolkPos[] | null {
  if (zoneId !== activeZoneId || liveOut.length === 0) {
    return null;
  }
  return liveOut;
}

/** Vị trí đang đứng thật của nhân vật có tên. */
export function getNpcLivePosition(npc: ZoneNpc): { x: number; y: number } {
  return { x: npc.x, y: npc.y };
}

function inCameraView(x: number, y: number, camX: number, camY: number, pad = 64): boolean {
  const sx = toPxX(x) - camX;
  const sy = toPxY(y) - camY;
  return sx > -pad && sx < viewW + pad && sy > -24 && sy < viewH + pad + 44;
}

/** Cập nhật vị trí và vẽ dân làng, thú, nhân vật có tên và người chơi khác (nếu có) trong khung hình. */
export function updateAndDrawZonePeople(dt: number, camX: number, camY: number, rt: number, advance: boolean): void {
  const zone = world.zone;
  if (!zone || game.mode !== 'world') {
    if (activeZoneId !== '') {
      resetFolkRuntime();
    }
    return;
  }
  syncZoneFolk(zone);
  if (advance) {
    stepFolkAgents(dt, game.p.x, game.p.y);
  }

  // 1. Vẽ dân làng, trẻ con, thú (thở nhẹ, đi có nhún, bóng mềm; không tạo object mới)
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (!inCameraView(a.x, a.y, camX, camY)) {
      continue;
    }
    const moving = a.vx !== 0 || a.vy !== 0;
    const isBeast = a.kind === 'thu';
    const step = moving ? Math.abs(Math.sin(a.phase)) : 0;
    const breath = Math.sin(a.phase);
    const shShrink = reducedMotion ? 1 : 1 - step * 0.1;
    const baseShX = isBeast ? 0.54 : a.kind === 'tre' ? 0.58 : 0.74;
    const baseShY = isBeast ? 0.46 : a.kind === 'tre' ? 0.5 : 0.62;
    SHADOW_OPT.a = moving ? 0.26 : 0.29;
    SHADOW_OPT.sx = baseShX * shShrink;
    SHADOW_OPT.sy = baseShY * shShrink;
    drawSprite('sh', a.x, a.y, SHADOW_OPT);

    BODY_OPT.fx = a.fx;
    if (reducedMotion) {
      BODY_OPT.z = 0;
      BODY_OPT.sx = 1;
      BODY_OPT.sy = 1;
      BODY_OPT.r = 0;
    } else if (moving) {
      BODY_OPT.z = step * (isBeast ? 2.3 : a.kind === 'tre' ? 2.9 : 2.4);
      const squash = (step - 0.5) * 2;
      BODY_OPT.sy = 1 + squash * 0.032;
      BODY_OPT.sx = 1 - squash * 0.022;
      BODY_OPT.r = (a.vx >= 0 ? 1 : -1) * Math.sin(a.phase) * (isBeast ? 0.055 : 0.045);
    } else {
      BODY_OPT.z = 0;
      BODY_OPT.sy = 1 + breath * 0.024;
      BODY_OPT.sx = 1 - breath * 0.014;
      BODY_OPT.r = 0;
    }
    drawSprite(a.art, a.x, a.y, BODY_OPT);
  }

  // 2. Vẽ nhân vật có tên (đứng tại chỗ thở nhẹ, bóng mềm, xếp lớp theo y chân)
  const npcs = zone.npcs;
  if (npcs) {
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      if (!npcHere(npc)) {
        continue;
      }
      if (!inCameraView(npc.x, npc.y, camX, camY)) {
        continue;
      }
      const profile = NPCS[npc.id];
      const art = profile ? profile.art : 'n/0';
      const breath = Math.sin(rt * 2.4 + i * 1.7);
      SHADOW_OPT.a = 0.29;
      SHADOW_OPT.sx = 0.76;
      SHADOW_OPT.sy = 0.64;
      drawSprite('sh', npc.x, npc.y, SHADOW_OPT);

      BODY_OPT.fx = game.p.x < npc.x;
      BODY_OPT.z = 0;
      BODY_OPT.sy = reducedMotion ? 1 : 1 + breath * 0.022;
      BODY_OPT.sx = reducedMotion ? 1 : 1 - breath * 0.013;
      BODY_OPT.r = 0;
      drawSprite(art, npc.x, npc.y, BODY_OPT);
    }
  }
}
