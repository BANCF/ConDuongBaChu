// Làm nét hình trên card yếu: không lệnh vẽ nào được chạy lâu tới mức Windows khởi động lại card đồ họa (mất hết hình).
import { describe, expect, it } from 'vitest';
import { MA, soHang } from '../../../src/render/lam-net';

describe('làm nét không làm sập card đồ họa', () => {
  it('chương trình không khai mảng nào: card liền chip để mảng ra bộ nhớ ngoài, chậm gấp sáu lần', () => {
    for (const [, fs] of MA) {
      const than = fs.slice(fs.indexOf('void bo('));
      expect(than.length).toBeGreaterThan(500);
      expect(than).not.toMatch(/\b(float|int|vec[234])\s+\w+\s*\[/);
    }
  });

  it('tấm lớn chia thành nhiều dải, đủ hàng, mỗi dải dưới nửa giây ở card chậm nhất từng đo', () => {
    const [w, h, k] = [2048, 2652, 2];
    const diem = w * k * k;
    for (const nhanh of [1300, 3000, 6000, 60000]) {
      let y = 0;
      let dai = 0;
      while (y < h) {
        const n = soHang(h - y, diem, nhanh);
        expect(n).toBeGreaterThan(0);
        expect((n * diem) / nhanh).toBeLessThan(500);
        y += n;
        dai++;
      }
      expect(y).toBe(h);
      expect(dai).toBeGreaterThan(nhanh > 50000 ? 2 : 10);
    }
  });
});
