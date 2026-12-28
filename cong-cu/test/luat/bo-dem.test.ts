// Trần vật vẽ của các bộ binh khí riêng (T111, docs/117): năm cọc gỗ, ba linh căn khác hệ, mỗi chiêu nhiều nhất 60 vật cùng lúc.
// Chiêu hợp kéo theo nổ linh căn chung của cả game (vũ khí gốc lên tới 93) nên được 80.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { BO_PRE, BO_RIENG } from '../../../src/data/bo-binh';
import { SKILLS } from '../../../src/data/skills';
import { GEAR } from '../../../src/data/trang-bi';
import { castNow } from '../../../src/skills';
import type { DangId, ElementId } from '../../../src/types';
import { dummies, open, run } from '../san';

const COC: [number, number][] = [
  [56, 0],
  [76, 22],
  [76, -22],
  [102, 8],
  [118, -14],
];

/** Số vật nhiều nhất cùng lúc của một chiêu, kèm nơi sinh nhiều nhất để dễ sửa */
function dem(d: DangId, k: string): { n: number; noi: string } {
  const m = Object.keys(GEAR).find((b) => GEAR[b].dang === d && GEAR[b].cap === 4)!;
  const el: ElementId = GEAR[m].el ?? 'phong';
  let n = 0;
  let noi = '';
  for (const hat of [1, 2, 3]) {
    setProgress(defaultProgress());
    open({ wp: [meCua(d)], root: [el, 'hoa', 'loi'], path: ['linh', 'the', 'hon'] }, 'train', hat);
    prog.gear.eq.wp = { b: m, g: 3, r: 0, af: [], el } as never;
    dummies(COC);
    seedSeals(d, 3);
    run(0.27);
    const goc = new WeakMap<object, string>();
    const moc = () => {
      if (!Object.prototype.hasOwnProperty.call(game.fx, 'push')) {
        Object.defineProperty(game.fx, 'push', {
          configurable: true,
          value(this: object[], ...a: object[]) {
            const s = (new Error().stack ?? '').split('\n').slice(2, 7);
            const ten = s.map((q) => /at (?:Module\.|Object\.)?([\w$.]+) /.exec(q)?.[1]).filter(Boolean);
            a.forEach((o) => goc.set(o, ten.join(' < ')));
            return Array.prototype.push.apply(this, a);
          },
        });
      }
    };
    moc();
    castNow(k, game.foes[0]);
    run(4.4, () => {
      moc();
      const s = game.fx.length + game.shots.length;
      if (s > n) {
        n = s;
        const c: Record<string, number> = {};
        for (const f of game.fx) {
          const g = goc.get(f) ?? '?';
          c[g] = (c[g] ?? 0) + 1;
        }
        const l = Object.entries(c).sort((a, b) => b[1] - a[1]);
        noi = l
          .slice(0, 4)
          .map(([a, b]) => `${b} ${a}`)
          .join(' | ');
      }
    });
  }
  return { n, noi };
}

describe('trần vật vẽ của bộ binh khí riêng (T111)', () => {
  it.each(Object.keys(BO_RIENG) as DangId[])('%s: chiêu thường tới 60 vật, chiêu hợp tới 80', (d) => {
    const qua = Object.keys(SKILLS)
      .filter((k) => k.startsWith(BO_PRE[d] + '_'))
      .map((k) => ({ k, ...dem(d, k) }))
      .filter((o) => o.n > (o.k.endsWith('_h') ? 80 : 60))
      .map((o) => `${o.k} ${o.n}: ${o.noi}`);
    expect(qua).toEqual([]);
  });
});
