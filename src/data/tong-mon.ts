// Gia nhập tông môn, gia tộc (T39, docs/46): nơi nào thu người, điều kiện, chỗ tốt, cái giá, bậc, việc và kho đổi đồ. Chỉ dữ liệu.
// Tên và nơi ở lấy từ data/the-luc.ts (theo truyện); điều kiện, chỗ tốt và công pháp trấn phái là phần tự đặt cho game.
import type { BeastId, ElementId, OriginId, PathId, RegionId, WeaponId } from '../types';
import type { ArtStat } from './cong-phap';

/** Tông môn, gia tộc, học phủ, yêu tộc, quân đội, phe phản diện */
export type MonLoai = 'tong' | 'gia' | 'hoc' | 'toc' | 'quan' | 'ta';

export type DieuKien =
  | { k: 'ky'; n: number }
  | { k: 'nu' }
  | { k: 'org'; v: OriginId }
  | { k: 'beast'; v: BeastId }
  | { k: 'root'; v: ElementId[] }
  | { k: 'path'; v: PathId }
  /** thuần thục một loại vũ khí tới tầng t (đếm từ 1) */
  | { k: 'wp'; v: WeaponId; t: number }
  /** tổng yêu thú đã hạ */
  | { k: 'ha'; n: number }
  /** số trùm khác nhau đã hạ */
  | { k: 'trum'; n: number }
  /** số bí cảnh khác nhau đã qua */
  | { k: 'bi'; n: number }
  /** lễ nhập môn, trả lúc vào */
  | { k: 'coin'; n: number }
  /** đã xong chuyện bốn trận máu ở chương hai */
  | { k: 'chuong2' }
  | { k: 'hoac'; v: DieuKien[] };

export interface MonPhai {
  /** mã trong THE_LUC */
  id: string;
  loai: MonLoai;
  /** thành lớn của đại lục này có người tiếp dẫn; 'moi' là thành lớn nào cũng gặp; 'an' là họ tự tìm tới */
  noi: RegionId | 'moi' | 'an';
  can: DieuKien[];
  /** chỗ tốt ở bậc đầu, bậc sau nhân lên theo MON_BAC */
  fx: Partial<Record<ArtStat, number>>;
  el?: ElementId;
  /** cái giá của phe phản diện, không đổi theo bậc */
  gia?: Partial<Record<ArtStat, number>>;
  /** mã công pháp trấn phái trong ARTS */
  art: string;
  /** câu người tiếp dẫn nói lúc nhận vào */
  vao: string;
  /** [kỳ, câu]: tới kỳ này theo truyện thì nơi ấy không còn, người chơi được rút ra kèm quà */
  het?: [number, string];
}

