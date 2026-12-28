// Vùng đỏ báo trước đòn của linh thú: ghi vùng, vẽ vùng, tính trúng, kẹp sát thương. Dùng chung cho Bạch Hổ (T20) và ba linh thú T24.
import { TRUM } from '../data/canh-gioi';
import { HO_THE } from '../data/weapons';
import type { DangerZone, Foe, Point } from '../types';
import { hurtHero } from './damage';
import { addFx } from './effects';
import { TAU, angleTo, clamp, dist } from './math';
import { heldWeapon } from './rules';
import { game } from './state';
import { laTrum, lienTrung, nangTruocTrum } from './uy-trum';
import { formMul } from './yeu-than';
import { veDuong, veQuat, veVanh, veVung } from '../render/bao-don';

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

/** Kẹp công của một đòn trùm sao cho một phát không lấy quá TRUM.tran sinh lực đầy của người chơi, kể cả khi món đang cầm
 *  chịu đòn nặng hơn (HO_THE, T45). Món chịu nhẹ hơn thì vẫn được nhẹ hơn mức trần. */
export function capBossRawAt(raw: number, ap = 1, tran: number = TRUM.tran): number {
  const p = game.p;
  // trùm hơn bậc thì trần cũng cao hơn: hơn hai kỳ là một đòn mất sáu phần mười (T55)
  const maxDmg = (p.max * tran * Math.max(1, ap)) / Math.max(1, HO_THE[heldWeapon()]) / nangTruocTrum(raw);
  const effDf = Math.max(1, p.df * formMul('df') * (p.steel > 0 ? 1.8 : 1));
  const maxRaw = (maxDmg + Math.sqrt(maxDmg * maxDmg + 4 * maxDmg * effDf)) / 2;
  return Math.min(raw, maxRaw);
}

/** Đòn báo trước của trùm e trúng người: kẹp trần một đòn, rồi nặng thêm nếu vừa trúng mấy đòn liền (T78) */
export function danTrum(e: Foe, raw: number): void {
  if (!laTrum(e)) {
    hurtHero(capBossRawAt(raw, e.ap, e.bong ? TRUM.tranBong : TRUM.tran));
    return;
  }
  // đang đầy sinh lực thì không bao giờ gục vì đúng một đòn
  const het = TRUM.tranLien / (TRUM.tran * Math.max(1, e.ap ?? 1));
  hurtHero(capBossRawAt(raw, e.ap), Math.min(lienTrung(), Math.max(1, het)));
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

export function drawFanDanger(z: DangerZone, k: number): void {
  veQuat(z.x, z.y, z.r, z.a ?? 0, z.arc ?? 0.82, k);
}

export function drawLineDanger(z: DangerZone, k: number): void {
  veDuong(z.x, z.y, z.a ?? 0, z.len ?? 240, z.halfW ?? 34, k);
}

export function drawRingGapDanger(z: DangerZone, k: number): void {
  const g = z.a ?? 0;
  const ho = z.arc ?? 0.56;
  const inner = z.innerR ?? 26;
  veVanh(z.x, z.y, inner, z.r, k, { a0: g + ho, a1: g + TAU - ho, vao: true });
  veVung(z.x, z.y, inner, k, 1);
}

export function drawCircleDanger(x: number, y: number, r: number, k: number): void {
  veVung(x, y, r, k);
}

/** Vành khăn: lõi trống là chỗ đứng được */
function drawBandDanger(z: DangerZone, k: number): void {
  veVanh(z.x, z.y, z.innerR ?? 0, z.r, k, { det: 0.75 });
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
      if (dmgMul > 0 && isPointInDangerZone(game.p, dz)) danTrum(e, e.at * dmgMul);
    },
  });
}
