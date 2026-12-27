// Trang bị (T31, docs/37): ô mặc, món gốc, dòng phụ, nội tại, tỉ lệ rơi, bảng giá lò rèn. Chỉ dữ liệu.
import type { ArtStat } from './cong-phap';
import type { ElementId, WeaponId } from '../types';
import type { DangId } from './dang-binh';
import type { KhuonMoi } from './khuon-moi';
import { PASSIVES_BO } from './do-bo';
import { PASSIVES_DI } from './di-vat';
import { GEAR_KY, PASSIVES_KY, type KyDoi } from './ky-tran';
import { GEAR_DANG, PASSIVES_DANG } from './trang-bi-dang';
import { GEAR_DANG_B, PASSIVES_DANG_B } from './trang-bi-dang-b';
import { GEAR_DIA, PASSIVES_DIA } from './trang-bi-dia';
import { GEAR_HUYEN, PASSIVES_HUYEN } from './trang-bi-huyen';
import { GEAR_LINH, PASSIVES_LINH } from './trang-bi-linh';
import { GEAR_THIEN, PASSIVES_THIEN } from './trang-bi-thien';
import { GEAR_THEM, PASSIVES_THEM } from './trang-bi-them';
import { GEAR_TRAN } from './tran-phai';

export type GearSlot = 'wp' | 'wp2' | 'mu' | 'ao' | 'giay' | 'gang' | 'dai' | 'ngoc' | 'phapBao';
export type GearKind = 'vuKhi' | 'mu' | 'ao' | 'giay' | 'gang' | 'dai' | 'ngoc' | 'phapBao';
/** Dòng chỉ số của đồ: như công pháp nhưng không có dòng "sát thương hệ", hệ đi theo tương hợp */
export type GearStat = Exclude<ArtStat, 'el' | 'thien'> | 'thien';

/** [ô, tên, loại đồ nhận, hình mờ khi trống] */
export const GEAR_SLOTS: { id: GearSlot; n: string; kind: GearKind; ic: string }[] = [
  { id: 'wp', n: 'Vũ khí', kind: 'vuKhi', ic: 'i/sword' },
  { id: 'wp2', n: 'Vũ khí phụ', kind: 'vuKhi', ic: 'i/staff' },
  { id: 'gang', n: 'Hộ oản', kind: 'gang', ic: 'i/bracer2' },
  { id: 'phapBao', n: 'Pháp bảo', kind: 'phapBao', ic: 'i/pagoda' },
  { id: 'mu', n: 'Mũ', kind: 'mu', ic: 'i/non' },
  { id: 'ao', n: 'Áo', kind: 'ao', ic: 'i/ao_to' },
  { id: 'dai', n: 'Đai', kind: 'dai', ic: 'i/dai_thu' },
  { id: 'giay', n: 'Giày', kind: 'giay', ic: 'i/boot' },
  { id: 'ngoc', n: 'Ngọc bội', kind: 'ngoc', ic: 'i/jade' },
];

export const GEAR_KIND_NAME: Record<GearKind, string> = {
  vuKhi: 'Vũ khí',
  mu: 'Mũ',
  ao: 'Áo',
  giay: 'Giày',
  gang: 'Hộ oản',
  dai: 'Đai',
  ngoc: 'Ngọc bội',
  phapBao: 'Pháp bảo',
};

/** Nhóm pháp bảo theo truyện */
export const PHAP_BAO_NHOM = {
  kienTruc: 'Kiến trúc',
  truVat: 'Trữ vật',
  matNa: 'Mặt nạ',
  nhanHinh: 'Nhãn hình',
  tuLuyen: 'Hỗ trợ tu luyện',
  dacBiet: 'Đặc biệt',
} as const;

/** 17 khuôn nội tại của trang bị từ Địa cấp trở lên (T56, docs/63 mục 2) */
export type KhuonLoai =
  | 'roi'
  | 'xich'
  | 'vung'
  | 'song'
  | 'lao'
  | 'bay'
  | 'quay'
  | 'no'
  | 'hut'
  | 'khien'
  | 'giam'
  | 'hoi'
  | 'linh'
  | 'tang'
  | 'nhanh'
  | 'an'
  | 'neu';

