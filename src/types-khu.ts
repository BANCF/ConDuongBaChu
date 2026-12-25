// Kiểu dữ liệu của thế giới: khu, cổng, bãi quái, người đứng trong khu (docs/23). Dùng qua types.ts.
import type { FoeHabit, FoeKind, Point, RegionId } from './types';
import type { PropSwap, QuestSpan } from './types-nv';

/** Mã định danh một khu trong thế giới (vd: 'bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai') */
export type ZoneId = string;

/** Điều kiện mở khóa cổng hoặc hiện nhân vật phụ */
export type Need = {
  /** cần 1 Bí cảnh lệnh của vùng này, bước vào thì mất (T28) */
  lenh?: RegionId;
  /** đã Viên mãn đầy tu vi và xong chương đầu, tức là đột phá được (T03) */
  kiep?: boolean;
  quest?: string;
  done?: string;
  realm?: [number, number];
  /** chỉ khi việc này đang ở các bước này (T14) */
  luc?: QuestSpan;
};

/** Một bãi quái sống cố định trong khu */
export interface Pack {
  id: string;
  k: FoeKind;
  /** số con tối đa của bãi */
  n: number;
  x: number;
  y: number;
  /** bán kính rải quái quanh tâm bãi */
  r: number;
  /** đại cảnh giới (1 = Luyện Khí) */
  realm: number;
  /** tiểu kỳ (1 = Sơ, 2 = Trung, 3 = Hậu, 4 = Viên mãn) */
  stage: number;
  /** hệ số nhân sinh lực và công, mặc định 1 */
  scale?: number;
  /** giây để hồi lại một con */
  every: number;
  /** mã loại quái mở rộng (đợt 3) */
  loai?: string;
  /** nếp sống khi chưa thấy người (đợt 3) */
  nep?: FoeHabit;
  /** bãi chỉ có trong lúc làm việc này, và chữ thêm sau tên quái ('gầy', 'non') (T14) */
  need?: Need;
  them?: string;
}

/** Cổng nối sang khu khác */
export interface ZoneGate {
  id: string;
  x: number;
  y: number;
  to: ZoneId;
  /** mã cổng đối ứng ở khu đích */
  at: string;
  need?: Need;
}

/** Một chỗ địa hình nguy hiểm, vòng dẹt theo mặt đất */
export interface TerrainTrap extends Point {
  k: 'doc' | 'lun' | 'loc' | 'lua' | 'ho' | 'trieu' | 'to';
  r: number;
  /** đi qua đi lại quanh chỗ của nó, xa nhất chừng này theo ngang và dọc (lốc cát) */
  di?: [number, number];
}

/** Cột gió: bước vào thì bay sang `toi` (T49, src/core/cot-gio.ts) */
export interface WindColumn extends Point {
  toi: [number, number];
}

