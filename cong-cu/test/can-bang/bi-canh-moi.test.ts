// Đo bí cảnh (T28, T78, docs/84): bot đi hết các đợt rồi đấu trùm. Đúng kỳ của trùm, chuẩn bị đủ, né khá thì qua tầm bốn trên tám; đứng ì mà đánh thì phần lớn thua ở trùm.
// Trước T78 khung là thắng ít nhất 4/8, Viên mãn ít nhất 6/8, và bot không uống được bình (phím H chỉ chạy qua bàn phím thật). BC=bc_sa_tang đo riêng một nơi.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { SECRETS } from '../../../src/data/bi-canh';
import type { MucDo } from '../bo-do';
import { BON_LOI, diBiCanh } from '../bot-bi-canh';

function thang(id: string, stage: number, muc: MucDo, y: number) {
  const all = BON_LOI.flatMap((b, n) => [1, 2].map((s) => diBiCanh(id, b, stage, 30 + n * 7 + s, muc, y > 0, y)));
  const tag = all.map((r) => `${r.win ? 'T' : 'B'}${Math.round(r.sec)}s/d${r.wave}`).join(' ');
  const wins = all.filter((r) => r.win).length;
  console.log(`${SECRETS[id].name}, kỳ ${stage}, ${muc}, để ý ${y}: ${wins}/8 ${tag}`);
  return { wins, tag };
}

const LIST = Object.values(SECRETS).filter((d) => !process.env.BC || process.env.BC.split(',').includes(d.id));

describe('cân bằng bí cảnh', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const d of LIST) {
    if (!d.boss) {
      // Huyết Nguyệt Lâm không có trùm, giữ khung cũ
      it(`${d.name}: Viên mãn trụ được tới hết giờ`, () => {
        const r = thang(d.id, 4, 'chuanBi', 0.8);
        expect(r.wins, r.tag).toBeGreaterThanOrEqual(4);
      }, 300000);
      continue;
    }
    it(`${d.name}: né khá thắng 3/8 tới 6/8, đứng ì thắng tối đa 4/8 và không hơn người biết né`, () => {
      const kha = thang(d.id, d.boss!.stage, 'chuanBi', 0.8);
      const y = thang(d.id, d.boss!.stage, 'chuanBi', 0);
      expect(kha.wins, kha.tag).toBeGreaterThanOrEqual(3);
      expect(kha.wins, kha.tag).toBeLessThanOrEqual(6);
      expect(y.wins, y.tag).toBeLessThanOrEqual(Math.min(4, kha.wins));
    }, 300000);
  }
});
