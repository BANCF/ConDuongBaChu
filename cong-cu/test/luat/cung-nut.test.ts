// Luật T98: cụm nút chiêu trên màn chạm. Nút tròn quanh nút đánh không đè nhau, cụm không chạm bản đồ nhỏ, nút đủ to để chạm.
import { describe, expect, it } from 'vitest';
import { CAO_CUM, CO_NUT, RONG_CUM, choNut, coCum } from '../../../src/ui/cung-nut';

const NUT = ['atk', 'dash', 'hv', 's0', 's1', 's2', 's3', 's4', 's5', 'pot', 'swap'];

describe('cụm nút chiêu', () => {
  it('mỗi nút một chỗ, hai nút bất kỳ hở nhau ít nhất hai điểm', () => {
    const tam = NUT.map((id) => {
      const { right, bottom, d } = choNut(id);
      return { id, x: right + d / 2, y: bottom + d / 2, d };
    });
    tam.forEach((a, i) =>
      tam.slice(i + 1).forEach((b) => {
        const ho = Math.hypot(a.x - b.x, a.y - b.y) - (a.d + b.d) / 2;
        expect(ho, `${a.id} và ${b.id}`).toBeGreaterThanOrEqual(2);
      }),
    );
  });

  it('cả cụm nằm trong khung đã khai, thò sang lề không quá 12 điểm (lề của cụm là 14)', () => {
    for (const id of NUT) {
      const { right, bottom, d } = choNut(id);
      expect(right, id).toBeGreaterThanOrEqual(-12);
      expect(bottom, id).toBeGreaterThanOrEqual(-12);
      expect(right + d, id).toBeLessThanOrEqual(RONG_CUM + 1);
      expect(bottom + d, id).toBeLessThanOrEqual(CAO_CUM + 1);
    }
  });

  it('điện thoại ngang từ 360 điểm trở lên: nút nhỏ nhất vẫn đủ 44 điểm; màn thấp hơn thì co cả cụm', () => {
    for (const cao of [360, 375, 390, 430]) expect(coCum(1, 844, cao) * CO_NUT.ngoai).toBeGreaterThanOrEqual(44);
    expect(coCum(1.15, 640, 320)).toBeLessThan(1);
    expect(coCum(1.15, 390, 844)).toBe(1.15);
  });
});
