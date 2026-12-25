// Đo cân bằng Hàn Uyên Bạch Hổ 36 bộ nhân vật: bot không né (< 15%) và bot biết né trễ 0,25s (60–90%, trung vị 2–4 phút).
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { QUAI } from '../../../src/data/quai';
import type { ElementId, OriginId, PathId, WeaponId } from '../../../src/types';
import { runBachHoTrial } from '../bot-bach-ho';
import { WEAPONS_ALL } from '../san';

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

describe('cân bằng Hàn Uyên Bạch Hổ', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('36 bộ nhân vật: bot không né thắng < 15%, bot biết né (trễ 0,25s) thắng 60–90% và trung vị 2–4 phút', () => {
    const orgs: OriginId[] = ['tien', 'ma', 'yeu'];
    const roots: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['kim', 'phong', 'tho'], ['moc']];
    const paths: PathId[][] = [['linh'], ['the', 'hon'], ['linh', 'the', 'hon']];
    const rows: {
      vu_khi: WeaponId;
      dai_dao: string;
      xuat_than: OriginId;
      linh_can: string;
      lan: number;
      khong_ne: boolean;
      giay_kn: number;
      biet_ne: boolean;
      giay_bn: number;
    }[] = [];

    let k = 0;
    for (const w of WEAPONS_ALL) {
      for (const path of paths) {
        for (const lan of [1, 2]) {
          const wp: WeaponId[] = [w, WEAPONS_ALL[(WEAPONS_ALL.indexOf(w) + 3) % 6]];
          const org = orgs[k % 3];
          const root = roots[(k >> 1) % 4];
          const rNo = runBachHoTrial(org, path, root, wp, 100 + k, false);
          const rDodge = runBachHoTrial(org, path, root, wp, 200 + k, true);
          rows.push({
            vu_khi: w,
            dai_dao: path.join('+'),
            xuat_than: org,
            linh_can: root.join('+'),
            lan,
            khong_ne: rNo.win,
            giay_kn: rNo.sec,
            biet_ne: rDodge.win,
            giay_bn: rDodge.sec,
          });
          k++;
        }
      }
    }

    const noRate = rows.filter((r) => r.khong_ne).length / rows.length;
    const dodgeWins = rows.filter((r) => r.biet_ne);
    const dodgeRate = dodgeWins.length / rows.length;
    const medSec = median(dodgeWins.map((r) => r.giay_bn));

    console.log(`Hàn Uyên Bạch Hổ (hp=${QUAI.bach_ho.hp}, at=${QUAI.bach_ho.at})`);
    console.table(rows);
    const byWeapon = WEAPONS_ALL.map((w) => {
      const sub = rows.filter((r) => r.vu_khi === w);
      const wNo = sub.filter((r) => r.khong_ne).length;
      const wDo = sub.filter((r) => r.biet_ne);
      return {
        vu_khi: w,
        khong_ne: `${wNo}/${sub.length}`,
        biet_ne: `${wDo.length}/${sub.length}`,
        trung_vi_giay: Math.round(median(wDo.map((r) => r.giay_bn))),
      };
    });
    console.table(byWeapon);
    console.log(
      `Không né: ${Math.round(noRate * 100)}% (${rows.filter((r) => r.khong_ne).length}/36) | Biết né: ${Math.round(dodgeRate * 100)}% (${dodgeWins.length}/36) | Trung vị: ${Math.round(medSec)}s`,
    );

    expect(noRate, 'bot không né phải thắng dưới 15%').toBeLessThan(0.15);
    expect(dodgeRate, 'bot biết né phải thắng từ 60% trở lên').toBeGreaterThanOrEqual(0.6);
    expect(dodgeRate, 'bot biết né phải thắng tối đa 90%').toBeLessThanOrEqual(0.9);
    expect(medSec, 'trận trung vị phải từ 120 giây (2 phút)').toBeGreaterThanOrEqual(120);
    expect(medSec, 'trận trung vị phải tối đa 240 giây (4 phút)').toBeLessThanOrEqual(240);
  }, 180000);
});
