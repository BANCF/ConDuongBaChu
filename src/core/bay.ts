// Địa hình nguy hiểm trong khu (T24, docs/40): vũng độc rút máu, cát lún níu chân. Chỉ ảnh hưởng người chơi, quái quen đất nên không sao.
import type { Point, TerrainTrap, Zone } from '../types';
import { addSparks, floatText } from './effects';
import { emit } from './events';
import { rand } from './math';
import { game } from './state';
import { world } from './world';

/** Vòng dẹt theo mặt đất: cao bằng bấy nhiêu phần rộng */
export const TRAP_FLAT = 0.72;
/** Nửa giây một nhịp, mỗi nhịp mất bấy nhiêu phần sinh lực tối đa */
export const TRAP_TICK = 0.5;
export const TRAP_HURT: Record<TerrainTrap['k'], number> = { doc: 0.025, lun: 0, loc: 0.02, lua: 0.035 };
/** Chạy chậm lại còn bấy nhiêu khi giẫm vào */
export const TRAP_SPEED: Record<TerrainTrap['k'], number> = { doc: 0.82, lun: 0.5, loc: 0.8, lua: 0.95 };
const TRAP_WORD: Record<TerrainTrap['k'], string> = {
  doc: 'Vũng độc: đứng trong đất tím thì mất máu dần, lướt né để băng qua',
  lun: 'Cát lún: chân bị níu lại, lướt né để thoát nhanh',
  loc: 'Lốc cát: bị cuốn đi và mất máu, tránh ra khỏi cột gió',
  lua: 'Đất cháy: đứng trên lửa thì mất máu dần',
};

export const inTrap = (pt: Point, b: TerrainTrap): boolean => Math.hypot(pt.x - b.x, (pt.y - b.y) / TRAP_FLAT) < b.r;

/** Chỗ nguy hiểm đang giẫm phải, hoặc null */
export function trapAt(pt: Point, zone: Zone | undefined = world.zone): TerrainTrap | null {
  for (const b of zone?.bay ?? []) {
    if (inTrap(pt, b)) {
      return b;
    }
  }
  return null;
}

/** Hệ số tốc chạy của người chơi tại chỗ đang đứng */
export function terrainSpeed(): number {
  const k = game.mode === 'world' ? game.trap?.k : undefined;
  return k ? TRAP_SPEED[k] : 1;
}

export function stepTerrain(dt: number): void {
  const p = game.p;
  // đang lướt né thì chân không chạm đất
  const b = p.dash ? null : trapAt(p);
  if (!b) {
    game.trap = null;
    return;
  }
  const st = (game.trap = game.trap?.k === b.k ? game.trap : { k: b.k, t: 0.2 });
  const told = (game.trapTold ??= {});
  if (!told[b.k]) {
    told[b.k] = true;
    game.zoneNotice = { text: TRAP_WORD[b.k], t: 3.2 };
  }
  st.t -= dt;
  if (st.t > 0) {
    return;
  }
  st.t += TRAP_TICK;
  const hurt = TRAP_HURT[b.k];
  if (!hurt || p.hp <= 1) {
    return;
  }
  // mất máu dần chứ không gục hẳn vì địa hình
  const d = Math.min(p.hp - 1, p.max * hurt);
  p.hp -= d;
  game.lastCombatT = game.t;
  emit('hurt');
  const c = b.k === 'doc' ? '#c78cf0' : '#ff9a5e';
  floatText(p.x + rand(-6, 6), p.y - 30, '-' + Math.max(1, Math.round(d)), c, 0.9);
  addSparks(p.x, p.y - 6, c, 5, 60, { up: 50 });
}
