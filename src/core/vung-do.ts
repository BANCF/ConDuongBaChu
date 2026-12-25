// Vùng đỏ báo trước đòn của linh thú: ghi vùng, vẽ vùng, tính trúng, kẹp sát thương. Dùng chung cho Bạch Hổ (T20) và ba linh thú T24.
import { HO_THE } from '../data/weapons';
import type { DangerZone, Foe, Point } from '../types';
import { hurtHero } from './damage';
import { addFx } from './effects';
import { TAU, angleTo, clamp, dist } from './math';
import { heldWeapon } from './rules';
import { game } from './state';
import { formMul } from './yeu-than';
import { gLow, gfx, toPxX, toPxY } from '../render/view';

let nextDangerId = 1;

export function wrapAngle(a: number): number {
  let d = ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  return d < -Math.PI ? d + TAU : d;
}

/** Kiểm tra một điểm có nằm trong vùng đỏ báo trước hay không (dùng chung cho sát thương và bot né). */
export function isPointInDangerZone(pt: Point, z: DangerZone): boolean {
  if (z.kind === 'circle') return Math.hypot(pt.x - z.x, (pt.y - z.y) / 0.75) <= z.r;
  if (z.kind === 'vanh') {
    const q = Math.hypot(pt.x - z.x, (pt.y - z.y) / 0.75);
    return q > (z.innerR ?? 0) && q <= z.r;
  }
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

/** Kẹp công của một đòn trùm sao cho một phát không bao giờ lấy quá 35% sinh lực đầy của người chơi, kể cả khi món đang cầm
 *  chịu đòn nặng hơn (HO_THE, T45). Món chịu nhẹ hơn thì vẫn được nhẹ hơn mức trần. */
export function capBossRawAt(raw: number): number {
  const p = game.p;
  const maxDmg = (p.max * 0.345) / Math.max(1, HO_THE[heldWeapon()]);
  const effDf = Math.max(1, p.df * formMul('df') * (p.steel > 0 ? 1.8 : 1));
  const maxRaw = (maxDmg + Math.sqrt(maxDmg * maxDmg + 4 * maxDmg * effDf)) / 2;
  return Math.min(raw, maxRaw);
}

export function registerDanger(z: Omit<DangerZone, 'id'>): DangerZone {
  const list = (game.dangerZones ??= []);
  const item: DangerZone = { id: nextDangerId++, ...z };
  list.push(item);
  return item;
}

export function removeDanger(id: number): void {
  const idx = game.dangerZones?.findIndex((d) => d.id === id) ?? -1;
  if (idx >= 0) {
    vuaDi = { z: game.dangerZones!.splice(idx, 1)[0], t: game.t };
  }
}

/** Vùng vừa hết giờ báo: đòn rơi ngay sau khi vùng được gỡ */
let vuaDi: { z: DangerZone; t: number } | null = null;

/** Chỗ này đang đỏ, hoặc vừa đỏ trong nửa giây qua (T44: để biết người chơi có đứng trong vùng báo lúc trúng đòn không) */
export function vuaDo(pt: Point): boolean {
  const cu = vuaDi && game.t - vuaDi.t < 0.5 && game.t >= vuaDi.t ? [vuaDi.z] : [];
  return [...(game.dangerZones ?? []), ...cu].some((z) => isPointInDangerZone(pt, z));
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

export function drawFanDanger(z: DangerZone, k: number): void {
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

export function drawLineDanger(z: DangerZone, k: number): void {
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

export function drawRingGapDanger(z: DangerZone, k: number): void {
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

export function drawCircleDanger(x: number, y: number, r: number, k: number): void {
  gfx.ell(0, '#d8301c', x, y, r, r * 0.75, 0.2 + 0.14 * k);
  gfx.ell(0, '#ff5a3a', x, y, r * k, r * 0.75 * k, 0.42);
  gfx.ring(0, '#ffb09a', x, y, r, r * 0.75, 2, 0.92);
}

/** Vành khăn: lõi trống là chỗ đứng được */
function drawBandDanger(z: DangerZone, k: number): void {
  const ox = toPxX(z.x);
  const oy = toPxY(z.y);
  const oval = (r: number, rev = false) =>
    arcPts(0, 0, r * 1.6, 0, TAU, 40, rev).map((q) => ({ x: ox + q.x, y: oy + q.y * 0.75 }));
  const inner = z.innerR ?? 0;
  gLow.fillStyle(0xd8301c, 0.22 + 0.16 * k);
  gLow.fillPoints([...oval(z.r), ...oval(inner, true)], true);
  gLow.fillStyle(0xff5a3a, 0.36);
  gLow.fillPoints([...oval(inner + (z.r - inner) * k), ...oval(inner, true)], true);
  gfx.ring(0, '#ffb09a', z.x, z.y, z.r, z.r * 0.75, 2, 0.92);
  gfx.ring(0, '#ffb09a', z.x, z.y, inner, inner * 0.75, 2, 0.92);
}

/** Vẽ một vùng đỏ theo loại, k từ 0 tới 1 là đã báo bao lâu */
export function drawDanger(z: DangerZone, k: number): void {
  if (z.kind === 'fan') drawFanDanger(z, k);
  else if (z.kind === 'line') drawLineDanger(z, k);
  else if (z.kind === 'vanh') drawBandDanger(z, k);
  else if (z.kind === 'circle') drawCircleDanger(z.x, z.y, z.r, k);
  else drawRingGapDanger(z, k);
}

/** Đòn báo trước: hiện vùng đỏ warnT giây rồi gọi onHit, ai còn đứng trong vùng thì trúng. Đổi giai đoạn hay đặt lại trận thì hủy. */
export function warnStrike(
  e: Foe,
  spec: Omit<DangerZone, 'id' | 'createdAt' | 'endAt'>,
  warnT: number,
  dmgMul: number,
  onHit: (z: DangerZone) => void,
): void {
  const gen = e.fightGen ?? 0;
  const dz = registerDanger({ ...spec, cua: e, cong: dmgMul, createdAt: game.t, endAt: game.t + warnT });
  // con thú vừa đổi sang máy đồng đội giữ thì đòn dở của máy này thôi, vùng do tin báo (bao) thì ngược lại (O07B)
  const sai = () => e.dead || (e.fightGen ?? 0) !== gen || !!e.chu !== !!spec.bao;
  addFx({
    lay: 0,
    l: warnT,
    draw() {
      if (!sai()) drawDanger(dz, clamp(this.t / warnT, 0, 1));
    },
    end() {
      removeDanger(dz.id);
      if (sai()) return;
      onHit(dz);
      if (dmgMul > 0 && isPointInDangerZone(game.p, dz)) hurtHero(capBossRawAt(e.at * dmgMul));
    },
  });
}
