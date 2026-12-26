// Luật Vòng quay cơ duyên (T57, docs/64): kỳ 14 ngày, tỉ lệ động dùng chung một hàm, rút xác định theo hạt, trao thưởng và báo kỳ mới.
import { ARTS, ART_GRADES } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { GEAR, GEAR_BAG_CAP } from '../data/trang-bi';
import { VQ_BU_NGOC, VQ_GIA, VQ_KY, VQ_MIEN_MAX, VQ_MOC, VQ_NGAY, VQ_THUONG, VQ_TRONG_SO, type VqMon } from '../data/vong-quay';
import type { Qua } from '../data/phuc-loi';
import { learnArt } from './cong-phap';
import { noteCt } from './cong-tich';
import { emit } from './events';
import { DAY, dayOf, dayStart, now } from './gio';
import { rand } from './math';
import { gradeColor, phamOf } from './pham-cap';
import { GOLD, giveQua } from './phuc-loi';
import { prog, type GearItem } from './progress';
import { game } from './state';
import { pushNews } from './tin';
import { addGear, gearNews, makeGear } from './trang-bi';
import { skillGrade } from './vu-ky';

export interface VqO {
  idx: number;
  hiem: boolean;
  trongSo: number;
  mon?: VqMon;
  qua?: Qua;
  ten: string;
}

export interface VqKyInfo {
  so: number;
  ten: string;
  mo: number;
  dong: number;
  hiem: readonly [VqMon, VqMon];
  o: VqO[];
  sau: {
    so: number;
    ten: string;
    mo: number;
    moNgay: number;
    hiem: readonly [VqMon, VqMon];
  };
}

export interface VqKetQua {
  idx: number;
  o: VqO;
  buNgoc: boolean;
  gear?: GearItem;
}

/** Tên hiển thị của một món hiếm */
export function vqMonTen(m: VqMon): string {
  if (m.loai == 'gear') {
    return GEAR[m.id]?.n ?? m.id;
  }
  if (m.loai == 'art') {
    return ARTS[m.id]?.n ?? m.id;
  }
  return SKILLS[m.id]?.n ?? m.id;
}

/** Màu phẩm của một món hiếm */
export function vqMonMau(m: VqMon): string {
  if (m.loai == 'gear') {
    const d = GEAR[m.id];
    const g = d ? d.cap * 4 + phamOf(m.g ?? 3) : (m.g ?? 7);
    return gradeColor(g);
  }
  if (m.loai == 'art') {
    return ART_GRADES[ARTS[m.id]?.g ?? 0]?.c ?? GOLD;
  }
  return gradeColor(skillGrade(m.id));
}

/** Công pháp hoặc vũ kỹ đã biết rồi thì quay trúng sẽ đổi thành Duyên Ngọc */
export function vqDaBiet(m: VqMon): boolean {
  if (m.loai == 'art') {
    return !!prog.arts.known[m.id];
  }
  if (m.loai == 'skill') {
    return prog.books.includes(m.id);
  }
  return false;
}

/** Mốc 0 giờ sau n ngày kể từ mốc gốc (cộng 12 giờ trước khi đổi ngày để tránh lệch giờ mùa hè) */
const ngaySau = (goc: number, soNgay: number): number => dayStart(dayOf(goc + soNgay * DAY + 12 * 3_600_000));

/** Kỳ hiện tại theo đồng hồ game; trả null khi đồng hồ chưa đặt hoặc chưa tới mốc gốc 21/12/2026 */
export function vqKy(t = now()): VqKyInfo | null {
  if (!t) {
    return null;
  }
  const goc = dayStart(VQ_MOC);
  const lech = Math.round((dayStart(dayOf(t)) - goc) / DAY);
  if (lech < 0) {
    return null;
  }
  const so = Math.floor(lech / VQ_NGAY);
  const def = VQ_KY[so % VQ_KY.length];
  const nextDef = VQ_KY[(so + 1) % VQ_KY.length];
  const mo = ngaySau(goc, so * VQ_NGAY);
  const dong = ngaySau(goc, (so + 1) * VQ_NGAY);
  // Hai ô hiếm đặt đối xứng đỉnh (0) và đáy (3), xen giữa là bốn ô thường
  const o: VqO[] = [
    { idx: 0, hiem: true, trongSo: VQ_TRONG_SO.hiem, mon: def.hiem[0], ten: vqMonTen(def.hiem[0]) },
    { idx: 1, hiem: false, trongSo: VQ_TRONG_SO.thuong, qua: VQ_THUONG[0].qua, ten: VQ_THUONG[0].ten },
    { idx: 2, hiem: false, trongSo: VQ_TRONG_SO.thuong, qua: VQ_THUONG[1].qua, ten: VQ_THUONG[1].ten },
    { idx: 3, hiem: true, trongSo: VQ_TRONG_SO.hiem, mon: def.hiem[1], ten: vqMonTen(def.hiem[1]) },
    { idx: 4, hiem: false, trongSo: VQ_TRONG_SO.thuong, qua: VQ_THUONG[2].qua, ten: VQ_THUONG[2].ten },
    { idx: 5, hiem: false, trongSo: VQ_TRONG_SO.thuong, qua: VQ_THUONG[3].qua, ten: VQ_THUONG[3].ten },
  ];
  return {
    so,
    ten: def.ten,
    mo,
    dong,
    hiem: def.hiem,
    o,
    sau: {
      so: so + 1,
      ten: nextDef.ten,
      mo: dong,
      moNgay: dayOf(dong),
      hiem: nextDef.hiem,
    },
  };
}

