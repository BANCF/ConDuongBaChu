import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { keys } from '../../../src/core/input';
import { game } from '../../../src/core/state';
import { SKILLS } from '../../../src/data/skills';
import { castNow, castSlot, SKILL_CAST } from '../../../src/skills';
import { damageDuring, dummies, ELEMENTS_ALL, open, release, run, WEAPONS_ALL } from '../san';

const pair = (w: any): any => [w, w == 'kiem' ? 'dao' : 'kiem'];
const reach = (w: string) => (w == 'cung' || w == 'truong' ? 80 : 32);
const around = (w: string): [number, number][] => [
  [reach(w), 0],
  [reach(w) + 14, -20],
  [reach(w) + 14, 20],
  [reach(w) + 34, 0],
];

describe('30 chiêu theo vũ khí', () => {
  for (const w of WEAPONS_ALL)
    for (const s of ['k', 'linh', 'the', 'hon', 'h'])
      it(`${w}_${s} chạy với cả 8 linh căn và gây sát thương`, () => {
        for (const el of ELEMENTS_ALL) {
          open({ wp: pair(w), root: [el], path: ['linh', 'the', 'hon'] });
          // Huyền Giáp Hộ Trận chỉ đánh quanh người nên phải đứng gần
          dummies(around(w == 'truong' && s == 'the' ? 'kiem' : w));
          seedSeals(w, 4);
          const d = damageDuring(() => {
            castNow(`${w}_${s}`, game.foes[0]);
            run(4);
          });
          expect(d, el).toBeGreaterThan(20);
        }
      });
});

describe('48 cặp vũ khí và linh căn', () => {
  for (const w of WEAPONS_ALL)
    it(`${w}: đòn kết chạy hiệu ứng của mọi linh căn`, () => {
      for (const el of ELEMENTS_ALL) {
        open({ wp: pair(w), root: [el] });
        dummies(around(w));
        keys.KeyJ = 1;
        run(4);
        release();
        expect(game.verbs, el).toBeGreaterThanOrEqual(1);
      }
    });
  for (const w of WEAPONS_ALL)
    it(`${w}: trọng kích tụ ngắn và tụ đầy đều trúng`, () => {
      for (const hold of [0.35, 0.95]) {
        open({ wp: pair(w), root: ['hoa', 'loi'] });
        dummies(around(w));
        const d = damageDuring(() => {
          keys.KeyK = 1;
          run(hold);
          release();
          run(2);
        });
        expect(game.heavies).toBe(1);
        expect(d).toBeGreaterThan(10);
      }
    });
});

describe('điều kiện ra chiêu', () => {
  it('mỗi chiêu trong dữ liệu có hàm thực hiện và ngược lại', () => {
    expect(Object.keys(SKILL_CAST).sort()).toEqual(Object.keys(SKILLS).sort());
  });

  it('chưa hồi hoặc thiếu linh lực thì không ra', () => {
    open({}, 'fight');
    game.p.mp = 100;
    castSlot(0);
    castSlot(0);
    expect(game.casts).toBe(1);
    game.p.cd = {};
    game.p.mp = 5;
    castSlot(0);
    expect(game.casts).toBe(1);
  });

  it('liên hoàn cộng dồn tối đa 3 và mất sau 4 giây', () => {
    open({ path: ['linh', 'the', 'hon'] });
    dummies(around('kiem'));
    for (const i of [0, 1, 2, 3, 0, 1]) {
      game.p.cd = {};
      game.p.mp = 100;
      game.p.dash = null;
      castSlot(i);
      run(0.6);
    }
    expect(game.p.link).toBe(3);
    run(4.2);
    expect(game.p.link).toBe(0);
  });
});
