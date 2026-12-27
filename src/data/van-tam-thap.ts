// Vấn Tâm Tháp (T43, docs/48): bảy ải theo thất tình, bầy bóng, phúc chọn sau mỗi tầng, mốc và quà tuần. Tự đặt. Chỉ dữ liệu.
import type { WeaponId } from '../types';
import type { Qua } from './phuc-loi';
import type { GearStat } from './trang-bi';

/** Đỉnh tháp; qua đỉnh thì còn đi tiếp không giới hạn */
export const THAP_DINH = 30;
/** Bấy nhiêu tầng một mốc: gặp chúa vùng, hồi đầy, ghi lại chỗ đã tới */
export const THAP_MOC = 5;
/** Bấy nhiêu tầng thì gặp Tâm Ảnh thay cho chúa vùng */
export const THAP_ANH = 10;
/** Mấy tầng đầu luôn là ải Tĩnh */
export const THAP_TINH = 2;

/** Sàn tháp: tâm và bán kính chỗ đứng được */
export const THAP_SAN = { x: 500, y: 430, r: 300, dep: 0.75 } as const;

/** Độ dày của bóng. mau, danh, nhanh: sinh lực, công, bước chân mỗi tầng thêm bấy nhiêu; vuot: qua đỉnh thì mỗi tầng nhân thêm */
export const THAP_LUC = {
  /** sinh lực một bóng thường ở tầng 1, tính bằng sinh lực gốc quái húc */
  bong: 0.8,
  mau: 0.052,
  danh: 0.135,
  nhanh: 0.02,
  nhanhMax: 0.6,
  vuot: 1.08,
  /** ngân sách một đợt ở tầng 1, tính bằng số bóng thường, và phần thêm mỗi tầng */
  dot: 3.4,
  dotTang: 0.1,
  toiDa: 10,
  dongToiDa: 12,
  /** chúa vùng và Tâm Ảnh: sinh lực (tính bằng bóng thường) và công (nhân công gốc quái húc) */
  chuaMau: 15,
  chuaDanh: 1.4,
  anhMau: 18,
  anhDanh: 1.5,
  /** ải Ái: bóng tinh anh */
  lonMau: 4.6,
  lonDanh: 1.35,
  /** bóng mạnh theo sức người leo: lũy thừa của tỉ số sức thật trên sức chuẩn cùng kỳ, và trần */
  theo: 0.72,
  tran: 8,
  /** tu vi mỗi bóng, thêm mỗi tầng */
  tuVi: 1,
  tuViTang: 0.012,
} as const;

/** Bóng biết mình cầm gì: vũ khí tự che chở được (kình hộ thân, linh vực) thì bóng dữ hơn, vũ khí phải áp sát thì nhẹ tay hơn.
 *  Nhân vào sinh lực và công của bóng; mang hai vũ khí thì lấy trung bình. Số đo từ `can-bang/thap`.
 *  Từ T45 món gần đã có hộ thể (HO_THE ở weapons.ts) nên phần bù ở đây nhỏ đi: kiếm, đao, thương tăng, quyền, cung, trượng giảm.
 *  T104 đo lại 48 lượt sau khi có quái Tinh Không: cung lên 34 tầng mà quyền chỉ 14 khi tay trơn, nay sáu món nằm trong 19 tới 28. */
export const THAP_VK: Record<WeaponId, { mau: number; danh: number }> = {
  kiem: { mau: 1.06, danh: 1.23 },
  dao: { mau: 1.12, danh: 1.26 },
  thuong: { mau: 1.08, danh: 1.18 },
  quyen: { mau: 1.03, danh: 1.06 },
  cung: { mau: 1.13, danh: 1.17 },
  truong: { mau: 1.18, danh: 1.37 },
};

/** Nghỉ trước mỗi tầng, giữa hai đợt; đứng trên bia bấy lâu thì nhận; phải rời bia chừng này rồi mới tính */
export const THAP_NHIP = { nghi: 1.5, dot: 0.9, dung: 0.55, xa: 34 } as const;
/** Bóng áp sát mà bị bỏ xa thì nhoáng tới gần, để lối vừa lùi vừa bắn không leo mãi được. tu: từ tầng nào; xa: bị bỏ xa chừng này
 *  trong `cho` giây (mỗi tầng ngắn đi `ngan`, ít nhất `it`); gan: hiện cách người; hien: giây hiện dần, chưa đánh được; cach: hai lần cách nhau */
export const THAP_NHOANG = { tu: 4, xa: 105, cho: 2.6, ngan: 0.05, it: 1.3, gan: 54, hien: 0.55, cach: 0.6 } as const;
/** Hồi sinh lực sau mỗi tầng */
export const THAP_HOI = 0.2;

