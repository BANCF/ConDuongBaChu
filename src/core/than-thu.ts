// Nuôi linh thú (T84, docs/113): lên cấp bằng hạ yêu thú và cho ăn tạp vật, lên sao bằng tinh thạch, học yêu kỹ bằng Thú Ngữ Phiến.
// Chỉ con đang theo mới thêm chỉ số cho chủ. Phần đánh trận ở than-thu-tran.ts.
import type { ElementId } from '../types';
import { DUYEN_NGOC } from '../data/ngoai-trang';
import { TAP_VAT, TAP_VAT_PHAM } from '../data/tap-vat';
import {
  KY_BAC,
  KY_O_SAO,
  LINH_LUC,
  PHIEN,
  SAO_XIT,
  THU_CAP,
  THU_SAO,
  YEU_KY,
  YEU_KY_IDS,
  type ThuStat,
  type YeuKy,
  type YeuKyId,
} from '../data/than-thu';
import { THU, type KyGiu, type LinhId, type NuoiThu, type ThuId } from '../data/thu-cuoi';
import { playSound } from './audio';
import { emit } from './events';
import { clamp, rand } from './math';
import { kyIndex, prog, type FoeClass } from './progress';
import { refreshHeroStats } from './rules';
import { nuoiMoi } from './so-thu';
import { spendAnyTinhThach, totalTinhThach } from './tay-luyen';
import { pushNews } from './tin';

/** Kinh nghiệm từ cấp này lên cấp sau */
export const capCan = (cap: number): number => Math.round(20 * cap ** 1.6);
/** Kinh nghiệm một món tạp vật theo phẩm */
export const anDuoc = (ph: number): number => 6 * 3 ** ph;
/** Hệ số chỉ số và lực chiêu theo cấp và sao: cấp 1 chừng một nửa, cấp 60 đủ, mỗi sao thêm 12% */
export const heSoThu = (cap: number, sao: number): number => (0.5 + (0.5 * cap) / THU_CAP.max) * (1 + 0.12 * sao);

export const laLinh = (id: ThuId): id is LinhId => THU[id].loai == 'linh';
const coLinh = (id: LinhId): boolean => prog.thu.co.includes(id);
const MOI: Readonly<NuoiThu> = nuoiMoi();
/** Sổ nuôi để đọc: con chưa nuôi gì thì như mới ký */
export const nuoiCua = (id: LinhId): Readonly<NuoiThu> => prog.thu.nuoi[id] ?? MOI;
const ghi = (id: LinhId): NuoiThu => (prog.thu.nuoi[id] ??= nuoiMoi());

export const capTran = (): number => Math.min(THU_CAP.max, THU_CAP.goc + THU_CAP.moiKy * kyIndex(prog.realm, prog.stage));
/** Cấp đang tính sức: không vượt trần của chủ, phòng bản lưu lạ */
export const heSoCua = (id: LinhId): number => heSoThu(Math.min(nuoiCua(id).cap, capTran()), nuoiCua(id).sao);

/** Tổng sức một yêu kỹ của con thú; không giữ thì 0 */
export function kyLuc(id: LinhId, k: YeuKyId): number {
  const g = nuoiCua(id).ky.find((q) => q[0] === k);
  return g ? YEU_KY[k].v * KY_BAC[g[1]].k : 0;
}

/** Chỉ số con này thêm cho chủ nếu cho theo */
export function linhStat(id: LinhId): Partial<Record<ThuStat, number>> {
  const h = heSoCua(id);
  const out: Partial<Record<ThuStat, number>> = {};
  for (const [k, v] of Object.entries(LINH_LUC[id].st) as [ThuStat, number][]) {
    out[k] = v * h;
  }
  for (const [k, bac] of nuoiCua(id).ky) {
    const d: YeuKy = YEU_KY[k];
    if (d.st) {
      out[d.st] = (out[d.st] ?? 0) + d.v * KY_BAC[bac].k;
    }
  }
  return out;
}
/** Phần linh thú đang theo cộng vào chỉ số (heroStats) */
export const thuStat = (): Partial<Record<ThuStat, number>> => (prog.thu.linh ? linhStat(prog.thu.linh) : {});

