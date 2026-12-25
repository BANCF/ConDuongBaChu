// Đo Băng Tinh Quật (T28): bot không né qua ba đợt và Thủ Vệ. Viên mãn thắng gần hết, Trung kỳ thắng không quá 3/4, lượt thắng xong trong giờ đếm.
import { afterAll, describe, expect, it } from 'vitest';
import { secretRun } from '../../../src/core/bi-canh';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import type { Build } from '../../../src/types';
import { samDo, type MucDo } from '../bo-do';
import { open, run } from '../san';
const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyH', 'Digit1', 'Digit2', 'Digit3', 'Digit4'];
function trial(b: Partial<Build>, stage: number, seedN: number) {
  setProgress({ ...defaultProgress(), stage, lenh: { tuyet: 1 } });
  samDo((process.env.MUC ?? 'chuanBi') as MucDo, b.wp![0])();
  open({ reg: 'tuyet', ...b }, 'world', seedN);
  enterZone('bc_bang_tinh', 'ra');
  const r = secretRun()!;
  let minHp = 1,
    i = 0;
  for (; i < 60 * 320; i++) {
    if (world.zone?.id !== 'bc_bang_tinh') break;
    if (r.phase === 'thang') break;
    for (const k of MOVE) delete keys[k];
    const p = game.p;
    if (p.hp < p.max * 0.35) keys.KeyH = 1;
    const live = game.foes.filter((e) => !e.dead && e.hp > 0 && e.born <= 0);
    if (live.length) {
      const d = (a: { x: number; y: number }) => Math.hypot(a.x - p.x, a.y - p.y);
      const e = live.reduce((a, c) => (d(a) < d(c) ? a : c));
      const dx = e.x - p.x,
        dy = e.y - p.y;
      if (d(e) > 28) {
        if (dx > 6) keys.KeyD = 1;
        if (dx < -6) keys.KeyA = 1;
        if (dy > 6) keys.KeyS = 1;
        if (dy < -6) keys.KeyW = 1;
      } else if (i % 40 === 0) keys['Digit' + (1 + ((i / 40) % 4))] = 1;
      else keys.KeyJ = 1;
    }
    run(1 / 60);
    minHp = Math.min(minHp, p.hp / p.max);
  }
  for (const k in keys) delete keys[k];
  return { win: r.phase === 'thang', sec: i / 60, wave: r.wave, minHp };
}
const BUILDS: Partial<Build>[] = [
  { org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem', 'dao'] },
  { org: 'ma', path: ['the'], root: ['tho'], wp: ['dao', 'kiem'] },
  { org: 'yeu', path: ['hon'], root: ['bang', 'loi'], wp: ['thuong', 'kiem'] },
  { org: 'tien', path: ['linh', 'the', 'hon'], root: ['moc', 'thuy', 'kim'], wp: ['cung', 'kiem'] },
];

function rate(stage: number) {
  const rs = BUILDS.flatMap((b, n) => [1, 2].map((s) => trial(b, stage, 30 + n * 7 + s)));
  return { wins: rs.filter((r) => r.win).length, all: rs };
}

describe('cân bằng Băng Tinh Quật', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('bot không né: Viên mãn thắng ít nhất 7/8, Trung kỳ thắng 2/8 tới 6/8, mọi lượt thắng xong dưới 150 giây', () => {
    const top = rate(4);
    const low = rate(2);
    const tag = (x: ReturnType<typeof rate>) => x.all.map((r) => `${r.win ? 'T' : 'B'}${Math.round(r.sec)}s`).join(' ');
    expect(top.wins, tag(top)).toBeGreaterThanOrEqual(7);
    expect(low.wins, tag(low)).toBeGreaterThanOrEqual(2);
    expect(low.wins, tag(low)).toBeLessThanOrEqual(6);
    for (const r of [...top.all, ...low.all].filter((q) => q.win)) {
      expect(r.sec).toBeLessThan(150);
    }
  });
});
