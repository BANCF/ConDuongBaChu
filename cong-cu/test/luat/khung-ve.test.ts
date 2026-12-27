// Luật T72 (docs/79): hình vẽ lại nét cao khớp với atlas: khung có thật, nằm trọn trong tờ, neo đúng chân, tờ nhẹ; thiếu tờ thì vẫn vẽ hình cũ.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { KHUNG_VE, TO_VE } from '../../../src/data/khung-ve';
import { KHUNG_THEM, TO_THEM } from '../../../src/data/khung-ve-them';
import { tamVe } from '../../../src/render/khung-ve';
import { ROOT } from '../san';

const VE = join(ROOT, 'public/assets/hinh/ve');
const atlas = JSON.parse(readFileSync(join(ROOT, 'public/assets/hinh/atlas.json'), 'utf8'));
const khungCu = (atlas.frames ?? atlas) as Record<string, number[]>;

/** Cỡ ảnh webp: khối VP8X (có trong suốt) hoặc VP8L (không mất nét) */
function co(file: string): [number, number] {
  const b = readFileSync(file);
  if (b.toString('latin1', 12, 16) == 'VP8L') {
    const n = b.readUInt32LE(21);
    return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)];
  }
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
}

describe('hình vẽ lại nét cao (T72)', () => {
  it('khung nào cũng thay cho một khung có thật trong atlas', () => {
    const k = Object.keys(KHUNG_VE);
    expect(k.length).toBeGreaterThan(300);
    expect(k.filter((f) => !khungCu[f])).toEqual([]);
  });

  it('khung nằm trọn trong tờ, tờ nhẹ, không tờ nào thừa', () => {
    const dung = new Set<number>();
    const canh = TO_VE.map((t) => {
      const f = join(VE, `${t}.webp`);
      expect(existsSync(f), t).toBe(true);
      expect(statSync(f).size, `${t} phải nhẹ`).toBeLessThan(420 * 1024);
      return co(f);
    });
    for (const [f, [to, x, y, w, h]] of Object.entries(KHUNG_VE)) {
      dung.add(to);
      expect(x + w, f).toBeLessThanOrEqual(canh[to][0]);
      expect(y + h, f).toBeLessThanOrEqual(canh[to][1]);
      expect(Math.min(x, y), f).toBeGreaterThanOrEqual(0);
    }
    expect(dung.size).toBe(TO_VE.length);
    for (const [w, h] of canh) expect(Math.max(w, h)).toBeLessThanOrEqual(2048);
  });

  it('vẽ to hơn khung gốc và giữ đúng cỡ trên màn hình', () => {
    for (const [f, [, , , w, h, nx, ny, k]] of Object.entries(KHUNG_VE)) {
      const [, , rong, cao] = khungCu[f];
      expect(k, f).toBeGreaterThan(1.3);
      // tranh mới được phép tràn viền một chút, không được to nhỏ khác hẳn hình cũ (quầng mờ của hình cũ đã cắt bớt)
      expect(w / k / rong, `${f} rộng`).toBeGreaterThan(0.45);
      expect(w / k / rong, `${f} rộng`).toBeLessThan(1.35);
      expect(h / k / cao, `${f} cao`).toBeGreaterThan(0.45);
      expect(h / k / cao, `${f} cao`).toBeLessThan(1.35);
      expect(nx, f).toBeGreaterThan(-0.2);
      expect(nx, f).toBeLessThan(1.2);
      expect(ny, f).toBeGreaterThan(0.3);
      expect(ny, f).toBeLessThan(1.7);
    }
  });

  it('hình vẽ tay thêm (T101): khung nằm trọn trong tờ, neo giữa chân, tờ nhẹ', () => {
    const canh = TO_THEM.map((t) => {
      const f = join(VE, `${t}.webp`);
      expect(statSync(f).size, t).toBeLessThan(200 * 1024);
      return co(f);
    });
    for (const [f, [to, x, y, w, h, nx, ny, k]] of Object.entries(KHUNG_THEM)) {
      expect(x + w, f).toBeLessThanOrEqual(canh[to][0]);
      expect(y + h, f).toBeLessThanOrEqual(canh[to][1]);
      expect(nx, f).toBeCloseTo(0.5, 1);
      expect(ny, f).toBeGreaterThan(0.4);
      expect(k, f).toBe(2);
    }
    expect(Object.keys(KHUNG_THEM)).toEqual(expect.arrayContaining(['dai/tran_dich', 'dai/cong_khu', 'p/van_tam_thap']));
  });

  it('một con quái đã vẽ lại thì đủ mọi dáng, không lẫn hình mới với hình cũ', () => {
    const nhom = (f: string) => f.split('/').slice(0, 2).join('/');
    const co2 = new Set(
      Object.keys(KHUNG_VE)
        .filter((f) => /^[mbn]\//.test(f))
        .map(nhom),
    );
    const thieu = Object.keys(khungCu).filter((f) => /^[mb]\//.test(f) && co2.has(nhom(f)) && !KHUNG_VE[f]);
    expect(thieu).toEqual([]);
  });

  it('khung chưa vẽ lại, hoặc tờ còn đang tải, thì trả null để vẽ hình cũ', () => {
    expect(tamVe({}, 'khong/co')).toBeNull();
  });
});
