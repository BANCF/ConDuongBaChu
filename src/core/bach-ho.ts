// AI và cơ chế riêng của Hàn Uyên Bạch Hổ (3 giai đoạn, cột băng vỡ, vùng đỏ trùng sát thương).
import type { DangerZone, Foe, IcePillar, Point, Zone } from '../types';
import { boomFx, burstFx, clawFx, ringFx, spikeFx } from '../combat/fx';
import { playSound } from './audio';
import { hurtHero } from './damage';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, clamp, dist, rand } from './math';
import { game } from './state';
import { collide, mapObstacles, walkTo, world } from './world';
import { FOES } from '../data/foes';
import { gLow, gfx, toPxX, toPxY } from '../render/view';

export const BACH_HO_PHASE2_HP = 0.65;
export const BACH_HO_PHASE3_HP = 0.3;
export const BACH_HO_PHASE_INVULN = 1.5;
export const BACH_HO_PILLAR_STUN = 2.5;
export const BACH_HO_PILLAR_BONUS = 1.3;
export const BACH_HO_PILLAR_RESPAWN = 40;
export const BACH_HO_RING_GAP_MIN_W = 60;
export const BACH_HO_ARENA_CX = 550;
export const BACH_HO_ARENA_CY = 415;
export const BACH_HO_ARENA_R = 215;
/** Dải lao húc: chạy 360 đơn vị/giây trong 0,68 giây, trúng khi cách thân 6 đơn vị */
export const BACH_HO_CHARGE_HALF_W = 38;
export const BACH_HO_CHARGE_LEN = 283;

let nextDangerId = 1;

export function wrapAngle(a: number): number {
  let d = ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  return d < -Math.PI ? d + TAU : d;
}

/** Kiểm tra một điểm có nằm trong vùng đỏ báo trước hay không (dùng chung cho sát thương và bot né). */
export function isPointInDangerZone(pt: Point, z: DangerZone): boolean {
  if (z.kind === 'circle') return Math.hypot(pt.x - z.x, (pt.y - z.y) / 0.75) <= z.r;
  if (z.kind === 'fan') {
    return dist(pt, z) <= z.r && Math.abs(wrapAngle(angleTo(z, pt) - (z.a ?? 0))) <= (z.arc ?? 0.82);
  }
  if (z.kind === 'line') {
    const ang = z.a ?? 0;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const dx = pt.x - z.x;
    const dy = pt.y - z.y;
    const along = dx * ca + dy * sa;
    const perp = Math.abs(-dx * sa + dy * ca);
    return along >= -12 && along <= (z.len ?? 240) && perp <= (z.halfW ?? 34);
  }
  const d = dist(pt, z);
  if (d > z.r) return false;
  if (d <= (z.innerR ?? 26)) return true;
  return Math.abs(wrapAngle(angleTo(z, pt) - (z.a ?? 0))) > (z.arc ?? 0.56);
}

/** Kẹp công của một đòn Bạch Hổ sao cho một phát không bao giờ lấy quá 35% sinh lực đầy của người chơi. */
export function capBossRawAt(raw: number): number {
  const p = game.p;
  const maxDmg = p.max * 0.345;
  const effDf = Math.max(1, p.df * (p.form > 0 ? 1.2 : 1) * (p.steel > 0 ? 1.8 : 1));
  const maxRaw = (maxDmg + Math.sqrt(maxDmg * maxDmg + 4 * maxDmg * effDf)) / 2;
  return Math.min(raw, maxRaw);
}

function registerDanger(z: Omit<DangerZone, 'id'>): DangerZone {
  const list = (game.dangerZones ??= []);
  const item: DangerZone = { id: nextDangerId++, ...z };
  list.push(item);
  return item;
}

function removeDanger(id: number): void {
  const idx = game.dangerZones?.findIndex((d) => d.id === id) ?? -1;
  if (idx >= 0) game.dangerZones!.splice(idx, 1);
}