function doi(): void {
  refreshHeroStats();
  emit('progress');
}

/** Cộng kinh nghiệm, lên cấp tới trần thì dừng (phần dư ở trần bỏ đi). Trả về số cấp vừa lên. */
export function themExp(id: LinhId, n: number): number {
  const g = ghi(id);
  const tran = capTran();
  const cu = g.cap;
  g.exp += n;
  while (g.cap < tran && g.exp >= capCan(g.cap)) {
    g.exp -= capCan(g.cap);
    g.cap++;
  }
  if (g.cap >= tran) {
    g.exp = 0;
  }
  return g.cap - cu;
}

/** Hạ một con: linh thú đang theo lớn thêm; con đáng công mới có cơ may rơi Thú Ngữ Phiến */
export function noteNuoi(cls: FoeClass, realm: number, roi: boolean): void {
  const id = prog.thu.linh;
  if (id && nuoiCua(id).cap < capTran() && themExp(id, THU_CAP.ha[cls] * realm)) {
    pushNews(`${THU[id].n} lên cấp ${nuoiCua(id).cap}`, LINH_MAU, THU[id].ic);
    doi();
  }
  const ti = PHIEN.roi[cls];
  if (roi && ti && prog.thu.co.some(laLinh) && (ti >= 1 || rand() < ti)) {
    prog.thu.phien++;
    pushNews(`Nhặt ${PHIEN.n}`, PHIEN.c, PHIEN.ic);
  }
}
const LINH_MAU = '#8fe0b0';

// ===== Cho ăn =====

const khoa = (ph: number): string[] =>
  Object.keys(TAP_VAT)
    .map((k) => `${k}.${ph}`)
    .filter((k) => (prog.junk[k] ?? 0) > 0);
/** Đang có bao nhiêu tạp vật phẩm này */
export const anCo = (ph: number): number => khoa(ph).reduce((a, k) => a + prog.junk[k], 0);

/** Cho ăn tạp vật một phẩm: vừa đủ lên một cấp, hoặc hết số đang có. Trả về số món đã ăn. */
export function choAn(id: LinhId, ph: number): number {
  const g = nuoiCua(id);
  if (!coLinh(id) || !TAP_VAT_PHAM[ph] || g.cap >= capTran()) {
    return 0;
  }
  const n = Math.min(anCo(ph), Math.ceil((capCan(g.cap) - g.exp) / anDuoc(ph)));
  if (n <= 0) {
    return 0;
  }
  let con = n;
  for (const k of khoa(ph)) {
    const q = Math.min(con, prog.junk[k]);
    prog.junk[k] -= q;
    if (!prog.junk[k]) {
      delete prog.junk[k];
    }
    con -= q;
    if (!con) {
      break;
    }
  }
  playSound(themExp(id, n * anDuoc(ph)) ? 'level_up' : 'pickup', 1.2, 0.4);
  doi();
  return n;
}

// ===== Lên sao =====

export const saoTiLe = (id: LinhId): number => {
  const g = nuoiCua(id);
  const q = THU_SAO[g.sao];
  return q ? clamp(q.ti + g.xit * SAO_XIT, 0, 1) : 0;
};
/** Vì sao chưa lên sao được; null là lên được */
export function saoKhoa(id: LinhId): string | null {
  const g = nuoiCua(id);
  const q = THU_SAO[g.sao];
  if (!coLinh(id)) {
    return 'Chưa ký khế ước';
  }
  if (!q) {
    return 'Đã đủ sáu sao';
  }
  if (g.cap < q.cap) {
    return `Thú cần cấp ${q.cap}`;
  }
  if (totalTinhThach() < q.da) {
    return `Thiếu ${q.da - totalTinhThach()} tinh thạch`;
  }
  return prog.coin < q.coin ? 'Chưa đủ linh thạch' : null;
}

