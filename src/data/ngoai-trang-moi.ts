// Ngoại trang mở rộng (T63, docs/69): 37 món mới, bảng viền sáng và đốm cho y phục, bảng đèn động, và 7 trọn bộ. Chỉ dữ liệu.
import type { NtDef } from './ngoai-trang';

export type NtDomId = 'lua' | 'vay' | 'tuyet' | 'set' | 'khoi' | 'sao' | 'nang' | 'hoa' | 'long' | 'lan';

export interface NtAoFx {
  /** hai màu chuyển qua lại ở viền sáng quanh người */
  vien: [string, string];
  /** kiểu đốm bay quanh áo (tùy chọn) */
  dom?: NtDomId;
  /** sao lấp lánh ngay trên vải */
  vaiSao?: true;
}

export interface NtBoDef {
  id: string;
  n: string;
  d: string;
  mon: readonly string[];
  mau: readonly [string, string];
}

const VANG = ['#6b3a1e', '#b0702a', '#e3b04c', '#ffe59a'];
const KIM_SANG = ['#7a4514', '#cf8a28', '#f5cb5c', '#fff6c4'];
const DEN_HUYEN = ['#100e18', '#1f1c2e', '#36324c', '#575274'];
const BANG_TRANG = ['#5b8cb5', '#9bcdf0', '#d8f4ff', '#ffffff'];