export type KhuonNeu = 'xa' | 'gan' | 'dayMau' | 'yeuMau' | 'minhYeu' | 'trum' | 'dot';

export interface KhuonTrangThai {
  choang?: number;
  cham?: number;
  dot?: number;
  day?: number;
}

export interface KhuonNoiTai {
  k: KhuonLoai;
  he: ElementId;
  n?: number;
  r?: number;
  l?: number;
  cho?: number;
  goc?: number;
  h?: string;
  neu?: KhuonNeu;
  tt?: KhuonTrangThai;
}

/** Nhịp thứ hai của nội tại kỳ trân: chạy sau nhịp đầu `cho` giây, độ lớn riêng (docs/85) */
export interface PhuNoiTai {
  v: number;
  cho?: number;
  khuon: KhuonNoiTai & { k: Exclude<KhuonLoai, 'neu'> };
}

/** Nội tại: lúc nào chạy, số liệu, giây nghỉ. Câu mô tả có {v} là phần trăm đã tính cả tương hợp, {w} là của nhịp thứ hai. */
export type PassiveWhen = 'bao' | 'ha' | 'biDanh' | 'luot' | 'chieu' | 'hop' | 'satThuong' | 'neDung' | 'doiVuKhi';
export interface PassiveDef {
  n: string;
  when: PassiveWhen;
  v: number;
  cd: number;
  d: string;
  khuon?: KhuonNoiTai;
  phu?: PhuNoiTai;
  moi?: KhuonMoi;
}
export type PassiveCapDef = PassiveDef & { khuon: KhuonNoiTai };

export const PASSIVES: Record<string, PassiveDef> = {
  suong_ngan: { n: 'Sương Ngân', when: 'bao', v: 0.35, cd: 1, d: 'Bạo kích nổ sương quanh mục tiêu, gây {v} công và làm chậm.' },
  dan_loi: { n: 'Dẫn Lôi', when: 'bao', v: 0.45, cd: 1, d: 'Bạo kích gọi tia sét đánh sang quái gần nhất, gây {v} công.' },
  liet_hoa: { n: 'Liệt Hỏa', when: 'bao', v: 0.4, cd: 1, d: 'Bạo kích đốt mục tiêu 4 giây và gây thêm {v} công.' },
  hap_huyet: { n: 'Hấp Huyết', when: 'ha', v: 0.02, cd: 0, d: 'Hạ một yêu thú thì hồi {v} sinh lực.' },
  tu_khi: { n: 'Tụ Khí', when: 'ha', v: 0.05, cd: 0, d: 'Hạ một yêu thú thì hồi {v} linh lực.' },
  sat_y: { n: 'Sát Ý', when: 'ha', v: 0.04, cd: 0, d: 'Hạ yêu thú thì sát thương tăng {v} trong 5 giây, chồng tối đa 3 lần.' },
  ho_the: { n: 'Hộ Thể', when: 'biDanh', v: 0.08, cd: 8, d: 'Bị đánh thì khoác khiên bằng {v} sinh lực. Nghỉ 8 giây.' },
  phan_chan: {
    n: 'Phản Chấn',
    when: 'biDanh',
    v: 0.8,
    cd: 4,
    d: 'Bị đánh thì chấn văng quái quanh người, gây {v} công. Nghỉ 4 giây.',
  },
  phong_hanh: { n: 'Phong Hành', when: 'luot', v: 0.35, cd: 3, d: 'Lướt xong chạy nhanh thêm {v} trong 2 giây. Nghỉ 3 giây.' },
  tan_anh: { n: 'Tàn Ảnh', when: 'luot', v: 0.18, cd: 0, d: 'Lướt xong 2 giây, sát thương gây ra tăng {v}.' },
  hoi_nguyen: { n: 'Hồi Nguyên', when: 'hop', v: 0.15, cd: 0, d: 'Tung chiêu hợp thì hồi lại {v} linh lực.' },
  tran_hon: { n: 'Trấn Hồn', when: 'hop', v: 0.1, cd: 0, d: 'Tung chiêu hợp thì khoác khiên bằng {v} sinh lực.' },
  khai_phong: {
    n: 'Khai Phong',
    when: 'satThuong',
    v: 0.1,
    cd: 0,
    d: 'Đánh quái còn trên 70% sinh lực thì sát thương tăng {v}.',
  },
  truy_menh: { n: 'Truy Mệnh', when: 'satThuong', v: 0.12, cd: 0, d: 'Đánh quái còn dưới 30% sinh lực thì sát thương tăng {v}.' },
  ...PASSIVES_HUYEN,
  ...PASSIVES_DIA,
  ...PASSIVES_THIEN,
  ...PASSIVES_LINH,
  ...PASSIVES_DANG,
  ...PASSIVES_DANG_B,
  ...PASSIVES_KY,
  ...PASSIVES_DI,
  ...PASSIVES_BO,
  ...PASSIVES_THEM,
};
export type PassiveId = keyof typeof PASSIVES & string;

