// Gọt nét nhân vật (T40, docs/47): tăng tương phản và thêm viền tối ở mép còn sáng, để người nổi khỏi nền. Hàm thuần, chạy một lần lúc ghép hình.
import type { Pix } from './ngoai-hinh';

/** Mực viền, cùng tông với nét tối có sẵn của bộ hình */
const INK = ((255 << 24) | (34 << 16) | (18 << 8) | 20) >>> 0;
/** Mép sáng hơn mức này thì coi là thiếu viền; mép vốn tối thì để nguyên cho nét không bị dày */
const EDGE = 58;
const SAT = 1.16;
const GAIN = 1.07;
const CURVE = 0.55;

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
const lum = (c: number) => 0.299 * (c & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * ((c >> 16) & 255);

const seen = new Map<number, number>();

/** Một màu sau khi tăng tương phản: tối thì tối hơn chút, sáng thì sáng và đậm màu hơn */
export function tone(c: number): number {
  const old = seen.get(c);
  if (old !== undefined) {
    return old;
  }
  const y = lum(c) / 255;
  // đường cong chữ S quanh mức giữa, hai đầu đen trắng giữ nguyên
  const k = y > 0 ? (GAIN * (y + CURVE * y * (1 - y) * (y - 0.36))) / y : 1;
  const f = (v: number) => clamp((y * 255 + (v - y * 255) * SAT) * k);
  const r = ((255 << 24) | (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255)) >>> 0;
  if (seen.size > 4000) {
    seen.clear();
  }
  seen.set(c, r);
  return r;
}

/** Sửa thẳng trên ảnh đưa vào */
export function crisp(p: Pix): Pix {
  const { w, h, d } = p;
  const edge: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) {
        continue;
      }
      const near =
        (x > 0 && lit(d[i - 1])) || (x < w - 1 && lit(d[i + 1])) || (y > 0 && lit(d[i - w])) || (y < h - 1 && lit(d[i + w]));
      if (near) {
        edge.push(i);
      }
    }
  }
  // điểm liền nhau hay cùng màu: nhớ màu vừa tra, khỏi tra lại bảng
  let vao = 0;
  let ra = 0;
  for (let i = 0; i < d.length; i++) {
    const c = d[i];
    if (c) {
      if (c !== vao) {
        vao = c;
        ra = tone(c);
      }
      d[i] = ra;
    }
  }
  for (const i of edge) {
    d[i] = INK;
  }
  return p;
}

const lit = (c: number) => c !== 0 && lum(c) > EDGE;
