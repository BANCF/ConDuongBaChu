// Linh khí quanh người: nơi đang đứng, linh căn có hợp đất không, có ngồi trong linh tuyền không (T55, docs/62 mục 4).
import { KHI_DANH, KHI_HANH, KHI_HOP_CAN, KHI_KHU, KHI_LOAI, KHI_TEN } from '../data/linh-khi';
import { LINH_TUYEN_MUL } from '../data/tu-vi';
import type { Zone } from '../types';
import { dist } from './math';
import { build, game } from './state';
import { world } from './world';

/** Linh khí của một khu, chưa tính linh căn */
export const khiKhu = (z: Zone): number =>
  KHI_KHU[z.id] ?? (z.city ? KHI_LOAI.thanh : z.instance || z.thap ? KHI_LOAI.biCanh : KHI_LOAI.thuong);

/** Linh căn đang có hợp với đất này không */
export const khiHop = (z: Zone): boolean => KHI_HANH[z.region].some((e) => build.root.includes(e));

/** Nhân vào nhịp thiền và nhịp hồi linh lực ở nơi đang đứng */
export function khiMul(): number {
  const z = world.zone;
  return z ? khiKhu(z) * (khiHop(z) ? KHI_HOP_CAN : 1) : 1;
}

/** Người chơi đứng trong vòng linh tuyền của khu đang đứng */
export function atLinhTuyen(): boolean {
  const z = world.zone;
  return !!z?.spots?.some((s) => s.id.startsWith('linh_tuyen') && dist(s, game.p) <= s.r);
}

/** Nhân vào nhịp hồi linh lực lúc đang giao chiến */
export const khiDanh = (): number => 1 + (khiMul() - 1) * KHI_DANH;

/** Nhân vào nhịp hồi linh lực lúc yên, kể cả linh tuyền */
export const khiHoi = (): number => khiMul() * (atLinhTuyen() ? LINH_TUYEN_MUL : 1);

/** "đậm", "loãng"... */
export const khiTen = (v: number): string => (KHI_TEN.find(([m]) => v >= m - 1e-9) ?? KHI_TEN[KHI_TEN.length - 1])[1];

const nhan = (v: number) => `×${(Math.round(v * 100) / 100).toLocaleString('vi-VN')}`;
/** "Linh khí đậm, hồi ×1,3" */
export const khiLine = (): string => `Linh khí ${khiTen(khiHoi())}, hồi ${nhan(khiHoi())}`;

/** Câu nhỏ dưới tên khu lúc vừa tới, chỉ nói khi linh khí khác thường */
export function khiBaoKhu(z: Zone): string {
  const ten = khiTen(khiKhu(z));
  return ten == 'vừa' || z.kiep ? '' : `Linh khí ${ten}`;
}

/** Dòng trong bản đồ Thế giới: "Đậm, hồi linh lực và thiền ×1,3. Hợp linh căn của bạn" */
export function khiKhuLine(z: Zone): string {
  const v = khiKhu(z) * (khiHop(z) ? KHI_HOP_CAN : 1);
  const ten = khiTen(v);
  return `${ten[0].toUpperCase()}${ten.slice(1)}, hồi linh lực và thiền ${nhan(v)}${khiHop(z) ? '. Đất hợp linh căn' : ''}`;
}
