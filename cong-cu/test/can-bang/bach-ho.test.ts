// Đo cân bằng Hàn Uyên Bạch Hổ 36 bộ nhân vật: bot không né, tay trơn (< 15%) và bot biết né trễ 0,25s, có chuẩn bị (25–75%, trung vị 2–5 phút).
// Trước T55 bot né tay trơn cũng thắng 60–90%; thầy bảo trùm phải mạnh lên, nên giờ phải sắm đồ mới đạt mức ấy (docs/62).
// T78: thầy chốt chuẩn bị đủ mà biết né cũng chỉ thắng tầm 4/8, nên khung 50–95% thành 25–75% (docs/84).
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { QUAI } from '../../../src/data/quai';
import type { ElementId, OriginId, PathId, WeaponId } from '../../../src/types';
import { runBachHoTrial } from '../bot-bach-ho';
import { samDo } from '../bo-do';
import { WEAPONS_ALL } from '../san';

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

describe('cân bằng Hàn Uyên Bạch Hổ', () => {
  afterAll(() => setProgress(defaultProgress()));
  it('36 bộ nhân vật: bot không né thắng < 15%, bot biết né và có chuẩn bị thắng 25–75%, trung vị 2–5 phút', () => {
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
          const rDodge = runBachHoTrial(org, path, root, wp, 200 + k, true, { ky: 4, sam: samDo('chuanBi', w) });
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
    expect(dodgeRate, 'bot biết né phải thắng từ 25% trở lên').toBeGreaterThanOrEqual(0.25);
    expect(dodgeRate, 'bot biết né phải thắng tối đa 75%').toBeLessThanOrEqual(0.75);
    expect(medSec, 'trận trung vị phải từ 120 giây (2 phút)').toBeGreaterThanOrEqual(120);
    expect(medSec, 'trận trung vị phải tối đa 300 giây (5 phút)').toBeLessThanOrEqual(300);
  }, 180000);
});
