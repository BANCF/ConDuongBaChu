// Công pháp, phẩm cấp, thuần thục vũ khí và cảnh giới vũ kỹ (T29, docs/35). Chỉ dữ liệu.
import type { ElementId } from '../types';

/** Dòng hiệu quả của công pháp */
export type ArtStat =
  'atk' | 'max' | 'df' | 'crit' | 'pen' | 'cd' | 'ls' | 'mp' | 'spd' | 'exp' | 'thien' | 'skill' | 'combo' | 'el';

/** Tên dòng, và số hiện dạng phần trăm hay không */
export const ART_STAT_NAME: Record<ArtStat, string> = {
  atk: 'Công',
  max: 'Sinh lực',
  df: 'Thủ',
  crit: 'Bạo kích',
  pen: 'Xuyên giáp',
  cd: 'Giảm hồi chiêu',
  ls: 'Hút sinh lực',
  mp: 'Hồi linh lực',
  spd: 'Tốc chạy',
  exp: 'Tu vi từ quái',
  thien: 'Tốc độ thiền',
  skill: 'Sát thương chiêu',
  combo: 'Sát thương đòn thường',
  el: 'Sát thương hệ',
};

/** Tiểu phẩm Hoàng cấp: tên, tầng tối đa, tu vi mỗi tầng (nhân số tầng đang có), màu chữ */
export const ART_GRADES = [
  { n: 'Hoàng cấp sơ phẩm', max: 3, need: 150, c: '#d8d8d0' },
  { n: 'Hoàng cấp trung phẩm', max: 5, need: 200, c: '#8fdc7a' },
  { n: 'Hoàng cấp thượng phẩm', max: 7, need: 260, c: '#7fb8ff' },
  { n: 'Hoàng cấp cực phẩm', max: 9, need: 330, c: '#c79bff' },
] as const;

export interface ArtDef {
  n: string;
  /** chỉ số trong ART_GRADES */
  g: 0 | 1 | 2 | 3;
  el: ElementId | null;
  /** giá trị tầng 1 ở ô chủ tu; phần trăm ghi dạng 0,06 */
  fx: Partial<Record<ArtStat, number>>;
  /** một câu kể công pháp */
  d: string;
  /** chỗ lấy, hiện khi chưa có */
  src: string;
  /** chỉ rơi từ trùm này (mã quái), không rơi ngẫu nhiên */
  boss?: string;
  /** chỉ rơi trong rương bí cảnh này, rất hiếm */
  chest?: string;
}

export const ARTS: Record<string, ArtDef> = {
  dan_khi: {
    n: 'Dẫn Khí Quyết',
    g: 0,
    el: null,
    fx: { exp: 0.06, mp: 0.08 },
    d: 'Pháp môn nhập đạo, dẫn linh khí trời đất chảy theo kinh mạch.',
    src: 'Nhận kèm vũ khí đầu tiên',
  },
  thiet_cot: {
    n: 'Thiết Cốt Luyện Thân Pháp',
    g: 0,
    el: 'tho',
    fx: { df: 0.06, max: 0.04 },
    d: 'Lấy khí đất tôi xương, thân cứng như đá núi.',
    src: 'Tinh anh, rương bí cảnh',
  },
  phong_anh: {
    n: 'Phong Ảnh Bộ Kinh',
    g: 0,
    el: 'phong',
    fx: { spd: 0.04, combo: 0.04 },
    d: 'Bước theo gió, thân như bóng, đòn ra trước khi địch kịp thấy.',
    src: 'Tinh anh, rương bí cảnh',
  },
  thanh_moc: {
    n: 'Thanh Mộc Trường Xuân Công',
    g: 1,
    el: 'moc',
    fx: { max: 0.06, ls: 0.004 },
    d: 'Sinh cơ như cây xuân, bị thương rồi tự liền.',
    src: 'Tinh anh, rương bí cảnh',
  },
  thuy_nguyet: {
    n: 'Thủy Nguyệt Tĩnh Tâm Quyết',
    g: 1,
    el: 'thuy',
    fx: { thien: 0.12, mp: 0.1 },
    d: 'Tâm lặng như trăng dưới nước, ngồi thiền hút linh khí nhanh hơn.',
    src: 'Tinh anh, rương bí cảnh',
  },
  canh_kim: {
    n: 'Canh Kim Phá Giáp Kinh',
    g: 1,
    el: 'kim',
    fx: { pen: 0.04, el: 0.06 },
    d: 'Luyện khí Canh Kim vào mũi đòn, giáp dày cũng thủng.',
    src: 'Tinh anh, rương bí cảnh',
  },
  xich_diem: {
    n: 'Xích Diễm Luyện Tâm Kinh',
    g: 1,
    el: 'hoa',
    fx: { atk: 0.03, el: 0.06 },
    d: 'Đốt tạp niệm bằng lửa đỏ trong tâm, đòn hệ Hỏa thêm nóng.',
    src: 'Tinh anh, rương bí cảnh',
  },
  loi_am: {
    n: 'Lôi Âm Chấn Hồn Quyết',
    g: 1,
    el: 'loi',
    fx: { crit: 0.02, el: 0.06 },
    d: 'Mỗi đòn mang tiếng sấm ngầm, chấn động hồn phách kẻ địch.',
    src: 'Tinh anh, rương bí cảnh',
  },
  huyen_bang: {
    n: 'Huyền Băng Hộ Thể Quyết',
    g: 2,
    el: 'bang',
    fx: { df: 0.05, el: 0.06, max: 0.03 },
    d: 'Ngưng hàn khí thành lớp giáp mỏng, chép từ vách đá trong Băng Tinh Quật.',
    src: 'Hạ Băng Tinh Thủ Vệ trong Băng Tinh Quật',
    boss: 'thu_ve',
  },
  bach_ho: {
    n: 'Bạch Hổ Sát Phạt Quyết',
    g: 2,
    el: 'kim',
    fx: { atk: 0.04, combo: 0.05 },
    d: 'Sát khí của Bạch Hổ Hàn Uyên còn đọng lại, đòn tay nặng như vuốt hổ.',
    src: 'Hạ Bạch Hổ ở Hàn Uyên Nhai',
    boss: 'bach_ho',
  },
  kiem_y: {
    n: 'Tuyết Vực Kiếm Ý Kinh',
    g: 2,
    el: null,
    fx: { skill: 0.05, cd: 0.02 },
    d: 'Kiếm ý của những kiếm khách nằm dưới tuyết, ai cầm binh khí gì cũng lĩnh hội được.',
    src: 'Hạ Kiếm Hồn cổ trong Tuyết Vực Kiếm Trủng',
    boss: 'kiem_hon_co',
  },
  u_minh: {
    n: 'U Minh Nhiếp Hồn Thuật',
    g: 3,
    el: null,
    fx: { crit: 0.02, pen: 0.03, skill: 0.03 },
    d: 'Bí thuật nhìn thấu chỗ yếu của hồn phách, chỉ còn vài bản chép tay.',
    src: 'Rương Tuyết Vực Kiếm Trủng, rất hiếm',
    chest: 'bc_kiem_trung',
  },
};