export function initIcePillars(zone: Zone): void {
  game.dangerZones = [];
  if (zone.id !== 'bt_nhai') {
    game.icePillars = [];
    return;
  }
  const pillars: IcePillar[] = [];
  for (const pr of world.props) {
    if (pr.f === 'p/cot_bang' && pr.r > 0) {
      pr.broken = false;
      pillars.push({ prop: pr, x: pr.x, y: pr.y, r: pr.r, broken: false, respawnT: 0 });
    }
  }
  game.icePillars = pillars;
}

export function restoreAllIcePillars(): void {
  let changed = false;
  for (const pl of game.icePillars ?? []) {
    if (pl.broken || pl.prop.broken) {
      pl.broken = false;
      pl.respawnT = 0;
      pl.prop.broken = false;
      changed = true;
    }
  }
  if (changed) world.obs = mapObstacles();
}

export function stepIcePillars(dt: number): void {
  const pillars = game.icePillars;
  if (!pillars?.length) return;
  const p = game.p;
  const boss = game.foes.find((f) => !f.dead && f.loai === 'bach_ho');
  let changed = false;
  for (const pl of pillars) {
    if (!pl.broken) continue;
    if (pl.respawnT > 0) pl.respawnT -= dt;
    if (pl.respawnT > 0) continue;
    if (dist(pl, p) < pl.r + 16 || (boss && dist(pl, boss) < pl.r + boss.r + 10)) continue;
    pl.broken = false;
    pl.respawnT = 0;
    pl.prop.broken = false;
    changed = true;
    spikeFx(pl.x, pl.y + 4, 'bang', 1.05);
    ringFx(pl.x, pl.y, 28, '#b2eef6', 0.45);
    playSound('freeze', 1.15, 0.35);
  }
  if (changed) world.obs = mapObstacles();
}

function breakPillar(pl: IcePillar, boss: Foe): void {
  pl.broken = true;
  pl.prop.broken = true;
  pl.respawnT = BACH_HO_PILLAR_RESPAWN;
  world.obs = mapObstacles();
  boss.st = 'go';
  boss.chargeLeft = 0;
  boss.t = 0.6;
  boss.pillarStun = BACH_HO_PILLAR_STUN;
  boss.stun = Math.max(boss.stun, BACH_HO_PILLAR_STUN);
  boss.fightGen = (boss.fightGen ?? 0) + 1;
  game.dangerZones = [];
  burstFx(pl.x, pl.y - 16, 44, 'bang');
  spikeFx(pl.x, pl.y, 'bang', 1.1);
  addSparks(pl.x, pl.y - 14, '#b2eef6', 24, 190, { up: 85, g: 240 });
  addSparks(pl.x, pl.y - 10, '#ffffff', 12, 150, { up: 65, g: 210 });
  ringFx(boss.x, boss.y, 58, '#b2eef6', 0.55);
  shakeScreen(9);
  playSound('freeze', 0.8, 0.6);
  playSound('break_pot', 0.85, 0.55);
}

/** Đặt lại trận Bạch Hổ: đầy máu, giai đoạn 1, đủ 4 cột băng, hết sói gọi thêm. */
export function resetBachHoFight(e?: Foe): void {
  const boss = e ?? game.foes.find((f) => !f.dead && f.loai === 'bach_ho');
  game.dangerZones = [];
  restoreAllIcePillars();
  for (let i = game.foes.length - 1; i >= 0; i--) {
    if (game.foes[i].summonedByBoss) game.foes.splice(i, 1);
  }
  if (!boss) return;
  boss.fightGen = (boss.fightGen ?? 0) + 1;
  boss.hp = boss.max;
  boss.phase = 1;
  boss.rg = 0;
  boss.invulnT = 0;
  boss.pillarStun = 0;
  boss.chargeLeft = 0;
  boss.summonedWolves = false;
  boss.aggro = false;
  boss.retreat = false;
  boss.retreatT = 0;
  boss.st = 'go';
  boss.t = 1.2;
  boss.n = 0;
  boss.vx = boss.vy = boss.burn = boss.slow = boss.stun = boss.frozen = boss.sunder = 0;
  boss.mark = null;
  boss.sk = null;
  if (boss.home) {
    boss.x = boss.home.x;
    boss.y = boss.home.y;
  }
}