export const NGOAI_TRANG_MOI: Record<string, NtDef> = {
  // ===== Y phục mới (10 món) =====
  ao_phuong_hoang: {
    n: 'Phượng Hoàng Niết Bàn Y',
    o: 'ao',
    d: 'Áo đỏ thắm chuyển vàng cam, viền lửa phượng bừng sáng, tàn lửa bay lên.',
    ph: 4,
    gia: 1680,
    mac: {
      mau: {
        ao: ['#5a0c16', '#b82422', '#f26b26', '#ffe078'],
        phu: ['#7c2c10', '#d67822', '#ffbe48', '#fff4b8'],
        dai: KIM_SANG,
        giay: ['#5a0c16', '#b82422', '#f26b26', '#ffe078'],
      },
    },
  },
  ao_long_de: {
    n: 'Long Văn Đế Bào',
    o: 'ao',
    d: 'Bào đen huyền thêu long văn chỉ vàng kim, vảy vàng lấp lánh rơi quanh.',
    ph: 4,
    gia: 1880,
    mac: {
      mau: {
        ao: DEN_HUYEN,
        phu: KIM_SANG,
        dai: KIM_SANG,
        giay: ['#181524', '#38304a', '#c9963a', '#ffe896'],
      },
    },
  },
  ao_bang_phach: {
    n: 'Băng Phách Ngọc Cốt Y',
    o: 'ao',
    d: 'Vải trắng lam trong như băng ngọc, viền xanh lạnh, bông tuyết vương quanh.',
    ph: 3,
    gia: 980,
    mac: {
      mau: {
        ao: BANG_TRANG,
        phu: ['#265d8f', '#4ea0d4', '#8ce0ff', '#ebfbff'],
        dai: ['#265d8f', '#5eb8e8', '#cff6ff'],
        giay: BANG_TRANG,
      },
    },
  },
  ao_loi_dinh: {
    n: 'Lôi Đình Chiến Y',
    o: 'ao',
    d: 'Chiến bào tím than, viền điện tím trắng, tia sét nhỏ chạy quanh thân.',
    ph: 3,
    gia: 980,
    mac: {
      mau: {
        ao: ['#1b1336', '#3c2975', '#7658c9', '#d2c2ff'],
        phu: ['#4c3599', '#8e74f0', '#cbb8ff', '#ffffff'],
        dai: ['#5c42b8', '#a890ff', '#f0eaff'],
        giay: ['#1b1336', '#3c2975', '#7658c9', '#d2c2ff'],
      },
    },
  },
  ao_huyet_nguyet: {
    n: 'Huyết Nguyệt Ma Bào',
    o: 'ao',
    d: 'Ma bào đen đỏ sẫm, viền đỏ máu rực lên cùng khói đỏ quẩn quanh.',
    ph: 3,
    gia: 980,
    mac: {
      mau: {
        ao: ['#1c0910', '#4a121d', '#9e1c2c', '#e84852'],
        phu: ['#4a0b16', '#a81828', '#f03e4a', '#ffa49a'],
        dai: ['#6e121e', '#d6303c', '#ff988a'],
        giay: ['#1c0910', '#4a121d', '#9e1c2c', '#e84852'],
      },
    },
  },
  ao_tinh_ha: {
    n: 'Thái Hư Tinh Hà Bào',
    o: 'ao',
    d: 'Bào xanh đêm thẳm, sao sáng lấp lánh ngay trên vải, viền tím lam.',
    ph: 4,
    gia: 1680,
    mac: {
      mau: {
        ao: ['#0c1538', '#1d3178', '#4668c4', '#a8c6ff'],
        phu: ['#3a247a', '#7554c9', '#ba9aff', '#f0e6ff'],
        dai: ['#4e6ad8', '#9cb8ff', '#eef6ff'],
        giay: ['#0c1538', '#1d3178', '#4668c4', '#a8c6ff'],
      },
    },
  },
  ao_kim_o: {
    n: 'Kim Ô Diệu Nhật Bào',
    o: 'ao',
    d: 'Hoàng bào vàng rực như nắng đứng bóng, viền sáng ấm và hạt nắng lơ lửng.',
    ph: 3,
    gia: 980,
    mac: {
      mau: {
        ao: ['#7a380c', '#cf7416', '#ffb434', '#fff2a4'],
        phu: ['#962a14', '#e05a20', '#ff9838', '#ffe490'],
        dai: ['#7a2010', '#d85020', '#ffcf68'],
        giay: ['#7a380c', '#cf7416', '#ffb434', '#fff2a4'],
      },
    },
  },
  ao_bach_hoa: {
    n: 'Bách Hoa Nghê Thường',
    o: 'ao',
    d: 'Y phục hồng phấn pha tím nhẹ, cánh hoa rơi lất phất quanh vai.',
    ph: 2,
    gia: 560,
    mac: {
      mau: {
        ao: ['#6e2658', '#b85490', '#f09ac8', '#ffe6f2'],
        phu: ['#4c287a', '#8c5cc4', '#cca4f4', '#f4e6ff'],
        dai: ['#6a307a', '#b678dc', '#f6d4ff'],
        giay: ['#6e2658', '#b85490', '#f09ac8', '#ffe6f2'],
      },
    },
  },
  ao_thanh_loan: {
    n: 'Thanh Loan Vũ Y',
    o: 'ao',
    d: 'Sắc xanh ngọc thanh thoát, viền sáng dịu và lông vũ nhỏ bay theo bước.',
    ph: 2,
    gia: 560,
    mac: {
      mau: {
        ao: ['#0f4a48', '#228c80', '#58cfb8', '#c4fff0'],
        phu: ['#1c5a78', '#449ec4', '#8ce0f5', '#e6fbff'],
        dai: VANG,
        giay: ['#0f4a48', '#228c80', '#58cfb8', '#c4fff0'],
      },
    },
  },
  ao_u_minh: {
    n: 'U Minh Dạ Hành Y',
    o: 'ao',
    d: 'Áo đen ánh lục u trầm, viền ma hỏa xanh và đốm lân tinh lập lòe.',
    ph: 2,
    gia: 560,
    mac: {
      mau: {
        ao: ['#0d181a', '#1b3634', '#2f6658', '#74c8a2'],
        phu: ['#124432', '#289464', '#5ee09a', '#c8ffdc'],
        dai: ['#18523e', '#44c284', '#b4ffd0'],
        giay: ['#0d181a', '#1b3634', '#2f6658', '#74c8a2'],
      },
    },
  },
  // ===== Sau lưng mới (9 món) =====
  lung_phuong_hoang: {
    n: 'Phượng Hoàng Dực',
    o: 'lung',
    d: 'Đôi cánh lửa nhiều tầng lông cong dài, tàn lửa rụng sáng rực sau lưng.',
    ph: 4,
    gia: 2280,
  },
  lung_hac_long: {
    n: 'Hắc Long Dực',
    o: 'lung',
    d: 'Cánh màng rồng đen rộng lớn, xương sáng đỏ, vuốt cong sắc ở khớp.',
    ph: 3,
    gia: 1380,
  },
  lung_loi_dinh: {
    n: 'Lôi Đình Dực',
    o: 'lung',
    d: 'Khung cánh kết từ tia sét tím trắng, nhánh điện đổi dáng liên tục.',
    ph: 3,
    gia: 1380,
  },
  lung_van_kiem: {
    n: 'Vạn Kiếm Dực',
    o: 'lung',
    d: 'Mỗi chiếc lông là một thanh phi kiếm phát sáng, xòe rộng như quạt.',
    ph: 4,
    gia: 2280,
  },
  lung_hao_quang: {
    n: 'Hạo Quang Dực',
    o: 'lung',
    d: 'Ba đôi cánh ánh sáng trắng vàng trong suốt, vỗ nhẹ tỏa hào quang ấm.',
    ph: 3,
    gia: 1380,
  },
  lung_mong_diep: {
    n: 'Mộng Điệp Dực',
    o: 'lung',
    d: 'Cánh bướm tím lam khổng lồ, gân cánh bắt sáng, phấn sao rơi theo nhịp.',
    ph: 3,
    gia: 1180,
  },
  lung_cuu_vi: {
    n: 'Cửu Vĩ Linh Ảnh',
    o: 'lung',
    d: 'Chín đuôi cáo linh quang xòe cao quá đầu, uốn lượn sóng lệch nhịp.',
    ph: 4,
    gia: 2480,
  },
  lung_bang_tinh: {
    n: 'Băng Tinh Dực',
    o: 'lung',
    d: 'Cánh ghép từ mảnh pha lê băng góc cạnh, rìa tinh thể bắt sáng lạnh.',
    ph: 3,
    gia: 1180,
  },
  lung_ma_liem: {
    n: 'Huyết Ảnh Phi Phong',
    o: 'lung',
    d: 'Áo choàng đỏ đen dài, vạt bay theo hướng chạy, mép tan thành khói đỏ.',
    ph: 2,
    gia: 760,
  },
  // ===== Hào quang mới (8 món) =====
  hao_bat_quai: {
    n: 'Bát Quái Trận Đồ',
    o: 'hao',
    d: 'Trận đồ tám quẻ xoay ngược hai vòng dưới chân, Thái Cực ở chính giữa.',
    ph: 2,
    gia: 620,
  },
  hao_song_long: {
    n: 'Song Long Hộ Thể',
    o: 'hao',
    d: 'Hai rồng sáng vàng và lam quấn trọn quanh người, đủ đầu, sừng và râu.',
    ph: 4,
    gia: 2080,
  },
  hao_phap_luan: {
    n: 'Kim Quang Pháp Luân',
    o: 'hao',
    d: 'Vòng pháp luân vàng nhiều tầng sau vai, tia sáng quạt ra đều đặn.',
    ph: 3,
    gia: 1280,
  },
  hao_van_kiem: {
    n: 'Kiếm Luân Quy Nhất',
    o: 'hao',
    d: 'Mười hai thanh kiếm sáng xếp thành vòng lớn sau lưng, xoay chậm uy nghiêm.',
    ph: 3,
    gia: 1280,
  },
  hao_hong_lien: {
    n: 'Hồng Liên Nghiệp Hỏa',
    o: 'hao',
    d: 'Đóa sen lửa đỏ nở rực dưới chân, ngọn lửa liếm quanh từng lớp cánh.',
    ph: 4,
    gia: 1880,
  },
  hao_tinh_ha: {
    n: 'Tinh Hà Tuyền',
    o: 'hao',
    d: 'Dải thiên hà xoắn quanh chân và lưng, sao sáng chạy dọc theo vòng.',
    ph: 3,
    gia: 1280,
  },
  hao_loi_vong: {
    n: 'Lôi Võng Hoàn',
    o: 'hao',
    d: 'Vòng lưới điện xoay quanh chân, tia sét nhỏ đánh nối giữa các nút.',
    ph: 2,
    gia: 720,
  },
  hao_huyet_nguyet: {
    n: 'Huyết Nguyệt Lâm Không',
    o: 'hao',
    d: 'Vầng trăng máu lớn treo sau lưng, đàn dơi nhỏ bay ngang qua quầng đỏ.',
    ph: 3,
    gia: 1280,
  },
  // ===== Trên đầu mới (5 món) =====
  dau_long_quan: {
    n: 'Kim Long Quan',
    o: 'dau',
    d: 'Mão vàng hai sừng rồng cong vút, chính giữa khảm ngọc đỏ sáng rực.',
    ph: 3,
    gia: 860,
  },
  dau_phuong_tram: {
    n: 'Phượng Vũ Trâm',
    o: 'dau',
    d: 'Trâm phượng vàng chạm nổi, lông đuôi lửa dài rủ xuống cùng đốm sáng.',
    ph: 3,
    gia: 860,
  },
  dau_ho_nhi: {
    n: 'Linh Hồ Nhĩ',
    o: 'dau',
    d: 'Đôi tai cáo trắng mềm, lòng tai hồng phấn, thỉnh thoảng khẽ vẫy.',
    ph: 2,
    gia: 480,
  },
  dau_ma_giac: {
    n: 'Ma Tôn Giác',
    o: 'dau',
    d: 'Cặp sừng cong đen tuyền, dọc thân khắc rãnh đỏ phát sáng rực.',
    ph: 3,
    gia: 860,
  },
  dau_bang_quan: {
    n: 'Băng Tinh Miện',
    o: 'dau',
    d: 'Vương miện kết từ năm mũi tinh thể băng, tỏa ánh lạnh lấp lánh.',
    ph: 2,
    gia: 480,
  },
  // ===== Vết chân mới (5 món) =====
  buoc_kim_lien: {
    n: 'Bộ Bộ Sinh Liên',
    o: 'buoc',
    d: 'Sen vàng nở dưới từng bước chân rồi tan thành hạt sáng bay lên.',
    ph: 3,
    gia: 780,
  },
  buoc_loi_an: {
    n: 'Lôi Ấn',
    o: 'buoc',
    d: 'Dấu ấn điện tím in xuống đất, tia sét nhỏ bò lan ra xung quanh.',
    ph: 2,
    gia: 460,
  },
  buoc_bang_hoa: {
    n: 'Băng Hoa',
    o: 'buoc',
    d: 'Hoa băng sáu cánh nứt tỏa trên mặt đất, để lại sương lạnh phát sáng.',
    ph: 2,
    gia: 460,
  },
  buoc_hoa_an: {
    n: 'Hỏa Ấn',
    o: 'buoc',
    d: 'Dấu ấn hỏa diễm bùng cháy dưới gót giày rồi tàn thành đốm đỏ.',
    ph: 2,
    gia: 460,
  },
  buoc_tinh_tran: {
    n: 'Tinh Trần',
    o: 'buoc',
    d: 'Dải bụi sao tím lam kéo dài sau gót, lấp lánh như bước trên ngân hà.',
    ph: 3,
    gia: 780,
  },
};

