// Chân dung nhân vật có tên (T50, docs/56): ai nói chuyện được cũng có một khung mặt riêng trong tấm hinh/chan-dung.webp.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAN_DUNG, CHAN_DUNG_TAM } from '../../../src/data/chan-dung';
import { SPEAKERS } from '../../../src/data/nhiem-vu';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { ROOT } from '../san';

/** Bề rộng, bề cao ghi ở đầu file webp */
function coWebp(file: string): [number, number] {
  const b = readFileSync(join(ROOT, 'public/assets', file));
  const loai = b.toString('latin1', 12, 16);
  if (loai == 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  expect(loai).toBe('VP8L');
  const n = b.readUInt32LE(21);
  return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1];
}

describe('chân dung', () => {
  const nguoi = [...Object.keys(NPCS), ...Object.keys(SPEAKERS).filter((k) => SPEAKERS[k].art?.startsWith('n/'))];

  it('mọi nhân vật có tên và mọi người lạ biết nói đều có mặt, không thừa ai', () => {
    expect(Object.keys(CHAN_DUNG).sort()).toEqual([...new Set(nguoi)].sort());
  });

  it('mỗi người một khung riêng, khung nào cũng nằm trọn trong tấm', () => {
    const so = Object.values(CHAN_DUNG);
    expect(new Set(so).size).toBe(so.length);
    const { cot, w, h } = CHAN_DUNG_TAM;
    const [W, H] = coWebp('hinh/chan-dung.webp');
    expect(W).toBe(cot * w);
    expect(H).toBe(Math.ceil(so.length / cot) * h);
    expect(Math.max(...so)).toBeLessThan((W / w) * (H / h));
  });

  it('CSS cắt khung đúng cỡ của tấm', () => {
    const css = readFileSync(join(ROOT, 'src/styles/nhiem-vu.css'), 'utf8');
    const khoi = css.slice(css.indexOf('.mat-nguoi {'), css.indexOf('}', css.indexOf('.mat-nguoi {')));
    const { cot, w, h } = CHAN_DUNG_TAM;
    expect(khoi).toContain(`width: calc(${w}px * var(--k))`);
    expect(khoi).toContain(`height: calc(${h}px * var(--k))`);
    expect(khoi).toContain(`calc(${cot * w}px * var(--k)) auto`);
  });
});
