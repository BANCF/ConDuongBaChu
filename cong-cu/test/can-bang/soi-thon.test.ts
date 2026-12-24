// Đo bãi yêu thú đầu tiên của bốn đại lục (docs/27, docs/11): bot tay không, không né, hạ 3 con trong 20–45 giây và mất dưới 60% sinh lực.
// Mỗi bộ xuất thân × đại đạo đánh 8 lượt khác hạt giống rồi lấy trung vị: đo một lượt thì hên xui, thêm một cái cây trong thôn là đổi kết quả.
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import type { OriginId, PathId, RegionId } from '../../../src/types';
import { ROOT, open, release, run, seed } from '../san';

/** khu 1, bãi đầu tiên, chỗ đứng cạnh bãi */
const FIRST: Partial<Record<RegionId, [string, string, number, number]>> = {
  tuyet: ['bt_thon', 'bt_thon_soi', 1040, 300],
  truc: ['un_trai', 'un_trai_lang_1', 1100, 280],
  viem: ['hs_tran', 'hs_tran_hat_1', 1100, 290],
  dao: ['hc_thon', 'hc_thon_tru_1', 1216, 240],
};
const SEEDS = 8;

function clearThree(reg: RegionId, org: OriginId, path: PathId, n: number) {
  const [zone, id, x, y] = FIRST[reg]!;
  WATER_MASK[zone] ??= new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${zone}.nuoc.bin`));
  setProgress(defaultProgress());
  open({ reg, org, path: [path], wp: [] }, 'world', n);
  seed(n);
  enterZone(zone, null, '', { x, y });
  const three = game.foes.filter((e) => e.packId === id);
  expect(three, zone).toHaveLength(3);
  const hp0 = game.p.hp;
  let minHp = hp0;
  let i = 0;
  for (; i < 60 * 90; i++) {
    const left = three.filter((e) => !e.dead && e.hp > 0 && game.foes.includes(e));
    if (!left.length) {
      break;
    }
    const d = (a: { x: number; y: number }) => Math.hypot(a.x - game.p.x, a.y - game.p.y);
    const e = left.reduce((a, b) => (d(a) < d(b) ? a : b));
    release();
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
  release();
  return { sec: i / 60, loss: 1 - minHp / hp0 };
}

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return (s[(s.length >> 1) - 1] + s[s.length >> 1]) / 2;
};

describe('bãi đầu tiên của người mới', () => {
  afterAll(() => setProgress(defaultProgress()));
  const all = (Object.keys(FIRST) as RegionId[]).flatMap((reg) =>
    (['tien', 'ma', 'yeu'] as OriginId[]).map((org) => ({ reg, org })),
  );
  for (const { reg, org } of all) {
    it(`${FIRST[reg]![0]}, ${org}: tay không hạ 3 con trong 20–45 giây, mất dưới 60% sinh lực, đủ 3 đại đạo`, () => {
      const rows = (['linh', 'the', 'hon'] as PathId[]).map((path) => {
        const r = Array.from({ length: SEEDS }, (_, k) => clearThree(reg, org, path, k + 1));
        return {
          bo: `${org}/${path}`,
          giay: +median(r.map((q) => q.sec)).toFixed(1),
          mat: +median(r.map((q) => q.loss)).toFixed(2),
        };
      });
      console.table(rows);
      for (const r of rows) {
        const tag = JSON.stringify(r);
        expect(r.giay, tag).toBeGreaterThanOrEqual(20);
        expect(r.giay, tag).toBeLessThanOrEqual(45);
        expect(r.mat, tag).toBeLessThan(0.6);
      }
    }, 90000);
  }
});
