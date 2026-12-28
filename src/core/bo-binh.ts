// Bộ binh khí đang dùng (T111, docs/117): món trong ô thuộc bộ nào, chiêu nào của bộ nào, tên và khí ấn của bộ.
import { BO_PRE, BO_RIENG, type AnKieu } from '../data/bo-binh';
import { DANG_BINH } from '../data/dang-binh';
import { GEAR } from '../data/trang-bi';
import { SEAL_INFO, WEAPONS } from '../data/weapons';
import type { BoId, DangId, WeaponId } from '../types';
import { prog } from './progress';
import { build, game } from './state';

const laGoc = (b: string): b is WeaponId => Object.hasOwn(WEAPONS, b);

/** Dạng của món nằm ở ô thứ i (0 chính, 1 phụ); null khi là vũ khí thường hoặc món không khớp loại đang dùng */
export function dangCuaO(i: number): DangId | null {
  const w = build.wp[i];
  const item = w && prog.gear.eq[i == 1 ? 'wp2' : 'wp'];
  const def = item ? GEAR[item.b] : undefined;
  return def && def.w === w ? (def.dang ?? null) : null;
}

/** Bộ của món ở ô thứ i, null khi ô không có vũ khí */
export function boO(i: number): BoId | null {
  const w = build.wp[i];
  if (!w) {
    return null;
  }
  const d = dangCuaO(i);
  return d && BO_RIENG[d] ? d : w;
}

/** Bộ của món đang cầm, 'tay' khi tay không */
export const boCam = (): BoId | 'tay' => boO(game ? game.p.weaponIdx : 0) ?? 'tay';

/** Bộ của món còn lại, null khi chỉ có một món */
export const boPhu = (): BoId | null => (build.wp.length > 1 ? boO(game ? game.p.weaponIdx ^ 1 : 1) : null);

/** Mọi bộ người chơi đang mang theo */
export const boMang = (): BoId[] => build.wp.map((_, i) => boO(i)!);

/** Loại gốc của một bộ: quyết định thế cầm, tầm đánh, hộ thể */
export const meCua = (b: BoId): WeaponId => (laGoc(b) ? b : DANG_BINH[b].me);

/** Tên ngắn của bộ: Kiếm, Phiến */
export const boTen = (b: BoId): string => (laGoc(b) ? WEAPONS[b].t : DANG_BINH[b].n);

/** Tiền tố mã chiêu của bộ */
export const boPre = (b: BoId): string => (laGoc(b) ? b : BO_PRE[b]);

const THEO_PRE: Record<string, BoId> = Object.fromEntries([
  ...Object.keys(WEAPONS).map((w) => [w, w]),
  ...Object.entries(BO_PRE).map(([d, p]) => [p, d]),
]);

/** Chiêu k thuộc bộ nào; null với chiêu dùng chung, chiêu xuất thân, chiêu yêu hình */
export const boCua = (k: string): BoId | null => THEO_PRE[k.split('_')[0]] ?? null;

/** Khí ấn của bộ */
export const anCua = (b: BoId): { n: string; ic: string; d: string } =>
  laGoc(b) ? SEAL_INFO[b] : (BO_RIENG[b]?.an ?? SEAL_INFO[meCua(b)]);

/** Khí ấn của bộ nằm ở đâu */
export const anKieu = (b: BoId): AnKieu =>
  laGoc(b) ? (b == 'cung' ? 'quai' : b == 'kiem' || b == 'quyen' ? 'than' : 'dat') : (BO_RIENG[b]?.an.kieu ?? 'dat');
