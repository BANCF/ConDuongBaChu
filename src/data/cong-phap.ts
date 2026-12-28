// Công pháp, phẩm cấp, thuần thục vũ khí và cảnh giới vũ kỹ (T29, docs/35). Chỉ dữ liệu.
import type { DangId, ElementId, RegionId } from '../types';
import { ARTS_BO } from './bo';
import { CAO_ARTS } from './cong-phap-cao';
import { MON_ARTS } from './cong-phap-mon';
import { TAN_ARTS } from './cong-phap-tan';
import { TAN_ARTS_B } from './cong-phap-tan-b';
import { TAN_ARTS_C } from './cong-phap-tan-c';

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

/** Tiểu phẩm từ Hoàng cấp hạ phẩm lên: tên, tầng tối đa, tu vi mỗi tầng (nhân số tầng đang có), màu chữ */
export const ART_GRADES = [
  { n: 'Hoàng cấp hạ phẩm', max: 3, need: 150, c: '#d8d8d0' },
  { n: 'Hoàng cấp trung phẩm', max: 5, need: 200, c: '#8fdc7a' },
  { n: 'Hoàng cấp thượng phẩm', max: 7, need: 260, c: '#7fb8ff' },
  { n: 'Hoàng cấp cực phẩm', max: 9, need: 330, c: '#c79bff' },
  { n: 'Huyền cấp hạ phẩm', max: 5, need: 460, c: '#d8d8d0' },
  { n: 'Huyền cấp trung phẩm', max: 7, need: 600, c: '#8fdc7a' },
  { n: 'Huyền cấp thượng phẩm', max: 9, need: 760, c: '#7fb8ff' },
  { n: 'Huyền cấp cực phẩm', max: 9, need: 940, c: '#c79bff' },
  { n: 'Địa cấp hạ phẩm', max: 6, need: 1300, c: '#d8d8d0' },
  { n: 'Địa cấp trung phẩm', max: 7, need: 1650, c: '#8fdc7a' },
  { n: 'Địa cấp thượng phẩm', max: 8, need: 2050, c: '#7fb8ff' },
  { n: 'Địa cấp cực phẩm', max: 9, need: 2500, c: '#c79bff' },
  { n: 'Thiên cấp hạ phẩm', max: 7, need: 3300, c: '#d8d8d0' },
  { n: 'Thiên cấp trung phẩm', max: 8, need: 4100, c: '#8fdc7a' },
  { n: 'Thiên cấp thượng phẩm', max: 9, need: 5000, c: '#7fb8ff' },
  { n: 'Thiên cấp cực phẩm', max: 9, need: 6000, c: '#c79bff' },
  { n: 'Linh cấp hạ phẩm', max: 8, need: 8000, c: '#d8d8d0' },
  { n: 'Linh cấp trung phẩm', max: 9, need: 9800, c: '#8fdc7a' },
  { n: 'Linh cấp thượng phẩm', max: 9, need: 12000, c: '#7fb8ff' },
  { n: 'Linh cấp cực phẩm', max: 9, need: 15000, c: '#c79bff' },
] as const;

