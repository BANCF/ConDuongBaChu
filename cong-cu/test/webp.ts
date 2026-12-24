// Đọc cỡ ảnh WebP không mất chất lượng (khối VP8L), cho các bài kiểm đối chiếu cỡ nền và atlas.
import { readFileSync } from 'node:fs';

export function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 16) !== 'WEBPVP8L' || b[20] !== 0x2f) {
    throw new Error(`${file}: không phải WebP không mất chất lượng, hãy lưu bằng cong-cu/hinh/luu_anh.py`);
  }
  const bits = b.readUInt32LE(21);
  return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
}