/**
 * Tỉ lệ của từng ô từ mảng trọng số (0 cho ô đã trúng).
 * Dùng chung cho cả chữ hiển thị trên đĩa lẫn hàm rút vqRut để bảo đảm trùng khớp tuyệt đối.
 */
export function vqTiLeTuTrongSo(trongSo: readonly number[]): number[] {
  const tong = trongSo.reduce((a, b) => a + (b > 0 ? b : 0), 0);
  if (tong <= 0) {
    return trongSo.map(() => 0);
  }
  return trongSo.map((w) => (w > 0 ? w / tong : 0));
}

/** Các ô đã trúng trong kỳ hiện tại */
export function vqDaLay(t = now()): number[] {
  const k = vqKy(t);
  if (!k || prog.vq.ky != k.so) {
    return [];
  }
  return prog.vq.o;
}

/** Mảng trọng số hiện tại của sáu ô (0 nếu ô đã trúng) */
export function vqTrongSo(k: VqKyInfo, daLay: readonly number[] = prog.vq.ky == k.so ? prog.vq.o : []): number[] {
  return k.o.map((o) => (daLay.includes(o.idx) ? 0 : o.trongSo));
}

/** Tỉ lệ trúng lúc này của từng ô (tổng bằng 1 khi còn ô, 0 khi hết ô) */
export function vqTiLe(t = now()): number[] {
  const k = vqKy(t);
  if (!k) {
    return [0, 0, 0, 0, 0, 0];
  }
  return vqTiLeTuTrongSo(vqTrongSo(k));
}

/** Băm xác định (hạt, kỳ, lượt) ra số thực đều trên [0, 1) */
function bamDeu(hat: number, ky: number, luot: number): number {
  let x = (hat | 0) ^ Math.imul((ky + 1) | 0, 0x9e3779b1) ^ Math.imul((luot + 1) | 0, 0x85ebca77);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 4_294_967_296;
}

/** Hàm thuần rút một ô dựa trên hạt nhân vật, số kỳ, lượt thứ mấy và mảng trọng số còn lại */
export function vqRut(hat: number, ky: number, luot: number, trongSo: readonly number[]): number {
  const tiLe = vqTiLeTuTrongSo(trongSo);
  if (tiLe.every((p) => p <= 0)) {
    return -1;
  }
  const u = bamDeu(hat, ky, luot);
  let acc = 0;
  for (let i = 0; i < tiLe.length; i++) {
    if (tiLe[i] <= 0) {
      continue;
    }
    acc += tiLe[i];
    if (u < acc) {
      return i;
    }
  }
  for (let i = tiLe.length - 1; i >= 0; i--) {
    if (tiLe[i] > 0) {
      return i;
    }
  }
  return -1;
}

/** Số lượt miễn phí đang có (đã tính cả lượt sắp tặng nếu mới sang kỳ mới) */
export function vqMienCo(t = now()): number {
  const k = vqKy(t);
  if (!k) {
    return prog.vq.mien;
  }
  if (k.so > prog.vq.ky) {
    return Math.min(VQ_MIEN_MAX, prog.vq.mien + 1);
  }
  return prog.vq.mien;
}

/** Giá Duyên Ngọc cho lượt kế tiếp; trả null nếu chưa mở hoặc đã lấy hết sáu ô */
export function vqGia(t = now()): number | null {
  const k = vqKy(t);
  if (!k || k.so < prog.vq.ky) {
    return null;
  }
  const n = vqDaLay(t).length;
  return n < VQ_GIA.length ? VQ_GIA[n] : null;
}

/** Đồng bộ kỳ khi mở trang hoặc quay: gieo hạt nếu chưa có, sang kỳ mới thì làm mới sáu ô và tặng 1 lượt miễn phí (tối đa 3) */
export function syncVq(t = now()): VqKyInfo | null {
  const k = vqKy(t);
  if (!k) {
    return null;
  }
  let changed = false;
  if (prog.vq.hat === 0) {
    prog.vq.hat = 1 + Math.floor(rand() * 0x7ffffffe);
    changed = true;
  }
  if (k.so > prog.vq.ky) {
    prog.vq.ky = k.so;
    prog.vq.o = [];
    prog.vq.mien = Math.min(VQ_MIEN_MAX, prog.vq.mien + 1);
    changed = true;
  }
  if (changed) {
    emit('progress');
    emit('phucLoi');
  }
  return k;
}

