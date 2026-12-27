// Bản đồ nước của nền khu (T106, docs/112): giải nén đúng từng byte, tệp nào cũng vừa cỡ và thật sự nhẹ.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { giaiNuoc } from '../../../src/core/mat-nuoc';
import { ROOT } from '../san';
import { webpSize } from '../webp';

const NEN = `${ROOT}public/assets/nen/`;

describe('bản đồ nước', () => {
  it('giải cặp [số lần, byte] đúng thứ tự, tệp rỗng thì ra rỗng', () => {
    expect([...giaiNuoc(new Uint8Array([3, 0, 1, 129, 2, 255]))]).toEqual([0, 0, 0, 129, 255, 255]);
    expect(giaiNuoc(new Uint8Array(0)).length).toBe(0);
  });
  it('mỗi nền có một bản đồ, giải ra đúng cỡ ảnh nền, cả bộ dưới 200 KB', () => {
    const ds = readdirSync(NEN).filter((f) => f.endsWith('.nuoc'));
    expect(ds.length).toBeGreaterThan(70);
    let nang = 0;
    for (const f of ds) {
      const dai = giaiNuoc(new Uint8Array(readFileSync(NEN + f))).length;
      expect(dai, f).toBeGreaterThan(1000);
      // hai đài tháp là tranh nén mất nét nên không đọc cỡ theo kiểu này được
      if (!f.startsWith('van_')) {
        const [w, h] = webpSize(NEN + f.replace('.nuoc', '.webp'));
        expect(dai, f).toBe(Math.ceil((Math.ceil(w / 8) * Math.ceil(h / 8)) / 8));
      }
      nang += statSync(NEN + f).size;
    }
    expect(nang).toBeLessThan(200_000);
  });
});
