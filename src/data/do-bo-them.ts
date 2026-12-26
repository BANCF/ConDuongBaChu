// Mười lăm bộ trang bị mới và 15 nội tại đủ 5 món (T92), chia đều năm cấp Hoàng, Huyền, Địa, Thiên, Linh. Chỉ dữ liệu.
import type { DoBoDef } from './do-bo';
import type { PassiveCapDef } from './trang-bi';

export const PASSIVES_BO_THEM: Record<string, PassiveCapDef> = {
  // ===== HOÀNG CẤP (3 bộ) =====
  bo_t0_truc_gio: {
    n: 'Trúc Gió Trăng Khuyết',
    when: 'luot',
    v: 0.85,
    cd: 4,
    d: 'Lướt đi chém vầng trăng khuyết hai màu phía trước, gây {v} công và làm chậm. Nghỉ 4 giây.',
    khuon: { k: 'lao', he: 'phong', n: 2, r: 140, goc: 28, h: 'trang', tt: { cham: 1.4 } },
    moi: { k: 'trangKhuyet', he: 'phong', he2: 'moc', r: 58, tt: { cham: 1.4 } },
  },
  bo_t0_tro_huyet: {
    n: 'Hỏa Tro Bùng Lực',
    when: 'bao',
    v: 0.2,
    cd: 5.5,
    d: 'Bạo kích rải tàn tro tan dần 2 giây quanh mục tiêu, mỗi nhịp gây {v} công và đốt. Nghỉ 5,5 giây.',
    khuon: { k: 'no', he: 'hoa', r: 44, h: 'lua', tt: { dot: 2 } },
    moi: { k: 'tanTro', he: 'hoa', r: 48, l: 2.0, n: 3, tt: { dot: 2 } },
  },
  bo_t0_thach_mac: {
    n: 'Thủy Mặc Hộ Trấn',
    when: 'chieu',
    v: 0.72,
    cd: 5,
    d: 'Tung chiêu vẽ vòng thủy mặc đen viền trắng quét quanh người, gây {v} công và đẩy lùi. Nghỉ 5 giây.',
    khuon: { k: 'song', he: 'kim', n: 1, r: 64, h: 'chuong', tt: { day: 80 } },
    moi: { k: 'thuyMac', he: 'kim', r: 60, tt: { day: 80 } },
  },

  // ===== HUYỀN CẤP (3 bộ) =====
  bo_t1_suong_mac: {
    n: 'Sương Mặc Song Trảm',
    when: 'luot',
    v: 1.15,
    cd: 4,
    d: 'Lướt đi chém trăng khuyết băng phong hai màu, gây {v} công và làm chậm. Nghỉ 4 giây.',
    khuon: { k: 'lao', he: 'bang', n: 2, r: 160, goc: 32, h: 'trang', tt: { cham: 1.5 } },
    moi: { k: 'trangKhuyet', he: 'bang', he2: 'phong', r: 62, tt: { cham: 1.8 } },
  },
  bo_t1_xich_loi: {
    n: 'Tử Lôi Nhánh Chuyền',
    when: 'bao',
    v: 0.34,
    cd: 5,
    d: 'Bạo kích phóng sét có nhánh chuyền qua ba quái gần, mỗi con chịu {v} công. Nghỉ 5 giây.',
    khuon: { k: 'xich', he: 'loi', n: 3, r: 140, h: 'set' },
    moi: { k: 'setNhanh', he: 'loi', n: 3, r: 145 },
  },
  bo_t1_ban_thach: {
    n: 'Bàn Thạch Tro Tàn',
    when: 'chieu',
    v: 0.42,
    cd: 5.5,
    d: 'Tung chiêu rải vòng tàn tro đá 2,4 giây, mỗi nhịp gây {v} công và làm chậm. Nghỉ 5,5 giây.',
    khuon: { k: 'vung', he: 'tho', n: 4, r: 50, l: 2.4, h: 'da', tt: { cham: 1.4 } },
    moi: { k: 'tanTro', he: 'tho', r: 52, l: 2.4, n: 4, tt: { cham: 1.4 } },
  },

  // ===== ĐỊA CẤP (3 bộ) =====
  bo_t2_bia_tran: {
    n: 'Địa Bia Kiếm Trận',
    when: 'chieu',
    v: 0.34,
    cd: 6.5,
    d: 'Tung chiêu cắm bia kiếm trên đất 4 giây, mỗi nhịp quét gây {v} công và choáng. Nghỉ 6,5 giây.',
    khuon: { k: 'vung', he: 'kim', n: 5, r: 54, l: 4, h: 'kiem', tt: { choang: 0.3 } },
    moi: { k: 'vatDat', he: 'kim', vat: 'biaKiem', phe: 'danh', r: 56, l: 4, n: 5, tt: { choang: 0.3 } },
  },
  bo_t2_lo_hon: {
    n: 'Hỏa Lô Mộc Tàn',
    when: 'bao',
    v: 0.45,
    cd: 5,
    d: 'Bạo kích đặt lò lửa trên đất 3,5 giây, mỗi nhịp đốt quái quanh {v} công. Nghỉ 5 giây.',
    khuon: { k: 'vung', he: 'hoa', n: 5, r: 50, l: 3.5, h: 'lua', tt: { dot: 2 } },
    moi: { k: 'vatDat', he: 'hoa', vat: 'loLua', phe: 'danh', r: 52, l: 3.5, n: 5, tt: { dot: 2 } },
  },
  bo_t2_thuy_mac: {
    n: 'Trận Mặc Đóng Băng',
    when: 'luot',
    v: 1.85,
    cd: 5,
    d: 'Lướt đi đặt gương băng trên đất 3,5 giây, quái tới gần nổ gây {v} công và chậm. Nghỉ 5 giây.',
    khuon: { k: 'no', he: 'bang', r: 54, cho: 0.4, h: 'bang', tt: { cham: 2 } },
    moi: { k: 'vatDat', he: 'bang', vat: 'guongBang', phe: 'noKich', r: 58, l: 3.5, tt: { cham: 2 } },
  },

  // ===== THIÊN CẤP (3 bộ) =====
  bo_t3_tinh_mac: {
    n: 'Tinh Mặc Song Nhịp',
    when: 'chieu',
    v: 1.25,
    cd: 6,
    d: 'Tung chiêu quét thủy mặc rồi 0,35 giây sau chém trăng khuyết hai màu {v} công. Nghỉ 6 giây.',
    khuon: { k: 'lao', he: 'kim', n: 3, r: 190, goc: 36, h: 'trang' },
    moi: {
      k: 'haiNhip',
      he: 'kim',
      cho: 0.35,
      nhip1: { k: 'thuyMac', he: 'kim', tiLe: 0.8, r: 62 },
      nhip2: { k: 'trangKhuyet', he: 'thuy', he2: 'kim', tiLe: 0.75, r: 64 },
    },
  },
  bo_t3_loi_phong: {
    n: 'Phong Lôi Nhị Ứng',
    when: 'bao',
    v: 1.2,
    cd: 4,
    d: 'Bạo kích phóng sét nhánh {v} công qua ba quái rồi tăng tốc chạy 2,5 giây. Nghỉ 4 giây.',
    khuon: { k: 'xich', he: 'loi', n: 4, r: 155, h: 'set' },
    moi: {
      k: 'haiNhip',
      he: 'loi',
      cho: 0.3,
      nhip1: { k: 'setNhanh', he: 'loi', tiLe: 0.65, n: 3, r: 155 },
      nhip2: { k: 'nhanh', he: 'phong', tiLe: 0.16, l: 2.5 },
    },
  },
  bo_t3_tro_nghi: {
    n: 'Lưỡng Nghi Tro Tàn',
    when: 'biDanh',
    v: 1.1,
    cd: 7,
    d: 'Bị đánh thì rải tàn tro đốt rồi 0,35 giây sau quét thủy mặc {v} công. Nghỉ 7 giây.',
    khuon: { k: 'no', he: 'hoa', r: 50, cho: 0.4, h: 'lua', tt: { dot: 2 } },
    moi: {
      k: 'haiNhip',
      he: 'hoa',
      cho: 0.35,
      nhip1: { k: 'tanTro', he: 'hoa', tiLe: 0.35, r: 54, l: 2.0, n: 3, tt: { dot: 2 } },
      nhip2: { k: 'thuyMac', he: 'tho', tiLe: 0.85, r: 58 },
    },
  },

  // ===== LINH CẤP (3 bộ) =====
  bo_t4_tan_anh: {
    n: 'Tàn Ảnh Liên Trảm',
    when: 'luot',
    v: 0.65,
    cd: 5.5,
    d: 'Lướt đi để lại tàn ảnh đứng chém ba nhát thủy mặc liên hoàn, mỗi nhát {v} công. Nghỉ 5,5 giây.',
    khuon: { k: 'lao', he: 'phong', n: 3, r: 210, goc: 42, h: 'trang', tt: { cham: 1.5 } },
    moi: { k: 'luatLinh', he: 'phong', luat: 'tanAnhDanhThay', tt: { cham: 1.5 } },
  },
  bo_t4_luong_nghi: {
    n: 'Thái Hư Âm Dương',
    when: 'chieu',
    v: 0.45,
    cd: 7,
    d: 'Tung chiêu mở trận Âm Dương đen trắng 4 giây, vừa hồi linh lực vừa chém {v} công. Nghỉ 7 giây.',
    khuon: { k: 'vung', he: 'thuy', n: 6, r: 56, l: 4, h: 'sen' },
    moi: { k: 'luatLinh', he: 'thuy', luat: 'amDuongGioi' },
  },
  bo_t4_huyet_linh: {
    n: 'Ngũ Hành Cộng Chấn',
    when: 'bao',
    v: 0.72,
    cd: 4,
    d: 'Bạo kích nối dây sét nhánh cộng chấn qua năm quái gần, mỗi con chịu {v} công. Nghỉ 4 giây.',
    khuon: { k: 'xich', he: 'loi', n: 5, r: 165, h: 'set' },
    moi: { k: 'luatLinh', he: 'loi', luat: 'xichCongChan' },
  },
};

