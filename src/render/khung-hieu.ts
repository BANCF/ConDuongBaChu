// Danh hiệu có khung (T108): biển vẽ tay theo độ quý, hai đầu giữ nguyên, khúc giữa giãn theo bề dài chữ.
import { IMAGES } from '../assets';
import type { HieuVe } from '../core/ngoai-trang';
import { HIEU_KHUNG } from '../data/danh-hieu';

/** Bề dày thân biển so với cỡ chữ; hoa văn hai đầu cao thấp khác nhau thì chữ vẫn vừa như nhau */
const DAY = 1.5;

/** Khổ biển cho một dòng chữ rộng `chu`, cỡ `size`. Tranh chưa tải được thì null, khi đó chỉ vẽ chữ. */
export function khoHieu(h: HieuVe, chu: number, size: number): { w: number; h: number; dau: number; tren: number } | null {
  if (!IMAGES[`hieu${h.ph}`]) {
    return null;
  }
  const k = HIEU_KHUNG[h.ph];
  const s = (size * DAY) / k.than;
  return { w: chu + k.dau * s * 2, h: k.h * s, dau: k.dau * s, tren: k.tim * s };
}

/** Vẽ biển rồi chữ; x là giữa, y là chân chữ. Phông, viền chữ do nơi gọi đặt sẵn. */
export function veHieu(g: CanvasRenderingContext2D, h: HieuVe, x: number, y: number, chu: number, size: number): void {
  const kho = khoHieu(h, chu, size);
  if (kho) {
    const im = IMAGES[`hieu${h.ph}`];
    const k = HIEU_KHUNG[h.ph];
    const l = x - kho.w / 2;
    const t = y - size * 0.35 - kho.tren;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    // khúc giữa vẽ trước, chờm một điểm để không hở mạch
    g.drawImage(im, k.dau, 0, k.w - k.dau * 2, k.h, l + kho.dau - 1, t, kho.w - kho.dau * 2 + 2, kho.h);
    g.drawImage(im, 0, 0, k.dau, k.h, l, t, kho.dau, kho.h);
    g.drawImage(im, k.w - k.dau, 0, k.dau, k.h, l + kho.w - kho.dau, t, kho.dau, kho.h);
  }
  g.strokeText(h.n, x, y);
  g.fillStyle = h.c;
  g.fillText(h.n, x, y);
}