export const MON_PHAI: MonPhai[] = [
  // ===== Băng Thiên =====
  {
    id: 'bach_hoa',
    loai: 'tong',
    noi: 'tuyet',
    can: [{ k: 'nu' }],
    fx: { spd: 0.015, combo: 0.02 },
    art: 'hoa_vu',
    vao: 'Tông môn trồng hoa giữa tuyết, nên việc đầu tiên là học cách nhổ cỏ. Kiếm để chiều hẵng luyện.',
  },
  {
    id: 'thanh_van',
    loai: 'tong',
    noi: 'tuyet',
    can: [{ k: 'wp', v: 'kiem', t: 2 }],
    fx: { atk: 0.02, skill: 0.01 },
    art: 'thanh_van_kinh',
    vao: 'Áo xanh phát hai bộ, kiếm tự mang. Xuống núi đi thành đoàn, đừng tách ra hái quả.',
  },
  {
    id: 'lac_gia',
    loai: 'gia',
    noi: 'tuyet',
    can: [{ k: 'root', v: ['bang', 'loi'] }],
    fx: { crit: 0.01, el: 0.02 },
    el: 'bang',
    art: 'han_nguyet',
    vao: 'Phòng cho khách ở dãy phía tây. Dãy phía bắc khóa cửa đã lâu, đừng hỏi vì sao.',
  },
  {
    id: 'diem_gia',
    loai: 'gia',
    noi: 'tuyet',
    can: [{ k: 'root', v: ['hoa'] }],
    fx: { atk: 0.01, el: 0.03 },
    el: 'hoa',
    art: 'diem_tam',
    vao: 'Nhà này không cần lò sưởi. Áo lông gửi ở cổng, lúc về nhớ lấy đúng cái của mình.',
  },
  {
    id: 'bang_huyen',
    loai: 'quan',
    noi: 'tuyet',
    can: [{ k: 'coin', n: 200 }],
    fx: { df: 0.02, max: 0.015 },
    art: 'huyen_giap',
    vao: 'Ghi tên, lĩnh giáp, xếp hàng. Giáp nào cũng rộng một cỡ, vì mùa đông phải mặc thêm áo bên trong.',
  },
  {
    id: 'pham_an',
    loai: 'tong',
    noi: 'tuyet',
    can: [{ k: 'path', v: 'the' }],
    fx: { max: 0.025, df: 0.01 },
    art: 'la_han',
    vao: 'Tóc để hay cạo tùy thí chủ. Chuông sáng gõ lúc trời chưa sáng, cái đó thì không tùy.',
  },
  // ===== U Nguyên =====
  {
    id: 'ho_toc',
    loai: 'toc',
    noi: 'truc',
    can: [{ k: 'beast', v: 'ho_ly' }],
    fx: { crit: 0.01, spd: 0.015 },
    art: 'mi_anh',
    vao: 'Nghe bước chân là biết người nhà rồi. Vào đi, đuôi không cần giấu.',
  },
  {
    id: 'giao_toc',
    loai: 'toc',
    noi: 'truc',
    can: [{ k: 'beast', v: 'xa' }],
    fx: { max: 0.02, skill: 0.015 },
    art: 'giao_long',
    vao: 'Tộc ta xem sức trước, xem tên sau. Ngươi đứng vững được qua cơn sóng đầu thì ở lại.',
  },
  {
    id: 'thien_yeu',
    loai: 'hoc',
    noi: 'truc',
    can: [
      { k: 'org', v: 'yeu' },
      { k: 'ky', n: 6 },
    ],
    fx: { atk: 0.02, combo: 0.02 },
    art: 'van_yeu',
    vao: 'Lớp học ở trong một món pháp bảo, nên đừng gõ tường. Có hôm nó gõ lại.',
  },
  {
    id: 'quy_toc',
    loai: 'toc',
    noi: 'truc',
    can: [],
    fx: { max: 0.02, thien: 0.03 },
    art: 'quy_tuc',
    vao: 'Ngồi xuống uống trà. Chén này rót từ sáng, giờ vừa nguội tới độ uống được.',
  },
  // ===== Hoàng Sa =====
  {
    id: 'hoa_minh',
    loai: 'tong',
    noi: 'viem',
    can: [{ k: 'root', v: ['hoa'] }],
    fx: { el: 0.03, mp: 0.02 },
    el: 'hoa',
    art: 'tam_dang',
    vao: 'Mỗi giáo đồ giữ một ngọn đèn. Đèn tắt thì tự châm lại, đừng đi xin lửa của người khác.',
  },
  {
    id: 'dai_dia',
    loai: 'toc',
    noi: 'viem',
    can: [
      {
        k: 'hoac',
        v: [
          { k: 'root', v: ['tho'] },
          { k: 'path', v: 'the' },
        ],
      },
    ],
    fx: { df: 0.02, atk: 0.01 },
    art: 'dia_mach',
    vao: 'Chân trần mà đi. Đất ở đây có chuyện gì thì gan bàn chân biết trước tai.',
  },
  {
    id: 'dan_coc',
    loai: 'tong',
    noi: 'viem',
    can: [{ k: 'coin', n: 500 }],
    fx: { max: 0.015, mp: 0.03 },
    art: 'duoc_vuong',
    vao: 'Quạt lò ba tháng rồi mới được sờ vào thuốc. Viên nào cháy thì tự ăn, để nhớ mùi.',
  },
  {
    id: 'huyen_hoang',
    loai: 'hoc',
    noi: 'viem',
    can: [{ k: 'ky', n: 6 }],
    fx: { skill: 0.015, cd: 0.01 },
    art: 'chinh_khi',
    vao: 'Tân sinh ngồi hàng cuối. Muốn lên hàng đầu thì ra cồn cát lấy thành tích, không phải lấy ghế.',
  },
  // ===== Hải Châu =====
  {
    id: 'hai_cung',
    loai: 'toc',
    noi: 'dao',
    can: [{ k: 'root', v: ['thuy'] }],
    fx: { mp: 0.03, el: 0.02 },
    el: 'thuy',
    art: 'trieu_am',
    vao: 'Dưới này nói nhỏ thôi, nước mang tiếng đi xa lắm. Xuống bậc thứ bảy hãy bắt đầu nín thở.',
  },
  {
    id: 'hai_hong',
    loai: 'tong',
    noi: 'dao',
    can: [],
    fx: { spd: 0.015, combo: 0.02 },
    art: 'pha_lang',
    vao: 'Nhà ta bán tin, nên câu đầu tiên học thuộc là: chuyện này ta chưa nghe bao giờ.',
  },
  {
    id: 'bach_linh',
    loai: 'hoc',
    noi: 'dao',
    can: [{ k: 'ky', n: 6 }],
    fx: { exp: 0.02, skill: 0.015 },
    art: 'van_tuong',
    vao: 'Sách mượn mười quyển một lần. Thiếu chủ hay hỏi bất chợt, cứ nhận là chưa đọc còn hơn đoán.',
  },
  // ===== Khắp nơi =====
  {
    id: 'thien_co',
    loai: 'tong',
    noi: 'moi',
    can: [
      { k: 'path', v: 'hon' },
      { k: 'ky', n: 6 },
    ],
    fx: { cd: 0.01, crit: 0.01 },
    art: 'tinh_ban',
    vao: 'Ta biết hôm nay {goi} tới, nên đã pha sẵn trà. Chỉ không biết {goi} uống nhạt hay đậm.',
  },
  // ===== Phe phản diện: tự tìm tới người đủ điều kiện =====
  {
    id: 'bong_dem',
    loai: 'ta',
    noi: 'an',
    can: [
      { k: 'ky', n: 5 },
      { k: 'ha', n: 2000 },
      { k: 'coin', n: 2000 },
    ],
    fx: { spd: 0.02, crit: 0.015 },
    gia: { max: -0.04 },
    art: 'da_hanh',
    vao: 'Thuyền tới lúc đèn tắt. Lên thuyền rồi thì ai hỏi tên cũng nói là không nhớ.',
  },
  {
    id: 'hac_ma',
    loai: 'ta',
    noi: 'an',
    can: [
      { k: 'ky', n: 6 },
      { k: 'ha', n: 3000 },
      { k: 'bi', n: 2 },
    ],
    fx: { atk: 0.02, ls: 0.004 },
    gia: { df: -0.06, thien: -0.1 },
    art: 'thon_linh',
    vao: 'Trên núi ai cũng xấu, nên khỏi phải giả vờ. Chỗ ngủ thì tự giành lấy.',
  },
  {
    id: 'that_sat',
    loai: 'ta',
    noi: 'an',
    can: [
      { k: 'ky', n: 8 },
      { k: 'ha', n: 4000 },
      { k: 'trum', n: 6 },
    ],
    fx: { crit: 0.015, pen: 0.015 },
    gia: { max: -0.05, df: -0.04 },
    art: 'vo_anh',
    vao: 'Việc treo ở Nhiệm Vụ Đường, ai lấy nấy làm. Thù lao trả bằng linh thạch, lời cảm ơn không tính.',
  },
  {
    id: 'huyet_linh',
    loai: 'ta',
    noi: 'an',
    can: [{ k: 'ky', n: 7 }, { k: 'chuong2' }, { k: 'ha', n: 3000 }],
    fx: { ls: 0.005, atk: 0.02 },
    gia: { max: -0.06, thien: -0.15 },
    art: 'huyet_anh',
    vao: 'Người ghé tai nói nhỏ: phá được bốn trận máu thì {goi} biết họ làm việc ra sao. Vào đó mà nghe, đừng tin.',
    het: [29, 'Bốn đại lục cùng nhau diệt Huyết Hoàng Địa. {Goi} được rút về, việc nằm vùng xong rồi.'],
  },
];

