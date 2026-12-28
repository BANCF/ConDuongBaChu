// Định nghĩa kiểu khuôn nội tại mở rộng cho trang bị T92: điều kiện chiến thuật, vật trên đất, hai nhịp và đổi luật chơi. Chỉ dữ liệu kiểu.
import type { ElementId } from '../types';
import type { KhuonTrangThai } from './trang-bi';

/** Điều kiện chiến thuật để nội tại đổi cách đánh */
export type DkChienThuat =
  | 'giuXa'
  | 'apSat'
  | 'tuKhi'
  | 'duoiNua'
  | 'sauLung'
  | 'donBay'
  | 'haTinhAnh'
  | 'linhDay'
  | 'linhCan'
  | 'coKhien'
  | 'dichTrangThai'
  | 'luotKep'
  | 'sauDoiVuKhi'
  | 'sauNeDung';

/** 18 dáng vật để lại trên đất cho nhóm Địa cấp trở lên */
export type VatDatLoai =
  | 'biaKiem'
  | 'loLua'
  | 'cocSet'
  | 'daiSen'
  | 'tranMuc'
  | 'hoCat'
  | 'guongBang'
  | 'trongDa'
  | 'denHon'
  | 'cotDa'
  | 'bayGai'
  | 'chuongDat'
  | 'hoNuoc'
  | 'banCo'
  | 'vacDong'
  | 'coGio'
  | 'truTinh'
  | 'luHuong';

/** Phong cách vẽ đặc trưng cho hiệu ứng đẹp, không bầu dục phẳng */
export type NetVeMoi = 'trangKhuyet' | 'thuyMac' | 'setNhanh' | 'tanTro' | 'amDuong' | 'tinhVan' | 'kiemLuan' | 'songThan';

/** 18 luật chơi nhỏ cho nhóm Linh cấp */
export type LuatLinhLoai =
  | 'tanAnhDanhThay'
  | 'resetLuot'
  | 'tuKhiXuyen'
  | 'songBinhAo'
  | 'huyetChuyenLinh'
  | 'loiXaLinh'
  | 'khienVoNo'
  | 'sauLungBao'
  | 'xichCongChan'
  | 'doatHonHoiChieu'
  | 'baBaoKhacAn'
  | 'diHinhLui'
  | 'hoiHuongHaiChieu'
  | 'nghichChuyenTt'
  | 'amDuongGioi'
  | 'hoiThanhNhan'
  | 'doatMenhGan'
  | 'khienHoanh';

/** Kiểu thực thi của khuôn nội tại mới */
export type KhuonMoiLoai =
  'trangKhuyet' | 'thuyMac' | 'setNhanh' | 'tanTro' | 'vatDat' | 'haiNhip' | 'luatLinh' | 'donThem' | 'hoTroMoi';

/** Nhịp con trong khuôn hai nhịp (Thiên cấp) */
export interface NhipCon {
  k: 'trangKhuyet' | 'thuyMac' | 'setNhanh' | 'tanTro' | 'khien' | 'hoi' | 'linh' | 'an' | 'tang' | 'nhanh' | 'giam';
  he: ElementId;
  he2?: ElementId;
  /** tỉ lệ lực so với v chính (mặc định 1) */
  tiLe?: number;
  r?: number;
  n?: number;
  l?: number;
  tt?: KhuonTrangThai;
}

/** Khai báo khuôn nội tại mở rộng trên PassiveDef */
export interface KhuonMoi {
  k: KhuonMoiLoai;
  he: ElementId;
  he2?: ElementId;
  /** điều kiện chiến thuật cần đạt */
  dk?: DkChienThuat;
  /** thời gian đứng yên tối thiểu cho dk='tuKhi' (giây, mặc định 1.0) */
  tuGiay?: number;
  /** bán kính tác dụng */
  r?: number;
  /** số tia / nhịp / nhánh */
  n?: number;
  /** thời lượng tồn tại (giây) */
  l?: number;
  /** độ trễ nhịp hai (giây) */
  cho?: number;
  /** dáng vật để lại trên đất (cho k='vatDat') */
  vat?: VatDatLoai;
  /** vai trò của vật trên đất */
  phe?: 'danh' | 'hoTro' | 'noKich';
  /** hiệu ứng hỗ trợ phụ (cho k='hoTroMoi' hoặc vatDat phe='hoTro') */
  hoTro?: 'khien' | 'hoi' | 'linh' | 'giam' | 'nhanh' | 'tang';
  /** phần lực hỗ trợ riêng khi vừa đánh vừa hỗ trợ */
  hoTroV?: number;
  /** phong cách nét vẽ cho donThem / hoTroMoi */
  net?: NetVeMoi;
  /** hai nhịp hoặc tương tác (cho k='haiNhip') */
  nhip1?: NhipCon;
  nhip2?: NhipCon;
  /** chỉ kích nhịp 2 nếu đạt thêm điều kiện tương tác */
  dk2?: DkChienThuat;
  /** mã luật chơi nhỏ (cho k='luatLinh') */
  luat?: LuatLinhLoai;
  /** trạng thái phụ đính kèm */
  tt?: KhuonTrangThai;
}