/** Viền sáng và đốm bay của y phục bậc 2 trở lên (cả mới và cũ) */
export const NT_AO_FX: Record<string, NtAoFx> = {
  ao_mac_van: { vien: ['#e0aa42', '#fff0a6'] },
  ao_tan_duong: { vien: ['#f07634', '#ffd884'] },
  ao_hong_nhan: { vien: ['#f2483c', '#ffdc86'] },
  ao_truc_anh: { vien: ['#76d860', '#e0ffb8'] },
  ao_diep_vu: { vien: ['#9870ff', '#6ee4ff'], dom: 'sao' },
  ao_phuong_hoang: { vien: ['#ff4e1c', '#ffd858'], dom: 'lua' },
  ao_long_de: { vien: ['#f5be3e', '#fff4b4'], dom: 'vay' },
  ao_bang_phach: { vien: ['#6ce4ff', '#e8fcff'], dom: 'tuyet' },
  ao_loi_dinh: { vien: ['#a068ff', '#efe6ff'], dom: 'set' },
  ao_huyet_nguyet: { vien: ['#ff2840', '#ff8e72'], dom: 'khoi' },
  ao_tinh_ha: { vien: ['#6296ff', '#d6a4ff'], dom: 'sao', vaiSao: true },
  ao_kim_o: { vien: ['#ffac28', '#fff498'], dom: 'nang' },
  ao_bach_hoa: { vien: ['#ff94c8', '#d2a2ff'], dom: 'hoa' },
  ao_thanh_loan: { vien: ['#54e4c0', '#b8fff0'], dom: 'long' },
  ao_u_minh: { vien: ['#42dc86', '#a8ffcf'], dom: 'lan' },
};