/** Bậc: tổng công đã góp, kỳ tối thiểu, nhân chỗ tốt */
export const MON_BAC = [
  { cong: 0, ky: 0, x: 1 },
  { cong: 200, ky: 4, x: 1.5 },
  { cong: 700, ky: 7, x: 2 },
  { cong: 1800, ky: 10, x: 2.5 },
] as const;

/** Tên bậc, tên nơi giao việc, và cách gọi loại thế lực */
export const MON_LOAI: Record<MonLoai, { n: string; bac: readonly [string, string, string, string]; viec: string }> = {
  tong: { n: 'Tông môn', bac: ['Ngoại môn', 'Nội môn', 'Chân truyền', 'Trưởng lão'], viec: 'Việc tông môn' },
  gia: { n: 'Gia tộc', bac: ['Môn khách', 'Khách khanh', 'Cung phụng', 'Đại cung phụng'], viec: 'Việc trong nhà' },
  hoc: { n: 'Học phủ', bac: ['Tân sinh', 'Nội viện', 'Thủ tịch', 'Đạo sư'], viec: 'Bảng lịch luyện' },
  toc: { n: 'Tộc', bac: ['Tộc nhân', 'Dũng sĩ', 'Chiến tướng', 'Trưởng lão'], viec: 'Việc của tộc' },
  quan: { n: 'Quân đội', bac: ['Tân binh', 'Đội trưởng', 'Phó tướng', 'Đại tướng'], viec: 'Quân lệnh' },
  ta: { n: 'Phe phản diện', bac: ['Người mới', 'Tay sai', 'Chấp sự', 'Hộ pháp'], viec: 'Bảng treo thưởng' },
};