export interface GearDef {
  n: string;
  k: GearKind;
  w?: WeaponId;
  /** dạng binh khí riêng (T87): chuỗi đòn thường, trọng kích và hình cầm riêng */
  dang?: DangId;
  /** nhóm pháp bảo */
  nhom?: keyof typeof PHAP_BAO_NHOM;
  /** cấp của món gốc, chỉ số trong CAP */
  cap: number;
  ic: string;
  /** chỉ số chính ở Cực phẩm, chưa cường hóa */
  main: [GearStat, number];
  /** nội tại thức tỉnh từ Thượng phẩm */
  p: PassiveId;
  /** hệ hợp sẵn của món, chỉ để gợi ý khi khai tương hợp */
  el: ElementId;
  d: string;
  /** mã bộ hình khi mặc lên người. Hình nhân vật đổi theo đồ sẽ đọc trường này (T13, docs/29) */
  look: string;
  /** món thợ rèn tặng lúc đầu, không rơi ngẫu nhiên */
  dau?: boolean;
  /** binh khí trấn phái của nơi này: không rơi, không bán, không rèn ra (T47) */
  mon?: string;
  /** kỳ trân thuộc đôi nào: chỉ có ở Vòng quay, không rơi, không bán, không rèn ra (T56 đợt 3) */
  ky?: KyDoi;
}

/** Chỉ số chính ở Cực phẩm theo loại đồ */
const WP: [GearStat, number] = ['atk', 0.1];

