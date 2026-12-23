// Đo sói bìa thôn (docs/27, docs/11): bot tay không, không né, hạ 3 con trong 20–45 giây và mất dưới 60% sinh lực.
import { afterAll, describe, expect, it } from 'vitest';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import type { OriginId, PathId } from '../../../src/types';
import { open, run } from '../san';

const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ'];

function clearWolves(org: OriginId, path: PathId) {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', org, path: [path], wp: [] }, 'world', 7);
  enterZone('bt_thon', null, '', { x: 1040, y: 300 });
  const alive = () => game.foes.filter((e) => e.packId === 'bt_thon_soi' && !e.dead && e.hp > 0);
  const hp0 = game.p.hp;
  let minHp = hp0;
  let i = 0;
  for (; i < 60 * 90; i++) {
    const w = alive();
    if (!w.length) {
      break;
    }
    const d = (a: { x: number; y: number }) => Math.hypot(a.x - game.p.x, a.y - game.p.y);
    const e = w.reduce((a, b) => (d(a) < d(b) ? a : b));
    for (const k of MOVE) {
      delete keys[k];
    }
    const dx = e.x - game.p.x;
    const dy = e.y - game.p.y;
    if (d(e) > 26) {
      if (dx > 6) keys.KeyD = 1;
      if (dx < -6) keys.KeyA = 1;
      if (dy > 6) keys.KeyS = 1;
      if (dy < -6) keys.KeyW = 1;
    } else {
      keys.KeyJ = 1;
    }
    run(1 / 60);
    minHp = Math.min(minHp, game.p.hp);
  }
  for (const k in keys) {
    delete keys[k];
  }
  return { sec: i / 60, left: alive().length, loss: 1 - minHp / hp0 };
}

describe('sói bìa thôn', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('tay không hạ 3 con trong 20–45 giây, mất dưới 60% sinh lực, đủ 3 xuất thân × 3 đại đạo', () => {
    for (const org of ['tien', 'ma', 'yeu'] as OriginId[]) {
      for (const path of ['linh', 'the', 'hon'] as PathId[]) {
        const r = clearWolves(org, path);
        const tag = `${org}/${path}: ${r.sec.toFixed(1)}s, mất ${(r.loss * 100).toFixed(0)}%`;
        expect(r.left, tag).toBe(0);
        expect(r.sec, tag).toBeGreaterThanOrEqual(20);
        expect(r.sec, tag).toBeLessThanOrEqual(45);
        expect(r.loss, tag).toBeLessThan(0.6);
      }
    }
  });
});