function arcPts(ox: number, oy: number, r: number, a0: number, a1: number, segs: number, rev = false): Point[] {
  const out: Point[] = [];
  for (let i = 0; i <= segs; i++) {
    const idx = rev ? segs - i : i;
    const ang = a0 + ((a1 - a0) * idx) / segs;
    out.push({ x: ox + Math.cos(ang) * r, y: oy + Math.sin(ang) * r });
  }
  return out;
}

function drawFanDanger(z: DangerZone, k: number): void {
  const a = z.a ?? 0;
  const arc = z.arc ?? 0.82;
  const ox = toPxX(z.x);
  const oy = toPxY(z.y);
  const rad = z.r * 1.6;
  const pts = [{ x: ox, y: oy }, ...arcPts(ox, oy, rad, a - arc, a + arc, 16)];
  const fPts = [{ x: ox, y: oy }, ...arcPts(ox, oy, rad * k, a - arc, a + arc, 16)];
  gLow.fillStyle(0xd8301c, 0.22 + 0.14 * k);
  gLow.fillPoints(pts, true);
  gLow.fillStyle(0xff5a3a, 0.38);
  gLow.fillPoints(fPts, true);
  gLow.lineStyle(2, 0xffb09a, 0.9);
  gLow.strokePoints(pts, true);
}

function drawLineDanger(z: DangerZone, k: number): void {
  const ang = z.a ?? 0;
  const len = z.len ?? 240;
  const hw = z.halfW ?? 34;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const nx = -sa * hw;
  const ny = ca * hw;
  const box = (l: number) => [
    { x: toPxX(z.x + nx), y: toPxY(z.y + ny) },
    { x: toPxX(z.x + ca * l + nx), y: toPxY(z.y + sa * l + ny) },
    { x: toPxX(z.x + ca * l - nx), y: toPxY(z.y + sa * l - ny) },
    { x: toPxX(z.x - nx), y: toPxY(z.y - ny) },
  ];
  const outer = box(len);
  gLow.fillStyle(0xd8301c, 0.22 + 0.12 * k);
  gLow.fillPoints(outer, true);
  gLow.fillStyle(0xff5a3a, 0.42);
  gLow.fillPoints(box(len * k), true);
  gLow.lineStyle(2, 0xffb09a, 0.9);
  gLow.strokePoints(outer, true);
}

function drawRingGapDanger(z: DangerZone, k: number): void {
  const gapAng = z.a ?? 0;
  const halfGap = z.arc ?? 0.56;
  const inner = z.innerR ?? 26;
  const outer = z.r;
  const ox = toPxX(z.x);
  const oy = toPxY(z.y);
  const a0 = gapAng + halfGap;
  const a1 = gapAng + TAU - halfGap;
  const ring = [...arcPts(ox, oy, outer * 1.6, a0, a1, 28), ...arcPts(ox, oy, inner * 1.6, a0, a1, 28, true)];
  const curR = outer - (outer - inner) * k;
  const wave = [...arcPts(ox, oy, outer * 1.6, a0, a1, 28), ...arcPts(ox, oy, curR * 1.6, a0, a1, 28, true)];
  gLow.fillStyle(0xd8301c, 0.24 + 0.16 * k);
  gLow.fillPoints(ring, true);
  gfx.ell(0, '#d8301c', z.x, z.y, inner, inner, 0.26 + 0.16 * k);
  gLow.fillStyle(0xff5a3a, 0.36);
  gLow.fillPoints(wave, true);
  gLow.lineStyle(2, 0xffb09a, 0.92);
  gLow.strokePoints(ring, true);
}

function drawCircleDanger(x: number, y: number, r: number, k: number): void {
  gfx.ell(0, '#d8301c', x, y, r, r * 0.75, 0.2 + 0.14 * k);
  gfx.ell(0, '#ff5a3a', x, y, r * k, r * 0.75 * k, 0.42);
  gfx.ring(0, '#ffb09a', x, y, r, r * 0.75, 2, 0.92);
}

