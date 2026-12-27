// Trùm thắng bằng tay nghề (T78, docs/84): thầy chốt trùm khó hẳn, chuẩn bị đủ và biết né cũng chỉ thắng tầm bốn trên tám, đồ xịn không đè được.
// Bot biết chờ vùng đỏ nổ xong, biết uống bình. Người khá để ý tám phần mười vùng đỏ, người vụng sáu phần mười.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { BEASTS } from '../../../src/data/linh-thu';
import { QUAI } from '../../../src/data/quai';
import type { ElementId, OriginId, PathId } from '../../../src/types';
import { TEN_MUC, samDo, type MucDo } from '../bo-do';
import { runBachHoTrial } from '../bot-bach-ho';
import { beastZone, fightBeast } from '../bot-linh-thu';
import { WEAPONS_ALL } from '../san';

const ORG: OriginId[] = ['tien', 'ma', 'yeu'];
const PATH: PathId[] = ['linh', 'the', 'hon'];
const CAN: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['moc'], ['kim', 'tho']];
/** Mỗi vũ khí đánh bấy nhiêu trận. 3 lượt là 18 trận mỗi mức, kết quả tự nhảy hơn 10 điểm; 9 lượt thì còn chừng 7 (T98) */
const LUOT = Number(process.env.LUOT ?? 9);

/** Phần trận thắng: mức đồ, để ý mấy phần vùng đỏ (0 là đứng ì mà đánh) */
function thang(id: string, muc: MucDo, y: number): number {
  let n = 0;
  const giay: number[] = [];
  WEAPONS_ALL.forEach((w, i) => {
    for (let k = 0; k < LUOT; k++) {
      const so = 300 + (k * 6 + i) * 7;
      const them = { ky: 4, y, cho: true, sam: samDo(muc, w) };
      const [org, path, can] = [ORG[(i + k) % 3], [PATH[k % 3]], CAN[k % 4]];
      const r =
        id == 'bach_ho'
          ? runBachHoTrial(org, path, can, [w], so, y > 0, them)
          : fightBeast(beastZone(id), org, path, can, [w], so, y > 0, them);
      n += +r.win;
      if (r.win) giay.push(r.sec);
    }
  });
  const phan = n / (LUOT * WEAPONS_ALL.length);
  const giua = giay.sort((a, b) => a - b)[giay.length >> 1] ?? 0;
  console.log(`${QUAI[id].name}, ${TEN_MUC[muc]}, để ý ${y}: thắng ${Math.round(phan * 100)}%, trận thắng giữa ${giua} giây`);
  return phan;
}

describe('trùm thắng bằng tay nghề', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const id of ['bach_ho', ...Object.keys(BEASTS)]) {
    const ten = QUAI[id].name;
    it(`${ten}: chuẩn bị đủ và né khá thì thắng tầm bốn trên tám`, () => {
      const r = thang(id, 'chuanBi', 0.8);
      expect(r).toBeGreaterThanOrEqual(0.27);
      expect(r).toBeLessThanOrEqual(0.67);
    }, 400000);
    it(`${ten}: đồ xịn mà đứng ì thì thua, né vụng thì thua nhiều hơn thắng`, () => {
      expect(thang(id, 'cayKy', 0), 'đứng ì').toBeLessThanOrEqual(0.125);
      expect(thang(id, 'cayKy', 0.6), 'né vụng').toBeLessThan(0.5);
    }, 400000);
    it(`${ten}: đồ xịn và né khá cũng không chắc thắng`, () => {
      expect(thang(id, 'cayKy', 0.8)).toBeLessThanOrEqual(0.8);
    }, 400000);
  }
});
