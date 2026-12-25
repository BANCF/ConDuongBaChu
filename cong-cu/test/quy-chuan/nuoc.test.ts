// Quy chuẩn T73 (docs/80): khu nào ghi có mặt nước thì có mặt nạ, đúng một phần tư tấm nền, nhẹ; bốn màu đi từ tối tới sáng.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAT_NUOC } from '../../../src/data/nuoc';
import { ROOT } from '../san';

const NEN = join(ROOT, 'public/assets/nen');

function co(file: string): [number, number] {
  const b = readFileSync(file);
  const kieu = b.toString('latin1', 12, 16);
  if (kieu == 'VP8 ') {
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (kieu == 'VP8L') {
    const n = b.readUInt32LE(21);
    return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)];
  }
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
}
const sang = (c: number) => (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;

describe('mặt nước, dung nham, biển mây (T73)', () => {
  const ks = Object.keys(MAT_NUOC);

  it('mỗi khu một mặt nạ bằng một phần tư tấm nền, không thừa không thiếu', () => {
    expect(ks.length).toBeGreaterThan(50);
    expect(
      readdirSync(join(NEN, 'nuoc'))
        .map((f) => f.replace('.webp', ''))
        .sort(),
    ).toEqual([...ks].sort());
    let tong = 0;
    for (const k of ks) {
      const f = join(NEN, 'nuoc', `${k}.webp`);
      expect(existsSync(join(NEN, `${k}.webp`)), k).toBe(true);
      const [w, h] = co(join(NEN, `${k}.webp`));
      expect(co(f), k).toEqual([Math.floor(w / 4), Math.floor(h / 4)]);
      tong += statSync(f).size;
    }
    expect(tong).toBeLessThan(500 * 1024);
  });

  it('bốn màu từ tối tới sáng; dung nham thì đỏ rực, đủ cả ba loại mặt', () => {
    for (const k of ks) {
      const m = MAT_NUOC[k].mau.map(sang);
      for (let i = 1; i < 4; i++) expect(m[i], `${k} màu ${i}`).toBeGreaterThanOrEqual(m[i - 1] - 6);
      if (MAT_NUOC[k].loai === 'lua') {
        expect(MAT_NUOC[k].mau[2] >> 16, k).toBeGreaterThan(200);
      }
    }
    expect(new Set(ks.map((k) => MAT_NUOC[k].loai)).size).toBe(3);
  });
});