export const GEAR: Record<string, GearDef> = {
  // món đầu tiên của sáu vũ khí, trùng tên trong data/weapons.ts
  kiem_dau: {
    n: 'Thái Hư Lưu Quang Kiếm',
    k: 'vuKhi',
    w: 'kiem',
    cap: 0,
    ic: 'i/sword',
    main: WP,
    p: 'khai_phong',
    el: 'kim',
    look: 'kiem_thep',
    dau: true,
    d: 'Thạch Đại Ngưu rèn suốt ba đêm tuyết, lưỡi còn ấm khi trao tay.',
  },
  dao_dau: {
    n: 'Đoạn Nhạc Huyền Sát Đao',
    k: 'vuKhi',
    w: 'dao',
    cap: 0,
    ic: 'i/dao',
    main: WP,
    p: 'khai_phong',
    el: 'tho',
    look: 'dao_thep',
    dau: true,
    d: 'Sống đao dày hai ngón tay, chém đá không mẻ.',
  },
  thuong_dau: {
    n: 'Phá Quân Kinh Hồng Thương',
    k: 'vuKhi',
    w: 'thuong',
    cap: 0,
    ic: 'i/spear',
    main: WP,
    p: 'khai_phong',
    el: 'phong',
    look: 'thuong_thep',
    dau: true,
    d: 'Cán gỗ tùng Hàn Vụ Lâm, mũi thép tôi nước suối băng.',
  },
  quyen_dau: {
    n: 'Huyền Nhạc Trấn Ma Thủ',
    k: 'vuKhi',
    w: 'quyen',
    cap: 0,
    ic: 'i/bracer',
    main: WP,
    p: 'khai_phong',
    el: 'tho',
    look: 'quyen_thep',
    dau: true,
    d: 'Bao tay sắt lót da sói, đấm vỡ băng mà tay không tê.',
  },
  cung_dau: {
    n: 'Trục Nguyệt Xuyên Tiêu Cung',
    k: 'vuKhi',
    w: 'cung',
    cap: 0,
    ic: 'i/bow',
    main: WP,
    p: 'khai_phong',
    el: 'phong',
    look: 'cung_go',
    dau: true,
    d: 'Dây cung bện từ gân Tuyết Viên, kéo căng nghe tiếng gió.',
  },
  truong_dau: {
    n: 'Cửu Khúc Linh Khu Trượng',
    k: 'vuKhi',
    w: 'truong',
    cap: 0,
    ic: 'i/staff',
    main: WP,
    p: 'khai_phong',
    el: 'moc',
    look: 'truong_go',
    dau: true,
    d: 'Rễ cổ thụ chín khúc, đầu trượng khảm một mẩu linh thạch.',
  },

  suong_hoa_kiem: {
    n: 'Sương Hoa Kiếm',
    k: 'vuKhi',
    w: 'kiem',
    cap: 0,
    ic: 'i/sword3',
    main: WP,
    p: 'suong_ngan',
    el: 'bang',
    look: 'kiem_suong',
    d: 'Lưỡi kiếm ngâm trong suối băng đủ chín mùa đông.',
  },
  loi_van_kiem: {
    n: 'Lôi Văn Cổ Kiếm',
    k: 'vuKhi',
    w: 'kiem',
    cap: 0,
    ic: 'i/sword2',
    main: WP,
    p: 'dan_loi',
    el: 'loi',
    look: 'kiem_loi',
    d: 'Vân sét trên thân kiếm chỉ sáng khi gặp đúng chủ.',
  },
  han_nha_dao: {
    n: 'Hàn Nha Đao',
    k: 'vuKhi',
    w: 'dao',
    cap: 0,
    ic: 'i/dao3',
    main: WP,
    p: 'suong_ngan',
    el: 'bang',
    look: 'dao_han',
    d: 'Mài từ răng nanh yêu thú chết cóng trong động băng.',
  },
  huyet_van_dao: {
    n: 'Huyết Văn Đao',
    k: 'vuKhi',
    w: 'dao',
    cap: 0,
    ic: 'i/dao2',
    main: WP,
    p: 'hap_huyet',
    el: 'hoa',
    look: 'dao_huyet',
    d: 'Đường vân đỏ trên lưỡi đao đậm dần sau mỗi trận.',
  },
  tuyet_linh_thuong: {
    n: 'Tuyết Lĩnh Thương',
    k: 'vuKhi',
    w: 'thuong',
    cap: 0,
    ic: 'i/spear2',
    main: WP,
    p: 'suong_ngan',
    el: 'bang',
    look: 'thuong_tuyet',
    d: 'Mũi thương trắng như đỉnh núi, đâm qua để lại vệt sương.',
  },
  pha_van_thuong: {
    n: 'Phá Vân Thương',
    k: 'vuKhi',
    w: 'thuong',
    cap: 0,
    ic: 'i/spear3',
    main: WP,
    p: 'truy_menh',
    el: 'kim',
    look: 'thuong_van',
    d: 'Người xưa bảo ném lên trời là thủng một lỗ mây.',
  },
  thiet_son_quyen: {
    n: 'Thiết Sơn Quyền Sáo',
    k: 'vuKhi',
    w: 'quyen',
    cap: 0,
    ic: 'i/claw',
    main: WP,
    p: 'phan_chan',
    el: 'tho',
    look: 'quyen_son',
    d: 'Nặng như đeo hai hòn núi nhỏ, đeo quen rồi thì đất cũng rung.',
  },
  liet_diem_quyen: {
    n: 'Liệt Diễm Quyền Sáo',
    k: 'vuKhi',
    w: 'quyen',
    cap: 0,
    ic: 'i/claw2',
    main: WP,
    p: 'liet_hoa',
    el: 'hoa',
    look: 'quyen_diem',
    d: 'Lót lông Xích Hồ, nắm tay lại là thấy nóng.',
  },
  nguyet_suong_cung: {
    n: 'Nguyệt Sương Cung',
    k: 'vuKhi',
    w: 'cung',
    cap: 0,
    ic: 'i/bow2',
    main: WP,
    p: 'suong_ngan',
    el: 'bang',
    look: 'cung_nguyet',
    d: 'Cong như trăng non, đêm rằm dây cung tự đọng sương.',
  },
  truy_phong_cung: {
    n: 'Truy Phong Cung',
    k: 'vuKhi',
    w: 'cung',
    cap: 0,
    ic: 'i/bow3',
    main: WP,
    p: 'truy_menh',
    el: 'phong',
    look: 'cung_phong',
    d: 'Tên rời dây rồi mới nghe gió.',
  },
  thanh_ngoc_truong: {
    n: 'Thanh Ngọc Trượng',
    k: 'vuKhi',
    w: 'truong',
    cap: 0,
    ic: 'i/staff2',
    main: WP,
    p: 'tu_khi',
    el: 'moc',
    look: 'truong_ngoc',
    d: 'Ngọc xanh ở đầu trượng thở theo nhịp người cầm.',
  },
  han_tinh_truong: {
    n: 'Hàn Tinh Trượng',
    k: 'vuKhi',
    w: 'truong',
    cap: 0,
    ic: 'i/staff3',
    main: WP,
    p: 'dan_loi',
    el: 'loi',
    look: 'truong_tinh',
    d: 'Khảm mảnh sao rơi nhặt ở Băng Nguyên.',
  },

  tuyet_an_non: {
    n: 'Tuyết Ẩn Đấu Lạp',
    k: 'mu',
    cap: 0,
    ic: 'i/non',
    main: ['max', 0.08],
    p: 'tan_anh',
    el: 'phong',
    look: 'non_la',
    d: 'Nón tre của người đi tuần, vành thấp che gió tuyết.',
  },
  huyen_vu_quan: {
    n: 'Huyền Vũ Quan',
    k: 'mu',
    cap: 0,
    ic: 'i/quan',
    main: ['max', 0.08],
    p: 'ho_the',
    el: 'thuy',
    look: 'quan_dong',
    d: 'Mũ đồng đúc hình mai rùa, đội vào thấy vững dạ.',
  },
  han_to_bao: {
    n: 'Hàn Tơ Trường Bào',
    k: 'ao',
    cap: 0,
    ic: 'i/ao_to',
    main: ['df', 0.2],
    p: 'tu_khi',
    el: 'bang',
    look: 'ao_to',
    d: 'Dệt bằng tơ tằm băng, mỏng nhẹ mà gió không lọt.',
  },
  lang_bi_giap: {
    n: 'Lang Bì Giáp Y',
    k: 'ao',
    cap: 0,
    ic: 'i/ao_giap',
    main: ['df', 0.2],
    p: 'phan_chan',
    el: 'tho',
    look: 'ao_giap',
    d: 'Da sói tuyết may ba lớp, vai đính miếng đồng.',
  },
  dap_tuyet_ngoa: {
    n: 'Đạp Tuyết Ngoa',
    k: 'giay',
    cap: 0,
    ic: 'i/boot',
    main: ['spd', 0.04],
    p: 'phong_hanh',
    el: 'bang',
    look: 'giay_tuyet',
    d: 'Đi trên tuyết mới rơi mà không để lại dấu chân.',
  },
  truy_phong_ngoa: {
    n: 'Truy Phong Ngoa',
    k: 'giay',
    cap: 0,
    ic: 'i/boot2',
    main: ['spd', 0.04],
    p: 'tan_anh',
    el: 'phong',
    look: 'giay_phong',
    d: 'Đế lót lông chim ưng, bước một thành hai.',
  },
  huyen_thiet_oan: {
    n: 'Huyền Thiết Hộ Oản',
    k: 'gang',
    cap: 0,
    ic: 'i/bracer2',
    main: ['combo', 0.08],
    p: 'ho_the',
    el: 'kim',
    look: 'oan_thiet',
    d: 'Thép đen bọc cổ tay, đỡ được cả lưỡi đao.',
  },
  ho_van_oan: {
    n: 'Hổ Văn Hộ Oản',
    k: 'gang',
    cap: 0,
    ic: 'i/bracer3',
    main: ['combo', 0.08],
    p: 'sat_y',
    el: 'kim',
    look: 'oan_ho',
    d: 'Vằn hổ khắc tay, người khắc từng thấy Bạch Hổ thật.',
  },
  thu_van_dai: {
    n: 'Thú Văn Yêu Đái',
    k: 'dai',
    cap: 0,
    ic: 'i/dai_thu',
    main: ['max', 0.06],
    p: 'hap_huyet',
    el: 'moc',
    look: 'dai_thu',
    d: 'Đai da khóa đồng hình đầu thú, thắt vào thấy khỏe lưng.',
  },
  ngan_ho_dai: {
    n: 'Ngân Hồ Yêu Đái',
    k: 'dai',
    cap: 0,
    ic: 'i/dai_ho',
    main: ['max', 0.06],
    p: 'phong_hanh',
    el: 'phong',
    look: 'dai_ho',
    d: 'Viền lông cáo bạc, chạy nhanh thì đuôi đai bay theo.',
  },
  tinh_tam_ngoc: {
    n: 'Tĩnh Tâm Ngọc Bội',
    k: 'ngoc',
    cap: 0,
    ic: 'i/jade',
    main: ['mp', 0.15],
    p: 'hoi_nguyen',
    el: 'thuy',
    look: 'ngoc_tinh',
    d: 'Nắm trong tay thì nghe được hơi thở của mình.',
  },
  han_ngoc_boi: {
    n: 'Hàn Ngọc Bội',
    k: 'ngoc',
    cap: 0,
    ic: 'i/jade2',
    main: ['mp', 0.15],
    p: 'tran_hon',
    el: 'bang',
    look: 'ngoc_han',
    d: 'Ngọc lạnh từ đáy Hàn Uyên, đeo lâu thì thấy ấm.',
  },

  tran_yeu_thap: {
    n: 'Trấn Yêu Tháp',
    k: 'phapBao',
    nhom: 'kienTruc',
    cap: 0,
    ic: 'i/pagoda',
    main: ['df', 0.1],
    p: 'phan_chan',
    el: 'tho',
    look: 'thap',
    d: 'Bảo tháp thu nhỏ bằng lòng bàn tay, tầng dưới còn khóa một tiếng gầm.',
  },
  tui_can_khon: {
    n: 'Túi Càn Khôn',
    k: 'phapBao',
    nhom: 'truVat',
    cap: 0,
    ic: 'i/gourd',
    main: ['exp', 0.05],
    p: 'tu_khi',
    el: 'thuy',
    look: 'tui',
    d: 'Bên ngoài một gang, bên trong một gian phòng.',
  },
  tu_la_dien: {
    n: 'Tu La Diện',
    k: 'phapBao',
    nhom: 'matNa',
    cap: 0,
    ic: 'i/mask',
    main: ['crit', 0.02],
    p: 'sat_y',
    el: 'hoa',
    look: 'mat_na',
    d: 'Đeo lên thì không ai đọc được mặt, kể cả chính mình.',
  },
  u_minh_nhan: {
    n: 'U Minh Nhãn',
    k: 'phapBao',
    nhom: 'nhanHinh',
    cap: 0,
    ic: 'i/trophies4',
    main: ['pen', 0.04],
    p: 'truy_menh',
    el: 'loi',
    look: 'nhan',
    d: 'Con mắt nhìn thấy chỗ yếu, nhắm lại vẫn thấy.',
  },
  tu_linh_dang: {
    n: 'Tụ Linh Đăng',
    k: 'phapBao',
    nhom: 'tuLuyen',
    cap: 0,
    ic: 'i/lotuslamp',
    main: ['thien', 0.12],
    p: 'hoi_nguyen',
    el: 'moc',
    look: 'dang',
    d: 'Đèn sen thắp bằng linh khí, ngồi cạnh thì tâm dễ lặng.',
  },
  tran_hon_linh: {
    n: 'Trấn Hồn Linh',
    k: 'phapBao',
    nhom: 'dacBiet',
    cap: 0,
    ic: 'i/bell',
    main: ['skill', 0.04],
    p: 'tran_hon',
    el: 'kim',
    look: 'linh',
    d: 'Rung một tiếng, hồn yêu thú đứng lại nghe.',
  },
  ...GEAR_HUYEN,
  ...GEAR_DIA,
  ...GEAR_THIEN,
  ...GEAR_LINH,
  ...GEAR_DANG,
  ...GEAR_DANG_B,
  ...GEAR_TRAN,
  ...GEAR_KY,
  ...GEAR_THEM,
};

