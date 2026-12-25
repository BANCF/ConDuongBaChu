// Đọc cỡ ảnh WebP cho các bài kiểm đối chiếu: webpSize chỉ nhận ảnh không mất chất lượng (nền, atlas), webpSizeAny nhận cả ảnh nén.
import { readFileSync } from 'node:fs';

export function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 16) !== 'WEBPVP8L' || b[20] !== 0x2f) {
    throw new Error(`${file}: không phải WebP không mất chất lượng, hãy lưu bằng cong-cu/hinh/luu_anh.py`);
  }
  const bits = b.readUInt32LE(21);
  return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
}

/** Tranh nét cao (T65) lưu nén có kênh trong suốt: khối VP8X ghi sẵn cỡ khung */
export function webpSizeAny(file: string): [number, number] {
  const b = readFileSync(file);
  return b.toString('latin1', 8, 16) === 'WEBPVP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : webpSize(file);
}
