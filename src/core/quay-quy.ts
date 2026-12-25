// Hàng của Đa Bảo Các ngoài nguyên liệu (T34, docs/38 mục 10): trang bị Hạ phẩm luôn có, quầy quý đổi hàng theo số yêu thú đã hạ,
// Bí cảnh lệnh. Đan dược là hàng xếp chồng, nằm ở core/da-bao.ts. Mọi giá lấy từ core/gia.ts.
import { CAP } from '../data/pham-cap';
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

/** Món gốc bán được ở cấp cap (mặc định cấp hợp với người mua), trừ vũ khí thợ rèn tặng và binh khí trấn phái */
const goods = (weapon: boolean, cap = gearCapAt(prog.realm)) =>
  Object.keys(GEAR).filter((b) => !GEAR[b].dau && !GEAR[b].mon && GEAR[b].cap == cap && (GEAR[b].k == 'vuKhi') == weapon);

/** Hàng Hạ phẩm luôn có của một cấp (mặc định cấp hợp với người mua), không dòng phụ */
export const plainStock = (weapon: boolean, cap = gearCapAt(prog.realm)): GearItem[] =>
  goods(weapon, cap).map((b) => ({ b, g: GEAR[b].cap * 4, r: 0, af: [] }));

/** Món trấn quầy: món trong quầy quý có cấp cao hơn cấp cảnh giới hiện tại của người mua (docs/63 mục 3) */
export const isTranQuay = (i: GearItem): boolean => capOf(i.g) > gearCapAt(prog.realm);

/** Giá bán của một món ở quầy quý: món trấn quầy đắt gấp rưỡi, dùng chung cho giao diện và lúc trừ tiền */
export const rarePrice = (i: GearItem): number => (isTranQuay(i) ? Math.round(muaTrangBi(i) * 1.5) : muaTrangBi(i));

const pickFrom = <T>(list: T[]): T => list[Math.floor(rand(list.length)) % list.length];

/** Vùng này có bí cảnh thì quầy quý có thêm một tấm lệnh */
const hasSecret = (r: RegionId) => Object.values(SECRETS).some((d) => d.region == r);

/** Bày lượt hàng mới: QUAY.mon món cấp hiện tại, thêm một món trấn quầy cấp trên (Thượng phẩm) nếu chưa ở cấp cao nhất */
export function restock() {
  const curCap = gearCapAt(prog.realm);
  const wpList = goods(true, curCap);
  const all = [...wpList, ...goods(false, curCap)];
  const hang: GearItem[] = Array.from({ length: QUAY.mon }, (_, i) => {
    const pham = rand() < (world.zone?.city ? QUAY.thuongThanh : QUAY.thuong) ? 2 : 1;
    return makeGear(pickFrom(i < QUAY.vuKhi ? wpList : all), pham);
  });
  if (curCap < CAP.length - 1) {
    const nextAll = [...goods(true, curCap + 1), ...goods(false, curCap + 1)];
    if (nextAll.length > 0) {
      hang.push(makeGear(pickFrom(nextAll), 2));
    }
  }
  hang.sort((a, b) => b.g - a.g);
  prog.quay = {
    left: QUAY.moi,
    hang,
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

/** Quầy quý hiện tại. Đủ số yêu thú, hoặc vừa lên cảnh giới dùng đồ cấp trên (kể cả khi có món trấn quầy), thì tự đổi hàng. */
export function rareStock(): GearItem[] {
  const curCap = gearCapAt(prog.realm);
  const cu = prog.quay.hang.length > 0 && prog.quay.hang.some((i) => capOf(i.g) < curCap);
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

/** Mua một món trang bị với giá cho trước: chỗ trống xét trước, vì addGear khi túi đầy sẽ đổi món thành yêu cốt */
function takeGear(i: GearItem, price: number): boolean {
  if (prog.coin < price || prog.gear.bag.length >= GEAR_BAG_CAP) {
    return false;
  }
  addGear({ ...i, af: i.af.map(([s, v]) => [s, v]) });
  pay(price);
  pushNews(`Mua ${gearDef(i).n}, trả ${chuLinhThach(price)}`, gradeColor(i.g), gearDef(i).ic);
  return true;
}

/** Mua món Hạ phẩm ở mọi cấp (trừ món thợ rèn tặng và binh khí trấn phái) */
export const buyPlain = (b: string): boolean => {
  const d = GEAR[b];
  if (!d || d.dau || d.mon) {
    return false;
  }
  const i: GearItem = { b, g: d.cap * 4, r: 0, af: [] };
  return takeGear(i, muaTrangBi(i));
};

export function buyRare(n: number): boolean {
  const i = prog.quay.hang[n];
  if (!i || !takeGear(i, rarePrice(i))) {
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