/** Ánh sáng động soi xuống nền đất ban đêm: [màu, cường độ, bán kính đơn vị] */
export const NT_SANG: Record<string, readonly [string, number, number]> = {
  ao_phuong_hoang: ['#ff7a36', 0.55, 62],
  ao_long_de: ['#ffd968', 0.5, 60],
  ao_bang_phach: ['#7ce6ff', 0.45, 58],
  ao_loi_dinh: ['#b482ff', 0.48, 58],
  ao_huyet_nguyet: ['#ff3b4c', 0.48, 58],
  ao_tinh_ha: ['#789eff', 0.52, 62],
  ao_kim_o: ['#ffc448', 0.5, 60],
  ao_diep_vu: ['#a082ff', 0.35, 52],
  lung_phuong_hoang: ['#ff6e28', 0.85, 78],
  lung_hac_long: ['#ff383c', 0.65, 68],
  lung_loi_dinh: ['#b884ff', 0.78, 74],
  lung_van_kiem: ['#8ce8ff', 0.8, 76],
  lung_hao_quang: ['#ffe89e', 0.85, 78],
  lung_mong_diep: ['#9288ff', 0.68, 70],
  lung_cuu_vi: ['#ffc2d8', 0.82, 76],
  lung_bang_tinh: ['#7cecff', 0.72, 70],
  lung_ma_liem: ['#e83044', 0.45, 58],
  lung_canh_hac: ['#d4f4ff', 0.55, 64],
  lung_canh_diep: ['#78dcff', 0.65, 68],
  lung_den_long: ['#ffb45a', 0.85, 72],
  hao_bat_quai: ['#ffe084', 0.55, 66],
  hao_song_long: ['#ffd464', 0.9, 82],
  hao_phap_luan: ['#ffcf58', 0.82, 76],
  hao_van_kiem: ['#92e8ff', 0.78, 74],
  hao_hong_lien: ['#ff5424', 0.88, 80],
  hao_tinh_ha: ['#8aa4ff', 0.75, 74],
  hao_loi_vong: ['#b47cff', 0.68, 68],
  hao_huyet_nguyet: ['#ff3244', 0.78, 76],
  hao_kiem_anh: ['#bfe4ff', 0.55, 64],
  hao_dai_sen: ['#ffd98a', 0.65, 68],
  hao_tuyet_vu: ['#9eeeff', 0.55, 64],
  hao_lua_xanh: ['#5fd0ff', 0.72, 68],
  hao_vong_sao: ['#c9b2ff', 0.6, 66],
  hao_trang_long: ['#e6dcff', 0.8, 74],
  dau_long_quan: ['#ffd862', 0.35, 46],
  dau_phuong_tram: ['#ff7c34', 0.38, 48],
  dau_ma_giac: ['#ff3444', 0.36, 46],
  dau_bang_quan: ['#8aeaff', 0.34, 46],
};

