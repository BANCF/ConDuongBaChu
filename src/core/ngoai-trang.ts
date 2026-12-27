// Tủ ngoại trang (T42, docs/47): có món nào, đang mặc món nào, ô nào đang ẩn, mua bằng Duyên Ngọc. Chỉ danh hiệu thêm chỉ số (T108, docs/115).
import { HIEU_CAT, HIEU_LUC, type HieuStat } from '../data/danh-hieu';
import { DUYEN_NGOC, NGOAI_TRANG, type NtDef, type NtSlot } from '../data/ngoai-trang';
import { emit } from './events';
import { leNow } from './le-hoi';
import { prog } from './progress';
import { pushNews } from './tin';

export const PINK = '#ffc0e0';

function changed(): void {
  emit('ngoaiTrang');
  emit('progress');
}

export const hasNt = (id: string): boolean => prog.nt.co.includes(id);

/** Nhận một món. Ô đó đang trống thì mặc luôn để người chơi thấy ngay. */
export function ownNt(id: string): boolean {
  const d = NGOAI_TRANG[id];
  if (!d || hasNt(id)) {
    return false;
  }
  prog.nt.co.push(id);
  if (!prog.nt.mac[d.o]) {
    prog.nt.mac[d.o] = id;
  }
  pushNews(`Ngoại trang mới: ${d.n}`, PINK, 'i/ngoai_trang');
  changed();
  return true;
}

/** Mặc, hoặc cởi nếu đang mặc đúng món đó */
export function wearNt(id: string): boolean {
  const d = NGOAI_TRANG[id];
  if (!d || !hasNt(id)) {
    return false;
  }
  if (prog.nt.mac[d.o] == id) {
    delete prog.nt.mac[d.o];
  } else {
    prog.nt.mac[d.o] = id;
    prog.nt.an = prog.nt.an.filter((o) => o != d.o);
  }
  changed();
  return true;
}

export function hideSlot(o: NtSlot): void {
  prog.nt.an = prog.nt.an.includes(o) ? prog.nt.an.filter((x) => x != o) : [...prog.nt.an, o];
  changed();
}
export const slotHidden = (o: NtSlot): boolean => prog.nt.an.includes(o);

/** Món đang hiện trên người ở một ô; đang ẩn hoặc để trống thì null */
export const shownNt = (o: NtSlot): string | null => (slotHidden(o) ? null : (prog.nt.mac[o] ?? null));

/** Đang bày bán không: món của lễ thì chờ hết lễ mới bày */
export const onSale = (d: NtDef): boolean => d.gia !== undefined && !(d.le && leNow()?.id == d.le);
export const canBuyNt = (id: string): boolean => {
  const d = NGOAI_TRANG[id];
  return !!d && !hasNt(id) && onSale(d) && prog.pl.ngoc >= d.gia!;
};
export function buyNt(id: string): boolean {
  if (!canBuyNt(id)) {
    return false;
  }
  prog.pl.ngoc -= NGOAI_TRANG[id].gia!;
  pushNews(`Đổi ${NGOAI_TRANG[id].gia} ${DUYEN_NGOC.n}`, DUYEN_NGOC.c, DUYEN_NGOC.ic);
  ownNt(id);
  return true;
}

/** Danh hiệu để vẽ: chữ, màu, độ quý (khung theo độ quý) */
export interface HieuVe {
  n: string;
  c: string;
  ph: number;
}
export function hieuVe(id: string | null | undefined): HieuVe | null {
  const d = id ? NGOAI_TRANG[id] : undefined;
  return d ? { n: d.n, c: d.c ?? PINK, ph: d.ph } : null;
}
/** Danh hiệu hiện trên đầu, trống là không có */
export const heroTitle = (): HieuVe | null => hieuVe(shownNt('hieu'));

/** Sức một danh hiệu: đang đeo thì đủ, cất trong tủ thì một phần mười (T108) */
export const hieuLuc = (id: string, deo: boolean): [HieuStat, number][] =>
  Object.entries(HIEU_LUC[id] ?? {}).map(([k, v]) => [k as HieuStat, v * (deo ? 1 : HIEU_CAT)]);

/** Tổng sức mọi danh hiệu đã có. Ẩn danh hiệu trên đầu thì sức vẫn còn. */
export function hieuStat(): Partial<Record<HieuStat, number>> {
  const out: Partial<Record<HieuStat, number>> = {};
  for (const id of prog.nt.co) {
    for (const [k, v] of hieuLuc(id, prog.nt.mac.hieu == id)) {
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}