/** Dữ liệu tĩnh của một khu trong thế giới (xem docs/23-the-gioi.md) */
export interface Zone {
  id: ZoneId;
  name: string;
  region: RegionId;
  /** kích thước khu, tính bằng đơn vị logic */
  w: number;
  h: number;
  /** mã file ảnh nền trong public/assets/nen/ nếu khác id (vd: bt_nhai dùng 'tuyet') */
  bg?: string;
  /** màu ánh sáng nền riêng cho khu tối (vd: hang động), bỏ trống thì dùng theo đại lục */
  amb?: number;
  /** sương mù: bán kính nhìn rõ quanh người (đơn vị logic), ngoài đó sương dày dần (T24, Hàn Vụ Lâm) */
  fog?: number;
  /** bí cảnh: khu riêng có giờ đếm, đợt quái, rương (T28) */
  instance?: boolean;
  /** lòng hang, lòng đất: không có mặt nước lấp lánh, không có lá, tuyết, cánh hoa bay (T28) */
  lang?: boolean;
  /** trần kín: trong hang, không thấy trời nên không có ngày đêm, thời tiết (T26) */
  kin?: boolean;
  /** sàn băng: lướt né xong còn trượt thêm một đoạn (T28, Băng Tinh Quật) */
  truot?: boolean;
  /** Vấn Kiếp Đài: nơi đột phá đại cảnh giới (T03) */
  kiep?: boolean;
  /** Vấn Tâm Tháp: leo từng tầng, chọn phúc (T43) */
  thap?: boolean;
  /** khu phụ (T24): nhãn cổng dẫn tới khu này nhường chỗ trên bản đồ nhỏ như Bí Cảnh Môn */
  side?: boolean;
  /** thành lớn (T35): không có yêu thú, đủ lò rèn, Tàng Kinh Các, Đa Bảo Các */
  city?: boolean;
  /** khu cảnh giới cao sau thành lớn (T35) */
  far?: boolean;
  /** khu hiểm: ít quái hơn nhưng con nào cũng Viên mãn, có tinh anh giữ của (T35 bước 2) */
  hiem?: boolean;
  /** linh khí mỏng (Hiểm Địa Tứ Lục): thiền và hồi linh lực chậm một nửa, bù lại tu vi từ yêu thú nhiều hơn */
  mong?: boolean;
  /** vùng an toàn: quái không vào, không đánh nhau */
  safe?: { x: number; y: number; r: number };
  /** cây đá sinh ở viền khu và cỏ hoa nhỏ rải trong khu; bỏ trống thì theo đại lục (T24) */
  vien?: string[];
  deco?: string[];
  /** đường và sân vẽ trên nền: [nửa rộng, x0, y0, x1, y1, ...], không rải cỏ lên */
  duong?: number[][];
  /** địa hình nguy hiểm (T24, src/core/bay.ts): vũng độc, cát lún, lốc cát, vệt lửa */
  bay?: TerrainTrap[];
  /** cột gió nâng người sang chỗ khác (T49) */
  gio?: WindColumn[];
  /** hoa, lá, thuyền nổi trên mặt nước, không cản đường */
  noi?: { f: string; x: number; y: number; fx?: boolean }[];
  /** tâm Truyền Tống Trận (T24, src/core/truyen-tong.ts) */
  tran?: Point;
  /** mặt cầu vẽ sẵn trên nền: không rải sỏi, cỏ, đá đè lên */
  bridges?: { x0: number; x1: number; y: number; r: number }[];
  /** chỗ hiện ra lần đầu */
  spawn: Point;
  gates: ZoneGate[];
  npcs: ZoneNpc[];
  folk: Folk[];
  places: ZonePlace[];
  packs: Pack[];
  pickups: { item: string; x: number; y: number; every: number }[];
  /** lua: ngọn đèn phải thắp cho việc này, thắp rồi thì cháy mãi; cao: ngọn lửa cách đất mấy điểm ảnh */
  spots: { id: string; x: number; y: number; r: number; lua?: string; cao?: number }[];
  props: { f: string; x: number; y: number; r: number; fx?: boolean; light?: boolean }[];
  /** vật đổi hình theo nhiệm vụ, lấy từ QUEST_PLACES */
  doi?: PropSwap;
}

/** Dân làng, trẻ con hoặc thú chạy cảnh (chỉ vẽ và hiện chấm trên bản đồ) */
export interface Folk {
  art: string;
  kind: 'dan' | 'tre' | 'thu';
  path: [number, number][];
  wait: [number, number];
  shy?: number;
}

/** Nhà lớn hoặc địa điểm có tên hiện trên bản đồ lớn */
export interface ZonePlace {
  name: string;
  x: number;
  y: number;
}

/** Nhân vật có tên đặt trong khu */
export interface ZoneNpc {
  id: string;
  x: number;
  y: number;
  need?: Need;
  /** vắng mặt trong lúc việc này đang ở các bước này (T14) */
  tru?: QuestSpan;
  /** tên và vai trò (dùng khi hiện trên bản đồ lớn trước T07 hoặc trong bài kiểm) */
  name?: string;
  role?: string;
}
