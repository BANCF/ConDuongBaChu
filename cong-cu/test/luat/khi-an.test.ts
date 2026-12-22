import { describe, expect, it } from 'vitest';
import { addSeal, sealCount, seedSeals } from '../../../src/combat/seals';
import { swapWeapon } from '../../../src/core/hero-actions';
import { spawnFoe } from '../../../src/core/foes';
import { keys } from '../../../src/core/input';
import { game } from '../../../src/core/state';
import { castSlot } from '../../../src/skills';
import { dummies, open, release, run, WEAPONS_ALL } from '../san';

const pair = (w: any): any => [w, w == 'kiem' ? 'dao' : 'kiem'];
const reach = (w: string) => (w == 'cung' || w == 'truong' ? 80 : 32);

describe('khí ấn', () => {
  it('tối đa 6, thêm cái thứ 7 thì cái cũ nhất mất', () => {
    open({});
    for (let i = 0; i < 7; i++) addSeal('kiem', 300, 300);
    expect(sealCount('kiem')).toBe(6);
    expect(game.seals[0].id).toBeGreaterThan(1);
  });

  it.each(WEAPONS_ALL)('%s: đòn kết của chuỗi thêm khí ấn', (w) => {
    open({ wp: pair(w) });
    dummies([[reach(w), 0]]);
    keys.KeyJ = 1;
    run(3);
    release();
    expect(sealCount(w)).toBeGreaterThanOrEqual(1);
  });

  it.each(WEAPONS_ALL)('%s: chiêu khởi tạo ít nhất 3 khí ấn', (w) => {
    open({ wp: pair(w) });
    dummies([
      [reach(w), 0],
      [reach(w) + 14, -20],
      [reach(w) + 14, 20],
    ]);
    castSlot(0);
    run(1.4);
    expect(sealCount(w)).toBeGreaterThanOrEqual(3);
  });

  it.each(WEAPONS_ALL)('%s: chiêu hợp cần 3 khí ấn và dùng hết', (w) => {
    open({ wp: pair(w) });
    dummies([
      [reach(w), 0],
      [reach(w) + 14, -20],
    ]);
    const hop = 2;
    seedSeals(w, 2);
    castSlot(hop);
    expect(game.casts ?? 0).toBe(0);
    expect(sealCount(w)).toBe(2);
    seedSeals(w, 1);
    castSlot(hop);
    expect(game.casts).toBe(1);
    expect(sealCount(w)).toBe(0);
  });

  it('đổi vũ khí: ấn cũ mất, một nửa chuyển sang món mới', () => {
    open({ wp: ['kiem', 'thuong'] });
    seedSeals('kiem', 4);
    swapWeapon();
    run(0.2);
    expect(sealCount('kiem')).toBe(0);
    expect(sealCount('thuong')).toBe(2);
  });

  it('quái mang tinh ấn chết thì ấn nhảy sang con khác', () => {
    open({ wp: ['cung', 'kiem'] });
    game.foes = [];
    spawnFoe('truc', 360, 300);
    spawnFoe('truc', 400, 300);
    const [a, b] = game.foes;
    a.born = b.born = 0;
    addSeal('cung', a.x, a.y, { e: a });
    a.dead = true;
    run(0.05);
    expect(game.seals[0].e).toBe(b);
  });
});