function triggerPhaseShift(e: Foe, nextPhase: number): void {
  const p = game.p;
  e.phase = nextPhase;
  e.rg = nextPhase >= 2 ? 1 : 0;
  e.invulnT = BACH_HO_PHASE_INVULN;
  e.st = 'go';
  e.chargeLeft = 0;
  e.t = 0.25;
  e.fightGen = (e.fightGen ?? 0) + 1;
  game.dangerZones = [];
  ringFx(e.x, e.y, 130, '#b2eef6', 0.85);
  burstFx(e.x, e.y - 30, 72, 'bang');
  addSparks(e.x, e.y - 24, '#b2eef6', 28, 190, { up: 70, g: 220 });
  shakeScreen(10);
  playSound('boss_roar', nextPhase === 3 ? 0.72 : 0.8, 0.7);
  floatText(e.x, e.y - 98, nextPhase === 2 ? 'Bạch Hổ cuồng nộ' : 'Hàn Uyên tuyệt cảnh', '#b2eef6', 1.4);
  const dp = dist(e, p);
  if (dp < 185) {
    const pushA = dp > 1 ? angleTo(e, p) : Math.PI / 2;
    p.vx += Math.cos(pushA) * 280;
    p.vy += Math.sin(pushA) * 280;
  }
}

function summonTwoWolves(e: Foe): void {
  e.summonedWolves = true;
  const p = game.p;
  const f = FOES.da;
  const baseA = angleTo(e, p);
  for (const side of [-1, 1]) {
    let sx = BACH_HO_ARENA_CX + Math.cos(baseA + side * 1.45) * 140;
    let sy = BACH_HO_ARENA_CY + Math.sin(baseA + side * 1.45) * 120;
    if (dist({ x: sx, y: sy }, p) < 95) {
      sx = BACH_HO_ARENA_CX - Math.cos(baseA) * 135 + side * 40;
      sy = BACH_HO_ARENA_CY - Math.sin(baseA) * 115;
    }
    sx = clamp(sx, BACH_HO_ARENA_CX - 180, BACH_HO_ARENA_CX + 180);
    sy = clamp(sy, BACH_HO_ARENA_CY - 160, BACH_HO_ARENA_CY + 160);
    const hp = Math.round(f.hp * 0.85);
    game.foes.push({
      k: 'da',
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      hp,
      max: hp,
      at: Math.round(f.at * 0.85),
      df: f.df,
      r: f.r,
      sp: f.sp,
      t: 1.2,
      st: 'go',
      flash: 0,
      mark: null,
      burn: 0,
      slow: 0,
      stun: 0,
      frozen: 0,
      sunder: 0,
      strikeT: 0,
      ph: rand(9),
      born: 0.8,
      bornDur: 0.8,
      reactT: 0,
      home: { x: BACH_HO_ARENA_CX, y: BACH_HO_ARENA_CY },
      packR: 220,
      aggro: true,
      retreat: false,
      summonedByBoss: true,
    });
    ringFx(sx, sy, 28, '#b2eef6', 0.45);
  }
  playSound('boss_roar', 1.15, 0.55);
  floatText(e.x, e.y - 96, 'Triệu hồi Sương Nha Lang', '#b2eef6', 1.25);
}

function startCharge(e: Foe, gen: number): void {
  const ang = angleTo(e, game.p);
  const warnT = 0.88;
  e.a = ang;
  e.st = 'aim';
  e.t = warnT;
  const dz = registerDanger({
    kind: 'line',
    x: e.x,
    y: e.y,
    createdAt: game.t,
    endAt: game.t + warnT,
    r: BACH_HO_CHARGE_HALF_W,
    a: ang,
    len: BACH_HO_CHARGE_LEN,
    halfW: BACH_HO_CHARGE_HALF_W,
  });
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!e.dead && (e.fightGen ?? 0) === gen && e.st === 'aim') drawLineDanger(dz, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
    },
  });
}

