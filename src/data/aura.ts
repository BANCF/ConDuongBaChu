// Khí tức và hư ảnh rồng quanh nhân vật. Chỉ để nhìn, không ảnh hưởng sát thương.
import type { AuraStyle, ElementId } from '../types';

/** Tắt mặc định theo yêu cầu thầy Bằng (đợt 2 bổ sung) để khỏi rối mắt; giữ nguyên mã để bật lại sau */
export const AURA_ENABLED = false;

/** Số rồng theo số linh căn: đơn linh căn 2 con cùng màu, song 2 con, tam 3 con */
export const DRAGON_COUNT = [0, 2, 2, 3];

/** Vụn khí rơi ra từ thân rồng, mỗi linh căn một kiểu */
export const AURA_STYLE: Record<ElementId, AuraStyle> = {
  kim: { bit: 'spark', rise: 4, drift: 0 },
  moc: { bit: 'leaf', rise: 12, drift: 10 },
  thuy: { bit: 'drop', rise: -20, drift: 3 },
  hoa: { bit: 'ember', rise: 34, drift: 5 },
  tho: { bit: 'rock', rise: -30, drift: 2 },
  bang: { bit: 'flake', rise: -9, drift: 6 },
  phong: { bit: 'streak', rise: 0, drift: 26 },
  loi: { bit: 'bolt', rise: 0, drift: 0 },
};
