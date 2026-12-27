// Giang hồ (T38, docs/45): người chơi lên kỳ nào thì nghe tới chuyện của kỳ đó. Tính hết từ cảnh giới, không ghi gì vào bản lưu.
import { HOANG_KIM_BANG, TIN_DON, type BangVang, type TinDon } from '../data/giang-ho';
import { TRIEU_TU } from '../data/linh-trieu';
import { THE_LUC, type TheLuc } from '../data/the-luc';
import { on } from './events';
import { kyIndex, prog } from './progress';
import { pushNews } from './tin';

/** Kỳ của người chơi, 0 là Luyện Khí Sơ kỳ, 31 là Độ Kiếp Viên mãn */
export const kyNow = (): number => kyIndex(prog.realm, prog.stage);

/** Các tin đã nghe, mới nhất trước, kèm số thứ tự */
export const heardNews = (ky = kyNow()): [number, TinDon][] =>
  TIN_DON.slice(0, ky + 1)
    .map((t, i): [number, TinDon] => [i, t])
    .reverse();

/** Các bản Hoàng Kim Bảng đã được truyền tay, mới nhất trước */
export const boards = (ky = kyNow()): BangVang[] => HOANG_KIM_BANG.filter((b) => ky >= b.tu).reverse();

export const factions = (ky = kyNow()): TheLuc[] => THE_LUC.filter((f) => ky >= (f.tu ?? 0));

/** Chuyện về sau của một thế lực mà người chơi đã nghe tới */
export const factionLater = (f: TheLuc, ky = kyNow()): string[] => (f.doi ?? []).filter(([k]) => ky >= k).map(([, s]) => s);

/** Theo truyện, có một quãng Hiểm Địa Tứ Lục bị Huyết Linh Tông chiếm: đường vào đóng lại */
export const wildClosed = (ky = kyNow()): boolean => ky >= 21 && ky < 29;
/** Từ Kim Đan mới vào được */
export const WILD_REALM = 3;
/** Từ Nguyên Anh mới lên được Thượng Không Phù Châu (T49) */
export const SKY_REALM = 4;
/** Từ Hóa Thần mới sang được Tinh Không Cổ Chiến Trường (T97) */
export const STAR_REALM = 5;
export const WILD_CLOSED = 'Huyết Linh Tông đang chiếm Hiểm Địa Tứ Lục, mọi đường vào đều bị chặn.';

/** Vùng giữa bốn đại lục đang ra sao, theo diễn biến truyện */
export function wildName(ky = kyNow()): [string, string] {
  return ['Hiểm Địa Tứ Lục', wildClosed(ky) ? 'Nay là Huyết Hoàng Địa' : ky < 8 ? 'Kim Đan mới vào được' : ''];
}

on('levelup', () => {
  const t = TIN_DON[kyNow()];
  if (t) {
    pushNews(`Giang hồ: ${t.ten}`, '#ffb98a');
  }
  // T96: người chơi lên đại cảnh giới thì yêu thú các khu thấp hơn lên theo
  if (prog.realm >= TRIEU_TU && prog.stage == 1) {
    pushNews('Linh triều dâng, yêu thú bốn đại lục lên bậc theo ký chủ', '#c99bff');
  }
});