function castClawSweep(e: Foe, gen: number): void {
  const p = game.p;
  const ang = angleTo(e, p);
  const warnT = 1.0;
  e.st = 'win';
  e.t = warnT + 0.2;
  e.a = ang;
  const dz = registerDanger({
    kind: 'fan',
    x: e.x,
    y: e.y,
    createdAt: game.t,
    endAt: game.t + warnT,
    r: 90,
    a: ang,
    arc: 0.82,
  });
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!e.dead && (e.fightGen ?? 0) === gen) drawFanDanger(dz, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      e.strikeT = 0.35;
      clawFx(ang - 0.35, 1.45, '#b2eef6', e, 36);
      clawFx(ang + 0.35, 1.45, '#ffffff', e, 36);
      addSparks(e.x + Math.cos(ang) * 44, e.y + Math.sin(ang) * 38, '#b2eef6', 16, 150);
      shakeScreen(6);
      playSound('slash', 0.7, 0.55);
      if (isPointInDangerZone(p, dz)) hurtHero(capBossRawAt(e.at * 1.0));
    },
  });
}

function castIceRingGap(e: Foe, gen: number): void {
  const p = game.p;
  const warnT = 1.05;
  e.st = 'win';
  e.t = warnT + 0.35;
  let cx = p.x;
  let cy = p.y;
  const dc = Math.hypot(cx - BACH_HO_ARENA_CX, cy - BACH_HO_ARENA_CY);
  if (dc > 115) {
    cx = BACH_HO_ARENA_CX + ((cx - BACH_HO_ARENA_CX) / dc) * 115;
    cy = BACH_HO_ARENA_CY + ((cy - BACH_HO_ARENA_CY) / dc) * 115;
  }
  const gapAng =
    dc > 35 ? Math.atan2(BACH_HO_ARENA_CY - cy, BACH_HO_ARENA_CX - cx) : p.moving ? p.ma : wrapAngle(angleTo(e, p) + Math.PI / 2);
  const halfGap = 0.56;
  const dz = registerDanger({
    kind: 'ring_gap',
    x: cx,
    y: cy,
    createdAt: game.t,
    endAt: game.t + warnT,
    r: 112,
    innerR: 26,
    a: gapAng,
    arc: halfGap,
  });
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!e.dead && (e.fightGen ?? 0) === gen) drawRingGapDanger(dz, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      e.strikeT = 0.4;
      for (const [rr, cnt, sc] of [
        [96, 14, 0.95],
        [54, 10, 0.8],
      ]) {
        for (let i = 0; i < cnt; i++) {
          const ang = (i * TAU) / cnt;
          if (Math.abs(wrapAngle(ang - gapAng)) <= halfGap) continue;
          spikeFx(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 'bang', sc);
        }
      }
      spikeFx(cx, cy, 'bang', 0.9);
      addSparks(cx, cy, '#b2eef6', 24, 170, { up: 70, g: 240 });
      shakeScreen(8);
      playSound('freeze', 0.85, 0.6);
      if (isPointInDangerZone(p, dz)) hurtHero(capBossRawAt(e.at * 1.05));
    },
  });
}

function castCircleStrike(e: Foe, gen: number, x: number, y: number, rad: number, warnT: number, atMul: number): void {
  const p = game.p;
  const dz = registerDanger({ kind: 'circle', x, y, createdAt: game.t, endAt: game.t + warnT, r: rad });
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!e.dead && (e.fightGen ?? 0) === gen) drawCircleDanger(x, y, rad, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      for (let j = 0; j < 7; j++) {
        const q = (j * TAU) / 6;
        const rr = j ? rad * 0.6 : 0;
        spikeFx(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.72, 'bang', j ? 0.82 : 1.14);
      }
      boomFx(x, y, rad + 2, 'bang');
      addSparks(x, y, '#b2eef6', 20, 165, { up: 65, g: 260 });
      shakeScreen(7);
      playSound('explosion', 0.84, 0.48);
      if (isPointInDangerZone(p, dz)) hurtHero(capBossRawAt(e.at * atMul));
    },
  });
}