export const DO_BO_THEM: readonly DoBoDef[] = [
  // ===== HOÀNG CẤP (cap 0, suc 1.0) =====
  {
    id: 'bo_hoang_truc_gio',
    n: 'Thanh Trúc Tật Ảnh',
    cap: 0,
    mon: ['t0_mu_truc_vu', 't0_giay_sa_hanh', 't0_dai_thanh_gio', 't0_ngoc_co_tuyen', 't0_pb_ho_dien'],
    ba: ['cd', 0.02],
    nam: 'bo_t0_truc_gio',
  },
  {
    id: 'bo_hoang_tro_huyet',
    n: 'Tàn Dư Huyết Khí',
    cap: 0,
    mon: ['t0_ao_tan_du', 't0_gang_dong_chuy', 't0_dai_huyet_dang', 't0_ngoc_xich_thu', 't0_pb_loi_co'],
    ba: ['max', 0.04],
    nam: 'bo_t0_tro_huyet',
  },
  {
    id: 'bo_hoang_thach_mac',
    n: 'Thạch Mặc Tụ Thần',
    cap: 0,
    mon: ['t0_mu_khac_thach', 't0_ao_thuy_van', 't0_gang_loi_ti', 't0_giay_mac_bo', 't0_pb_thach_mon'],
    ba: ['df', 0.08],
    nam: 'bo_t0_thach_mac',
  },

  // ===== HUYỀN CẤP (cap 1, suc 1.3) =====
  {
    id: 'bo_huyen_suong_mac',
    n: 'Sương Mặc Kinh Hồng',
    cap: 1,
    mon: ['t1_mu_sao_bang', 't1_gang_am_tich', 't1_giay_kinh_hong', 't1_dai_ngu_ba', 't1_pb_mac_dien'],
    ba: ['crit', 0.026],
    nam: 'bo_t1_suong_mac',
  },
  {
    id: 'bo_huyen_xich_loi',
    n: 'Xích Lôi Tứ Túc',
    cap: 1,
    mon: ['t1_ao_luc_diep', 't1_gang_xich_thuong', 't1_giay_loi_buoc', 't1_ngoc_co_moc', 't1_pb_tu_loi_linh'],
    ba: ['df', 0.104],
    nam: 'bo_t1_xich_loi',
  },
  {
    id: 'bo_huyen_ban_thach',
    n: 'Bàn Thạch Minh Kim',
    cap: 1,
    mon: ['t1_mu_van_tri', 't1_ao_huyen_thuy', 't1_dai_ban_thach', 't1_ngoc_minh_kim', 't1_pb_thach_dinh'],
    ba: ['max', 0.052],
    nam: 'bo_t1_ban_thach',
  },

  // ===== ĐỊA CẤP (cap 2, suc 1.6) =====
  {
    id: 'bo_dia_bia_tran',
    n: 'Kiếm Bi Địa Chấn',
    cap: 2,
    mon: ['t2_mu_hoang_nham', 't2_gang_kiem_bia', 't2_giay_sa_tuyen', 't2_dai_loi_coc', 't2_pb_chuong_dat'],
    ba: ['atk', 0.064],
    nam: 'bo_t2_bia_tran',
  },
  {
    id: 'bo_dia_lo_hon',
    n: 'Địa Lô Dẫn Hồn',
    cap: 2,
    mon: ['t2_mu_linh_van', 't2_ao_lo_viem', 't2_dai_moc_gai', 't2_ngoc_dan_hon', 't2_pb_vac_dong'],
    ba: ['max', 0.064],
    nam: 'bo_t2_lo_hon',
  },
  {
    id: 'bo_dia_thuy_mac',
    n: 'Thủy Kính Trận Mặc',
    cap: 2,
    mon: ['t2_ao_thuy_kinh', 't2_gang_han_kinh', 't2_giay_phong_ky', 't2_ngoc_bang_tru', 't2_pb_mac_tran'],
    ba: ['cd', 0.032],
    nam: 'bo_t2_thuy_mac',
  },

  // ===== THIÊN CẤP (cap 3, suc 1.9) =====
  {
    id: 'bo_thien_tinh_mac',
    n: 'Tinh Hà Thiên Mặc',
    cap: 3,
    mon: ['t3_mu_tinh_ha', 't3_ao_thien_mac', 't3_giay_bang_van', 't3_ngoc_song_nguyet', 't3_pb_luong_nghi'],
    ba: ['skill', 0.076],
    nam: 'bo_t3_tinh_mac',
  },
  {
    id: 'bo_thien_loi_phong',
    n: 'Tinh Lôi Thanh Tiêu',
    cap: 3,
    mon: ['t3_mu_thien_hu', 't3_gang_tinh_loi', 't3_giay_tinh_hoan', 't3_dai_moc_linh', 't3_pb_thanh_tieu_san'],
    ba: ['crit', 0.038],
    nam: 'bo_t3_loi_phong',
  },
  {
    id: 'bo_thien_tro_nghi',
    n: 'Xích Tro Lưỡng Nghi',
    cap: 3,
    mon: ['t3_ao_xich_tro', 't3_gang_nguyet_xuyen', 't3_dai_dia_tram', 't3_ngoc_phuong_hoa', 't3_pb_van_kiem_lau'],
    ba: ['max', 0.076],
    nam: 'bo_t3_tro_nghi',
  },

  // ===== LINH CẤP (cap 4, suc 2.2) =====
  {
    id: 'bo_linh_tan_anh',
    n: 'Tàn Ảnh Phá Không',
    cap: 4,
    mon: ['t4_mu_thai_am_khoi', 't4_gang_pha_anh', 't4_giay_tan_anh', 't4_ngoc_sinh_nhan', 't4_pb_song_binh_dien'],
    ba: ['crit', 0.044],
    nam: 'bo_t4_tan_anh',
  },
  {
    id: 'bo_linh_luong_nghi',
    n: 'Lưỡng Nghi Khai Thiên',
    cap: 4,
    mon: ['t4_mu_vo_nga', 't4_ao_luong_nghi_y', 't4_giay_khien_hoanh', 't4_dai_loi_man', 't4_pb_khai_thien_dien'],
    ba: ['atk', 0.088],
    nam: 'bo_t4_luong_nghi',
  },
  {
    id: 'bo_linh_huyet_linh',
    n: 'Huyết Tế Đoạt Mệnh',
    cap: 4,
    mon: ['t4_ao_bat_dong_giap', 't4_gang_doat_menh', 't4_dai_huyet_linh', 't4_ngoc_ngu_hanh', 't4_pb_xich_linh_lien'],
    ba: ['cd', 0.044],
    nam: 'bo_t4_huyet_linh',
  },
];
