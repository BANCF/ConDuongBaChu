// Luật kinh mạch (T81, docs/89): tên huyệt, tỉ lệ xung đại huyệt, khiếu, học và tẩy thiên phú, phần cộng vào chỉ số.
// Phần chạy trong trận (đánh, trúng đòn, lướt, hạ quái) ở kinh-mach-luc.ts.
import type { ArtStat } from '../data/cong-phap';
import {
  HUYET_MOI_KINH,
  KINH_MACH,
  NHANH,
  TAY_KHIEU,
  THIEN_PHU,
  THIEN_PHU_IDS,
  XUNG,
  type ThienPhuDef,
  type ThienPhuId,
} from '../data/kinh-mach';
import type { PathId } from '../types';
import { emit } from './events';
import { prog } from './progress';
import { build } from './state';

export const tpDef = (id: ThienPhuId): ThienPhuDef => THIEN_PHU[id];
export const tpMach = (id: ThienPhuId): PathId => NHANH[THIEN_PHU[id].nh].m;

/** Đại huyệt thứ i (từ 0) của một mạch; quá mười hai thì quay lại từ đầu, thêm chữ "trùng" */
export function tenDai(m: PathId, i: number): string {
  const ds = KINH_MACH[m].dai;
  return ds[i % ds.length][0] + (i >= ds.length ? ' trùng' : '');
}

/** Tên huyệt của tầng thứ n (từ 1): tầng tròn chục là đại huyệt */
export function tenHuyet(m: PathId, n: number): string {
  const i = Math.floor((n - 1) / HUYET_MOI_KINH);
  const k = n - i * HUYET_MOI_KINH;
  return k == HUYET_MOI_KINH ? tenDai(m, i) : `Huyệt nhỏ ${k}/${HUYET_MOI_KINH - 1} tới ${tenDai(m, i)}`;
}

/** Tầng kế tiếp của mạch này có phải đại huyệt */
export const sapXung = (m: PathId): boolean => prog.mach[m] % HUYET_MOI_KINH == HUYET_MOI_KINH - 1;

/** Tỉ lệ thông tầng kế tiếp, 0..1. Huyệt nhỏ luôn thông. */
export function xungTi(m: PathId): number {
  if (!sapXung(m)) {
    return 1;
  }
  const i = Math.floor(prog.mach[m] / HUYET_MOI_KINH);
  return Math.min(1, XUNG.tiLe[Math.min(i, XUNG.tiLe.length - 1)] + XUNG.them * prog.km.xit[m]);
}

/** Tổng số khiếu của mạch này, và số còn chưa dùng */
export const khieuTong = (m: PathId): number => Math.floor(prog.mach[m] / HUYET_MOI_KINH);
export const khieuCon = (m: PathId): number => khieuTong(m) - prog.km.tp.filter((id) => tpMach(id) == m).length;
/** Có mạch nào đang tu mà còn khiếu chưa dùng không (chấm đỏ) */
export const conKhieu = (): boolean =>
  build.path.some((m) => khieuCon(m) > 0 && THIEN_PHU_IDS.some((id) => tpMach(id) == m && !coTp(id)));

const coTp = (id: ThienPhuId): boolean => prog.km.tp.includes(id);
export { coTp };

/** Vì sao chưa học được; chuỗi rỗng là học được */
export function tpVuong(id: ThienPhuId): string {
  const d = tpDef(id);
  const m = tpMach(id);
  if (coTp(id)) {
    return 'Đã học';
  }
  if (!build.path.includes(m)) {
    return 'Chưa tu mạch này';
  }
  const duoi = THIEN_PHU_IDS.find((q) => tpDef(q).nh == d.nh && tpDef(q).b == d.b - 1);
  if (duoi && !coTp(duoi)) {
    return `Học ${tpDef(duoi).n} trước`;
  }
  return khieuCon(m) > 0 ? '' : `Thông ${tenDai(m, khieuTong(m))} để có thêm khiếu`;
}

export function hocTp(id: ThienPhuId): boolean {
  if (tpVuong(id)) {
    return false;
  }
  prog.km.tp = [...prog.km.tp, id];
  emit('mach');
  emit('progress');
  return true;
}

export const tayGia = (): number => TAY_KHIEU * 2 ** Math.max(0, prog.realm - 1);

/** Tẩy khiếu: lấy lại mọi khiếu đã dùng ở một mạch */
export function tayTp(m: PathId): boolean {
  const con = prog.km.tp.filter((id) => tpMach(id) != m);
  if (con.length == prog.km.tp.length || prog.coin < tayGia()) {
    return false;
  }
  prog.coin -= tayGia();
  prog.km.tp = con;
  emit('mach');
  emit('progress');
  return true;
}

let khoa: unknown = null;
let khoaMach = '';
let dangCo = new Map<ThienPhuId, number>();

/** Thiên phú đang chạy và số của nó: chỉ của mạch đang tu */
export function tpChay(): Map<ThienPhuId, number> {
  const mach = build.path.join();
  if (khoa !== prog.km.tp || khoaMach != mach) {
    khoa = prog.km.tp;
    khoaMach = mach;
    dangCo = new Map(prog.km.tp.filter((id) => build.path.includes(tpMach(id))).map((id) => [id, tpDef(id).v ?? 0]));
  }
  return dangCo;
}

/** Phần cộng thẳng vào chỉ số (heroStats) */
export function tpStat(): Partial<Record<ArtStat, number>> {
  const out: Partial<Record<ArtStat, number>> = {};
  for (const id of tpChay().keys()) {
    for (const [k, v] of Object.entries(tpDef(id).st ?? {}) as [ArtStat, number][]) {
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}
