// Kinh mạch đồ (T81, docs/89): 36 đại huyệt trên ba mạch, tỉ lệ xung huyệt, và 36 thiên phú chia chín nhánh. Chỉ dữ liệu.
import type { PathId } from '../types';
import type { ArtStat } from './cong-phap';

/** Mỗi tầng mạch thông một huyệt; huyệt thứ mười là đại huyệt, thông được thì có một khiếu để học thiên phú */
export const HUYET_MOI_KINH = 10;

export interface KinhMachDef {
  /** tên đường kinh hiện trên đồ hình */
  n: string;
  c: string;
  /** mười hai đại huyệt từ dưới lên, kèm chỗ trên hình người (khung 300 x 340) */
  dai: [string, number, number][];
  /** đường kinh có hai bên người thì vẽ thêm bên đối xứng */
  doi?: 1;
}

export const KINH_MACH: Record<PathId, KinhMachDef> = {
  linh: {
    n: 'Nhâm mạch',
    c: '#ffd36a',
    dai: [
      ['Hội Âm', 150, 272],
      ['Khúc Cốt', 150, 257],
      ['Trung Cực', 150, 242],
      ['Quan Nguyên', 150, 227],
      ['Khí Hải', 150, 212],
      ['Thần Khuyết', 150, 197],
      ['Trung Quản', 150, 180],
      ['Cưu Vĩ', 150, 163],
      ['Đản Trung', 150, 146],
      ['Thiên Đột', 150, 124],
      ['Liêm Tuyền', 150, 107],
      ['Thừa Tương', 150, 91],
    ],
  },
  the: {
    n: 'Đốc mạch',
    c: '#ff6a5a',
    dai: [
      ['Trường Cường', 126, 274],
      ['Yêu Du', 114, 256],
      ['Mệnh Môn', 109, 236],
      ['Trung Khu', 108, 215],
      ['Chí Dương', 109, 194],
      ['Linh Đài', 111, 173],
      ['Thần Đạo', 114, 152],
      ['Đại Chùy', 124, 128],
      ['Phong Phủ', 122, 100],
      ['Bách Hội', 134, 46],
      ['Thần Đình', 150, 57],
      ['Nhân Trung', 150, 79],
    ],
  },
  hon: {
    n: 'Xung mạch',
    c: '#b08cff',
    doi: 1,
    dai: [
      ['Dũng Tuyền', 186, 296],
      ['Thái Khê', 214, 300],
      ['Tam Âm Giao', 243, 293],
      ['Túc Tam Lý', 262, 276],
      ['Huyết Hải', 241, 262],
      ['Khí Xung', 206, 254],
      ['Hợp Cốc', 233, 240],
      ['Nội Quan', 226, 217],
      ['Khúc Trì', 214, 188],
      ['Kiên Tỉnh', 192, 137],
      ['Phong Trì', 172, 99],
      ['Thái Dương', 171, 70],
    ],
  },
};

/** Xung đại huyệt: tỉ lệ gốc theo thứ tự đại huyệt, mỗi lần hỏng cộng dồn thêm; hỏng thì mất nguyên liệu và một phần sinh lực */
export const XUNG = {
  tiLe: [1, 0.85, 0.75, 0.65, 0.58, 0.5, 0.45, 0.4, 0.35, 0.3, 0.25, 0.2],
  them: 0.1,
  mau: 0.2,
};

/** Tẩy khiếu một mạch: linh thạch Hạ phẩm, nhân đôi mỗi đại cảnh giới */
export const TAY_KHIEU = 200;

export type NhanhId = 'hai' | 'liet' | 'hop' | 'kim' | 'huyet' | 'chan' | 'sat' | 'phong' | 'nhiep';

export const NHANH: Record<NhanhId, { n: string; m: PathId; d: string }> = {
  hai: { n: 'Linh Hải', m: 'linh', d: 'Linh lực dồi dào, ra chiêu không ngớt' },
  liet: { n: 'Liệt Khí', m: 'linh', d: 'Dồn kình vào từng chiêu' },
  hop: { n: 'Hợp Linh', m: 'linh', d: 'Mạnh lên quanh chiêu cuối' },
  kim: { n: 'Kim Thân', m: 'the', d: 'Đỡ đòn, nguy thì có khiên' },
  huyet: { n: 'Huyết Hải', m: 'the', d: 'Hồi máu, càng nguy càng dữ' },
  chan: { n: 'Hậu Thổ', m: 'the', d: 'Bị đánh thì đánh trả' },
  sat: { n: 'Sát Ý', m: 'hon', d: 'Kết liễu kẻ sắp gục' },
  phong: { n: 'Truy Phong', m: 'hon', d: 'Lướt né rồi phản kích' },
  nhiep: { n: 'Nhiếp Hồn', m: 'hon', d: 'Bạo kích ghim chân, nổ ấn' },
};
export const NHANH_IDS = Object.keys(NHANH) as NhanhId[];

