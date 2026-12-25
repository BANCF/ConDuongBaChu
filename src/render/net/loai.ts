// Khai báo loại phần tử, biến thể linh căn, ô ảnh hư ảnh 3x3 và bảng ánh xạ VFX_ANIM.
import type { ElementId } from '../../types';

/** Mã chương trình shader của từng loại phần tử */
export const enum KieuPhanTu {
  CHEM = 0,
  SONG = 1,
  NO = 2,
  COT = 3,
  SET = 4,
  TIA = 5,
  TRAN = 6,
  CAU = 7,
  KHOI = 8,
  ANH = 9,
  HINH = 10,
}

export const SO_KIEU_PHAN_TU = 11;

/** Mã biến thể hình theo hệ cho nổ, cột và hạt */
export const enum BienTheHe {
  MAC_DINH = 0,
  LUA = 1,
  NUOC = 2,
  BANG = 3,
  GIO = 4,
  DAT = 5,
  LOI = 6,
  KIM = 7,
  MOC = 8,
}

/** Mã ô trong tấm public/assets/hinh/hieu-ung.webp: ba cột, mỗi tờ vẽ ba hàng xếp chồng (cong-cu/hinh/dong_hieu_ung.py) */
export const enum OAnh {
  CHEM_VANG = 0,
  PHUONG = 1,
  RONG_SET = 2,
  BANG_NO = 3,
  BAT_QUAI = 4,
  LOC_LA = 5,
  CHUONG_VANG = 6,
  SET_TIM = 7,
  THIEN_THACH = 8,
  BACH_HO = 9,
  KIM_THAN = 10,
  MA_THAN = 11,
  CHUONG_AP = 12,
  SEN = 13,
  RONG_NUOC = 14,
  HUYEN_QUY = 15,
  QUY_THU = 16,
  KY_LAN = 17,
  TRANG = 18,
  NHAT = 19,
  TINH_VAN = 20,
  HO_DEN = 21,
  SONG_THAN = 22,
  NUI = 23,
  KIEM_LUAN = 24,
  KIEM_KHI = 25,
  DUNG_NHAM = 26,
}

/** Tấm hư ảnh đang có mấy hàng */
export const HANG_ANH = 3;
/** Ô chưa có tranh thì mượn ô gần giống */
export const ANH_THAY: Record<number, OAnh> = {
  [OAnh.BACH_HO]: OAnh.CHEM_VANG,
  [OAnh.KIM_THAN]: OAnh.CHUONG_VANG,
  [OAnh.MA_THAN]: OAnh.SET_TIM,
  [OAnh.CHUONG_AP]: OAnh.CHUONG_VANG,
  [OAnh.SEN]: OAnh.BANG_NO,
  [OAnh.RONG_NUOC]: OAnh.RONG_SET,
  [OAnh.HUYEN_QUY]: OAnh.BAT_QUAI,
  [OAnh.QUY_THU]: OAnh.SET_TIM,
  [OAnh.KY_LAN]: OAnh.PHUONG,
  [OAnh.TRANG]: OAnh.BANG_NO,
  [OAnh.NHAT]: OAnh.PHUONG,
  [OAnh.TINH_VAN]: OAnh.BAT_QUAI,
  [OAnh.HO_DEN]: OAnh.BAT_QUAI,
  [OAnh.SONG_THAN]: OAnh.BANG_NO,
  [OAnh.NUI]: OAnh.THIEN_THACH,
  [OAnh.KIEM_LUAN]: OAnh.BAT_QUAI,
  [OAnh.KIEM_KHI]: OAnh.CHEM_VANG,
  [OAnh.DUNG_NHAM]: OAnh.THIEN_THACH,
};

/** Mã loại hạt trong hệ hạt 3000 phần tử */
export const enum LoaiHat {
  DOM = 0,
  TIA_LUA = 1,
  MANH_BANG = 2,
  GIOT_NUOC = 3,
  LA = 4,
  BUI_DA = 5,
  SET_CON = 6,
}

/** Số float cho một phần tử trong mảng instanced */
export const INST_FLOATS = 20;

/** Số float cho một hạt trong mảng vòng instanced */
export const PART_FLOATS = 12;

/** Đổi mã linh căn sang mã biến thể shader */
export const BIEN_THE_CUA_HE: Record<ElementId, BienTheHe> = {
  hoa: BienTheHe.LUA,
  thuy: BienTheHe.NUOC,
  bang: BienTheHe.BANG,
  phong: BienTheHe.GIO,
  tho: BienTheHe.DAT,
  loi: BienTheHe.LOI,
  kim: BienTheHe.KIM,
  moc: BienTheHe.MOC,
};

/** Đổi mã linh căn sang loại hạt mặc định */
export const HAT_CUA_HE: Record<ElementId, LoaiHat> = {
  hoa: LoaiHat.TIA_LUA,
  thuy: LoaiHat.GIOT_NUOC,
  bang: LoaiHat.MANH_BANG,
  phong: LoaiHat.LA,
  tho: LoaiHat.BUI_DA,
  loi: LoaiHat.SET_CON,
  kim: LoaiHat.TIA_LUA,
  moc: LoaiHat.LA,
};

/** Hư ảnh ANH tiêu biểu cho từng linh căn khi dùng chiêu lớn */
export const HU_ANH_CUA_HE: Record<ElementId, OAnh> = {
  hoa: OAnh.PHUONG,
  loi: OAnh.RONG_SET,
  bang: OAnh.BANG_NO,
  phong: OAnh.LOC_LA,
  moc: OAnh.LOC_LA,
  kim: OAnh.CHEM_VANG,
  thuy: OAnh.BANG_NO,
  tho: OAnh.THIEN_THACH,
};

