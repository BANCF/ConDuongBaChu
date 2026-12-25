// Thua là thua (T54, docs/61): linh thú không yếu đi, người đánh vụng phải chuẩn bị kỹ mới qua được.
// Bot chỉ để ý sáu phần mười vùng đỏ, biết chờ nổ xong, biết uống bình. Tay trơn thì gần như chắc thua, cày kỹ thì qua được phần lớn.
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
/** Mỗi vũ khí đánh bấy nhiêu trận; LUOT=6 để đo kỹ */
const LUOT = Number(process.env.LUOT ?? 3);

/** Phần trận thắng ở một mức chuẩn bị */
function thang(id: string, muc: MucDo): number {
  let n = 0;
  const giay: number[] = [];
  WEAPONS_ALL.forEach((w, i) => {
    for (let k = 0; k < LUOT; k++) {
      const so = 300 + (k * 6 + i) * 7;
      const them = { ky: 4, y: 0.6, cho: true, sam: samDo(muc, w) };
      const [org, path, can] = [ORG[(i + k) % 3], [PATH[k % 3]], CAN[k % 4]];
      const r =
        id == 'bach_ho'
          ? runBachHoTrial(org, path, can, [w], so, true, them)
          : fightBeast(beastZone(id), org, path, can, [w], so, true, them);
      n += +r.win;
      if (r.win) giay.push(r.sec);
    }
  });
  const phan = n / (LUOT * WEAPONS_ALL.length);
  const giua = giay.sort((a, b) => a - b)[giay.length >> 1] ?? 0;
  console.log(`${QUAI[id].name}, ${TEN_MUC[muc]}: thắng ${Math.round(phan * 100)}%, trận thắng giữa ${giua} giây`);
  return phan;
}

describe('trùm và sự chuẩn bị', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const id of ['bach_ho', ...Object.keys(BEASTS)])
    it(`${QUAI[id].name}: tay trơn thua, càng chuẩn bị càng dễ qua`, () => {
      const [tron, chuanBi, cayKy] = [thang(id, 'tron'), thang(id, 'chuanBi'), thang(id, 'cayKy')];
      expect(tron, 'tay trơn mà đánh vụng thì phải thua').toBeLessThan(0.3);
      expect(chuanBi, 'chuẩn bị rồi thì phải có cửa').toBeGreaterThan(0.15);
      expect(cayKy, 'cày kỹ thì phải qua được phần lớn').toBeGreaterThanOrEqual(0.65);
      expect(cayKy - tron, 'công chuẩn bị phải thấy rõ').toBeGreaterThan(0.45);
    }, 300000);
});
