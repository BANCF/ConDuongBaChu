// Điều phối chạy ý cảnh vũ kỹ ngay sau khi chiêu gốc xuất ra trong thế giới (T105, docs/111).
import type { ElementId, Target } from '../types';
import { game } from '../core/state';
import { ycCua } from '../core/y-canh';
import { binhCuaChieu, type YcRun } from './y-canh-chung';
import { YC_DIA } from './y-canh-dia';
import { YC_HOANG } from './y-canh-hoang';
import { YC_HUYEN } from './y-canh-huyen';
import { YC_LINH } from './y-canh-linh';
import { YC_THIEN } from './y-canh-thien';

export const YC_CHAY: Record<string, YcRun> = {
  ...YC_HOANG,
  ...YC_HUYEN,
  ...YC_DIA,
  ...YC_THIEN,
  ...YC_LINH,
};

/** Chạy ý cảnh đang chọn của chiêu k; chỉ hoạt động khi ở thế giới và chiêu đạt Đại thành trở lên */
export function chayYCanh(k: string, el: ElementId, c: string, a: number, T: Target) {
  if (!game || game.mode !== 'world') {
    return;
  }
  const { ma, muc } = ycCua(k);
  if (!ma || !muc) {
    return;
  }
  const fn = YC_CHAY[ma];
  if (!fn) {
    return;
  }
  const p = game.p;
  fn({
    k,
    el,
    c,
    a,
    T,
    muc,
    x0: p.x,
    y0: p.y,
    tx: T.x,
    ty: T.y,
    w: binhCuaChieu(k),
  });
}
