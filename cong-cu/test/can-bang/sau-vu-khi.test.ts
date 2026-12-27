// Sáu vũ khí ngang sức (T45, docs/50): cùng một người né khá, cầm món nào thì cơ hội qua linh thú cũng gần như nhau.
// Bot biết đứng ngoài chờ vùng đỏ nổ xong, để ý được tám phần mười vùng đỏ, Luyện Khí Viên mãn, sắm đồ mức "chuẩn bị" (bo-do.ts).
// Trước T55 đo tay trơn; trùm mạnh lên thì tay trơn món nào cũng gần 0%, không còn so được. T78 cũng vậy: né vụng thì món nào cũng gần 0%, nên đo người né khá (y 0.8).
// 36 trận một món thì riêng may rủi đã lệch được hơn 20 điểm, nên lệch quá CHAC là đánh thêm cho đủ rồi mới xét khung 30.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { BEASTS } from '../../../src/data/linh-thu';
import type { ElementId, OriginId, PathId } from '../../../src/types';
import { runBachHoTrial } from '../bot-bach-ho';
import { beastZone, fightBeast } from '../bot-linh-thu';
import type { KetQua } from '../bot-ne';
import { samDo } from '../bo-do';
import { WEAPONS_ALL } from '../san';

const ORG: OriginId[] = ['tien', 'ma', 'yeu'];
const PATH: PathId[] = ['linh', 'the', 'hon'];
const CAN: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['moc'], ['kim', 'tho'], ['phong'], ['kim', 'loi']];
const THU = ['bach_ho', ...Object.keys(BEASTS)];
/** Mỗi vũ khí đánh mỗi con chừng này trận một vòng, nhiều nhất VONG vòng; lệch không quá CHAC điểm thì thôi, khỏi đánh thêm.
 * 9 trận thì số sức của cùng một món tự nhảy 8 phần trăm giữa hai lần đo, 18 trận thì còn chừng 4 (T98) */
const LUOT = Number(process.env.LUOT ?? 18);
const VONG = 3;
const CHAC = 20;

const danh = (id: string, i: number, k: number): KetQua => {
  const [org, path, can, w] = [ORG[k % 3], [PATH[Math.floor(k / 3) % 3]], CAN[k % 6], WEAPONS_ALL[i]];
  const so = 700 + k * 13 + i;
  const loi = { ky: 4, y: 0.8, cho: true, sam: samDo('chuanBi', w) };
  return id == 'bach_ho'
    ? runBachHoTrial(org, path, can, [w], so, true, loi)
    : fightBeast(beastZone(id), org, path, can, [w], so, true, loi);
};
const tong = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe('sáu vũ khí', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('người né khá cầm món nào cũng gần như nhau: thắng lệch không quá 30 điểm, sức lệch không quá 30%', () => {
    /** [vũ khí][con] là các trận */
    const tran: KetQua[][][] = WEAPONS_ALL.map(() => THU.map(() => []));
    let thang: number[] = [];
    const lech = () => Math.max(...thang) - Math.min(...thang);
    for (let v = 0; v < VONG && (!v || lech() > CHAC); v++) {
      tran.forEach((t, i) =>
        t.forEach((l, j) => l.push(...Array.from({ length: LUOT }, (_, k) => danh(THU[j], i, v * LUOT + k)))),
      );
      thang = tran.map((t) => (tong(t.flat().map((r) => +r.win)) / t.flat().length) * 100);
    }
    // sức: lấy được bao nhiêu máu trùm trên mỗi thanh máu mình mất, so với trung bình của sáu món trước cùng con đó
    const moi = tran.map((t) => t.map((r) => tong(r.map((q) => q.gay)) / Math.max(0.01, tong(r.map((q) => q.mat)))));
    const tb = THU.map((_, j) => tong(moi.map((m) => m[j])) / WEAPONS_ALL.length);
    const suc = moi.map((m) => (tong(m.map((v, j) => v / tb[j])) / THU.length) * 100);
    console.log(`${tran[0].flat().length} trận mỗi món, lệch ${Math.round(lech())} điểm`);
    console.table(
      Object.fromEntries(WEAPONS_ALL.map((w, i) => [w, { 'thắng %': Math.round(thang[i]), 'sức %': Math.round(suc[i]) }])),
    );
    expect(lech(), 'chênh lệch tỉ lệ thắng').toBeLessThanOrEqual(30);
    for (const [i, s] of suc.entries()) expect(Math.abs(s - 100), `sức của ${WEAPONS_ALL[i]}`).toBeLessThanOrEqual(30);
    // vẫn là trận khó với người né khá, mà không phải tường
    const chung = tong(thang) / WEAPONS_ALL.length;
    expect(chung).toBeGreaterThan(20);
    expect(chung).toBeLessThan(70);
  }, 900000);
});