export type AiId = 'tinh' | 'hi' | 'no' | 'ai' | 'cu' | 'quyen' | 'o' | 'duc';
export interface AiDef {
  n: string;
  /** ải này làm gì, hiện dưới tên tầng và ở trang Phúc lợi */
  chu: string;
  c: string;
  /** đất bày ra: loại, số chỗ, bán kính */
  dat?: { k: 'loc' | 'lua' | 'doc'; so: number; r: number };
  /** tầm nhìn trong sương */
  suong?: number;
  /** sàn băng: lướt xong còn trượt */
  truot?: boolean;
  /** bầy: đông mà yếu, hay ít mà dai */
  bay?: 'dong' | 'lon';
}
export const AI: Record<AiId, AiDef> = {
  tinh: { n: 'Tĩnh', chu: 'Lòng lặng, chỉ có bóng', c: '#cfd8ff' },
  hi: { n: 'Hỉ', chu: 'Vui quá hóa cuồng: gió xoáy chạy trên sàn', c: '#a8f0d8', dat: { k: 'loc', so: 3, r: 34 } },
  no: { n: 'Nộ', chu: 'Giận thì lửa bén dưới chân', c: '#ff8a5a', dat: { k: 'lua', so: 6, r: 40 } },
  ai: { n: 'Ai', chu: 'Buồn làm sàn đóng băng, lướt là trượt', c: '#9adcff', truot: true },
  cu: { n: 'Cụ', chu: 'Sợ thì mắt mờ, sương vây quanh', c: '#b4c4d2', suong: 128 },
  quyen: { n: 'Ái', chu: 'Quyến luyến khó dứt: bóng ít mà dai', c: '#ff9ec4', bay: 'lon' },
  o: { n: 'Ố', chu: 'Ghét đọng thành vũng độc', c: '#c78cf0', dat: { k: 'doc', so: 5, r: 46 } },
  duc: { n: 'Dục', chu: 'Muốn nhiều thì bóng kéo tới đông', c: '#ffd36a', bay: 'dong' },
};

/** Mỗi bầy: loài đi trước, loài đứng sau, bóng tinh anh */
export const BAY_BONG: { truoc: string[]; sau: string[]; lon: string }[] = [
  { truoc: ['tuyet_vien', 'bang_tru', 'suong_lang'], sau: ['u_hon', 'bang_linh'], lon: 'soi_dau_dan' },
  { truoc: ['thanh_ho', 'lam_tru', 'co_hat'], sau: ['chieu_hon'], lon: 'duong_lang_vuong' },
  { truoc: ['xich_lang', 'sa_thi', 'tinh_hat'], sau: ['sa_yeu', 'luu_kinh'], lon: 'hat_vuong' },
  { truoc: ['trieu_lang', 'san_ho_yeu', 'hai_ngo'], sau: ['thuy_kinh', 'loi_kinh'], lon: 'uyen_chuong' },
  { truoc: ['mo_lang', 'thuy_thi', 'lo_binh'], sau: ['do_hon', 'tram_hon'], lon: 'thi_tuong' },
  { truoc: ['hoa_ho', 'hoa_lang', 'dung_nham'], sau: ['nguc_quy'], lon: 'dia_tru' },
  { truoc: ['vu_ho', 'dan_ho', 'hoa_yeu'], sau: ['vu_anh', 'khe_anh'], lon: 'hac_ho' },
];