export type ViecLoai = 'ha' | 'nop' | 'bi' | 'trum';
/** Việc: số cần làm, công góp, linh thạch (nhân 2 mỗi đại cảnh giới). 'ha' có hai mức: quái thường, tinh anh */
export const MON_VIEC: Record<ViecLoai, { n: number; tinhAnh?: number; cong: number; coin: number; w: number }> = {
  ha: { n: 18, tinhAnh: 7, cong: 30, coin: 40, w: 5 },
  nop: { n: 6, cong: 25, coin: 40, w: 3 },
  bi: { n: 1, cong: 50, coin: 80, w: 1 },
  trum: { n: 1, cong: 50, coin: 80, w: 1 },
};
/** Số việc treo cùng lúc, và công mất khi đổi một việc */
export const MON_SO_VIEC = 3;
export const MON_DOI_VIEC = 5;

export type KhoId =
  | 'art'
  | 'tam'
  | 'vu'
  | 'binh'
  | 'binh_cuc'
  | 'hoi_xuan'
  | 'bao_linh'
  | 'tu_linh'
  | 'lenh'
  | 'yeu_cot'
  | 'tinh_thach'
  | 'thuong'
  | 'cuc';
/** Kho đổi đồ: công phải trả, bậc tối thiểu */
export const MON_KHO: { id: KhoId; cong: number; bac: 0 | 1 | 2 | 3; n?: number }[] = [
  { id: 'art', cong: 150, bac: 1 },
  { id: 'tam', cong: 120, bac: 1 },
  { id: 'vu', cong: 400, bac: 2 },
  { id: 'binh', cong: 500, bac: 2 },
  { id: 'binh_cuc', cong: 1400, bac: 3 },
  { id: 'hoi_xuan', cong: 15, bac: 0, n: 3 },
  { id: 'bao_linh', cong: 20, bac: 0, n: 2 },
  { id: 'tu_linh', cong: 25, bac: 0, n: 1 },
  { id: 'yeu_cot', cong: 30, bac: 0, n: 10 },
  { id: 'tinh_thach', cong: 35, bac: 1, n: 2 },
  { id: 'lenh', cong: 60, bac: 1, n: 1 },
  { id: 'thuong', cong: 250, bac: 2, n: 1 },
  { id: 'cuc', cong: 900, bac: 3, n: 1 },
];

/** Rửa tay gác kiếm sau khi rời phe phản diện: linh thạch, nhân 2 mỗi đại cảnh giới */
export const MON_RUA_TAY = 400;
/** Quà khi nằm vùng xong: linh thạch, nhân 2 mỗi đại cảnh giới */
export const MON_NAM_VUNG = 1000;

export { VIEC_THUE_HOA_THAN, VIEC_THUE_MOI_NGAY, type ViecThueDef } from './viec-thue-hoa-than';
