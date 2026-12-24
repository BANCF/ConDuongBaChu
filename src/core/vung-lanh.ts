// Chỗ quái không được vào: vùng an toàn trong thôn, quanh cổng và quanh Truyền Tống Trận (docs/23, tách khỏi packs.ts ở T43).
import type { Foe, Point, Zone } from '../types';
import { TRAN_SAFE_R } from './truyen-tong';
import { world } from './world';

export const GATE_SAFE_R = 150;

export function inSafeZone(pt: Point, zone: Zone | undefined = world.zone, pad = 0): boolean {
  if (!zone?.safe) {
    return false;
  }
  return Math.hypot(pt.x - zone.safe.x, pt.y - zone.safe.y) < zone.safe.r + pad;
}

export function nearAnyGate(pt: Point, zone: Zone | undefined = world.zone, limit = GATE_SAFE_R): boolean {
  if (!zone) {
    return false;
  }
  for (const g of zone.gates) {
    if (Math.hypot(pt.x - g.x, pt.y - g.y) < limit) {
      return true;
    }
  }
  return !!zone.tran && Math.hypot(pt.x - zone.tran.x, pt.y - zone.tran.y) < Math.min(limit, TRAN_SAFE_R);
}

/** Đẩy quái ra khỏi vùng an toàn, vòng 150 đơn vị quanh cổng và vòng quanh Truyền Tống Trận. */
export function keepOutOfSanctuaries(e: Foe): void {
  const z = world.zone;
  if (!z) {
    return;
  }
  if (z.safe) {
    const minD = z.safe.r + e.r;
    const dx = e.x - z.safe.x;
    const dy = e.y - z.safe.y;
    const d = Math.hypot(dx, dy);
    if (d < minD) {
      const nx = d > 0.01 ? dx / d : 1;
      const ny = d > 0.01 ? dy / d : 0;
      e.x = z.safe.x + nx * minD;
      e.y = z.safe.y + ny * minD;
    }
  }
  const pushOut = (g: Point, r: number) => {
    const dx = e.x - g.x;
    const dy = e.y - g.y;
    const d = Math.hypot(dx, dy);
    if (d < r) {
      const nx = d > 0.01 ? dx / d : e.home ? (e.home.x >= g.x ? 1 : -1) : 1;
      const ny = d > 0.01 ? dy / d : 0;
      e.x = g.x + nx * r;
      e.y = g.y + ny * r;
    }
  };
  for (const g of z.gates) {
    pushOut(g, GATE_SAFE_R);
  }
  if (z.tran) {
    pushOut(z.tran, TRAN_SAFE_R);
  }
}
