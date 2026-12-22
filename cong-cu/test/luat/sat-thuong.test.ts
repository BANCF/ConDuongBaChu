import { describe, expect, it } from 'vitest';
import { addShield, hitFoe, hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { game } from '../../../src/core/state';
import { REACTIONS } from '../../../src/data/elements';
import { damageDuring, dummies, open, run } from '../san';

describe('sát thương', () => {
  it('đúng công thức công * hệ số * công / (công + thủ)', () => {
    open({ path: ['the'], root: ['tho'] });
    dummies([[40, 0]]);
    const { atk } = game.p;
    game.p.crit = 0;
    const d = damageDuring(() => hitFoe(game.foes[0], 2, null));
    expect(d).toBeCloseTo((atk * 2 * atk) / (atk + game.foes[0].df), 6);
  });

  it('chí mạng nhân 1,5', () => {
    open({ root: ['tho'] });
    dummies([[40, 0]]);
    game.p.crit = 0;
    const a = damageDuring(() => hitFoe(game.foes[0], 1, null));
    const b = damageDuring(() => hitFoe(game.foes[0], 1, null, { crit: 1 }));
    expect(b / a).toBeCloseTo(1.5, 6);
  });

  it('khiên không vượt 60% sinh lực và đỡ thay máu', () => {
    open({}, 'fight');
    const p = game.p;
    addShield(9999, 5);
    expect(p.shieldHp).toBeCloseTo(p.max * 0.6, 6);
    hurtHero(20);
    expect(p.hp).toBe(p.max);
  });

  it('đang miễn thương thì không mất máu', () => {
    open({}, 'fight');
    game.p.invulnT = 0.3;
    hurtHero(50);
    expect(game.p.hp).toBe(game.p.max);
  });

  it('boss chỉ chịu 35% thời gian choáng', () => {
    open({}, 'fight');
    spawnFoe('boss', 360, 200);
    const e = game.foes[0];
    e.born = 0;
    hitFoe(e, 0.1, null, { stun: 1 });
    expect(e.stun).toBeCloseTo(0.35, 6);
  });
});

describe('phản ứng thuộc tính', () => {
  it.each(Object.keys(REACTIONS))('%s kích được từ cả hai chiều', (key) => {
    const [a, b] = key.split('+') as any[];
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      open({ root: [x, y] });
      dummies([
        [40, 0],
        [70, 10],
      ]);
      hitFoe(game.foes[0], 1, x);
      hitFoe(game.foes[0], 1, y);
      run(0.5);
      expect(game.reactions).toBe(1);
    }
  });
});
