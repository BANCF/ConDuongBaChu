// Phúc lợi (T41, docs/47): trao gói quà, điểm danh tháng, quà bảy ngày, rương nhật khóa, quà lên cảnh giới, chấm đỏ báo có quà.
import { DAN } from '../data/dan-duoc';
import { ELEMENTS } from '../data/elements';
import { DUYEN_NGOC, NGOAI_TRANG } from '../data/ngoai-trang';
import {
  BAY_NGAY,
  DIEM_DANH,
  DIEM_DANH_RUONG,
  DIEM_DANH_SO,
  NHAT_KHOA,
  NHAT_KHOA_RUONG,
  QUA_CANH,
  QUA_KY,
  type NgayId,
  type Qua,
} from '../data/phuc-loi';
import { LINH_THACH } from '../data/gia';
import { PHAM } from '../data/pham-cap';
import { HO_KHI_PHU, TINH_THACH, YEU_COT } from '../data/trang-bi';
import { playSound } from './audio';
import { realmName } from './char-sheet';
import { addDan } from './dan-duoc';
import { emit } from './events';
import { chuLinhThach } from './gia';
import { kyNow } from './giang-ho';
import { dayOf, monthOf, now } from './gio';
import { addLe, leNow, lePending } from './le-hoi';
import { rand } from './math';
import { ownNt } from './ngoai-trang';
import { dayDone, syncDay } from './nhat-khoa';
import { addLenh, lenhName, prog } from './progress';
import { addCoin, addHoPhu, addTinhThach, addYeuCot } from './roi';
import { build, game } from './state';
import { pushNews } from './tin';
import { addGear, dropPool, gearNews, makeGear } from './trang-bi';
import { vqBaoKy, vqWaiting } from './vong-quay';
import { landRegion } from './world';

export const GOLD = '#ffd98a';
const byRealm = (n: number) => n * 2 ** (prog.realm - 1);

/** Một dòng trong gói quà, để giao diện bày ra */
export interface MonQua {
  ic: string;
  n: string;
  so: string;
  c: string;
}

/** Bày gói quà ra từng món, số đã tính theo cảnh giới đang đứng */
export function quaList(q: Qua): MonQua[] {
  const out: MonQua[] = [];
  if (q.coin) {
    out.push({ ic: LINH_THACH.ic, n: 'Linh thạch', so: chuLinhThach(byRealm(q.coin)), c: LINH_THACH.c });
  }
  if (q.ngoc) {
    out.push({ ic: DUYEN_NGOC.ic, n: DUYEN_NGOC.n, so: String(q.ngoc), c: DUYEN_NGOC.c });
  }
  for (const [id, n] of Object.entries(q.dan ?? {})) {
    out.push({ ic: DAN[id].ic, n: DAN[id].n, so: String(n), c: DAN[id].c });
  }
  if (q.lenh) {
    out.push({ ic: 'i/compass', n: lenhName(landRegion()), so: String(q.lenh), c: '#f4d873' });
  }
  if (q.cot) {
    out.push({ ic: YEU_COT.ic, n: YEU_COT.n, so: String(q.cot), c: YEU_COT.c });
  }
  if (q.tinh) {
    out.push({
      ic: TINH_THACH.ic,
      n: `${TINH_THACH.n} ${ELEMENTS[build.root[0]].n}`,
      so: String(q.tinh),
      c: ELEMENTS[build.root[0]].c,
    });
  }
  if (q.hoPhu) {
    out.push({ ic: HO_KHI_PHU.ic, n: HO_KHI_PHU.n, so: String(q.hoPhu), c: HO_KHI_PHU.c });
  }
  if (q.mon) {
    out.push({ ic: 'i/ao_giap', n: `Trang bị ${PHAM[q.mon].n}`, so: '1', c: PHAM[q.mon].c });
  }
  const le = q.le ? leNow() : null;
  if (le) {
    out.push({ ic: le.def.vat.ic, n: le.def.vat.n, so: String(q.le), c: le.def.vat.c });
  }
  if (q.nt) {
    const d = NGOAI_TRANG[q.nt];
    out.push({ ic: 'i/ngoai_trang', n: d.n, so: '', c: '#ffc0e0' });
  }
  return out;
}

/** Trao một gói quà. ten: từ đâu ra, ghi ở bảng tin. */
export function giveQua(q: Qua, ten: string): void {
  if (q.coin) {
    addCoin(byRealm(q.coin));
  }
  if (q.ngoc) {
    prog.pl.ngoc += q.ngoc;
  }
  for (const [id, n] of Object.entries(q.dan ?? {})) {
    addDan(id, n);
  }
  for (let i = 0; i < (q.lenh ?? 0); i++) {
    addLenh(landRegion());
  }
  if (q.cot) {
    addYeuCot(q.cot);
  }
  if (q.tinh) {
    addTinhThach(build.root[0], q.tinh);
  }
  if (q.hoPhu) {
    addHoPhu(q.hoPhu);
  }
  const named = quaList({ ...q, mon: undefined, nt: undefined }).map((m) => `${m.so} ${m.n.toLowerCase()}`);
  if (named.length) {
    pushNews(`${ten}: ${named.join(', ')}`, GOLD, 'i/qua');
  }
  if (q.mon) {
    const pool = dropPool();
    const i = makeGear(pool[Math.floor(rand(pool.length)) % pool.length], q.mon);
    if (addGear(i)) {
      gearNews(i);
    }
  }
  if (q.le) {
    addLe(q.le);
  }
  if (q.nt) {
    ownNt(q.nt);
  }
  playSound('unlock', 1.2, 0.4);
  emit('progress');
  emit('phucLoi');
}