export function bienTheTuHe(el?: string): BienTheHe {
  if (!el) {
    return BienTheHe.MAC_DINH;
  }
  return BIEN_THE_CUA_HE[el as ElementId] ?? BienTheHe.MAC_DINH;
}

export interface AnhXaVfx {
  /** loại phần tử nét cao */
  kieu: KieuPhanTu;
  /** biến thể cố định (nếu bỏ trống thì tự suy từ el) */
  bienThe?: BienTheHe;
  /** hệ số cỡ so với bán kính yêu cầu */
  co?: number;
  /** tham số p1 (góc quét, kiểu trận, chiều dài...) */
  p1?: number;
  /** tham số p2 (độ dày, nhánh, mật độ...) */
  p2?: number;
  /** có kèm vòng sóng xung kích ở chân không */
  song?: number;
  /** có làm tối nhẹ nền xung quanh cho nổi không */
  toiNen?: number;
  /** có rắc thêm vài hạt nhỏ lúc khởi phát không */
  hat?: number;
}

/**
 * Bảng ánh xạ mọi tên trong VFX_ANIM (public/assets/hinh/vfx.json) sang phần tử nét cao.
 * Bảo đảm không có hiệu ứng nào bị rơi hoặc vỡ khi bật lớp WebGL2.
 */
export const VFX_MAP: Record<string, AnhXaVfx> = {
  phu_van: { kieu: KieuPhanTu.TRAN, co: 1.05, p1: 1, p2: 0.7 },
  trung: { kieu: KieuPhanTu.NO, co: 0.85, p1: 0.75, p2: 1.0, hat: 6 },
  bao_kich: { kieu: KieuPhanTu.NO, co: 1.15, p1: 1.15, p2: 1.4, song: 0.85, hat: 10 },
  song_chan: { kieu: KieuPhanTu.SONG, co: 1.15, p1: 0.7, p2: 1.1 },
  chop_sang: { kieu: KieuPhanTu.NO, co: 1.0, p1: 1.0, p2: 1.3, song: 0.7 },
  canh_bao: { kieu: KieuPhanTu.SONG, co: 1.0, p1: 0.7, p2: 0.85 },
  bui: { kieu: KieuPhanTu.KHOI, bienThe: BienTheHe.DAT, co: 0.95, p1: 0.7, p2: 0.75 },
  khoi: { kieu: KieuPhanTu.KHOI, co: 1.05, p1: 0.9, p2: 0.85 },
  no_hoa: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.LUA, co: 1.15, p1: 1.0, p2: 1.2, song: 0.95, toiNen: 0.35, hat: 10 },
  no_bang: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.BANG, co: 1.15, p1: 1.0, p2: 1.2, song: 0.9, toiNen: 0.25, hat: 10 },
  no_loi: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.LOI, co: 1.15, p1: 1.1, p2: 1.3, song: 0.9, toiNen: 0.3, hat: 8 },
  no_thuy: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.NUOC, co: 1.15, p1: 1.0, p2: 1.1, song: 0.95, hat: 10 },
  no_phong: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.GIO, co: 1.1, p1: 1.0, p2: 1.1, song: 0.9, hat: 8 },
  no_moc: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.MOC, co: 1.15, p1: 1.0, p2: 1.1, song: 0.85, hat: 9 },
  no_tho: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.DAT, co: 1.15, p1: 1.0, p2: 1.15, song: 0.95, toiNen: 0.3, hat: 10 },
  no_kim: { kieu: KieuPhanTu.NO, bienThe: BienTheHe.KIM, co: 1.1, p1: 1.05, p2: 1.25, song: 0.85, hat: 8 },
  gai_bang: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.BANG, co: 0.95, p1: 1.35, p2: 0.85, hat: 6 },
  gai_moc: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.MOC, co: 0.95, p1: 1.3, p2: 0.85, hat: 6 },
  gai_tho: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.DAT, co: 1.05, p1: 1.25, p2: 0.9, hat: 6 },
  cot_loi: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.LOI, co: 1.05, p1: 3.0, p2: 1.25, song: 0.85, toiNen: 0.35, hat: 10 },
  cot_hoa: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.LUA, co: 1.0, p1: 2.8, p2: 1.2, song: 0.85, toiNen: 0.32, hat: 10 },
  cot_thuy: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.NUOC, co: 1.0, p1: 2.6, p2: 1.1, song: 0.85, hat: 10 },
  loc: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.GIO, co: 1.15, p1: 2.4, p2: 1.1, hat: 8 },
  xoay_nuoc: { kieu: KieuPhanTu.TRAN, bienThe: BienTheHe.NUOC, co: 1.1, p1: 2, p2: 0.7 },
  lua_dat: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.LUA, co: 0.85, p1: 1.4, p2: 1.0 },
  vong_bang: { kieu: KieuPhanTu.TRAN, bienThe: BienTheHe.BANG, co: 1.15, p1: 3, p2: 0.7 },
  hoi_moc: { kieu: KieuPhanTu.COT, bienThe: BienTheHe.MOC, co: 0.95, p1: 2.1, p2: 0.95 },
  chem_x: { kieu: KieuPhanTu.CHEM, co: 1.1, p1: 2.2, p2: 1.2 },
  chem_xoay: { kieu: KieuPhanTu.CHEM, co: 1.15, p1: 4.8, p2: 1.0 },
  chem_song: { kieu: KieuPhanTu.CHEM, co: 1.1, p1: 2.5, p2: 1.0 },
  dam: { kieu: KieuPhanTu.TIA, co: 1.15, p1: 1.0, p2: 1.0 },
  bo_chem: { kieu: KieuPhanTu.CHEM, co: 1.25, p1: 2.8, p2: 1.3 },
  chuong: { kieu: KieuPhanTu.NO, co: 1.0, p1: 0.9, p2: 1.15, song: 0.9 },
};
