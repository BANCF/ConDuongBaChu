// Đo sức ba linh thú T24 (docs/40) bằng đúng con bot của bài Bạch Hổ: bot không né, tay trơn thua gần hết; bot biết né trễ 0,25s và có chuẩn bị thắng tầm bốn trên tám.
// Khung cũ 45–95% (T55). Thầy chốt trùm khó hẳn, chuẩn bị đủ mà biết né cũng chỉ tầm 4/8, nên khung là 25–75% (T78, docs/84).
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { BEASTS } from '../../../src/data/linh-thu';
import { QUAI } from '../../../src/data/quai';
import type { ElementId, OriginId, PathId, WeaponId } from '../../../src/types';
import { beastZone, fightBeast } from '../bot-linh-thu';
import { samDo } from '../bo-do';
import { WEAPONS_ALL } from '../san';

const median = (nums: number[]) => {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

describe('cân bằng linh thú các đại lục', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const id of Object.keys(BEASTS))
    it(`${QUAI[id].name}: bot không né thắng < 20%, bot biết né và có chuẩn bị thắng 25–75%, trung vị 1,5–5 phút`, () => {
      const zone = beastZone(id);
      const orgs: OriginId[] = ['tien', 'ma', 'yeu'];
      const roots: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['kim', 'phong', 'tho'], ['moc']];
      const paths: PathId[][] = [['linh'], ['the', 'hon'], ['linh', 'the', 'hon']];
      const rows: Record<string, unknown>[] = [];
      let k = 0;
      for (const w of WEAPONS_ALL)
        for (const path of paths) {
          const wp: WeaponId[] = [w, WEAPONS_ALL[(WEAPONS_ALL.indexOf(w) + 3) % 6]];
          const org = orgs[k % 3];
          const root = roots[k % 4];
          const a = fightBeast(zone, org, path, root, wp, 300 + k, false);
          const b = fightBeast(zone, org, path, root, wp, 400 + k, true, { ky: 4, sam: samDo('chuanBi', w) });
          rows.push({
            w,
            path: path.join('+'),
            org,
            root: root.join('+'),
            dung: a.win,
            giayDung: a.sec,
            ne: b.win,
            giayNe: b.sec,
          });
          k++;
        }
      const no = rows.filter((r) => r.dung).length / rows.length;
      const yes = rows.filter((r) => r.ne);
      const med = median(yes.map((r) => r.giayNe as number));
      console.table(rows);
      console.log(
        `${QUAI[id].name} (hp ${QUAI[id].hp}, at ${QUAI[id].at}): không né ${(no * 100).toFixed(0)}%, biết né ${((yes.length / rows.length) * 100).toFixed(0)}%, trung vị ${med}s`,
      );
      expect(no).toBeLessThan(0.2);
      expect(yes.length / rows.length).toBeGreaterThanOrEqual(0.25);
      expect(yes.length / rows.length).toBeLessThanOrEqual(0.75);
      expect(med).toBeGreaterThanOrEqual(90);
      expect(med).toBeLessThanOrEqual(300);
    });
});
