// Tra cứu dạng binh khí và hệ màu của món đang cầm trên tay (T87).
import type { DangId } from '../data/dang-binh';
import { GEAR, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import { prog } from './progress';
import { heldWeapon } from './rules';
import { game } from './state';

/** Dạng của vũ khí nằm ở ô `slot` ('wp' hoặc 'wp2'), hoặc null nếu là vũ khí thường / ô trống */
export function dangO(slot: Extract<GearSlot, 'wp' | 'wp2'>): DangId | null {
  const item = prog.gear.eq[slot];
  if (!item) {
    return null;
  }
  return GEAR[item.b]?.dang ?? null;
}

/** Dạng của món đang cầm hiện tại, hoặc null khi cầm tay không hoặc cầm vũ khí loại gốc */
export function dangCam(): DangId | null {
  const w = heldWeapon();
  if (w === 'tay') {
    return null;
  }
  const slot: Extract<GearSlot, 'wp' | 'wp2'> = game && game.p.weaponIdx === 1 ? 'wp2' : 'wp';
  const item = prog.gear.eq[slot];
  if (!item) {
    return null;
  }
  const def = GEAR[item.b];
  return def && def.w === w ? (def.dang ?? null) : null;
}

/** Hệ màu của món vũ khí đang cầm (để vệt chém, tia, mũi tên mang màu theo hệ món); không có thì dùng fallback */
export function monEl(fallback: ElementId): ElementId {
  const w = heldWeapon();
  if (w === 'tay') {
    return fallback;
  }
  const slot: Extract<GearSlot, 'wp' | 'wp2'> = game && game.p.weaponIdx === 1 ? 'wp2' : 'wp';
  const item = prog.gear.eq[slot];
  if (!item) {
    return fallback;
  }
  const def = GEAR[item.b];
  return def && def.w === w ? def.el : fallback;
}