// ===== Điểm danh và quà bảy ngày =====

const today = () => (now() ? dayOf() : 0);

/** Lần đã điểm danh trong tháng này; sang tháng mới thì tính lại từ đầu */
export const checkCount = (): number => (prog.pl.thang == monthOf(today()) ? prog.pl.lan : 0);
const chestMask = (): number => (prog.pl.thang == monthOf(today()) ? prog.pl.ruong : 0);
export const canCheckIn = (): boolean => today() > prog.pl.ngay && checkCount() < DIEM_DANH_SO;

export function checkIn(): boolean {
  if (!canCheckIn()) {
    return false;
  }
  const pl = prog.pl;
  const d = today();
  if (pl.thang != monthOf(d)) {
    pl.thang = monthOf(d);
    pl.lan = 0;
    pl.ruong = 0;
  }
  pl.ngay = d;
  pl.lan++;
  giveQua(DIEM_DANH[pl.lan - 1], `Điểm danh lần ${pl.lan}`);
  // quà bảy ngày đi cùng lần điểm danh trong ngày
  if (pl.bay < BAY_NGAY.length) {
    pl.bay++;
    giveQua(BAY_NGAY[pl.bay - 1], `Quà nhập giới ngày ${pl.bay}`);
  }
  emit('phucLoi');
  return true;
}

export type RuongTrang = 'chua' | 'mo' | 'roi';
export const monthChest = (i: number): RuongTrang =>
  chestMask() & (1 << i) ? 'roi' : checkCount() >= DIEM_DANH_RUONG[i].n ? 'mo' : 'chua';
export function openMonthChest(i: number): boolean {
  if (monthChest(i) != 'mo') {
    return false;
  }
  prog.pl.ruong |= 1 << i;
  giveQua(DIEM_DANH_RUONG[i].qua, `Rương ${DIEM_DANH_RUONG[i].n} lần`);
  return true;
}

// ===== Nhật khóa =====

export const dayPoints = (): number =>
  (Object.keys(NHAT_KHOA) as NgayId[]).reduce((a, k) => a + (dayDone(k) ? NHAT_KHOA[k].diem : 0), 0);
export const dayChest = (i: number): RuongTrang =>
  prog.pl.hop & (1 << i) ? 'roi' : dayPoints() >= NHAT_KHOA_RUONG[i].n ? 'mo' : 'chua';
export function openDayChest(i: number): boolean {
  syncDay();
  if (dayChest(i) != 'mo') {
    return false;
  }
  prog.pl.hop |= 1 << i;
  giveQua(NHAT_KHOA_RUONG[i].qua, `Rương ${NHAT_KHOA_RUONG[i].n} điểm`);
  return true;
}

// ===== Quà lên cảnh giới =====

/** Quà của kỳ thứ k (0 là Luyện Khí Sơ kỳ, không có quà); vào cảnh giới lớn mới thì gói to */
export const kyGift = (k: number): Qua => (k % 4 ? QUA_KY : QUA_CANH);
export const kyGiftName = (k: number): string => realmName(build.path[0], Math.floor(k / 4) + 1, (k % 4) + 1);
/** Số phần đang chờ nhận */
export const kyWaiting = (): number => Math.max(0, kyNow() - prog.pl.ky);
/** Nhận phần kế tiếp */
export function takeKyGift(): boolean {
  if (kyWaiting() < 1) {
    return false;
  }
  prog.pl.ky++;
  giveQua(kyGift(prog.pl.ky), `Quà lên ${kyGiftName(prog.pl.ky)}`);
  return true;
}

// ===== Chấm đỏ =====

export type PlMuc = 'dd' | 'vq' | 'khoa' | 'kn' | 'le' | 'ky' | 'thap';
/** Mục nào đang có quà chờ lấy */
export function plWaiting(m: PlMuc): boolean {
  switch (m) {
    case 'dd':
      return canCheckIn() || DIEM_DANH_RUONG.some((_, i) => monthChest(i) == 'mo');
    case 'vq':
      return vqWaiting();
    case 'khoa':
      return NHAT_KHOA_RUONG.some((_, i) => dayChest(i) == 'mo');
    case 'ky':
      return kyWaiting() > 0;
    case 'le':
      return lePending();
    case 'kn':
    case 'thap':
      return false;
  }
}
export const plAny = (): boolean => {
  if (game?.mode != 'world') {
    return false;
  }
  vqBaoKy();
  return (['dd', 'vq', 'khoa', 'ky', 'le'] as PlMuc[]).some(plWaiting);
};