/** Bảy trọn bộ: mặc đủ các món trong bộ thì thêm cột sáng nhạt theo màu bộ và lóe một lần lúc vừa mặc đủ */
export const NT_BO: readonly NtBoDef[] = [
  {
    id: 'niet_ban',
    n: 'Niết Bàn',
    d: 'Hỏa phượng tái sinh, cột lửa vàng đỏ bốc sáng quanh thân.',
    mon: ['ao_phuong_hoang', 'lung_phuong_hoang', 'dau_phuong_tram', 'hao_hong_lien', 'buoc_hoa_an'],
    mau: ['#ff5820', '#ffe278'],
  },
  {
    id: 'de_quan',
    n: 'Đế Quân',
    d: 'Long khí uy nghiêm, cột ánh sáng kim lam dâng lên theo bước.',
    mon: ['ao_long_de', 'dau_long_quan', 'hao_song_long', 'buoc_kim_lien'],
    mau: ['#ffd454', '#70daff'],
  },
  {
    id: 'bang_phach',
    n: 'Băng Phách',
    d: 'Hàn ngọc thanh khiết, cột sáng băng lam trong trẻo nâng quanh người.',
    mon: ['ao_bang_phach', 'lung_bang_tinh', 'dau_bang_quan', 'buoc_bang_hoa'],
    mau: ['#74e6ff', '#e8fcff'],
  },
  {
    id: 'loi_dinh',
    n: 'Lôi Đình',
    d: 'Lôi uy cuồn cuộn, cột điện quang tím trắng chớp nhẹ quanh thân.',
    mon: ['ao_loi_dinh', 'lung_loi_dinh', 'hao_loi_vong', 'buoc_loi_an'],
    mau: ['#ad70ff', '#efe6ff'],
  },
  {
    id: 'huyet_nguyet',
    n: 'Huyết Nguyệt',
    d: 'Trăng máu phủ bóng, cột ma quang đỏ thẫm dâng lên sau lưng.',
    mon: ['ao_huyet_nguyet', 'lung_hac_long', 'dau_ma_giac', 'hao_huyet_nguyet'],
    mau: ['#ff2840', '#ff9476'],
  },
  {
    id: 'tinh_ha',
    n: 'Tinh Hà',
    d: 'Ngân hà hội tụ, cột tinh quang tím lam lấp lánh nối lên trời.',
    mon: ['ao_tinh_ha', 'lung_mong_diep', 'hao_tinh_ha', 'buoc_tinh_tran'],
    mau: ['#6e98ff', '#dab4ff'],
  },
  {
    id: 'kiem_tien',
    n: 'Kiếm Tiên',
    d: 'Vạn kiếm quy tông, cột kiếm quang thanh bạch vút cao sau vai.',
    mon: ['ao_nguyet_bach', 'lung_van_kiem', 'hao_van_kiem'],
    mau: ['#94ecff', '#fff4c8'],
  },
];