/** Công pháp nhận kèm vũ khí đầu tiên */
export const STARTER_ART = 'dan_khi';

/** Mỗi tầng cộng thêm phần này của số tầng 1 */
export const ART_TIER_STEP = 0.25;
/** Ô phụ tu chỉ còn phần này */
export const ART_SIDE_SHARE = 0.4;
/** Chủ tu hợp linh căn thì mạnh thêm */
export const ART_ROOT_BONUS = 0.25;
/** Tu vi vào công pháp: chủ tu, phụ tu; hợp linh căn thì nhanh thêm */
export const ART_TRAIN = { chu: 1, phu: 0.5, root: 0.2 };
/** Ô phụ tu mở ở kỳ nào của Luyện Khí: [bậc, kỳ] */
export const ART_SIDE_OPEN: [number, number][] = [
  [1, 2],
  [1, 4],
];
/** Tỉ lệ rơi bí kíp */
export const ART_DROP = { tinhAnh: 0.03, chest: 0.35, bossAgain: 0.3, chestRare: 0.08 };

/** Thuần thục vũ khí: tên tầng, điểm cộng dồn cần; tầng 5, 6 thêm sát thương đòn thường và trọng kích */
export const MASTERY_TIERS = [
  { n: 'Sơ học', need: 0, bonus: 0 },
  { n: 'Nhập môn', need: 30, bonus: 0 },
  { n: 'Tiểu thành', need: 90, bonus: 0 },
  { n: 'Đại thành', need: 200, bonus: 0 },
  { n: 'Viên mãn', need: 420, bonus: 0.06 },
  { n: 'Hóa cảnh', need: 800, bonus: 0.12 },
];
/** Bản lưu cũ đã có vũ khí thì được bấy nhiêu điểm (đủ chiêu Hợp) */
export const MASTERY_OLD_SAVE = 200;

/** Cảnh giới vũ kỹ: số lần dùng cộng dồn, sát thương thêm, nhân hồi chiêu, nhân linh lực */
export const SKILL_RANKS = [
  { n: 'Nhập môn', need: 0, dmg: 0, cd: 1, mp: 1 },
  { n: 'Tiểu thành', need: 25, dmg: 0.06, cd: 0.95, mp: 0.9 },
  { n: 'Đại thành', need: 80, dmg: 0.12, cd: 0.9, mp: 0.85 },
  { n: 'Viên mãn', need: 200, dmg: 0.2, cd: 0.85, mp: 0.8 },
];
/** Có quái trong tầm này lúc ra chiêu thì chiêu mới được tính một lần dùng */
export const SKILL_XP_RANGE = 200;
/** Chiêu xuất thân mở ở [bậc, kỳ] */
export const ORIGIN_SKILL_OPEN: [number, number] = [1, 2];