export interface ThienPhuDef {
  n: string;
  nh: NhanhId;
  /** bậc trong nhánh, 1 tới 4; phải học bậc dưới trước */
  b: 1 | 2 | 3 | 4;
  ic: string;
  /** câu tả; {v} là số phần trăm của v */
  d: string;
  /** cộng thẳng vào chỉ số như công pháp */
  st?: Partial<Record<ArtStat, number>>;
  /** số của luật riêng, xem core/kinh-mach-luc.ts */
  v?: number;
}

export const THIEN_PHU = {
  hai1: { n: 'Dẫn Khí Quy Nguyên', nh: 'hai', b: 1, ic: 'k/chung_hai', d: 'Hồi linh lực nhanh thêm 12%.', st: { mp: 0.12 } },
  hai2: { n: 'Thu Phát Tự Tại', nh: 'hai', b: 2, ic: 'k/swap', d: 'Giảm hồi chiêu 3%.', st: { cd: 0.03 } },
  hai3: { n: 'Nạp Linh', nh: 'hai', b: 3, ic: 'i/nap_gioi_chau', d: 'Hạ một con yêu thú thì hồi {v} linh lực.', v: 0.03 },
  hai4: {
    n: 'Linh Hải Vô Nhai',
    nh: 'hai',
    b: 4,
    ic: 'i/tran_hai_chau',
    d: 'Linh lực còn trên 60% thì mọi đòn mạnh thêm {v}.',
    v: 0.12,
  },
  liet1: { n: 'Kình Lực', nh: 'liet', b: 1, ic: 'k/quyen_the', d: 'Sát thương chiêu thêm 4%.', st: { skill: 0.04 } },
  liet2: { n: 'Khai Sơn', nh: 'liet', b: 2, ic: 'k/khai_thien', d: 'Đánh kẻ còn trên 70% sinh lực mạnh thêm {v}.', v: 0.07 },
  liet3: { n: 'Cương Khí', nh: 'liet', b: 3, ic: 'k/dao_cuong', d: 'Công thêm 5%.', st: { atk: 0.05 } },
  liet4: {
    n: 'Cửu Trọng Kình',
    nh: 'liet',
    b: 4,
    ic: 'k/quyen_ap',
    d: 'Cứ chiêu thứ tư thì dồn kình: 1,2 giây sau đó mọi đòn mạnh thêm {v}.',
    v: 0.4,
  },
  hop1: { n: 'Liên Kình', nh: 'hop', b: 1, ic: 'k/atk_kiem', d: 'Sát thương đòn thường thêm 5%.', st: { combo: 0.05 } },
  hop2: {
    n: 'Tụ Thế',
    nh: 'hop',
    b: 2,
    ic: 'k/thuong_tru',
    d: 'Tung chiêu cuối xong, 6 giây sau đó mọi đòn mạnh thêm {v}.',
    v: 0.09,
  },
  hop3: {
    n: 'Thông Linh',
    nh: 'hop',
    b: 3,
    ic: 'i/thap_ngoc',
    d: 'Công thêm 3%, hồi linh lực nhanh thêm 8%.',
    st: { atk: 0.03, mp: 0.08 },
  },
  hop4: {
    n: 'Tứ Linh Truy Nguyệt',
    nh: 'hop',
    b: 4,
    ic: 'k/truong_tutuong',
    d: 'Tung chiêu cuối thì bốn linh quang bay ra tìm địch, mỗi viên gây {v} công.',
    v: 0.55,
  },
  kim1: { n: 'Đồng Bì', nh: 'kim', b: 1, ic: 'i/ao_giap', d: 'Thủ thêm 6%.', st: { df: 0.06 } },
  kim2: {
    n: 'Thiết Cốt',
    nh: 'kim',
    b: 2,
    ic: 'i/kim_cuong_dien',
    d: 'Dưới nửa sinh lực thì mỗi đòn trúng người nhẹ đi {v}.',
    v: 0.08,
  },
  kim3: { n: 'Long Tượng', nh: 'kim', b: 3, ic: 'k/don_ho', d: 'Sinh lực thêm 5%.', st: { max: 0.05 } },
  kim4: {
    n: 'Kim Thân Bất Hoại',
    nh: 'kim',
    b: 4,
    ic: 'i/thai_cuc_y',
    d: 'Tụt dưới 30% sinh lực thì có khiên bằng {v} sinh lực trong 6 giây. Nghỉ 40 giây.',
    v: 0.22,
  },
  huyet1: { n: 'Sinh Cơ', nh: 'huyet', b: 1, ic: 'i/ngoc_huyet', d: 'Sinh lực thêm 5%.', st: { max: 0.05 } },
  huyet2: { n: 'Dưỡng Huyết', nh: 'huyet', b: 2, ic: 'k/pot', d: 'Hạ một con yêu thú thì hồi {v} sinh lực.', v: 0.02 },
  huyet3: { n: 'Phệ Huyết', nh: 'huyet', b: 3, ic: 'k/dao_hh', d: 'Hút sinh lực thêm 0,6%.', st: { ls: 0.006 } },
  huyet4: {
    n: 'Tử Chiến',
    nh: 'huyet',
    b: 4,
    ic: 'i/huyet_giao_kich',
    d: 'Dưới 35% sinh lực thì mọi đòn mạnh thêm {v}.',
    v: 0.18,
  },
  chan1: { n: 'Bàn Thạch', nh: 'chan', b: 1, ic: 'k/quyen_son', d: 'Thủ thêm 4%, công thêm 2%.', st: { df: 0.04, atk: 0.02 } },
  chan2: {
    n: 'Hồi Kình',
    nh: 'chan',
    b: 2,
    ic: 'k/yt_phan',
    d: 'Trúng đòn thì đánh trả kẻ gần nhất, gây {v} công. Nghỉ 1 giây.',
    v: 0.4,
  },
  chan3: { n: 'Nộ Khí', nh: 'chan', b: 3, ic: 'k/don_quy', d: 'Trúng đòn thì 3 giây sau đó mọi đòn mạnh thêm {v}.', v: 0.08 },
  chan4: {
    n: 'Địa Chấn',
    nh: 'chan',
    b: 4,
    ic: 'k/yt_dia',
    d: 'Cứ bốn lần trúng đòn thì giậm đất: gây {v} công quanh người và làm chậm.',
    v: 1.3,
  },
  sat1: { n: 'Minh Mục', nh: 'sat', b: 1, ic: 'i/mat_vo', d: 'Bạo kích thêm 3%.', st: { crit: 0.03 } },
  sat2: { n: 'Đoạt Mệnh', nh: 'sat', b: 2, ic: 'k/thuong_k', d: 'Đánh kẻ còn dưới 30% sinh lực mạnh thêm {v}.', v: 0.1 },
  sat3: { n: 'Phá Quân', nh: 'sat', b: 3, ic: 'k/thuong_nhat', d: 'Xuyên giáp thêm 5%.', st: { pen: 0.05 } },
  sat4: {
    n: 'Truy Sát',
    nh: 'sat',
    b: 4,
    ic: 'k/cung_vong',
    d: 'Hạ một con thì 4 giây sau đó chạy nhanh thêm 12% và mọi đòn mạnh thêm {v}.',
    v: 0.1,
  },
  phong1: { n: 'Khinh Thân', nh: 'phong', b: 1, ic: 'i/giay_van', d: 'Tốc chạy thêm 3%.', st: { spd: 0.03 } },
  phong2: { n: 'Thừa Phong', nh: 'phong', b: 2, ic: 'k/dash', d: 'Lướt xong, 2 giây sau đó mọi đòn mạnh thêm {v}.', v: 0.09 },
  phong3: { n: 'Lưu Vân', nh: 'phong', b: 3, ic: 'k/truong_khu', d: 'Giảm hồi chiêu 3%.', st: { cd: 0.03 } },
  phong4: {
    n: 'Ảnh Bạo',
    nh: 'phong',
    b: 4,
    ic: 'k/tam_anh',
    d: 'Lướt để lại bóng, nửa giây sau bóng nổ gây {v} công. Nghỉ 3 giây.',
    v: 0.9,
  },
  nhiep1: { n: 'Thấu Hồn', nh: 'nhiep', b: 1, ic: 'k/dao_hon', d: 'Xuyên giáp thêm 4%.', st: { pen: 0.04 } },
  nhiep2: { n: 'Hàn Hồn', nh: 'nhiep', b: 2, ic: 'k/quyen_bang', d: 'Bạo kích thì kẻ trúng đòn đi chậm {v} giây.', v: 1.2 },
  nhiep3: { n: 'Áp Chế', nh: 'nhiep', b: 3, ic: 'k/quyen_hon', d: 'Đánh kẻ đang bị chậm mạnh thêm {v}.', v: 0.07 },
  nhiep4: {
    n: 'Hồn Ấn',
    nh: 'nhiep',
    b: 4,
    ic: 'i/tran_ma_dinh',
    d: 'Bạo kích ba lần lên một con thì hồn ấn nổ, gây {v} công.',
    v: 1.4,
  },
} satisfies Record<string, ThienPhuDef>;

export type ThienPhuId = keyof typeof THIEN_PHU;
export const THIEN_PHU_IDS = Object.keys(THIEN_PHU) as ThienPhuId[];

/** Phần kinh mạch trong tiến trình: thiên phú đã học, số lần xung hỏng đang dồn của mỗi mạch */
export interface SoKinhMach {
  tp: ThienPhuId[];
  xit: Record<PathId, number>;
}