export function lenSao(id: LinhId): 'khong' | 'len' | 'xit' {
  if (saoKhoa(id) !== null) {
    return 'khong';
  }
  const ti = saoTiLe(id);
  const g = ghi(id);
  const q = THU_SAO[g.sao];
  spendAnyTinhThach(q.da);
  prog.coin -= q.coin;
  const len = rand() < ti;
  if (len) {
    g.sao++;
    g.xit = 0;
    pushNews(`${THU[id].n} lên ${g.sao} sao`, '#ffd86a', THU[id].ic);
  } else {
    g.xit++;
  }
  playSound(len ? 'level_up' : 'break_pot', len ? 1 : 0.9, 0.5);
  doi();
  return len ? 'len' : 'xit';
}

// ===== Yêu kỹ =====

/** Số ô yêu kỹ đang mở */
export const kyO = (id: LinhId): number => KY_O_SAO.filter((s) => nuoiCua(id).sao >= s).length;
const dangKhoa = (id: LinhId): number => nuoiCua(id).ky.filter((k) => k[2]).length;
/** Giá một lần học: 1 phiến, mỗi ô đang khóa thêm 1 */
export const hocGia = (id: LinhId): number => 1 + dangKhoa(id);
export function hocKhoa(id: LinhId): string | null {
  if (!coLinh(id)) {
    return 'Chưa ký khế ước';
  }
  if (nuoiCua(id).ky.length >= kyO(id) && dangKhoa(id) >= kyO(id)) {
    return 'Mọi ô đều đang khóa';
  }
  return prog.thu.phien < hocGia(id) ? `Thiếu ${hocGia(id) - prog.thu.phien} ${PHIEN.n}` : null;
}

function gieoBac(): number {
  let r = rand();
  for (let i = 0; i < KY_BAC.length; i++) {
    r -= KY_BAC[i].ti;
    if (r < 0) {
      return i;
    }
  }
  return 0;
}

/** Học một yêu kỹ: còn ô trống thì vào ô trống, hết ô thì đè lên một ô chưa khóa. Không ra trùng kỹ đang giữ. Trả về ô vừa đổi, -1 là chưa học được. */
export function hocKy(id: LinhId): number {
  if (hocKhoa(id) !== null) {
    return -1;
  }
  prog.thu.phien -= hocGia(id);
  const g = ghi(id);
  const pool = YEU_KY_IDS.filter((k) => !g.ky.some((q) => q[0] === k));
  const moi: KyGiu = [pool[Math.floor(rand() * pool.length)], gieoBac(), 0];
  let o = g.ky.length;
  if (o >= kyO(id)) {
    const mo = g.ky.flatMap((q, i) => (q[2] ? [] : [i]));
    o = mo[Math.floor(rand() * mo.length)];
  }
  g.ky[o] = moi;
  playSound('level_up', 1.25, 0.45);
  doi();
  return o;
}

export function khoaKy(id: LinhId, o: number): boolean {
  const k = prog.thu.nuoi[id]?.ky[o];
  if (!k) {
    return false;
  }
  k[2] = k[2] ? 0 : 1;
  emit('progress');
  return true;
}

export const muaPhienDuoc = (): boolean => prog.pl.ngoc >= PHIEN.gia;
export function muaPhien(): boolean {
  if (!muaPhienDuoc()) {
    return false;
  }
  prog.pl.ngoc -= PHIEN.gia;
  prog.thu.phien++;
  pushNews(`Đổi ${PHIEN.gia} ${DUYEN_NGOC.n} lấy ${PHIEN.n}`, PHIEN.c, PHIEN.ic);
  playSound('pickup', 1, 0.4);
  emit('progress');
  return true;
}

/** Màu đòn của con thú */
export const linhEl = (id: LinhId): ElementId => LINH_LUC[id].el;