export interface PhucDef {
  n: string;
  /** một dòng nói được gì, hiện trên thẻ */
  d: string;
  c: string;
  ic: string;
  /** phúc thường: chỉ số thêm mỗi lần nhận */
  so?: [GearStat, number];
  /** phúc hiếm nhận được mấy lần; phúc thường không giới hạn */
  toi?: number;
}
/** Phúc thường: cộng dồn */
export const PHUC: Record<string, PhucDef> = {
  chien_y: { n: 'Chiến Ý', d: 'Công +6%', c: '#ff9a6a', ic: 'i/sword', so: ['atk', 0.06] },
  the_phach: { n: 'Thể Phách', d: 'Sinh lực +7%', c: '#ff7a7a', ic: 'i/tim', so: ['max', 0.07] },
  kien_thu: { n: 'Kiên Thủ', d: 'Phòng thủ +10%', c: '#d8b27a', ic: 'i/khien', so: ['df', 0.1] },
  tue_nhan: { n: 'Tuệ Nhãn', d: 'Bạo kích +3%', c: '#ffe07a', ic: 'i/mat', so: ['crit', 0.03] },
  niem_toc: { n: 'Niệm Tốc', d: 'Hồi chiêu nhanh 3%', c: '#9adcff', ic: 'i/cat', so: ['cd', 0.03] },
  huyet_y: { n: 'Huyết Ý', d: 'Hút máu +0,5%', c: '#ff5a6a', ic: 'i/mau', so: ['ls', 0.005] },
  khinh_than: { n: 'Khinh Thân', d: 'Tốc chạy +4%', c: '#a8f0d8', ic: 'i/feather', so: ['spd', 0.04] },
  thuat_y: { n: 'Thuật Ý', d: 'Sát thương chiêu +7%', c: '#c9a8ff', ic: 'i/scroll', so: ['skill', 0.07] },
  lien_thuc: { n: 'Liên Thức', d: 'Đòn thường +8%', c: '#ffc48a', ic: 'i/bracer2', so: ['combo', 0.08] },
  thong_mach: { n: 'Thông Mạch', d: 'Hồi linh lực +15%', c: '#8fd0ff', ic: 'i/jade', so: ['mp', 0.15] },
  ngo_tinh: { n: 'Ngộ Tính', d: 'Tu vi nhận được +6%', c: '#f4d873', ic: 'i/bagua', so: ['exp', 0.06] },
};
/** Phúc hiếm: chỉ có ở mốc, mỗi thứ đổi cách đánh */
export const PHUC_HIEM: Record<string, PhucDef> = {
  sen_lua: { n: 'Sen Lửa', d: 'Bóng tan thì nở sen lửa, nổ quanh đó', c: '#ff8a4a', ic: 'i/lotuslamp', toi: 1 },
  got_gio: { n: 'Gót Gió', d: 'Lướt xong, chỗ vừa rời nổi gió chém', c: '#a8f0d8', ic: 'i/wind', toi: 1 },
  guong_tam: { n: 'Gương Hộ Tâm', d: 'Vào tầng nào cũng có khiên 25% sinh lực', c: '#ffe59a', ic: 'i/guong', toi: 1 },
  set_tay: { n: 'Sét Theo Tay', d: 'Đòn kết gọi sét giật ba bóng gần nhất', c: '#c8b8ff', ic: 'i/thunder', toi: 1 },
  hoi_bang: { n: 'Hơi Băng', d: 'Bị đánh thì băng tỏa ra, giữ chân quanh mình', c: '#bfeaff', ic: 'i/tuyet', toi: 1 },
  nguon_trong: { n: 'Nguồn Trong', d: 'Hết tầng nào cũng hồi đầy sinh lực', c: '#8fe6a8', ic: 'i/gourd', toi: 1 },
  tinh_thuc: { n: 'Tỉnh Thức', d: 'Gục thì đứng dậy tại chỗ, một lần', c: '#ffffff', ic: 'i/nang', toi: 1 },
  ngo_sau: { n: 'Ngộ Sâu', d: 'Mọi phúc thường mạnh thêm 20%', c: '#ffd36a', ic: 'i/pagoda', toi: 3 },
};
/** Ngộ Sâu nhân phúc thường mỗi lần */
export const NGO_SAU = 0.2;
/** Gương Hộ Tâm: phần sinh lực thành khiên, và bao lâu */
export const GUONG = { khien: 0.25, giay: 60 } as const;
/** Tỉnh Thức: đứng dậy với bấy nhiêu sinh lực, bất tử bấy lâu */
export const TINH_THUC = { mau: 0.5, giay: 2 } as const;
/** Phúc hiếm có đòn: sát thương nhân với công, tầm, giây hồi */
export const PHUC_DON = {
  sen_lua: { dmg: 0.9, r: 58, cd: 0.35 },
  got_gio: { dmg: 1.1, r: 52, cd: 1.2 },
  set_tay: { dmg: 0.8, r: 170, cd: 1, so: 3 },
  hoi_bang: { dmg: 0.6, r: 86, cd: 5, cham: 2.2 },
} as const;

/** Quà lần đầu qua mốc trong tuần; qua đỉnh rồi thì không thêm */
export const THAP_QUA: { tang: number; qua: Qua }[] = [
  { tang: 5, qua: { coin: 120, cot: 6, ngoc: 4 } },
  { tang: 10, qua: { coin: 160, mon: 1, ngoc: 8 } },
  { tang: 15, qua: { coin: 200, tinh: 1, ngoc: 6 } },
  { tang: 20, qua: { coin: 260, mon: 2, ngoc: 10 } },
  { tang: 25, qua: { coin: 320, lenh: 1, tinh: 1, ngoc: 8 } },
  { tang: 30, qua: { coin: 400, mon: 2, tinh: 2, ngoc: 16 } },
];
/** Lần đầu trong đời qua tầng này thì có ngoại trang */
export const THAP_NT: Record<number, string> = { 10: 'hieu_van_tam', 20: 'buoc_vet_sen', 30: 'hao_trang_long' };
