// Bốn mức chuẩn bị của người chơi, dùng chung cho các bài đo sức (T55, docs/62): tay trơn, chơi thường, chuẩn bị, cày kỹ. Đều ở Luyện Khí.
import { prog } from '../../src/core/progress';
import { makeGear } from '../../src/core/trang-bi';
import { GEAR, GEAR_SLOTS } from '../../src/data/trang-bi';
import type { WeaponId } from '../../src/types';

export type MucDo = 'tron' | 'thuong' | 'chuanBi' | 'cayKy';
export const TEN_MUC: Record<MucDo, string> = {
  tron: 'tay trơn',
  thuong: 'bộ Hạ phẩm, công pháp Hạ phẩm tầng 3',
  chuanBi: 'bộ Trung phẩm +3, vũ khí +5, công pháp Trung phẩm tầng 5, hai đan, 5 Hồi Xuân',
  cayKy: 'bộ Thượng phẩm +5, công pháp Thượng phẩm tầng 7, hai đan, 10 Hồi Xuân',
};
/** [phẩm, cường hóa, cường hóa vũ khí, công pháp, tầng, số Hồi Xuân Đan] */
const SO: Record<Exclude<MucDo, 'tron'>, [number, number, number, string, number, number]> = {
  thuong: [0, 0, 0, 'thiet_cot', 3, 0],
  chuanBi: [1, 3, 5, 'thanh_moc', 5, 5],
  cayKy: [2, 5, 5, 'bach_ho', 7, 10],
};

/** Hàm sắm đồ cho bot, gọi sau khi đặt tiến độ */
export const samDo = (muc: MucDo, w: WeaponId) => (): void => {
  if (muc == 'tron') return;
  const [ph, r, rw, cp, t, hx] = SO[muc];
  for (const s of GEAR_SLOTS) {
    if (s.id == 'wp2') continue;
    const b = Object.keys(GEAR).find((id) => {
      const d = GEAR[id];
      return d.k == s.kind && d.cap == 0 && !d.dau && !d.mon && (!d.w || d.w == w);
    })!;
    prog.gear.eq[s.id] = { ...makeGear(b, ph), r: s.id == 'wp' ? rw : r };
  }
  prog.arts.known[cp] = { t, x: 0 };
  prog.arts.chu = cp;
  if (hx) {
    prog.dan.hoi_xuan = hx;
    prog.danT = { bao_linh: 300, thach_phu: 300 };
  }
};
