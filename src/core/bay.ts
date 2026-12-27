// Địa hình nguy hiểm trong khu (T24, docs/40): vũng độc rút máu, cát lún níu chân, lốc cát cuốn người, đất cháy. Chỉ ảnh hưởng người chơi, quái quen đất nên không sao.
import type { Point, TerrainTrap, Zone } from '../types';
import { secretSpeedMul } from './bi-canh-luat-hoa-than';
import { addSparks, floatText } from './effects';
import { emit } from './events';
import { dist, rand } from './math';
import { game } from './state';
import { walkTo, world } from './world';

/** Vòng dẹt theo mặt đất: cao bằng bấy nhiêu phần rộng */
export const TRAP_FLAT = 0.72;
/** Nửa giây một nhịp, mỗi nhịp mất bấy nhiêu phần sinh lực tối đa */
export const TRAP_TICK = 0.5;
export const TRAP_HURT: Record<TerrainTrap['k'], number> = {
  doc: 0.025,
  lun: 0,
  loc: 0.02,
  lua: 0.035,
  ho: 0.03,
  trieu: 0.03,
  to: 0,
};
/** Chạy chậm lại còn bấy nhiêu khi giẫm vào */
export const TRAP_SPEED: Record<TerrainTrap['k'], number> = {
  doc: 0.82,
  lun: 0.5,
  loc: 0.8,
  lua: 0.95,
  ho: 0.5,
  trieu: 0.7,
  to: 0.45,
};
/** Tên và lời nhắc hiện giữa màn hình ở lần đầu giẫm phải trong ván */
const TRAP_WORD: Record<TerrainTrap['k'], [string, string]> = {
  doc: ['Vũng độc', 'Đứng trong đất tím thì mất máu dần, lướt né để băng qua'],
  lun: ['Cát lún', 'Chân bị níu lại, lướt né để thoát nhanh'],
  loc: ['Lốc cát', 'Bị cuốn đi và mất máu, tránh ra khỏi cột gió'],
  lua: ['Đất cháy', 'Đứng trên lửa thì mất máu dần'],
  ho: ['Hố cát nuốt người', 'Giẫm lên phiến đá hai bên thì hố lặng một lúc'],
  trieu: ['Nước dâng', 'Ngoài vòng sáng là nước xiết, chậm chân và mất máu dần'],
  to: ['Tơ nhện', 'Chân bị quấn lại, nhện quanh đó biết ngay có người. Lướt né để giật ra'],
};

/** Chỗ của nó lúc này: lốc cát đi qua đi lại, loại khác đứng yên */
export function trapPos(b: TerrainTrap, t = game.t): Point {
  if (!b.di) {
    return b;
  }
  const k = Math.sin(t * 0.55 + b.x);
  return { x: b.x + b.di[0] * k, y: b.y + b.di[1] * k };
}

export function inTrap(pt: Point, b: TerrainTrap): boolean {
  const q = trapPos(b);
  return Math.hypot(pt.x - q.x, (pt.y - q.y) / TRAP_FLAT) < b.r;
}

/** Chỗ nguy hiểm tạm để lại sau đòn đánh, còn bấy nhiêu giây */
export function addTrap(k: TerrainTrap['k'], x: number, y: number, r: number, l: number): void {
  const list = (game.bayTam = (game.bayTam ?? []).filter((b) => b.het > game.t));
  list.push({ k, x, y, r, het: game.t + l });
}
/** Vệt lửa linh thú để lại trên đài */
export const addFire = (x: number, y: number, r: number, l: number): void => addTrap('lua', x, y, r, l);

/** Giẫm vào tơ thì nhện con trong khoảng này đều hay */
const WEB_WAKE_R = 270;
function wakeSpiders(at: Point): void {
  for (const e of game.foes) {
    if (!e.dead && !e.retreat && !e.aggro && e.loai == 'to_thu' && dist(e, at) < WEB_WAKE_R) {
      e.aggro = true;
      floatText(e.x, e.y - 40, '!', '#ff9a4a', 0.7);
    }
  }
}

/** Chỗ nguy hiểm đang giẫm phải, hoặc null */
export function trapAt(pt: Point, zone: Zone | undefined = world.zone): TerrainTrap | null {
  for (const b of zone?.bay ?? []) {
    if (inTrap(pt, b)) {
      return b;
    }
  }
  for (const b of game.bayTam ?? []) {
    if (b.het > game.t && inTrap(pt, b)) {
      return b;
    }
  }
  // nước dâng: ngoài vòng mới là chỗ nguy hiểm (T28, Thận Lâu Hải Cung)
  const w = game.trieu;
  if (w && Math.hypot(pt.x - w.x, (pt.y - w.y) / TRAP_FLAT) > w.r) {
    return { k: 'trieu', x: w.x, y: w.y, r: w.r };
  }
  return null;
}

/** Hệ số tốc chạy của người chơi tại chỗ đang đứng */
export function terrainSpeed(): number {
  const k = game.mode === 'world' ? game.trap?.k : undefined;
  return (k ? TRAP_SPEED[k] : 1) * secretSpeedMul();
}

export function stepTerrain(dt: number): void {
  const p = game.p;
  // đang lướt né hay bay theo cột gió thì chân không chạm đất
  const b = p.dash || game.gio ? null : trapAt(p);
  if (!b) {
    game.trap = null;
    return;
  }
  if (b.k === 'to' && game.trap?.k !== 'to') {
    wakeSpiders(p);
  }
  const st = (game.trap = game.trap?.k === b.k ? game.trap : { k: b.k, t: 0.2 });
  const told = (game.trapTold ??= {});
  if (!told[b.k]) {
    told[b.k] = true;
    game.zoneNotice = { ten: TRAP_WORD[b.k][0], text: TRAP_WORD[b.k][1], t: 3.2 };
  }
  if (b.k === 'loc') {
    // gió cuốn quanh tâm lốc rồi hất dần ra ngoài
    const q = trapPos(b);
    const a = Math.atan2(p.y - q.y, p.x - q.x) + 0.85;
    walkTo(p, p.x + Math.cos(a) * 86 * dt, p.y + Math.sin(a) * 62 * dt);
  }
  st.t -= dt;
  if (st.t > 0) {
    return;
  }
  if (p.invulnT > 0) {
    return; // vừa trúng đòn thì chờ hết lúc bất tử mới tính tiếp, khỏi mất máu dồn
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
  const c = b.k === 'doc' ? '#c78cf0' : b.k === 'trieu' ? '#8ad8ff' : b.k === 'ho' ? '#e8c07c' : '#ff9a5e';
  floatText(p.x + rand(-6, 6), p.y - 30, '-' + Math.max(1, Math.round(d)), c, 0.9);
  addSparks(p.x, p.y - 6, c, 5, 60, { up: 50 });
}
