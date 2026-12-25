// Đo sáu bí cảnh mới (T28): bot né chậm nửa nhịp, đánh gần nhất, biết hái quả, tránh hố cát và nước dâng.
// Đúng kỳ khuyên dùng thì qua được phần nhiều, xong trong giờ đếm. BC=bc_sa_tang đo riêng một nơi, BC_OUT ghi bảng số.
import { writeFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { trapAt } from '../../../src/core/bay';
import { secretRun } from '../../../src/core/bi-canh';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { findPath } from '../../../src/core/tim-duong';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { world } from '../../../src/core/world';
import { SECRETS } from '../../../src/data/bi-canh';
import { SECRETS_MOI } from '../../../src/data/bi-canh-moi';
import type { Build, Point, WeaponId } from '../../../src/types';
import { samDo, type MucDo } from '../bo-do';
import { open, release, run } from '../san';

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

function trial(id: string, b: Partial<Build>, stage: number, seedN: number) {
  const def = SECRETS[id];
  setProgress({ ...defaultProgress(), stage, lenh: { [def.region]: 1 } });
  samDo((process.env.MUC ?? 'chuanBi') as MucDo, b.wp![0])();
  open({ reg: def.region, ...b }, 'world', seedN);
  enterZone(def.zone, 'ra');
  const r = secretRun()!;
  const p = game.p;
  const reach = REACH[b.wp![0]] ?? 24;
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
    if (p.hp < p.max * 0.4) keys.KeyH = 1;
    const live = game.foes.filter((e) => !e.dead && e.hp > 0 && e.born <= 0 && !((e.invulnT ?? 0) > 0));
    const d = (a: Point) => Math.hypot(a.x - p.x, a.y - p.y);
    const e = live.length ? live.reduce((a, c) => (d(a) < d(c) ? a : c)) : null;
    const out = escape(!e || d(e) > reach + e.r);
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
      if (i % 40 === 0) keys['Digit' + (1 + ((i / 40) % 4))] = 1;
    }
    run(1 / 60);
    minHp = Math.min(minHp, p.hp / p.max);
  }
  release();
  return { win: r.phase === 'thang', sec: i / 60, wave: r.wave, tru: r.phase, minHp };
}

const BUILDS: Partial<Build>[] = [
  { org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem', 'dao'] },
  { org: 'ma', path: ['the'], root: ['tho'], wp: ['dao', 'kiem'] },
  { org: 'yeu', path: ['hon'], root: ['bang', 'loi'], wp: ['thuong', 'kiem'] },
  { org: 'tien', path: ['linh', 'the', 'hon'], root: ['moc', 'thuy', 'kim'], wp: ['cung', 'kiem'] },
];

function rate(id: string, stage: number) {
  const all = BUILDS.flatMap((b, n) => [1, 2].map((s) => trial(id, b, stage, 30 + n * 7 + s)));
  const tag = all.map((r) => `${r.win ? 'T' : 'B'}${Math.round(r.sec)}s/d${r.wave}/mau${Math.round(r.minHp * 100)}`).join(' ');
  return { wins: all.filter((r) => r.win).length, all, tag };
}

const LIST = Object.values(SECRETS_MOI).filter((d) => !process.env.BC || process.env.BC.split(',').includes(d.id));

describe('cân bằng sáu bí cảnh mới', () => {
  const out: string[] = [];
  afterAll(() => {
    setProgress(defaultProgress());
    if (process.env.BC_OUT) writeFileSync(process.env.BC_OUT, out.join('\n') + '\n');
  });
  for (const d of LIST) {
    it(`${d.name}: đúng kỳ khuyên dùng thắng ít nhất 4/8, Viên mãn ít nhất 6/8, lượt thắng xong trong giờ đếm`, () => {
      const band = rate(d.id, d.band[1]);
      const top = d.band[1] === 4 ? band : rate(d.id, 4);
      out.push(`${d.name} kỳ ${d.band[1]}: ${band.wins}/8 ${band.tag}`, `${d.name} Viên mãn: ${top.wins}/8 ${top.tag}`);
      expect(band.wins, band.tag).toBeGreaterThanOrEqual(4);
      expect(top.wins, top.tag).toBeGreaterThanOrEqual(6);
    });
  }
});
