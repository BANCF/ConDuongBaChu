// Quen đòn (T44, docs/49): trận linh thú là cửa của cốt truyện, người đọc truyện không giỏi đánh cũng phải qua được.
// Đo người chỉ kịp để ý ba phần mười vùng đỏ, mới Hậu kỳ, không trang bị gì thêm: lần đầu vẫn khó, gục đủ bảy lần thì cầm vũ khí nào cũng qua.
// Bot không né và bot né giỏi ở lần gặp đầu đã có khung riêng: bach-ho.test.ts, linh-thu.test.ts.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { BEASTS } from '../../../src/data/linh-thu';
import { QUEN } from '../../../src/data/loi-khuyen';
import { QUAI } from '../../../src/data/quai';
import type { ElementId, OriginId, PathId } from '../../../src/types';
import { runBachHoTrial } from '../bot-bach-ho';
import { beastZone, fightBeast } from '../bot-linh-thu';
import { WEAPONS_ALL } from '../san';

const ORG: OriginId[] = ['tien', 'ma', 'yeu'];
const PATH: PathId[] = ['linh', 'the', 'hon'];
const CAN: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['moc'], ['kim', 'tho']];
/** Mỗi vũ khí đánh bấy nhiêu trận */
const LUOT = 8;

/** Số trận thắng của từng vũ khí khi đã gục bấy nhiêu lần */
const thang = (id: string, quen: number): number[] =>
  WEAPONS_ALL.map((w, i) => {
    let n = 0;
    for (let k = 0; k < LUOT; k++) {
      const so = 300 + (k * 6 + i) * 7 + quen * 1000;
      const them = { ky: 3, quen, y: 0.3 };
      const [org, path, can] = [ORG[(i + k) % 3], [PATH[k % 3]], CAN[k % 4]];
      const r =
        id == 'bach_ho'
          ? runBachHoTrial(org, path, can, [w], so, true, them)
          : fightBeast(beastZone(id), org, path, can, [w], so, true, them);
      n += +r.win;
    }
    return n;
  });
const tong = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length * LUOT);

describe('quen đòn', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const id of ['bach_ho', ...Object.keys(BEASTS)])
    it(`${QUAI[id].name}: người né vụng lần đầu thường thua, gục đủ số lần thì vũ khí nào cũng qua`, () => {
      const [dau, cuoi] = [thang(id, 0), thang(id, QUEN.toi)];
      const noi = (a: number[]) => WEAPONS_ALL.map((w, i) => `${w} ${a[i]}/${LUOT}`).join(', ');
      console.log(`${QUAI[id].name}. Lần đầu: ${noi(dau)}. Quen hết mức: ${noi(cuoi)}`);
      expect(tong(dau), 'lần đầu vẫn phải là trận khó').toBeLessThan(0.35);
      expect(tong(cuoi), 'quen rồi thì phải qua được').toBeGreaterThan(0.85);
      expect(Math.min(...cuoi), `vũ khí yếu nhất: ${noi(cuoi)}`).toBeGreaterThanOrEqual(LUOT / 2);
    }, 120000);
});
