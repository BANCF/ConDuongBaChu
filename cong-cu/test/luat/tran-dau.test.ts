import { describe, expect, it } from 'vitest';
import { castSlot } from '../../../src/skills';
import { game } from '../../../src/core/state';
import { keys } from '../../../src/core/input';
import { REGION_IDS } from '../../../src/assets';
import { world } from '../../../src/core/world';
import { open, release, run } from '../san';

const play = (n: number) => {
  open({ path: ['linh', 'hon'], root: ['hoa', 'loi'], wp: ['thuong', 'cung'] }, 'fight', n);
  keys.KeyJ = 1;
  run(20, (i) => i % 40 == 0 && castSlot((i / 40) % 5));
  release();
  return [game.p.x, game.p.y, game.p.hp, game.kills, game.foes.length].join();
};

describe('trận đấu', () => {
  it('cùng hạt ngẫu nhiên thì ra cùng kết quả', () => {
    expect(play(7)).toBe(play(7));
    expect(play(7)).not.toBe(play(8));
  });

  it.each(REGION_IDS)('vùng %s: có vật cản, quái không sinh ra dưới nước', (reg) => {
    open({ reg }, 'fight', 3);
    run(2);
    expect(world.obs.length).toBeGreaterThan(8);
    expect(game.foes.length).toBeGreaterThan(0);
    for (const e of game.foes) expect(world.wet(e.x, e.y)).toBe(false);
  });
});