function castStomp(e: Foe, gen: number, count: number): void {
  e.st = 'win';
  e.t = 0.9 + count * 0.44;
  for (let i = 0; i < count; i++) {
    later(i * 0.44, () => {
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      const x = clamp(game.p.x, BACH_HO_ARENA_CX - 190, BACH_HO_ARENA_CX + 190);
      const y = clamp(game.p.y, BACH_HO_ARENA_CY - 175, BACH_HO_ARENA_CY + 175);
      castCircleStrike(e, gen, x, y, 46, 0.9, 1.0);
    });
  }
}

function castBlizzard(e: Foe, gen: number): void {
  e.st = 'win';
  e.t = 0.85 + 6 * 0.42;
  floatText(e.x, e.y - 96, 'Hàn Uyên Bão Tuyết', '#b2eef6', 1.25);
  playSound('boss_roar', 0.95, 0.55);
  for (let i = 0; i < 6; i++) {
    later(i * 0.42, () => {
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      let x: number;
      let y: number;
      if (i !== 2 && i !== 5) {
        x = game.p.x + rand(-16, 16);
        y = game.p.y + rand(-14, 14);
      } else {
        const ang = (i * TAU) / 5 + rand(-0.35, 0.35);
        const rr = rand(55, 160);
        x = BACH_HO_ARENA_CX + Math.cos(ang) * rr;
        y = BACH_HO_ARENA_CY + Math.sin(ang) * rr * 0.85;
      }
      x = clamp(x, BACH_HO_ARENA_CX - 185, BACH_HO_ARENA_CX + 185);
      y = clamp(y, BACH_HO_ARENA_CY - 165, BACH_HO_ARENA_CY + 165);
      castCircleStrike(e, gen, x, y, 52, 0.92, 0.98);
    });
  }
}

function castBulletVolley(e: Foe, gen: number, phase: number): void {
  const warnT = 0.85;
  e.st = 'win';
  e.t = 1.1;
  const dz = registerDanger({ kind: 'circle', x: e.x, y: e.y, createdAt: game.t, endAt: game.t + warnT, r: 42 });
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!e.dead && (e.fightGen ?? 0) === gen) drawCircleDanger(e.x, e.y, 42, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
      if (e.dead || (e.fightGen ?? 0) !== gen) return;
      const n = phase === 1 ? 14 : phase === 2 ? 18 : 20;
      const waves = phase >= 2 ? 2 : 1;
      const spd = phase === 3 ? 108 : 96;
      const dmg = capBossRawAt(e.at * 0.68);
      e.strikeT = 0.5;
      for (let j = 0; j < waves; j++) {
        later(j * 0.42, () => {
          if (e.dead || (e.fightGen ?? 0) !== gen) return;
          for (let i = 0; i < n; i++) {
            const q = (i * TAU) / n + j * 0.19;
            game.shots.push({
              foe: 1,
              x: e.x,
              y: e.y - 26,
              vx: Math.cos(q) * spd,
              vy: Math.sin(q) * spd,
              t: 0,
              l: 4,
              r: 5,
              at: dmg,
              k: 'stone',
            });
          }
          burstFx(e.x, e.y - 26, 36, 'bang');
          playSound('fireball', 0.72, 0.45);
        });
      }
    },
  });
}

/** Giữ Bạch Hổ trong sân đấu: lao húc liền nhiều lần không đưa nó xuống đường bậc đá. */
export function keepBachHoInArena(e: Foe): void {
  const dx = e.x - BACH_HO_ARENA_CX;
  const dy = e.y - BACH_HO_ARENA_CY;
  const d = Math.hypot(dx, dy);
  if (d > BACH_HO_ARENA_R) {
    e.x = BACH_HO_ARENA_CX + (dx / d) * BACH_HO_ARENA_R;
    e.y = BACH_HO_ARENA_CY + (dy / d) * BACH_HO_ARENA_R;
  }
}

