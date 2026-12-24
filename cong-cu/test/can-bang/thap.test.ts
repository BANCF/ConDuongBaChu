// Đo Vấn Tâm Tháp (T43, docs/48): người thiếu đồ dừng ở đâu, người đủ đồ lên tới đâu, một tầng bao lâu, một đòn đau chừng nào, tu vi có hơn cày đồng không.
import { afterAll, describe, expect, it } from 'vitest';
import { fixNow } from '../../../src/core/gio';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { THAP_DINH } from '../../../src/data/van-tam-thap';
import { WEAPONS } from '../../../src/data/weapons';
import type { WeaponId } from '../../../src/types';
import { leo, vaoThap, type Do, type KetLeo } from '../leo-thap';

const TUAN = 7 * 86_400_000;
const NGAY = Date.UTC(2026, 11, 30);
/** quá đỉnh vài tầng là đủ biết, khỏi leo thêm */
const TOI = THAP_DINH + 6;
const tb = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

/** Mỗi vũ khí leo mấy tuần khác nhau, mỗi tuần một bộ tầng. Một lượt may rủi lệch tới mười tầng, nên chỉ so trung bình của cả sáu vũ khí. */
function doLeo(realm: number, stage: number, deo: Do, tuan = 2) {
  const ks: KetLeo[] = [];
  const rows = (Object.keys(WEAPONS) as WeaponId[]).map((w) => {
    const q = Array.from({ length: tuan }, (_, n) => {
      fixNow(NGAY + n * TUAN);
      vaoThap({ wp: [w] }, realm, stage, deo, 101 + n * 13);
      return leo(TOI, 20);
    });
    ks.push(...q);
    return {
      ky: `${realm}.${stage}`,
      deo,
      w,
      qua: q.map((k) => k.qua).join(' '),
      giay: +tb(q.flatMap((k) => k.giay)).toFixed(1),
    };
  });
  console.table(rows);
  return {
    qua: tb(ks.map((k) => k.qua)),
    thap: Math.min(...ks.map((k) => k.qua)),
    giay: tb(ks.flatMap((k) => k.giay)),
    don: Math.max(...ks.map((k) => k.don)),
    tuVi: tb(ks.map((k) => (k.tuVi / k.t) * 60)),
  };
}

describe('cân bằng Vấn Tâm Tháp (T43)', () => {
  afterAll(() => {
    fixNow(null);
    setProgress(defaultProgress());
  });

  it('càng đủ đồ càng lên cao; ai cũng qua được mốc đầu, chưa đồ gì thì khó tới đỉnh', () => {
    const tran = doLeo(2, 2, 'tran');
    const du = doLeo(2, 2, 'du');
    expect(tran.thap).toBeGreaterThanOrEqual(5);
    expect(tran.qua).toBeGreaterThan(10);
    expect(tran.qua).toBeLessThan(THAP_DINH - 4);
    expect(du.qua).toBeGreaterThan(tran.qua + 6);
    expect(du.qua).toBeGreaterThan(THAP_DINH - 2);
    for (const k of [tran, du]) {
      // chưa tới đỉnh thì không đòn nào lấy quá 40% sinh lực
      expect(k.don).toBeLessThan(0.4);
      expect(k.giay).toBeGreaterThan(18);
      expect(k.giay).toBeLessThan(36);
      // ngang cày đồng (15 tới 90 con mỗi phút), không hơn
      expect(k.tuVi).toBeGreaterThan(10);
      expect(k.tuVi).toBeLessThan(40);
    }
  }, 400000);

  it('cảnh giới nào leo cũng khó như nhau', () => {
    const a = doLeo(3, 4, 'vua', 1);
    const b = doLeo(8, 4, 'vua', 1);
    for (const k of [a, b]) {
      expect(k.qua).toBeGreaterThan(16);
      expect(k.qua).toBeLessThan(38);
      expect(k.don).toBeLessThan(0.4);
    }
  }, 400000);

  it('đứng yên không đánh thì không qua nổi tầng nào', () => {
    fixNow(NGAY);
    vaoThap({ wp: ['kiem'] }, 2, 2, 'vua', 3);
    const k = leo(5, 6, { dung: true });
    expect(k.qua).toBe(0);
    expect(k.guc).toBe(true);
  }, 60000);
});
