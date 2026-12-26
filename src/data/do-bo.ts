// Dữ liệu trang bị đủ bộ và nội tại bộ (T83, docs/91): 15 bộ chia đều năm cấp Hoàng, Huyền, Địa, Thiên, Linh. Chỉ dữ liệu.
import type { GearStat, PassiveCapDef } from './trang-bi';
import { DO_BO_THEM, PASSIVES_BO_THEM } from './do-bo-them';

export interface DoBoDef {
  id: string;
  n: string;
  /** cấp của bộ (0 Hoàng .. 4 Linh), dùng tính capFit khi lệch cảnh giới */
  cap: number;
  /** đúng 5 mã món thuộc 5 ô khác nhau trong GEAR (không tính vũ khí) */
  mon: readonly [string, string, string, string, string];
  /** thưởng khi mặc đủ 3 món */
  ba: readonly [GearStat, number];
  /** mã nội tại kích hoạt khi mặc đủ 5 món (nằm trong PASSIVES_BO) */
  nam: string;
}

/** 15 nội tại kích hoạt khi mặc đủ 5 món của từng bộ, dùng lại 17 khuôn trong data/trang-bi.ts và lõi noi-tai-cap.ts */
export const PASSIVES_BO = {
  bo_suong_vong: {
    n: 'Hàn Sương Vòng',
    when: 'biDanh',
    v: 0.65,
    cd: 5,
    d: 'Bị đánh thì vòng băng tỏa quanh người, gây {v} công và làm chậm. Nghỉ 5 giây.',
    khuon: { k: 'song', he: 'bang', n: 1, r: 62, h: 'bang', tt: { cham: 1.8 } },
  },
  bo_liep_anh: {
    n: 'Liệp Ảnh Ấn',
    when: 'bao',
    v: 0.08,
    cd: 0,
    d: 'Bạo kích đánh dấu con mồi 4 giây, khiến nó nhận thêm {v} sát thương.',
    khuon: { k: 'an', he: 'phong', l: 4, h: 'mat' },
  },
  bo_tran_nhu: {
    n: 'Thạch Bích Hộ Thân',
    when: 'chieu',
    v: 0.06,
    cd: 8,
    d: 'Tung chiêu dựng khiên đá bằng {v} sinh lực trong 5 giây. Nghỉ 8 giây.',
    khuon: { k: 'khien', he: 'tho', l: 5 },
  },
  bo_van_vu: {
    n: 'Vân Vũ Phi Đao',
    when: 'luot',
    v: 1.2,
    cd: 4,
    d: 'Lướt xong phóng ba lưỡi gió về trước, mỗi lưỡi gây {v} công. Nghỉ 4 giây.',
    khuon: { k: 'lao', he: 'phong', n: 3, r: 170, goc: 36, h: 'trang' },
  },
  bo_long_ho: {
    n: 'Giao Long Hộ Thể',
    when: 'biDanh',
    v: 0.2,
    cd: 10,
    d: 'Bị đánh thì lân giáp hiện lên 3 giây, đòn phải chịu giảm {v}. Nghỉ 10 giây.',
    khuon: { k: 'giam', he: 'thuy', l: 3 },
  },
  bo_ky_lan_hoa: {
    n: 'Kỳ Lân Sét Lửa',
    when: 'bao',
    v: 1.5,
    cd: 3,
    d: 'Bạo kích phóng sét chuyền qua ba quái gần, mỗi con chịu {v} công. Nghỉ 3 giây.',
    khuon: { k: 'xich', he: 'loi', n: 3, r: 130, h: 'set' },
  },
  bo_son_ha_ap: {
    n: 'Sơn Hà Trọng Áp',
    when: 'chieu',
    v: 2.3,
    cd: 5,
    d: 'Tung chiêu gọi hai khối đá giáng xuống, mỗi khối gây {v} công và làm choáng. Nghỉ 5 giây.',
    khuon: { k: 'roi', he: 'tho', n: 2, r: 42, h: 'da', tt: { choang: 0.4 } },
  },
  bo_uyen_thuy: {
    n: 'Uyên Thủy Hoàn Lưu',
    when: 'chieu',
    v: 0.05,
    cd: 7,
    d: 'Tung chiêu thì nước sâu dưỡng thân, hồi {v} sinh lực trong 3 giây. Nghỉ 7 giây.',
    khuon: { k: 'hoi', he: 'thuy', l: 3 },
  },
  bo_hoa_luan: {
    n: 'Diễm Luân Hộ Vi',
    when: 'chieu',
    v: 0.45,
    cd: 6,
    d: 'Tung chiêu gọi ba bánh lửa xoay quanh 4 giây, chạm quái gây {v} công và đốt. Nghỉ 6 giây.',
    khuon: { k: 'quay', he: 'hoa', n: 3, r: 36, l: 4, h: 'lua', tt: { dot: 1.5 } },
  },
  bo_tinh_xoay: {
    n: 'Ngân Hà Hấp Tinh',
    when: 'ha',
    v: 2,
    cd: 6,
    d: 'Hạ yêu thú thì dòng sao kéo quái gần dồn lại rồi nổ, gây {v} công. Nghỉ 6 giây.',
    khuon: { k: 'hut', he: 'thuy', r: 80, h: 'sao' },
  },
  bo_nhat_diem: {
    n: 'Xích Nhật Trục Ảnh',
    when: 'bao',
    v: 0.9,
    cd: 2,
    d: 'Bạo kích thả ba chim lửa tìm quái gần, mỗi con gây {v} công và đốt. Nghỉ 2 giây.',
    khuon: { k: 'bay', he: 'hoa', n: 3, h: 'chim', tt: { dot: 2 } },
  },
  bo_long_loi: {
    n: 'Long Lôi Chấn Nguyệt',
    when: 'hop',
    v: 2.2,
    cd: 0,
    d: 'Tung chiêu hợp thì ba vòng sấm lan rộng, mỗi vòng gây {v} công và làm choáng.',
    khuon: { k: 'song', he: 'loi', n: 3, r: 96, h: 'set', tt: { choang: 0.35 } },
  },
  bo_thai_cuc_the: {
    n: 'Thái Cực Dưỡng Thế',
    when: 'chieu',
    v: 0.06,
    cd: 2,
    d: 'Tung chiêu tích một tầng đạo thế, sát thương tăng {v} trong 6 giây, chồng tối đa 3 lần.',
    khuon: { k: 'tang', he: 'kim', n: 3, l: 6 },
  },
  bo_sinh_lien_gioi: {
    n: 'Liên Hoa Tụ Linh',
    when: 'chieu',
    v: 0.52,
    cd: 6,
    d: 'Tung chiêu mở vùng sen 3 giây, mỗi nửa giây gây {v} công và làm chậm. Nghỉ 6 giây.',
    khuon: { k: 'vung', he: 'moc', n: 6, r: 48, l: 3, h: 'sen', tt: { cham: 1.5 } },
  },
  bo_hu_khong_no: {
    n: 'Hư Không Bạo Phách',
    when: 'luot',
    v: 3.1,
    cd: 4,
    d: 'Lướt để lại tàn phách, một nhịp sau nổ gây {v} công và làm chậm. Nghỉ 4 giây.',
    khuon: { k: 'no', he: 'bang', r: 52, cho: 0.4, h: 'hon', tt: { cham: 1.8 } },
  },
  ...PASSIVES_BO_THEM,
} satisfies Record<string, PassiveCapDef>;

