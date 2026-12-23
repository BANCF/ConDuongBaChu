// Công thức chỉ số nhân vật và quy tắc chia linh căn cho từng chiêu.
import type { HeldId, PathId, WeaponId } from '../types';
import { build, game } from './state';
import { ORIGINS, PATH_SHARE } from '../data/builds';

export function heroStats() {
  const s = PATH_SHARE[build.path.length];
  const h = (p) => (build.path.includes(p) ? s : 0);
  const o = build.org;
  return {
    max: 200 * (1 - 0.1 * h('linh') + 0.22 * h('the') - 0.04 * h('hon') + (o == 'ma' ? -0.08 : o == 'yeu' ? 0.02 : 0)),
    atk: 20 * (1 + 0.18 * h('linh') - 0.04 * h('the') + (o == 'ma' ? 0.1 : 0)),
    df: 10 * (1 + 0.35 * h('the')),
    crit: 0.1 + 0.15 * h('hon'),
    cooldownCut: 0.2 * h('hon'),
    pen: 0.3 * h('hon'),
    lifesteal: o == 'ma' ? 0.012 : 0,
    rootBonus: [0, 1, 1.06, 1.12][build.root.length],
  };
}

/** Khởi, các chiêu nối theo đại đạo, hợp, xuất thân */
export const skillsOf = (w: WeaponId) => [w + '_k', ...build.path.map((p) => w + '_' + p), w + '_h', ORIGINS[build.org].sk];

/** Món đang cầm. Chưa có vũ khí thì là tay không. */
export const heldWeapon = (): HeldId => build.wp[game ? game.p.weaponIdx : 0] ?? 'tay';

/** Món còn lại để đổi sang, không có thì null */
export const spareWeapon = (): WeaponId | null => (build.wp.length > 1 ? build.wp[game ? game.p.weaponIdx ^ 1 : 1] : null);

/** Các ô chiêu của món đang cầm. Tay không thì chưa có chiêu nào. */
export const skillSlots = (): string[] => {
  const w = heldWeapon();
  return w == 'tay' ? [] : skillsOf(w);
};

// chiêu mở và chiêu cuối theo linh căn 1; chiêu đại đạo lần lượt theo linh căn 2, 3
export const skillElement = (k: string) => {
  const q = k.split('_')[1];
  const i = q && !'kh'.includes(q) ? 1 + build.path.indexOf(q as PathId) : 0;
  return ORIGINS[k] || k == 'leap'
    ? null
    : build.root[i] || build.root[i - 2] || build.root[build.root.length > 1 ? 1 : 0] || build.root[0];
};

export const rootAt = (i: number) => build.root[i] || build.root[0];
