// Trạng thái và luật nối liên chiêu trong bộ nhớ (T107, docs/114). Không lưu vào bản lưu; chỉ chạy trong thế giới.
import type { Foe, HeldId, Target, WeaponId } from '../types';
import { LC_DONG, LC_MO, LIEN_CHIEU, type LienChieuDef } from '../data/lien-chieu';
import { on } from './events';
import { dist } from './math';
import { castSlots, heldWeapon, isCommon, skillsOf, spareWeapon } from './rules';
import { game } from './state';
import { skillOpen } from './vu-ky';

interface UngVien {
  ma: string;
  /** Số chiêu đã ra xong (1 hoặc 2) */
  buoc: number;
  /** Thời điểm game.t lúc ra chiêu gần nhất */
  luc: number;
  /** Đã trúng ít nhất một đòn thường từ sau chiêu trước */
  daDanh: boolean;
  /** Vũ khí đang cầm lúc ra chiêu trước */
  vk: HeldId;
  /** Vị trí người chơi lúc ra chiêu trước */
  x0: number;
  y0: number;
  /** Mốc lướt né lúc ra chiêu trước để nhận biết vừa lướt né trong cửa sổ nhịp */
  dodge0: number;
  after0: number;
  ne0: number;
}

export interface LcDangState {
  ma: string;
  buoc: number;
  conLai: number;
}

const byId = () => {
  const m = new Map<string, LienChieuDef>();
  for (const lc of LIEN_CHIEU) {
    m.set(lc.ma, lc);
  }
  return m;
};

let mapCache: Map<string, LienChieuDef> | null = null;
let mapLen = -1;
function getLc(ma: string): LienChieuDef | undefined {
  if (!mapCache || mapLen !== LIEN_CHIEU.length) {
    mapCache = byId();
    mapLen = LIEN_CHIEU.length;
  }
  return mapCache.get(ma);
}

let ung: UngVien[] = [];
let nghiDen: Record<string, number> = {};
let vanChu: unknown = null;

function dongBoVan() {
  if (vanChu !== game) {
    vanChu = game;
    ung = [];
    nghiDen = {};
  }
}

/** Xóa sạch trạng thái đang nối và mốc nghỉ khi đổi khu, ngã xuống hoặc đổi chế độ */
export function lcXoa(): void {
  ung = [];
  nghiDen = {};
  vanChu = game;
}

on('zone', lcXoa);
on('guc', lcXoa);
on('mode', lcXoa);

function vkCuaChieu(k: string, def: LienChieuDef, idx: number): WeaponId {
  if (!isCommon(k)) {
    const p = k.split('_')[0];
    if (p == 'kiem' || p == 'dao' || p == 'thuong' || p == 'quyen' || p == 'cung' || p == 'truong') {
      return p;
    }
  }
  return def.vk[Math.min(idx, def.vk.length - 1)];
}

/** Kiểm tra người chơi đã học đủ mọi chiêu trong chuỗi của liên chiêu chưa */
export function lcMo(ma: string): boolean {
  const def = getLc(ma);
  if (!def) {
    return false;
  }
  return def.chuoi.every((k, i) => skillOpen(k, vkCuaChieu(k, def, i)));
}

/** Số giây còn nghỉ của liên chiêu (0 nếu đã sẵn sàng) */
export function lcNghi(ma: string): number {
  dongBoVan();
  if (!game || game.mode !== 'world') {
    return 0;
  }
  const den = nghiDen[ma] ?? 0;
  return Math.max(0, den - game.t);
}

/** Trả danh sách các liên chiêu có chứa chiêu k */
export function lcCua(k: string): LienChieuDef[] {
  return LIEN_CHIEU.filter((lc) => lc.chuoi.includes(k));
}

function coTrangThaiThuc(e: Foe): boolean {
  return !e.dead && e.born <= 0 && (e.burn > 0 || e.slow > 0 || e.stun > 0 || e.frozen > 0 || e.sunder > 0 || !!e.doc);
}

/** Kiểm tra điều kiện nhịp giữa hai chiêu của ứng viên u khi sắp nối sang bước tiếp theo */
function datNhip(def: LienChieuDef, u: UngVien, T?: Target): boolean {
  const p = game.p;
  const dt = game.t - u.luc;
  if (def.nhip === 'danh') {
    return u.daDanh;
  }
  if (def.nhip === 'doi') {
    const cur = heldWeapon();
    return cur !== 'tay' && cur !== u.vk;
  }
  if (def.nhip === 'luot') {
    if (p.dash?.g) {
      return true;
    }
    if ((game.neLan ?? -9) > u.ne0) {
      return true;
    }
    if (p.dodgeT > Math.max(0, u.dodge0 - dt) + 0.05) {
      return true;
    }
    if (p.after > Math.max(0, u.after0 - dt) + 0.05) {
      return true;
    }
    return false;
  }
  if (def.nhip === 'trang_thai') {
    if (T && 'hp' in T && coTrangThaiThuc(T as Foe)) {
      return true;
    }
    const cx = T ? T.x : p.x;
    const cy = T ? T.y : p.y;
    return game.foes.some((e) => coTrangThaiThuc(e) && (dist(e, { x: cx, y: cy }) <= 145 || dist(e, p) <= 145));
  }
  if (def.nhip === 'lui') {
    const moved = Math.hypot(p.x - u.x0, p.y - u.y0);
    if (moved < 24) {
      return false;
    }
    if (T) {
      return dist(p, T) >= 80;
    }
    const gan = game.foes.filter((e) => !e.dead && e.born <= 0);
    return gan.length > 0 && gan.some((e) => dist(p, e) >= 80);
  }
  return false;
}