/** Chấm đỏ ở mục Vòng quay: còn lượt miễn phí và chưa lấy hết sáu ô của kỳ này */
export function vqWaiting(t = now()): boolean {
  const k = vqKy(t);
  if (!k || k.so < prog.vq.ky) {
    return false;
  }
  return vqDaLay(t).length < 6 && vqMienCo(t) > 0;
}

/** Báo tin góc màn một lần duy nhất khi sang kỳ mới */
export function vqBaoKy(t = now()): boolean {
  if (!t || !game || game.mode != 'world' || game.travel?.fade || game.over) {
    return false;
  }
  const k = vqKy(t);
  if (!k || k.so <= prog.vq.bao) {
    return false;
  }
  prog.vq.bao = k.so;
  const [m1, m2] = k.hiem;
  pushNews(`Vòng quay mở ${k.ten}: ${vqMonTen(m1)}, ${vqMonTen(m2)}`, GOLD, 'i/bagua');
  emit('progress');
  return true;
}

/** Lý do không quay được lúc này; null nghĩa là quay được */
export function vqDeny(mienPhi = false, t = now()): string | null {
  const k = vqKy(t);
  if (!k) {
    return 'Vòng quay cơ duyên chưa mở.';
  }
  if (k.so < prog.vq.ky) {
    return 'Đồng hồ máy đang lùi so với kỳ đã ghi.';
  }
  const daLay = vqDaLay(t);
  if (daLay.length >= 6) {
    return 'Đã lấy hết, chờ kỳ sau.';
  }
  const conTrangBi = k.o.some((o) => !daLay.includes(o.idx) && o.mon?.loai == 'gear');
  if (conTrangBi && prog.gear.bag.length >= GEAR_BAG_CAP) {
    return 'Túi trang bị đã đầy, ký chủ hãy dọn bớt trước khi quay.';
  }
  if (mienPhi) {
    if (vqMienCo(t) < 1) {
      return 'Ký chủ không còn lượt miễn phí.';
    }
    return null;
  }
  const gia = VQ_GIA[daLay.length];
  if (prog.pl.ngoc < gia) {
    return `Cần ${gia} Duyên Ngọc, hiện thiếu ${gia - prog.pl.ngoc}.`;
  }
  return null;
}

/** Thực hiện một lượt quay: kiểm điều kiện, trừ ngọc hoặc lượt miễn phí, rút ô xác định và trao thưởng */
export function vqQuay(mienPhi = false, t = now()): VqKetQua | null {
  if (vqDeny(mienPhi, t)) {
    return null;
  }
  const k = syncVq(t);
  if (!k || vqDeny(mienPhi, t)) {
    return null;
  }
  const luot = prog.vq.o.length;
  const trongSo = vqTrongSo(k);
  const idx = vqRut(prog.vq.hat, k.so, luot, trongSo);
  if (idx < 0 || prog.vq.o.includes(idx)) {
    return null;
  }
  if (mienPhi) {
    prog.vq.mien--;
  } else {
    prog.pl.ngoc -= VQ_GIA[luot];
  }
  prog.vq.o.push(idx);
  noteCt('vq');
  const o = k.o[idx];
  let buNgoc = false;
  let gear: GearItem | undefined;
  if (o.qua) {
    giveQua(o.qua, 'Vòng quay cơ duyên');
  } else if (o.mon) {
    const m = o.mon;
    if (m.loai == 'gear') {
      gear = makeGear(m.id, m.g ?? 3);
      addGear(gear);
      gearNews(gear);
    } else if (m.loai == 'art') {
      if (vqDaBiet(m)) {
        prog.pl.ngoc += VQ_BU_NGOC;
        buNgoc = true;
        pushNews(`Đã biết ${ARTS[m.id].n}, đổi thành ${VQ_BU_NGOC} Duyên Ngọc`, GOLD, 'i/duyen_ngoc');
      } else {
        learnArt(m.id);
      }
    } else if (m.loai == 'skill') {
      if (vqDaBiet(m)) {
        prog.pl.ngoc += VQ_BU_NGOC;
        buNgoc = true;
        pushNews(`Đã biết ${SKILLS[m.id].n}, đổi thành ${VQ_BU_NGOC} Duyên Ngọc`, GOLD, 'i/duyen_ngoc');
      } else {
        prog.books.push(m.id);
        pushNews(`Lĩnh ngộ vũ kỹ: ${SKILLS[m.id].n}`, '#8fdc7a', 'i/scroll');
        emit('arts');
      }
    }
  }
  emit('progress');
  emit('phucLoi');
  return { idx, o, buNgoc, gear };
}