/** Dòng phụ: giá trị ở Cực phẩm, trọng số chọn; không trùng chỉ số chính của món */
export const AFFIX: { s: GearStat; v: number; w: number }[] = [
  { s: 'atk', v: 0.02, w: 3 },
  { s: 'max', v: 0.025, w: 3 },
  { s: 'df', v: 0.05, w: 3 },
  { s: 'crit', v: 0.01, w: 2 },
  { s: 'pen', v: 0.02, w: 2 },
  { s: 'cd', v: 0.01, w: 2 },
  { s: 'ls', v: 0.002, w: 1 },
  { s: 'mp', v: 0.05, w: 2 },
  { s: 'spd', v: 0.015, w: 1 },
  { s: 'skill', v: 0.02, w: 2 },
  { s: 'combo', v: 0.025, w: 2 },
  { s: 'exp', v: 0.02, w: 1 },
];
/** Dòng phụ gieo ngẫu nhiên trong khoảng này của giá trị chuẩn */
export const AFFIX_ROLL: [number, number] = [0.75, 1.1];

/** Tương hợp: sát thương thêm cho đòn đúng hệ ở Cực phẩm, và nội tại mạnh thêm chừng này */
export const HOP_EL = 0.06;
export const HOP_PASSIVE = 1.3;

/** Rơi ra phẩm nào: Sơ, Trung, Thượng, Cực. Trùm và rương gieo bằng bảng sau */
export const GRADE_RATE = [0.6, 0.28, 0.1, 0.02];
export const GRADE_RATE_BOSS = [0.3, 0.42, 0.22, 0.06];
/** Tỉ lệ rơi trang bị, số món của trùm và rương. Linh thạch và giá nằm ở data/gia.ts */
export const GEAR_DROP = {
  thuong: 0.03,
  tinhAnh: 0.28,
  trum: [2, 3] as [number, number],
  ruong: [1, 2] as [number, number],
};

