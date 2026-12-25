// Hình hiệu ứng chiêu theo linh căn ở vfx.webp (T23, docs/33 mục 1). Chỉ dữ liệu.
import type { ElementId } from '../types';

/**
 * Màu tô hiệu ứng theo linh căn. Đậm hơn màu chữ ở data/elements vì tô kiểu overlay làm phần
 * sáng ngả trắng: màu nhạt như băng #b2eef6 hay phong #c4f2cc sẽ ra gần trắng hết.
 */
export const VFX_TONE: Record<ElementId, string> = {
  kim: '#e8b830',
  moc: '#58c040',
  thuy: '#3a86e0',
  hoa: '#ff6a2a',
  tho: '#c48a3e',
  bang: '#5ccbe6',
  phong: '#5fd49a',
  loi: '#9a6cf2',
};

/** Hư ảnh linh thú (T51) nhuộm hai sắc cho có chiều sâu: [màu lòng và chỗ khuất, màu rực ở chỗ sáng] */
export const HU_TONE: Record<ElementId, [string, string]> = {
  kim: ['#cc8416', '#ffe27a'],
  moc: ['#2c9440', '#c6f060'],
  thuy: ['#2460d4', '#66d4ff'],
  hoa: ['#ee3e1c', '#ffb646'],
  tho: ['#94562a', '#f2c274'],
  bang: ['#3494dc', '#c4faff'],
  phong: ['#24a088', '#ccffb4'],
  loi: ['#6638e0', '#e6b0ff'],
};

/** Nổ khi trúng: [tên hình, hệ số cỡ so với bán kính nổ, lệch dọc theo bán kính (hình mọc từ đất)] */
export const VFX_BURST: Record<ElementId, [string, number, number]> = {
  hoa: ['no_hoa', 1.15, 0],
  bang: ['no_bang', 1.15, 0.45],
  loi: ['no_loi', 1.2, 0],
  thuy: ['no_thuy', 1.15, 0.55],
  phong: ['no_phong', 1.3, 0],
  moc: ['no_moc', 0.75, 0.6],
  tho: ['no_tho', 1.2, 0.35],
  kim: ['no_kim', 1.25, 0],
};

/** Gai mọc từ đất: [tên hình, cỡ khi spikeFx s = 1] */
export const VFX_SPIKE: Partial<Record<ElementId, [string, number]>> = {
  bang: ['gai_bang', 0.62],
  moc: ['gai_moc', 0.95],
  tho: ['gai_tho', 0.5],
};

/** Cột đánh xuống: [tên hình, cỡ khi pillarFx s = 1] */
export const VFX_PILLAR: Partial<Record<ElementId, [string, number]>> = {
  loi: ['cot_loi', 0.95],
  hoa: ['cot_hoa', 1],
  thuy: ['cot_thuy', 1.1],
};

/** Chiêu cuối (mã kết thúc bằng _h): chớp màn mạnh bao nhiêu */
export const ULT_FLASH = 0.26;

/** Khoảng cách tối thiểu giữa hai hình trúng đòn trên cùng một quái (giây) */
export const HIT_VFX_GAP = 0.12;