/** Một bước AI của Hàn Uyên Bạch Hổ (3 giai đoạn, húc cột băng vỡ, không ảnh hưởng boss fight). */
export function stepBachHo(e: Foe, dt: number): void {
  const p = game.p;
  if (!e.phase) e.phase = 1;
  if ((e.invulnT ?? 0) > 0) e.invulnT = Math.max(0, (e.invulnT ?? 0) - dt);
  if ((e.pillarStun ?? 0) > 0) e.pillarStun = Math.max(0, (e.pillarStun ?? 0) - dt);

  const ratio = e.hp / e.max;
  if (e.phase < 2 && ratio <= BACH_HO_PHASE2_HP) {
    triggerPhaseShift(e, 2);
    collide(e, e.r);
    return;
  }
  if (e.phase < 3 && ratio <= BACH_HO_PHASE3_HP) {
    triggerPhaseShift(e, 3);
    collide(e, e.r);
    return;
  }

  walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
  e.vx *= 0.86;
  e.vy *= 0.86;
  if ((e.invulnT ?? 0) > 0) {
    e.ph += dt;
    collide(e, e.r);
    return;
  }
  if (e.stun > 0) {
    e.stun -= dt;
    collide(e, e.r);
    return;
  }

  const s = e.slow > 0 ? 0.65 : 1;
  const d = dist(e, p);
  const a = angleTo(e, p);
  e.t -= dt * s;
  e.ph += dt * s;
  const go = (q: number, v: number) => walkTo(e, e.x + Math.cos(q) * v * s * dt, e.y + Math.sin(q) * v * s * dt);
  const phase = e.phase;
  const restT = phase === 1 ? 1.0 : phase === 2 ? 0.85 : 0.7;
  const gen = e.fightGen ?? 0;

  if (e.st === 'go') {
    if (d > 68) go(a, e.sp * (phase === 1 ? 1.1 : phase === 2 ? 1.3 : 1.48));
    if (e.t <= 0) {
      if (phase >= 2 && !e.summonedWolves) {
        summonTwoWolves(e);
        e.t = restT;
        collide(e, e.r);
        return;
      }
      e.n = (e.n ?? 0) + 1;
      if (d < 86 && e.n % 2 === 1) {
        castClawSweep(e, gen);
      } else if (phase === 1) {
        const pick = e.n % 4;
        if (pick === 1) castStomp(e, gen, 2);
        else if (pick === 2) castBulletVolley(e, gen, 1);
        else if (pick === 3) {
          e.chargeLeft = 1;
          startCharge(e, gen);
        } else castClawSweep(e, gen);
      } else if (phase === 2) {
        const pick = e.n % 4;
        if (pick === 1) castIceRingGap(e, gen);
        else if (pick === 2) {
          e.chargeLeft = 2;
          startCharge(e, gen);
        } else if (pick === 3) castStomp(e, gen, 3);
        else castBulletVolley(e, gen, 2);
      } else {
        const pick = e.n % 4;
        if (pick === 1) castBlizzard(e, gen);
        else if (pick === 2) {
          e.chargeLeft = 3;
          startCharge(e, gen);
        } else if (pick === 3) castIceRingGap(e, gen);
        else castStomp(e, gen, 4);
      }
    }
  } else if (e.st === 'aim') {
    if (e.t <= 0) {
      e.st = 'run';
      e.t = 0.68;
      e.hit = 0;
      playSound('boss_roar', 1.28, 0.5);
    }
  } else if (e.st === 'run') {
    go(e.a ?? a, 360);
    shakeScreen(3);
    addSparks(e.x, e.y + 8, '#b2eef6', 3, 85, { up: 40 });
    for (const pl of game.icePillars ?? []) {
      if (!pl.broken && dist(e, pl) < e.r + pl.r + 4) {
        breakPillar(pl, e);
        return;
      }
    }
    if (!e.hit && d < BACH_HO_CHARGE_HALF_W) {
      e.hit = 1;
      hurtHero(capBossRawAt(e.at * 1.1));
    }
    if (e.t <= 0) {
      e.chargeLeft = Math.max(0, (e.chargeLeft ?? 1) - 1);
      if (e.chargeLeft > 0) startCharge(e, gen);
      else {
        e.st = 'go';
        e.t = restT;
      }
    }
  } else if (e.t <= 0) {
    e.st = 'go';
    e.t = restT;
  }
  collide(e, e.r);
}
