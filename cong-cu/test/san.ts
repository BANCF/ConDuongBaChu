// Dựng một sân đấu không cần trình duyệt, để thử luật và chạy bot thật nhanh.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ATLAS, REGION_IDS, WATER_MASK, readVfx } from '../../src/assets';
import { keys } from '../../src/core/input';
import { spawnFoe } from '../../src/core/foes';
import { build, game, setRunning, startMode } from '../../src/core/state';
import { stepGame } from '../../src/core/step';
import { prog } from '../../src/core/progress';
import { MASTERY_OLD_SAVE } from '../../src/data/cong-phap';
import { DEFAULT_LOOK } from '../../src/data/ngoai-hinh';
import type { Build, ElementId, GameMode, WeaponId } from '../../src/types';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const WEAPONS_ALL: WeaponId[] = ['kiem', 'dao', 'thuong', 'quyen', 'cung', 'truong'];
export const ELEMENTS_ALL: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'bang', 'phong', 'loi'];

Object.assign(ATLAS, JSON.parse(readFileSync(`${ROOT}public/assets/hinh/atlas.json`, 'utf8')));
readVfx(readFileSync(`${ROOT}public/assets/hinh/vfx.json`, 'utf8'));
for (const r of REGION_IDS) WATER_MASK[r] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${r}.nuoc.bin`));
const HANG = [
  'bc_bang_tinh',
  'bc_van_dang',
  'bc_huyet_nguyet',
  'bc_sa_tang',
  'bc_hoa_linh',
  'bc_than_lau',
  'bc_cu_kinh',
  'bc_kiem_lo',
  'bc_tinh_ngan',
  'bc_tuy_cung',
  'bc_kiep_dai',
];
for (const z of ['bt_thon', 'bt_nguyen', 'bt_dong', ...HANG]) {
  WATER_MASK[z] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${z}.nuoc.bin`));
}

/** Cố định Math.random để kết quả lặp lại được */
export function seed(n: number) {
  let s = n | 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function open(b: Partial<Build>, mode: GameMode = 'train', n = 1) {
  seed(n);
  const beast = b.org == 'yeu' ? 'ho_ly' : undefined;
  Object.assign(
    build,
    { reg: 'truc', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem', 'dao'], look: { ...DEFAULT_LOOK }, beast },
    b,
  );
  // nhân vật dựng sẵn là nhân vật mở hết chiêu như trước T29 (docs/35): vũ khí đang có ở Đại thành
  for (const w of build.wp) prog.mastery[w] = Math.max(prog.mastery[w] ?? 0, MASTERY_OLD_SAVE);
  startMode(mode);
  setRunning(false);
  release();
  return game;
}

export function release() {
  for (const k in keys) delete keys[k];
}

/** Chạy mô phỏng s giây */
export function run(s: number, each?: (i: number) => void) {
  for (let i = 0; i < Math.round(s * 60); i++) {
    each?.(i);
    stepGame(1 / 60);
  }
}

/** Xóa cọc cũ, đặt nhân vật ở (340, 330) và các cọc gỗ mới ở vị trí tương đối */
export function dummies(at: [number, number][]) {
  game.foes = [];
  game.p.x = 340;
  game.p.y = 330;
  for (const [x, y] of at) spawnFoe('coc', 340 + x, 330 + y);
}

/** Cộng dồn sát thương gây ra trong khi chạy f */
export function damageDuring(f: () => void) {
  let total = 0;
  const log = game.dmgLog;
  const push = log.push.bind(log);
  log.push = (q: [number, number]) => {
    total += q[1];
    return push(q);
  };
  f();
  return total;
}
