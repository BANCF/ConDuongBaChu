// Hàng của Đa Bảo Các ngoài nguyên liệu (T34, docs/38 mục 10): trang bị Hạ phẩm luôn có, quầy quý đổi hàng theo số yêu thú đã hạ,
// Bí cảnh lệnh. Đan dược là hàng xếp chồng, nằm ở core/da-bao.ts. Mọi giá lấy từ core/gia.ts.
import { QUAY } from '../data/gia';
import { GEAR, GEAR_BAG_CAP } from '../data/trang-bi';
import { SECRETS } from '../data/bi-canh';
import type { RegionId } from '../types';
import { emit } from './events';
import { chuLinhThach, muaTrangBi } from './gia';
import { rand } from './math';
import { capOf, gradeColor } from './pham-cap';
import { addLenh, lenhName, prog, type GearItem } from './progress';
import { pushNews } from './tin';
import { addGear, gearCapAt, gearDef, makeGear } from './trang-bi';
import { landRegion, world } from './world';

/** Món gốc bán được: đúng cấp hợp với người mua (T46), trừ vũ khí thợ rèn tặng và binh khí trấn phái (T47) */
const goods = (weapon: boolean) =>
  Object.keys(GEAR).filter(
    (b) => !GEAR[b].dau && !GEAR[b].mon && GEAR[b].cap == gearCapAt(prog.realm) && (GEAR[b].k == 'vuKhi') == weapon,
  );

/** Hàng Hạ phẩm luôn có, không dòng phụ */
export const plainStock = (weapon: boolean): GearItem[] => goods(weapon).map((b) => ({ b, g: GEAR[b].cap * 4, r: 0, af: [] }));

const pickFrom = <T>(list: T[]): T => list[Math.floor(rand(list.length)) % list.length];

/** Vùng này có bí cảnh thì quầy quý có thêm một tấm lệnh */
const hasSecret = (r: RegionId) => Object.values(SECRETS).some((d) => d.region == r);

/** Bày lượt hàng mới */
export function restock() {
  const all = [...goods(true), ...goods(false)];
  prog.quay = {
    left: QUAY.moi,
    hang: Array.from({ length: QUAY.mon }, (_, i) => {
      const pham = rand() < (world.zone?.city ? QUAY.thuongThanh : QUAY.thuong) ? 2 : 1;
      return makeGear(pickFrom(i < QUAY.vuKhi ? goods(true) : all), pham);
    }).sort((a, b) => b.g - a.g),
    lenh: 1,
  };
  emit('progress');
}

/** Hạ một yêu thú: gần tới lượt hàng mới hơn */
export function countForStock() {
  if (prog.quay.left > 0) {
    prog.quay.left--;
  }
}

/** Quầy quý hiện tại. Đủ số yêu thú, hoặc vừa lên cảnh giới dùng đồ cấp trên, thì tự đổi hàng khi người chơi ghé xem. */
export function rareStock(): GearItem[] {
  const cu = prog.quay.hang.length > 0 && prog.quay.hang.every((i) => capOf(i.g) < gearCapAt(prog.realm));
  if (prog.quay.left <= 0 || cu) {
    restock();
  }
  return prog.quay.hang;
}

/** Giá một tấm Bí cảnh lệnh của vùng đang đứng, null khi không bán */
export const lenhOnSale = (): { reg: RegionId; price: number } | null => {
  const reg = landRegion();
  return hasSecret(reg) && prog.quay.lenh > 0 ? { reg, price: QUAY.giaLenh } : null;
};

const pay = (n: number) => {
  prog.coin -= n;
  emit('progress');
};

/** Mua một món trang bị: chỗ trống xét trước, vì addGear khi túi đầy sẽ đổi món thành yêu cốt */
function takeGear(i: GearItem): boolean {
  const price = muaTrangBi(i);
  if (prog.coin < price || prog.gear.bag.length >= GEAR_BAG_CAP) {
    return false;
  }
  addGear({ ...i, af: i.af.map(([s, v]) => [s, v]) });
  pay(price);
  pushNews(`Mua ${gearDef(i).n}, trả ${chuLinhThach(price)}`, gradeColor(i.g), gearDef(i).ic);
  return true;
}

export const buyPlain = (b: string): boolean => {
  const i = [...plainStock(true), ...plainStock(false)].find((q) => q.b == b);
  return !!i && takeGear(i);
};

export function buyRare(n: number): boolean {
  const i = prog.quay.hang[n];
  if (!i || !takeGear(i)) {
    return false;
  }
  prog.quay.hang.splice(n, 1);
  return true;
}

export function buyLenh(): boolean {
  const q = lenhOnSale();
  if (!q || prog.coin < q.price) {
    return false;
  }
  prog.quay.lenh--;
  addLenh(q.reg);
  pay(q.price);
  pushNews(`Mua ${lenhName(q.reg)}`, '#f4d873');
  return true;
}
