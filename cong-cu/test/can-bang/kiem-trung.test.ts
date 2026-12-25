// Đo Tuyết Vực Kiếm Trủng (T24): bot không né phá 4 kiếm bia, qua 4 đợt kiếm hồn và Kiếm Hồn cổ. Viên mãn thắng phần lớn, Hậu kỳ khó, lượt thắng xong trong giờ đếm.
import { writeFileSync } from 'node:fs';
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
  enterZone('bc_kiem_trung', 'ra');
  const r = secretRun()!;
  let minHp = 1,
    i = 0;
  for (; i < 60 * 300; i++) {
    if (world.zone?.id !== 'bc_kiem_trung') break;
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
  return { win: r.phase === 'thang', sec: i / 60, wave: r.wave, broken: r.broken, minHp };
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

describe('cân bằng Tuyết Vực Kiếm Trủng', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('bot không né: Viên mãn thắng ít nhất 6/8, Hậu kỳ thắng tối đa 4/8, mọi lượt thắng xong dưới 210 giây', () => {
    const top = rate(4);
    const low = rate(3);
    const tag = (x: ReturnType<typeof rate>) =>
      x.all.map((r) => `${r.win ? 'T' : 'B'}${Math.round(r.sec)}s/bia${r.broken}/mau${Math.round(r.minHp * 100)}`).join(' ');
    if (process.env.KT_OUT) {
      writeFileSync(process.env.KT_OUT, `Viên mãn ${top.wins}/8: ${tag(top)}\nHậu kỳ ${low.wins}/8: ${tag(low)}\n`);
    }
    expect(top.wins, tag(top)).toBeGreaterThanOrEqual(6);
    expect(low.wins, tag(low)).toBeLessThanOrEqual(4);
    for (const r of [...top.all, ...low.all].filter((q) => q.win)) {
      expect(r.sec).toBeLessThan(210);
    }
  });
});
