// Bot đi bí cảnh (T28, T78): né chậm nửa nhịp như người chơi thường, đánh con gần nhất, biết hái quả, tránh hố cát và nước dâng, biết bia nào đang được che.
import { trapAt } from '../../src/core/bay';
import { secretRun } from '../../src/core/bi-canh';
import { spareHeal } from '../../src/core/dan-duoc';
import { drinkPotion } from '../../src/core/hero-actions';
import { keys } from '../../src/core/input';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { skillSlots } from '../../src/core/rules';
import { game } from '../../src/core/state';
import { findPath } from '../../src/core/tim-duong';
import { isPointInDangerZone } from '../../src/core/vung-do';
import { world } from '../../src/core/world';
import { SECRETS } from '../../src/data/bi-canh';
import { castSlot } from '../../src/skills';
import type { Build, Point, WeaponId } from '../../src/types';
import { samDo, type MucDo } from './bo-do';
import { bamPhim } from './bot-ne';
import { open, release, run, seed } from './san';

const REACH: Partial<Record<WeaponId, number>> = { cung: 120, truong: 105 };
/** Bot nhìn thấy vạch đỏ rồi mới phản ứng sau chừng này giây, như người chơi thường */
const SLOW = 0.4;

function go(dx: number, dy: number) {
  if (dx > 1.5) keys.KeyD = 1;
  if (dx < -1.5) keys.KeyA = 1;
  if (dy > 1.5) keys.KeyS = 1;
  if (dy < -1.5) keys.KeyW = 1;
}

/** Hướng ra khỏi vùng đỏ hay chỗ hiểm gần nhất, thử tám hướng; null là đang đứng chỗ lành */
function escape(walking: boolean): Point | null {
  const p = game.p;
  const seen = (game.dangerZones ?? []).filter((z) => game.t - z.createdAt > SLOW);
  const hot = (q: Point) => seen.some((z) => isPointInDangerZone(q, z)) || !!trapAt(q);
  const bad = (q: Point) => hot(q) || !!world.wet?.(q.x, q.y);
  // hố cát chắn lối thì cứ lội qua, chỉ tránh khi đang đứng đánh ở đó
  if (!hot(p) || (walking && trapAt(p)?.k === 'ho')) return null;
  for (const d of [24, 44, 70, 100]) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      if (!bad(q)) return { x: q.x - p.x, y: q.y - p.y };
    }
  }
  return null;
}

export interface KetBiCanh {
  win: boolean;
  sec: number;
  wave: number;
  tru: string;
  minHp: number;
}

/** Đi hết một bí cảnh. ne: có né vùng đỏ và chỗ hiểm không; y: lúc đấu trùm để ý được mấy phần vùng đỏ */
export function diBiCanh(
  id: string,
  b: Partial<Build>,
  stage: number,
  seedN: number,
  muc: MucDo = 'chuanBi',
  ne = true,
  y = 0.8,
): KetBiCanh {
  const def = SECRETS[id];
  setProgress({ ...defaultProgress(), realm: def.boss?.realm ?? 1, stage, lenh: { [def.region]: 1 } });
  seed(seedN); // đồ của bot cũng bốc theo hạt này
  samDo(muc, b.wp![0])();
  open({ reg: def.region, ...b }, 'world', seedN);
  enterZone(def.zone, 'ra');
  const r = secretRun()!;
  const p = game.p;
  const reach = REACH[b.wp![0]] ?? 24;
  const giua = def.bossAt ?? [480, 330];
  const san = { x: giua[0], y: giua[1], r: 230 };
  let minHp = 1;
  let i = 0;
  let path: Point[] | null = null;
  let pathT = 0;
  const walk = (to: Point) => {
    if (i >= pathT) {
      path = findPath(p, to);
      pathT = i + 30;
    }
    while (path?.length && Math.hypot(path[0].x - p.x, path[0].y - p.y) < 4) path.shift();
    const q = path?.[0] ?? to;
    go(q.x - p.x, q.y - p.y);
  };
  for (; i < 60 * 260; i++) {
    if (world.zone?.id !== def.zone || r.phase === 'thang' || r.phase === 'thua') break;
    release();
    // phím H và phím số chỉ chạy qua bàn phím thật, bot phải gọi thẳng
    if (p.hp < p.max * 0.52 && p.potions + spareHeal() > 0 && p.potionT <= 0) drinkPotion();
    // bia đang được kiếm khí che thì đánh kiếm hồn trước
    const live = game.foes.filter((e) => !e.dead && e.hp > 0 && e.born <= 0 && !((e.invulnT ?? 0) > 0));
    const d = (a: Point) => Math.hypot(a.x - p.x, a.y - p.y);
    const e = live.length ? live.reduce((a, c) => (d(a) < d(c) ? a : c)) : null;
    // đấu trùm thì đánh như bot chúa vùng: biết chờ vùng đỏ nổ xong mới vào
    if (r.phase === 'tru' && def.boss && e && d(e) < 200) {
      bamPhim(e, b.wp![0], san, i, seedN, ne, { y, cho: true });
      run(1 / 60);
      minHp = Math.min(minHp, p.hp / p.max);
      continue;
    }
    const out = ne && escape(!e || d(e) > reach + e.r);
    if (out) {
      go(out.x, out.y);
    } else if (e) {
      if (d(e) > reach + e.r) walk(e);
      else if (reach > 60 && d(e) < reach * 0.5) {
        // lùi lại để bắn, nhưng không lùi vào vòng cổng ra
        const g = world.zone!.gates[0];
        if (d(g) < 60) go(world.zone!.w / 2 - p.x, world.zone!.h / 2 - p.y);
        else go(p.x - e.x, p.y - e.y);
      }
    } else if (def.luat?.k === 'qua' && r.phase !== 'tru') {
      const l = def.luat;
      const k = l.at.findIndex((_, j) => !r.qua[j]);
      walk(k >= 0 ? { x: l.at[k][0], y: l.at[k][1] } : { x: l.san.x, y: l.san.y + 60 });
    }
    if (e && d(e) < reach + e.r + 30) {
      keys.KeyJ = 1;
      if (i % 40 === 0) castSlot((i / 40) % Math.max(1, skillSlots().length));
    }
    run(1 / 60);
    minHp = Math.min(minHp, p.hp / p.max);
  }
  release();
  return { win: r.phase === 'thang', sec: i / 60, wave: r.wave, tru: r.phase, minHp };
}

/** Bốn lối tu, bốn vũ khí đầu tay */
export const BON_LOI: Partial<Build>[] = [
  { org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem', 'dao'] },
  { org: 'ma', path: ['the'], root: ['tho'], wp: ['dao', 'kiem'] },
  { org: 'yeu', path: ['hon'], root: ['bang', 'loi'], wp: ['thuong', 'kiem'] },
  { org: 'tien', path: ['linh', 'the', 'hon'], root: ['moc', 'thuy', 'kim'], wp: ['cung', 'kiem'] },
];
