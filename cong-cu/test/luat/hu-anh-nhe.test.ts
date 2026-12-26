// Hư ảnh ở mức Gọn (T74): tách nền đen của tranh thành trong suốt, và màu nhuộm nhẹ theo hệ.
import { describe, expect, it } from 'vitest';
import { mauNhuom, tachNen } from '../../../src/render/hu-anh-nhe';

describe('hư ảnh mức Gọn', () => {
  it('nền đen thành trong suốt, chỗ sáng giữa tranh thì đặc và giữ đúng sắc, mép ô không lộ khung vuông', () => {
    const n = 33;
    const d = new Uint8ClampedArray(n * n * 4);
    for (let i = 0; i < n * n; i++) {
      const x = i % n;
      const y = Math.floor(i / n);
      const sang = Math.hypot(x - 16, y - 16) < 5;
      d.set(sang ? [240, 120, 60, 255] : [5, 5, 5, 255], i * 4);
      if (x === 0 || y === 0 || x === n - 1 || y === n - 1) d.set([90, 90, 90, 255], i * 4);
    }
    tachNen(d, n, n);
    const o = (x: number, y: number) => [...d.slice((y * n + x) * 4, (y * n + x) * 4 + 4)];
    const giua = o(16, 16);
    expect(giua[3]).toBeGreaterThan(220);
    expect(giua[0]).toBe(255);
    expect(giua[0]).toBeGreaterThan(giua[1]);
    expect(giua[1]).toBeGreaterThan(giua[2]);
    expect(o(4, 16)[3]).toBe(0);
    for (const [x, y] of [
      [0, 0],
      [0, 16],
      [32, 16],
      [16, 32],
    ])
      expect(o(x, y)[3], `${x},${y}`).toBe(0);
  });

  it('nhuộm càng mạnh thì càng ngả về màu hệ, không nhuộm thì trắng nguyên', () => {
    expect(mauNhuom('#ff4020', 0)).toBe(0xffffff);
    const nhe = mauNhuom('#ff4020', 0.2);
    const dam = mauNhuom('#ff4020', 0.8);
    expect((nhe >> 16) & 255).toBe(255);
    expect(nhe & 255).toBeGreaterThan(dam & 255);
  });
});