function taoUng(ma: string, buoc: number): UngVien {
  const p = game.p;
  return {
    ma,
    buoc,
    luc: game.t,
    daDanh: false,
    vk: heldWeapon(),
    x0: p.x,
    y0: p.y,
    dodge0: p.dodgeT,
    after0: p.after,
    ne0: game.neLan ?? -9,
  };
}

/** Ghi nhận một đòn thường vừa trúng địch để mở khóa nhịp giữa cho các liên chiêu đang chờ */
export function lcTrung(): void {
  dongBoVan();
  if (!game || game.mode !== 'world' || !ung.length) {
    return;
  }
  const t = game.t;
  for (const u of ung) {
    if (t - u.luc <= LC_DONG) {
      u.daDanh = true;
    }
  }
}

/** Ghi nhận vừa ra chiêu k; trả về mã liên chiêu vừa chốt nếu hoàn tất đúng chuỗi và nhịp, ngược lại null */
export function lcGhi(k: string, T?: Target): string | null {
  dongBoVan();
  if (!game || game.mode !== 'world') {
    return null;
  }
  const t = game.t;
  const conHan = ung.filter((u) => t >= u.luc && t - u.luc <= LC_DONG);
  const xong: LienChieuDef[] = [];
  const tien: UngVien[] = [];

  for (const u of conHan) {
    const def = getLc(u.ma);
    if (!def || def.chuoi[u.buoc] !== k) {
      continue;
    }
    const dt = t - u.luc;
    if (dt < LC_MO || dt > LC_DONG) {
      continue;
    }
    if (lcNghi(def.ma) > 0 || !lcMo(def.ma)) {
      continue;
    }
    if (!datNhip(def, u, T)) {
      continue;
    }
    if (u.buoc + 1 >= def.chuoi.length) {
      xong.push(def);
    } else {
      tien.push(taoUng(def.ma, u.buoc + 1));
    }
  }

  // Hai liên chiêu không chốt cùng một lúc: chọn tối đa một liên chiêu (ưu tiên chuỗi dài rồi bậc cao)
  if (xong.length > 0) {
    xong.sort((a, b) => b.chuoi.length - a.chuoi.length || b.bac - a.bac);
    const chot = xong[0];
    nghiDen[chot.ma] = t + chot.nghi;
    ung = [];
    return chot.ma;
  }

  // Không chốt: giữ các bộ ba vừa tiến bước và mở các liên chiêu mới khởi đầu bằng k
  const moi: UngVien[] = [...tien];
  for (const def of LIEN_CHIEU) {
    if (def.chuoi[0] !== k) {
      continue;
    }
    if (lcNghi(def.ma) > 0 || !lcMo(def.ma)) {
      continue;
    }
    if (moi.some((u) => u.ma === def.ma)) {
      continue;
    }
    moi.push(taoUng(def.ma, 1));
  }
  ung = moi;
  return null;
}

/** Trả trạng thái liên chiêu đang nối tốt nhất để giao diện vẽ gợi ý, hoặc null nếu không có */
export function lcDang(): LcDangState | null {
  dongBoVan();
  if (!game || game.mode !== 'world' || !ung.length) {
    return null;
  }
  const t = game.t;
  const song = ung.filter((u) => t >= u.luc && t - u.luc <= LC_DONG && lcNghi(u.ma) <= 0 && lcMo(u.ma));
  if (!song.length) {
    return null;
  }
  const curSlots = new Set(castSlots());
  const sp = spareWeapon();
  const spareSlots = sp ? new Set(skillsOf(sp)) : new Set<string>();
  const diem = (u: UngVien) => {
    const def = getLc(u.ma);
    if (!def) {
      return -999;
    }
    const ke = def.chuoi[u.buoc];
    const san = def.nhip === 'doi' ? spareSlots.has(ke) : curSlots.has(ke);
    const duNhip = datNhip(def, u);
    return u.buoc * 100 + (san ? 40 : 0) + (duNhip ? 20 : 0) + def.bac * 2;
  };
  let best = song[0];
  let bestD = diem(best);
  for (let i = 1; i < song.length; i++) {
    const d = diem(song[i]);
    if (d > bestD) {
      best = song[i];
      bestD = d;
    }
  }
  return {
    ma: best.ma,
    buoc: best.buoc,
    conLai: Math.max(0, LC_DONG - (t - best.luc)),
  };
}

/** Gợi ý cho giao diện: chiêu nào nối được tiếp, đủ nhịp chưa, còn mấy phần cửa sổ, có phải đổi vũ khí trước không */
export interface LcGoi {
  ma: string;
  ke: string;
  doi: boolean;
  san: boolean;
  phan: number;
}
export function lcGoi(): LcGoi | null {
  const d = lcDang();
  const u = d && ung.find((x) => x.ma === d.ma && x.buoc === d.buoc);
  const def = d && getLc(d.ma);
  if (!d || !u || !def) {
    return null;
  }
  const ke = def.chuoi[u.buoc];
  const doi = def.nhip === 'doi' && heldWeapon() === u.vk;
  return { ma: d.ma, ke, doi, san: !doi && game.t - u.luc >= LC_MO && datNhip(def, u), phan: d.conLai / LC_DONG };
}