/** Mười lăm bộ trang bị chia đều cho năm cấp Hoàng, Huyền, Địa, Thiên, Linh */
export const DO_BO: readonly DoBoDef[] = [
  // Hoàng cấp (cap 0, suc 1.0)
  {
    id: 'han_to_tuyet_anh',
    n: 'Hàn Tơ Tuyết Ảnh',
    cap: 0,
    mon: ['huyen_vu_quan', 'han_to_bao', 'dap_tuyet_ngoa', 'han_ngoc_boi', 'tui_can_khon'],
    ba: ['df', 0.08],
    nam: 'bo_suong_vong',
  },
  {
    id: 'truy_phong_liep_anh',
    n: 'Truy Phong Liệp Ảnh',
    cap: 0,
    mon: ['tuyet_an_non', 'truy_phong_ngoa', 'ho_van_oan', 'ngan_ho_dai', 'u_minh_nhan'],
    ba: ['crit', 0.02],
    nam: 'bo_liep_anh',
  },
  {
    id: 'huyen_giap_tran_yeu',
    n: 'Huyền Giáp Trấn Yêu',
    cap: 0,
    mon: ['lang_bi_giap', 'huyen_thiet_oan', 'thu_van_dai', 'tinh_tam_ngoc', 'tran_yeu_thap'],
    ba: ['max', 0.04],
    nam: 'bo_tran_nhu',
  },

  // Huyền cấp (cap 1, suc 1.3)
  {
    id: 'thanh_van_tieu_dao',
    n: 'Thanh Vân Tiêu Dao',
    cap: 1,
    mon: ['van_sa_lap', 'van_cam_bao', 'luu_van_ngoa', 'thanh_loan_boi', 'nhiep_hon_cam'],
    ba: ['cd', 0.026],
    nam: 'bo_van_vu',
  },
  {
    id: 'giao_long_ho_hai',
    n: 'Giao Long Hộ Hải',
    cap: 1,
    mon: ['mac_lan_giap', 'long_van_oan', 'giao_bi_dai', 'huyet_phach_boi', 'tu_kim_ho_lo'],
    ba: ['df', 0.104],
    nam: 'bo_long_ho',
  },
  {
    id: 'tu_tinh_ky_lan',
    n: 'Tử Tinh Kỳ Lân',
    cap: 1,
    mon: ['tu_vu_quan', 'ky_lan_ngoa', 'tinh_van_oan', 'ngoc_hoan_dai', 'pha_vong_nhan'],
    ba: ['atk', 0.052],
    nam: 'bo_ky_lan_hoa',
  },

  // Địa cấp (cap 2, suc 1.6)
  {
    id: 'hau_tho_son_ha',
    n: 'Hậu Thổ Sơn Hà',
    cap: 2,
    mon: ['hau_tho_quan', 'liet_dia_ngoa', 'nguu_ma_dai', 'dia_mach_boi', 'son_ha_gioi'],
    ba: ['max', 0.064],
    nam: 'bo_son_ha_ap',
  },
  {
    id: 'thuong_uyen_huyen_quy',
    n: 'Thương Uyên Huyền Quy',
    cap: 2,
    mon: ['huyen_quy_giap', 'thanh_loa_ngoa', 'han_giao_oan', 'hac_dieu_boi', 'tran_hai_chau'],
    ba: ['df', 0.128],
    nam: 'bo_uyen_thuy',
  },
  {
    id: 'liet_diem_tran_ma',
    n: 'Liệt Diễm Trấn Ma',
    cap: 2,
    mon: ['quy_dien_khoi', 'thien_tam_y', 'viem_van_oan', 'bat_quai_dai', 'song_diem_luan'],
    ba: ['skill', 0.064],
    nam: 'bo_hoa_luan',
  },

  // Thiên cấp (cap 3, suc 1.9)
  {
    id: 'tinh_ha_cuu_thien',
    n: 'Tinh Hà Cửu Thiên',
    cap: 3,
    mon: ['tinh_vu_quan', 'cuu_thien_bao', 'dap_tinh_ngoa', 'ngan_ha_dai', 'ngan_ha_ho_lo'],
    ba: ['skill', 0.076],
    nam: 'bo_tinh_xoay',
  },
  {
    id: 'kim_o_xich_nhat',
    n: 'Kim Ô Xích Nhật',
    cap: 3,
    mon: ['phuong_linh_quan', 'thien_ung_oan', 'kim_o_dai', 'xich_nhat_boi', 'bach_ho_dien'],
    ba: ['atk', 0.076],
    nam: 'bo_nhat_diem',
  },
  {
    id: 'bach_long_minh_nguyet',
    n: 'Bạch Long Minh Nguyệt',
    cap: 3,
    mon: ['bach_long_giap', 'truy_nguyet_ngoa', 'loi_than_oan', 'minh_nguyet_boi', 'thien_loi_co'],
    ba: ['crit', 0.038],
    nam: 'bo_long_loi',
  },

  // Linh cấp (cap 4, suc 2.2)
  {
    id: 'thai_cuc_dao_tam',
    n: 'Thái Cực Đạo Tâm',
    cap: 4,
    mon: ['thai_cuc_y', 'thanh_quang_oan', 'luan_chuyen_dai', 'dao_tam_boi', 'thai_so_chung'],
    ba: ['atk', 0.088],
    nam: 'bo_thai_cuc_the',
  },
  {
    id: 'van_linh_sinh_lien',
    n: 'Vạn Linh Sinh Liên',
    cap: 4,
    mon: ['van_linh_quan', 'sinh_lien_ngoa', 'phe_linh_oan', 'tinh_van_yeu_dai', 'ngo_dao_thu'],
    ba: ['cd', 0.044],
    nam: 'bo_sinh_lien_gioi',
  },
  {
    id: 'cuu_u_hu_khong',
    n: 'Cửu U Hư Không',
    cap: 4,
    mon: ['hu_khong_khoi', 'cuu_u_giap', 'vo_cu_ngoa', 'sinh_tu_boi', 'nhiep_phach_phien'],
    ba: ['crit', 0.044],
    nam: 'bo_hu_khong_no',
  },
  ...DO_BO_THEM,
];