/** Nguyên liệu rèn */
export const YEU_COT_DROP = { thuong: 0.1, tinhAnh: 1, trum: 4 };
export const TINH_THACH_DROP = { thuong: 0, tinhAnh: 0.3, trum: 1 };
/** Tinh thạch rơi ra hợp linh căn của mình với tỉ lệ này, còn lại theo hệ của vùng */
export const TINH_THACH_ROOT = 0.6;
export const YEU_COT = {
  n: 'Yêu cốt',
  ic: 'i/yeu_cot',
  c: '#e6dcc2',
  d: 'Xương yêu thú còn đọng linh khí. Thợ rèn cần để cường hóa trang bị.',
};
export const TINH_THACH = {
  n: 'Tinh thạch',
  ic: 'i/crystal',
  d: 'Đá kết tinh linh khí một hệ. Mang tới lò rèn để khai tương hợp cho trang bị.',
};

/** Hộ Khí Phù (T82): bật khi cường hóa từ +6 trở đi để giữ đồ và bậc nếu xịt; chỉ mất lá phù khi xịt */
export const HO_KHI_PHU = {
  n: 'Hộ Khí Phù',
  ic: 'i/charm',
  c: '#ffd670',
  giaNgoc: 40,
  trumRate: 0.08,
  d: 'Bùa hộ khí của thợ rèn. Bật khi cường hóa từ +6 trở đi: nếu xịt sẽ giữ nguyên đồ và bậc, chỉ mất lá phù cùng yêu cốt và linh thạch. Rơi từ trùm thường (8%), Thú Vương (chắc chắn 1 lá) hoặc đổi 40 Duyên Ngọc tại lò rèn.',
} as const;

