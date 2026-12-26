// Luật T75 (docs/82): phép kéo xiên của bóng đổ tách đúng thành xoay, co giãn, xoay; bóng luôn ngả về sau và không lộn ngược.
import { describe, expect, it } from 'vitest';
import { tachXien } from '../../../src/render/bong-do';

/** Nhân lại: xoay(khung) x co(s1, s2) x xoay(con) áp lên điểm (x, y) */
function ap(m: ReturnType<typeof tachXien>, x: number, y: number): [number, number] {
  const a = x * Math.cos(m.con) - y * Math.sin(m.con);
  const b = x * Math.sin(m.con) + y * Math.cos(m.con);
  const c = a * m.s1;
  const d = b * m.s2;
  return [c * Math.cos(m.khung) - d * Math.sin(m.khung), c * Math.sin(m.khung) + d * Math.cos(m.khung)];
}

describe('bóng đổ (T75)', () => {
  it('đỉnh vật cao h rơi đúng chỗ (h * ngang, -h * doc), chân vật đứng yên', () => {
    for (const [ngang, doc] of [
      [0.46, 0.3],
      [0.92, 0.4],
      [0.5, 0.34],
    ]) {
      const m = tachXien(ngang, doc);
      expect(ap(m, 0, 0)).toEqual([0, 0]);
      const [x, y] = ap(m, 0, -100);
      expect(x).toBeCloseTo(100 * ngang, 6);
      expect(y).toBeCloseTo(-100 * doc, 6);
      // bề ngang ở chân giữ nguyên, không lật
      const [u, v] = ap(m, 30, 0);
      expect(u).toBeCloseTo(30, 6);
      expect(v).toBeCloseTo(0, 6);
      expect(m.s1 * m.s2).toBeCloseTo(doc, 6);
    }
  });
});