export interface ArtDef {
  n: string;
  /** chỉ số trong ART_GRADES */
  g: number;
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
  /** chỉ bán ở Tàng Kinh Các, không rơi (T33) */
  shop?: 1;
  /** chỉ Tàng Kinh Các của đại lục này bán (T36) */
  vung?: RegionId;
  /** chỉ thế lực này truyền cho người của mình (T39) */
  mon?: string;
  /** thần thông chỉ vận khi cầm dạng binh khí này (T111) */
  bo?: DangId;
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
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  phong_anh: {
    n: 'Phong Ảnh Bộ Kinh',
    g: 0,
    el: 'phong',
    fx: { spd: 0.04, combo: 0.04 },
    d: 'Bước theo gió, thân như bóng, đòn ra trước khi địch kịp thấy.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  thanh_moc: {
    n: 'Thanh Mộc Trường Xuân Công',
    g: 1,
    el: 'moc',
    fx: { max: 0.06, ls: 0.004 },
    d: 'Sinh cơ như cây xuân, bị thương rồi tự liền.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  thuy_nguyet: {
    n: 'Thủy Nguyệt Tĩnh Tâm Quyết',
    g: 1,
    el: 'thuy',
    fx: { thien: 0.12, mp: 0.1 },
    d: 'Tâm lặng như trăng dưới nước, ngồi thiền hút linh khí nhanh hơn.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  canh_kim: {
    n: 'Canh Kim Phá Giáp Kinh',
    g: 1,
    el: 'kim',
    fx: { pen: 0.04, el: 0.06 },
    d: 'Luyện khí Canh Kim vào mũi đòn, giáp dày cũng thủng.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  xich_diem: {
    n: 'Xích Diễm Luyện Tâm Kinh',
    g: 1,
    el: 'hoa',
    fx: { atk: 0.03, el: 0.06 },
    d: 'Đốt tạp niệm bằng lửa đỏ trong tâm, đòn hệ Hỏa thêm nóng.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  loi_am: {
    n: 'Lôi Âm Chấn Hồn Quyết',
    g: 1,
    el: 'loi',
    fx: { crit: 0.02, el: 0.06 },
    d: 'Mỗi đòn mang tiếng sấm ngầm, chấn động hồn phách kẻ địch.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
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
  thuong_long: {
    n: 'Thương Long Trường Sinh Quyết',
    g: 2,
    el: 'moc',
    fx: { max: 0.05, skill: 0.04 },
    d: 'Sinh khí của Thương Long theo máu mà chảy, người luyện lâu mệt và bền sức.',
    src: 'Hạ Thương Long ở Thương Long Đàm',
    boss: 'thuong_long',
  },
  chu_tuoc: {
    n: 'Chu Tước Niết Bàn Kinh',
    g: 2,
    el: 'hoa',
    fx: { crit: 0.03, el: 0.05 },
    d: 'Lửa Chu Tước thiêu xong lại sinh, người luyện càng đánh càng nóng máu.',
    src: 'Hạ Chu Tước ở Chu Tước Đài',
    boss: 'chu_tuoc',
  },
  huyen_vu: {
    n: 'Huyền Vũ Trấn Hải Công',
    g: 2,
    el: 'thuy',
    fx: { df: 0.06, max: 0.04 },
    d: 'Khí Huyền Vũ nặng như đáy biển, người luyện đứng yên giữa sóng dữ.',
    src: 'Hạ Huyền Vũ ở Huyền Vũ Tiều',
    boss: 'huyen_vu',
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
  liet_hoa: {
    n: 'Liệt Hỏa Thổ Nạp Công',
    g: 0,
    el: 'hoa',
    fx: { atk: 0.02, el: 0.04 },
    d: 'Hít khí lạnh, thở ra hơi nóng, quyển vỡ lòng của người tu hỏa.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  bich_ba: {
    n: 'Bích Ba Dưỡng Khí Quyết',
    g: 0,
    el: 'thuy',
    fx: { mp: 0.06, max: 0.03 },
    d: 'Khí đi như sóng lặng, cạn rồi lại đầy.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  tuyet_tam: {
    n: 'Tuyết Tâm Ngưng Khí Quyết',
    g: 0,
    el: 'bang',
    fx: { df: 0.03, el: 0.04 },
    d: 'Người Băng Thiên học từ nhỏ, lấy cái lạnh giữ lòng yên.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  truy_phong: {
    n: 'Truy Phong Ngự Khí Kinh',
    g: 1,
    el: 'phong',
    fx: { spd: 0.05, el: 0.06 },
    d: 'Đuổi theo gió đến khi gió đuổi theo mình.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  hau_tho: {
    n: 'Hậu Thổ Trấn Nhạc Kinh',
    g: 1,
    el: 'tho',
    fx: { df: 0.05, max: 0.04, el: 0.04 },
    d: 'Đứng vững như núi, bước xuống thì đất cũng phải nhường.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  han_tinh: {
    n: 'Hàn Tinh Dẫn Nguyệt Quyết',
    g: 1,
    el: 'bang',
    fx: { crit: 0.02, el: 0.06 },
    d: 'Đêm đứng giữa tuyết đếm sao, đếm đủ thì sao rơi.',
    src: 'Tàng Kinh Các, tinh anh, rương bí cảnh',
  },
  phan_thien: {
    n: 'Phần Thiên Liệt Diễm Kinh',
    g: 2,
    el: 'hoa',
    fx: { atk: 0.04, el: 0.08 },
    d: 'Đốt trời thì chưa ai đốt được, đốt yêu thú thì dư sức.',
    src: 'Chỉ bán ở Tàng Kinh Các',
    shop: 1,
  },
  van_moc: {
    n: 'Vạn Mộc Hồi Xuân Kinh',
    g: 2,
    el: 'moc',
    fx: { max: 0.06, ls: 0.006, el: 0.06 },
    d: 'Rễ ăn sâu một tấc, sức sống dày thêm một phần.',
    src: 'Chỉ bán ở Tàng Kinh Các',
    shop: 1,
  },
  than_loi: {
    n: 'Cửu Tiêu Thần Lôi Kinh',
    g: 2,
    el: 'loi',
    fx: { crit: 0.03, el: 0.08 },
    d: 'Mượn oai trời mà đánh, người luyện phải quen với tiếng sấm trong đầu.',
    src: 'Chỉ bán ở Tàng Kinh Các',
    shop: 1,
  },
  trong_thuy: {
    n: 'Huyền Minh Trọng Thủy Kinh',
    g: 2,
    el: 'thuy',
    fx: { mp: 0.1, skill: 0.03, el: 0.06 },
    d: 'Một giọt trọng thủy nặng nghìn cân, luyện sai thì chìm theo.',
    src: 'Chỉ bán ở Tàng Kinh Các',
    shop: 1,
  },
  hon_nguyen: {
    n: 'Hỗn Nguyên Vô Cực Công',
    g: 3,
    el: null,
    fx: { atk: 0.05, skill: 0.04, combo: 0.04 },
    d: 'Gom năm khí về một mối, bản gốc nằm trong hộp khóa của Tô Mặc Thư.',
    src: 'Chỉ bán ở Tàng Kinh Các',
    shop: 1,
  },
  // Huyền cấp (T36): mỗi đại lục giữ ba quyển, người Trúc Cơ mới chép được
  cuu_han: {
    n: 'Cửu Hàn Phong Nguyệt Kinh',
    g: 4,
    el: 'bang',
    fx: { df: 0.06, el: 0.1, max: 0.04 },
    d: 'Chín lớp hàn khí khóa một vầng trăng, chép từ băng bích trên Hàn Uyên.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  thai_bach: {
    n: 'Thái Bạch Kim Tinh Điển',
    g: 5,
    el: 'kim',
    fx: { atk: 0.05, pen: 0.05, el: 0.1 },
    d: 'Sao Thái Bạch mọc trước bình minh, kiếm khí theo sao mà sắc.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  thai_hu: {
    n: 'Thái Hư Ngự Kiếm Chân Giải',
    g: 6,
    el: null,
    fx: { atk: 0.06, skill: 0.06, cd: 0.03 },
    d: 'Lấy hư không làm vỏ, lấy thần thức làm kiếm, binh khí nào cũng hóa kiếm được.',
    src: 'Tàng Kinh Các Băng Thiên',
    shop: 1,
    vung: 'tuyet',
  },
  thanh_de: {
    n: 'Thanh Đế Trường Sinh Điển',
    g: 4,
    el: 'moc',
    fx: { max: 0.09, ls: 0.008, el: 0.08 },
    d: 'Cây cổ thụ ngàn năm giữ hộ một hơi thở, người mệt thì cây trả lại.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  cuong_phong: {
    n: 'Cửu Thiên Cương Phong Quyết',
    g: 5,
    el: 'phong',
    fx: { spd: 0.07, combo: 0.05, el: 0.1 },
    d: 'Cương phong trên chín tầng trời gọt đá thành cát, gọt giáp thành bụi.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  da_du: {
    n: 'Dạ Du Nhiếp Phách Kinh',
    g: 6,
    el: null,
    fx: { crit: 0.03, pen: 0.05, skill: 0.06 },
    d: 'Đêm đi giữa Mê Vụ Chiểu mà không lạc, vì hồn phách trong đầm đều nhận mặt.',
    src: 'Tàng Kinh Các U Nguyên',
    shop: 1,
    vung: 'truc',
  },
  viem_long: {
    n: 'Địa Tâm Viêm Long Kinh',
    g: 4,
    el: 'hoa',
    fx: { atk: 0.05, el: 0.1 },
    d: 'Dưới cát đỏ có một con rồng lửa ngủ, đánh đủ nhịp thì nó thức.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  van_nhac: {
    n: 'Vạn Nhạc Trấn Ma Công',
    g: 5,
    el: 'tho',
    fx: { df: 0.08, max: 0.07, el: 0.08 },
    d: 'Một thân gánh muôn ngọn núi, yêu ma đụng vào chỉ thấy đá.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  kim_o: {
    n: 'Đại Nhật Kim Ô Chân Kinh',
    g: 6,
    el: 'hoa',
    fx: { atk: 0.06, crit: 0.03, el: 0.12 },
    d: 'Quạ vàng cõng mặt trời đi qua sa mạc, bóng nó rọi tới đâu cát chảy tới đó.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  nguyet_trieu: {
    n: 'Nguyệt Triều Huyền Công',
    g: 4,
    el: 'thuy',
    fx: { mp: 0.12, skill: 0.04, el: 0.08 },
    d: 'Trăng lên thì triều lên, linh lực trong người cũng dâng theo.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  tu_tieu: {
    n: 'Tử Tiêu Ngự Lôi Chân Quyết',
    g: 5,
    el: 'loi',
    fx: { crit: 0.04, el: 0.12 },
    d: 'Ngư dân Hải Châu dựng cột sắt đón sét, đạo sĩ thì đứng thay cột sắt.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  con_bang: {
    n: 'Bắc Minh Côn Bằng Kinh',
    g: 6,
    el: 'phong',
    fx: { spd: 0.06, atk: 0.05, el: 0.12 },
    d: 'Dưới nước là Côn, lên trời là Bằng, một lần vỗ cánh đi chín vạn dặm.',
    src: 'Tàng Kinh Các Hải Châu',
    shop: 1,
    vung: 'dao',
  },
  ...MON_ARTS,
  ...CAO_ARTS,
  ...TAN_ARTS,
  ...TAN_ARTS_B,
  ...ARTS_BO,
  ...TAN_ARTS_C,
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
