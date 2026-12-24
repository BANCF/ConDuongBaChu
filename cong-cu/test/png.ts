// Đọc file PNG 8 bit thành mảng RGBA bằng zlib có sẵn của Node, cho các bài kiểm soi từng điểm ảnh.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

export function readPng(file: string): { w: number; h: number; rgba: Uint8Array } {
  const b = readFileSync(file);
  let at = 8;
  let [w, h, type] = [0, 0, 6];
  let pal = Buffer.alloc(0);
  let trns = Buffer.alloc(0);
  const idat: Buffer[] = [];
  while (at < b.length) {
    const n = b.readUInt32BE(at);
    const id = b.toString('latin1', at + 4, at + 8);
    const d = b.subarray(at + 8, at + 8 + n);
    if (id == 'IHDR') {
      [w, h, type] = [d.readUInt32BE(0), d.readUInt32BE(4), d[9]];
      if (d[8] != 8 || d[12]) {
        throw new Error(`${file}: chỉ đọc PNG 8 bit, không xen dòng`);
      }
    } else if (id == 'PLTE') {
      pal = d as Buffer<ArrayBuffer>;
    } else if (id == 'tRNS') {
      trns = d as Buffer<ArrayBuffer>;
    } else if (id == 'IDAT') {
      idat.push(d);
    }
    at += n + 12;
  }
  const k = type == 6 ? 4 : type == 2 ? 3 : 1;
  const raw = inflateSync(Buffer.concat(idat));
  const px = new Uint8Array(w * h * k);
  const row = w * k;
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const v = raw[y * (row + 1) + 1 + x];
      const l = x >= k ? px[y * row + x - k] : 0;
      const u = y ? px[(y - 1) * row + x] : 0;
      const c = x >= k && y ? px[(y - 1) * row + x - k] : 0;
      let q = 0;
      if (f == 1) {
        q = l;
      } else if (f == 2) {
        q = u;
      } else if (f == 3) {
        q = (l + u) >> 1;
      } else if (f == 4) {
        const p = l + u - c;
        const [pa, pb, pc] = [Math.abs(p - l), Math.abs(p - u), Math.abs(p - c)];
        q = pa <= pb && pa <= pc ? l : pb <= pc ? u : c;
      }
      px[y * row + x] = v + q;
    }
  }
  if (k == 4) {
    return { w, h, rgba: px };
  }
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const j = px[i];
    rgba.set(
      k == 3 ? [px[i * 3], px[i * 3 + 1], px[i * 3 + 2], 255] : [pal[j * 3], pal[j * 3 + 1], pal[j * 3 + 2], trns[j] ?? 255],
      i * 4,
    );
  }
  return { w, h, rgba };
}
