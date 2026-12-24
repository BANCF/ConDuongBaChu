// Kiểu dữ liệu của lời thoại và nhiệm vụ (docs/25, docs/26). Dùng qua types.ts.
import type { ElementId, Point, RegionId } from './types';
import type { Pack, Zone, ZoneId, ZoneNpc } from './types-khu';

/** Một câu: [ai nói, câu]. Ai nói là mã nhân vật, 'toi' là người chơi, 'he_thong' là Hệ Thống, 'ke' là lời kể. */
export type Cau = readonly [string, string];

export type QuestKind = 'chinh' | 'phu' | 'he_thong';
export type Feat = 'ne_don' | 'phan_ung' | 'don_ket' | 'chuoi_sach';

interface GoalBase {
  /** chữ ở dòng theo dõi, bỏ trống thì tự ghép từ loại mục tiêu */
  chu?: string;
  /** cảnh nói chuyện hiện ra sau khi xong mục tiêu này, chờ hết giao chiến mới mở */
  canh?: Cau[];
}

export type Goal = GoalBase &
  (
    | { t: 'kill'; la: string; n: number }
    /** quái `la` để lại món nhiệm vụ */
    | { t: 'drop'; la: string; item: string; n: number }
    /** nhặt món nằm sẵn trong khu */
    | { t: 'collect'; item: string; n: number }
    | { t: 'talk'; npc: string; thoai: Cau[] }
    | { t: 'reach'; spot: string }
    | { t: 'realm'; realm: number; stage: number }
    | { t: 'boss'; region: RegionId }
    | { t: 'feat'; feat: Feat; n: number }
  );

export interface QuestReward {
  exp: number;
  coin?: number;
  dan?: Record<string, number>;
  yeuCot?: number;
  tinhThach?: Partial<Record<ElementId, number>>;
  /** Bí cảnh lệnh của vùng giao việc */
  lenh?: number;
  /** điểm Hệ Thống */
  diem?: number;
}

export interface Quest {
  id: string;
  ten: string;
  loai: QuestKind;
  /** đại lục của việc này; việc của Hệ Thống thì bỏ trống */
  vung?: RegionId;
  /** ai giao, trả cho ai (bỏ trống thì trả người giao). Hệ Thống tự giao, tự nhận. */
  giao?: string;
  tra?: string;
  /** phải xong các việc này trước */
  sau?: string[];
  /** xong một trong các việc này là đủ */
  sauMot?: string[];
  goals: Goal[];
  /** làm lần lượt từng mục tiêu */
  lanLuot?: boolean;
  thuong: QuestReward;
  thoai: { giao: Cau[]; dang: Cau[]; tra: Cau[] };
  /** một câu nói việc này là gì, và một câu chuyện đã xảy ra, ghi ở trang Nhiệm vụ */
  tom: string;
  ket: string;
}

/** Món chỉ dùng cho nhiệm vụ: không vào túi, đếm thẳng vào mục tiêu */
export interface QuestItem {
  n: string;
  c: string;
  /** hình nằm trên đất */
  ic: string;
  s: number;
}

/** Chỗ thêm vào một khu cho nhiệm vụ: người, chỗ phải tới, món nhặt, bãi quái riêng */
export interface QuestPlace {
  npcs?: ZoneNpc[];
  spots?: Zone['spots'];
  pickups?: Zone['pickups'];
  packs?: Pack[];
  /** sửa người có sẵn: ẩn đi trong lúc một việc đang ở các bước này */
  tru?: Record<string, QuestSpan>;
  /** vật trong khu đổi hình khi việc này xong tới bước `buoc` (khe trời đã khâu) */
  doi?: PropSwap;
}
export interface PropSwap {
  viec: string;
  buoc: number;
  f: string;
  thanh: string;
}
export type QuestPlaces = Record<ZoneId, QuestPlace>;

/** [mã việc, từ bước, tới bước] khi việc đó đang làm */
export type QuestSpan = [string, number, number];

/** Tiến trình nhiệm vụ của nhân vật */
export interface QuestLog {
  /** việc đang làm: số đã đếm của từng mục tiêu */
  active: Record<string, number[]>;
  done: string[];
  /** việc đang theo dõi trên màn hình, tối đa 3 */
  theo: string[];
  /** điểm Hệ Thống */
  diem: number;
}

/** Đang nói chuyện: danh sách câu, đang ở câu nào, các lựa chọn cuối */
export interface TalkState {
  npc: string | null;
  lines: Cau[];
  i: number;
  choices: { chu: string; ma: string }[];
  /** việc sẽ làm khi hết câu, xử lý ở core/thoai.ts */
  sau: { k: 'tra' | 'moc' | 'giao' | 'het'; quest?: string; goal?: number };
}

/** Món nhiệm vụ nằm trên đất: đã nhặt thì chờ `t` giây mới hiện lại */
export interface QuestPickup extends Point {
  item: string;
  every: number;
  t: number;
}