/** Túi trang bị chứa bấy nhiêu món; đầy thì món mới tự thành yêu cốt */
export const GEAR_BAG_CAP = 60;
/** Ô vũ khí phụ mở ở kỳ thứ mấy của Luyện Khí (T34) */
export const WP2_STAGE = 3;

/** Lò rèn (T31, T82). Linh thạch cho mỗi việc tính theo giá món, ở GIA_REN trong data/gia.ts */
export const REN = {
  /** cường hóa tối đa +15; cong là tỉ lệ cộng dồn vào chỉ số chính ở từng bậc 1..15 */
  max: 15,
  cong: [0.08, 0.16, 0.24, 0.32, 0.4, 0.47, 0.54, 0.61, 0.68, 0.75, 0.84, 0.93, 1.02, 1.11, 1.2] as readonly number[],
  /** tỉ lệ thành công (%) khi đập lên bậc 1..15 */
  tiLe: [100, 100, 100, 100, 100, 90, 80, 70, 60, 50, 40, 32, 25, 20, 15] as readonly number[],
  /** số yêu cốt mỗi lần đập lên bậc 1..15 */
  cot: [2, 3, 5, 8, 12, 15, 18, 22, 26, 30, 35, 40, 46, 52, 60] as readonly number[],
  /** mốc phân vùng: tới +5 an toàn, +6 và +7 xịt tụt bậc, từ +8 xịt vỡ đồ (bản mệnh rơi về +7) */
  anToan: 5,
  tutBac: 7,
  /** món từ bậc này trở lên không tự chọn vào phân giải hoặc tinh luyện hàng loạt */
  khoaNhanh: 10,
  /** khai tương hợp: tinh thạch cùng hệ; cần từ Trung phẩm */
  hop: { tinhThach: 3, pham: 1 },
  /** tinh luyện: số món cùng phẩm gộp thành một món phẩm trên */
  luyen: { n: 5 },
  /** phân giải ra yêu cốt theo phẩm */
  phanGiai: [1, 3, 8, 20],
};

