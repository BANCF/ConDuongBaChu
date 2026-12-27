// Vũ khí bản mệnh (T10, docs/43): một vũ khí nhận chủ rồi lớn lên cùng người, độ kiếp cùng người. Chỉ dữ liệu.

/** Chín trọng linh tính */
export const TRONG = ['Nhất', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Lục', 'Thất', 'Bát', 'Cửu'] as const;

export const BM = {
  /** nhận chủ được từ Trúc Cơ */
  realm: 2,
  /** vũ khí nhận thêm bằng chừng này phần tu vi chủ kiếm khi hạ yêu thú, không trừ của chủ */
  share: 0.2,
  /** tu vi cần có để tới từng trọng; chơi hết Trúc Cơ thì tới Lục trọng, Cửu trọng ở giữa Kim Đan */
  need: [0, 80, 220, 450, 800, 1300, 2000, 3200, 5000],
  /** mỗi trọng thêm chừng này lực công cho chủ khi đang cầm */
  atk: 0.008,
  /** đổi bản mệnh sang món khác thì món mới nhận lại chừng này phần */
  doi: 0.5,
  yeuCot: 15,
} as const;

/** Khí linh ra đòn: từ trọng nào, mấy phần công, giây nghỉ, tầm quanh người */
export const KHI_LINH = { trong: 3, v: 1.2, every: 5, r: 130, bay: 0.34, cuu: { trong: 9, every: 4, n: 2 } } as const;
/** Khí linh hộ chủ: sinh lực tụt dưới hp thì khoác khiên bằng v sinh lực trong t giây */
export const HO_CHU = { trong: 7, hp: 0.3, v: 0.15, every: 40, t: 5 } as const;
/** Tới các trọng này thì vũ khí lên một phẩm, cao nhất là Cực phẩm */
export const THANG_PHAM: readonly number[] = [5, 9];

/** Các mốc hiện trong lò rèn: [trọng, tên, câu nói rõ] */
export const MOC: [number, string, string][] = [
  [1, 'Đồng tâm', 'Mỗi trọng thêm 0,8% lực công khi đang cầm.'],
  [3, 'Khí linh tỉnh giấc', 'Cứ 5 giây khí linh lao vào quái gần nhất, gây 120% công theo hệ của vũ khí.'],
  [5, 'Thăng phẩm', 'Vũ khí lên một phẩm, thêm dòng phụ của phẩm mới.'],
  [7, 'Khí linh hộ chủ', 'Sinh lực tụt dưới 30% thì khoác khiên bằng 15% sinh lực. Nghỉ 40 giây.'],
  [9, 'Nhân khí hợp nhất', 'Lên thêm một phẩm, khí linh đánh hai quái và chỉ nghỉ 4 giây.'],
];
