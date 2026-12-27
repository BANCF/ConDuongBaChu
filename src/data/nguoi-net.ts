// Thân nhân vật, cánh và binh khí vẽ tay nét cao (T66, docs/72): cỡ khung, tâm xoay, màu nhuộm. Chỉ dữ liệu.
import type { BodyId, WeaponId } from '../types';

/** Khung thân trong hinh/nguoi/<dáng>.webp: 6 cột (đứng, bước trái, bước phải, vung, niệm chú, ngồi thiền chỉ có hàng đầu) x 3 hàng (trước, ngang, sau). Trùng cong-cu/hinh/dong_nguoi.py, dong_ngoi.py */
export const NGUOI = { w: 176, h: 184, x: 88, y: 172, cao: 150, cot: 6, hang: 3 };
/** Ngồi thì đầu và vai thấp hơn lúc đứng bấy nhiêu điểm ảnh của cảnh */
export const NGOI_THAP = 10;
/** Người đứng cao bấy nhiêu điểm ảnh của cảnh */
export const NGUOI_CAO = 50;

export const DANG = { dung: 0, trai: 1, phai: 2, vung: 3, niem: 4, ngoi: 5 } as const;

/** Khung cũ (0 tới 13) ứng với dáng nào */
export const DANG_CU = [0, 1, 0, 2, 0, 4, 3, 3, 0, 0, 4, 4, 0, 0];

export interface NguoiDef {
  /** màu gốc của dáng, dải từ tối tới sáng: tóc, áo, viền áo */
  toc: string[];
  ao: string[];
  vien: string[];
}
/** Màu da có sẵn trong tranh, để tô ô "màu gốc" lúc tạo nhân vật */
export const DA_TRANH = '#f8d3b4';
/** Dáng nào đã có tranh; dáng chưa có thì vẽ bằng tấm ghép cũ */
export const NGUOI_NET: Partial<Record<BodyId, NguoiDef>> = {
  hiep_khach: {
    toc: ['#15152a', '#4a4c68', '#9aa2bc', '#e4e7f0'],
    ao: ['#14162c', '#465a86', '#9fb6d6', '#e6eff8'],
    vien: ['#2a1608', '#8a5a20', '#e0aa4a', '#fff0b8'],
  },
  // tóc đen ánh lam, váy băng, viền bạc
  tuyet_nu: {
    toc: ['#0c1024', '#2a3560', '#5f79b8', '#b8d4f4'],
    ao: ['#1a2c50', '#5a8cc4', '#b4dcf4', '#f4fcff'],
    vien: ['#26385c', '#6f94c0', '#c4dcf0', '#ffffff'],
  },
  // cà sa vàng nghệ, chuỗi hạt gỗ đỏ
  vo_tang: {
    toc: ['#15152a', '#4a4c68', '#9aa2bc', '#e4e7f0'],
    ao: ['#3a1a08', '#a85a14', '#f0a030', '#ffe49a'],
    vien: ['#2c0808', '#7c1e14', '#c84a2c', '#ffb088'],
  },
};

/** Ô cánh trong hinh/canh.webp: lưới 3x3, cạnh 208, vẽ bên phải; y: hàng điểm ảnh của gốc cánh */
export const CANH_O = 208;
/** Cánh cao bấy nhiêu điểm ảnh của cảnh khi xòe hết */
export const CANH_CAO = 50;
export interface CanhDef {
  i: number;
  y: number;
  /** màu ánh sáng và hạt rơi; loai: tên hạt của lớp nét cao */
  c: string;
  el?: string;
  /** phát sáng mạnh cỡ nào, 0 tới 1 */
  sang: number;
}
export const CANH: Record<string, CanhDef> = {
  phuong: { i: 0, y: 136, c: '#ff8a3a', el: 'hoa', sang: 0.5 },
  hac_long: { i: 1, y: 126, c: '#8a5cff', sang: 0.16 },
  hao_quang: { i: 2, y: 134, c: '#ffe6a0', el: 'kim', sang: 0.3 },
  bang: { i: 3, y: 119, c: '#8fe6ff', el: 'bang', sang: 0.34 },
  loi: { i: 4, y: 111, c: '#a8c4ff', el: 'loi', sang: 0.55 },
  van_kiem: { i: 5, y: 116, c: '#ffd070', el: 'kim', sang: 0.36 },
  hoa_diep: { i: 6, y: 112, c: '#ffb0d0', el: 'moc', sang: 0.2 },
  co_quan: { i: 7, y: 126, c: '#7fe0b8', sang: 0.16 },
  tinh_ha: { i: 8, y: 124, c: '#9a86ff', sang: 0.42 },
};
/** Món đeo lưng nào mang cánh nào */
export const CANH_NT: Record<string, string> = {
  lung_phuong_hoang: 'phuong',
  lung_hac_long: 'hac_long',
  lung_hao_quang: 'hao_quang',
  lung_canh_hac: 'hao_quang',
  lung_bang_tinh: 'bang',
  lung_canh_diep: 'hoa_diep',
  lung_loi_dinh: 'loi',
  lung_van_kiem: 'van_kiem',
  lung_mong_diep: 'tinh_ha',
};

export interface CamDef {
  /** chỗ tay cầm trong ô 96 điểm của vat.webp, 0 tới 1 */
  x: number;
  y: number;
  /** dài từ ô ra cảnh: 1 là ô 96 điểm hiện thành 32 điểm ảnh */
  s: number;
  /** góc của mũi trong hình, độ, theo chiều kim đồng hồ từ bên phải */
  goc: number;
}
/** Cách cầm từng loại vũ khí. Hình trong vat.webp vẽ chéo, mũi ở góc trên bên phải; cung bắn về góc trên bên trái */
export const CAM: Partial<Record<WeaponId, CamDef>> = {
  kiem: { x: 0.2, y: 0.8, s: 1, goc: -45 },
  dao: { x: 0.2, y: 0.8, s: 1.04, goc: -45 },
  thuong: { x: 0.4, y: 0.6, s: 1.45, goc: -45 },
  truong: { x: 0.42, y: 0.58, s: 1.2, goc: -45 },
  cung: { x: 0.42, y: 0.42, s: 1.08, goc: -135 },
  quyen: { x: 0.5, y: 0.5, s: 0.42, goc: -45 },
};