/** Bốn mức hào quang cường hóa trên vũ khí đang cầm và viền ô đồ (T82): +7, +10, +13, +15 */
export const REN_HAO = [
  { bac: 1, min: 7, ten: 'Lam quang', c: '#8fd8ff', c2: '#d8f4ff' },
  { bac: 2, min: 10, ten: 'Tử quang', c: '#c884ff', c2: '#f0d4ff' },
  { bac: 3, min: 13, ten: 'Kim quang', c: '#ffd458', c2: '#fff3b8' },
  { bac: 4, min: 15, ten: 'Xích kim', c: '#ff6a2b', c2: '#ffd966' },
] as const;

/** Phẩm của vũ kỹ theo loại chiêu */
export const VU_KY_PHAM = { k: 0, noi: 1, xt: 1, h: 2 };
/** Chiêu trái đại đạo chỉ còn chừng này sát thương */
export const TRAI_DAO_MUL = 0.8;
/** Tầng thuần thục để dùng chiêu trái đạo */
export const TRAI_DAO_TIER = 3;
/** Vũ kỹ từ sách theo phẩm Sơ, Trung, Thượng, Cực: cần tầng thuần thục nào mới dùng được (T33) */
export const SACH_TIER = [1, 2, 3, 4, 4, 5, 5, 6, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
/** Sách mỗi cấp phải tới đại cảnh giới nào mới chép được: khớp bậc thấp nhất của cấp trong TU_VI_CAN (T36, T56, T85) */
export const SACH_REALM = [1, 2, 3, 4, 6] as const;
