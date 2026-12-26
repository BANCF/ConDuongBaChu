// Mười sáu chúa vùng (T78, docs/84): người cùng cảnh giới, chuẩn bị đủ, né khá thì thắng tầm bốn trên tám; đồ xịn mà đứng ì thì thua.
// Chạy riêng một con: TRUM=ho_vuong. LUOT là số trận mỗi vũ khí.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { LORDS } from '../../src/data/chua-vung';
import { DI_IDS } from '../../src/data/di-vat';
import { QUAI } from '../../src/data/quai';
import type { ElementId, OriginId, PathId } from '../../src/types';
import { samDo, type MucDo } from './bo-do';
import { dauChuaVung } from './bot-chua-vung';
import { WEAPONS_ALL } from './san';

const ORG: OriginId[] = ['tien', 'ma', 'yeu'];
const PATH: PathId[] = ['linh', 'the', 'hon'];
const CAN: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['moc'], ['kim', 'tho']];
const LUOT = Number(process.env.LUOT ?? 4);
/** Hình hóa của tám dị vật (T58) */
export const DI_HOA_HINH: string[] = [...DI_IDS];
/** Đủ mười sáu con, trừ Tâm Ảnh của Vấn Tâm Tháp */
export const CHUA_VUNG = Object.keys(LORDS).filter((id) => id != 'tam_anh');

function thang(id: string, muc: MucDo, y: number, luot: number): number {
  let n = 0;
  WEAPONS_ALL.forEach((w, i) => {
    for (let k = 0; k < luot; k++) {
      const so = 300 + (k * 6 + i) * 7;
      const r = dauChuaVung(id, ORG[(i + k) % 3], [PATH[k % 3]], CAN[k % 4], w, so, y > 0, { y, cho: true, sam: samDo(muc, w) });
      n += +r.win;
    }
  });
  const phan = n / (luot * WEAPONS_ALL.length);
  console.log(`${QUAI[id].name}, ${muc}, để ý ${y}: thắng ${Math.round(phan * 100)}%`);
  return phan;
}

export function doChuaVung(ds: string[]): void {
  const loc = process.env.TRUM?.split(',');
  describe('chúa vùng thắng bằng tay nghề', () => {
    afterAll(() => setProgress(defaultProgress()));
    for (const id of ds.filter((q) => !loc || loc.includes(q)))
      it(`${QUAI[id].name}: né khá thắng tầm bốn trên tám, đồ xịn đứng ì thì thua`, () => {
        const kha = thang(id, 'chuanBi', 0.8, LUOT);
        expect(kha).toBeGreaterThanOrEqual(0.3);
        expect(kha).toBeLessThanOrEqual(0.76);
        expect(thang(id, 'cayKy', 0, 1), 'đứng ì').toBeLessThanOrEqual(0.17);
      }, 300000);
  });
}
