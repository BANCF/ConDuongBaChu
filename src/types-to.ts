// Kiểu dữ liệu của tổ đội và cùng săn (O07B, docs/58): khuôn tin về yêu thú giữa các máy trong tổ, và phần dựng lại một con thú do máy khác giữ.
import type { Foe, Point } from './types';
import type { TerrainTrap } from './types-khu';

/** Một mốc của con thú do người giữ báo. t theo đồng hồ của họ. */
export interface MocThu extends Point {
  t: number;
  a: number;
  /** cờ CT ở core/cung-san.ts */
  co: number;
}

/** Phần dựng lại một con thú theo tin của người giữ nó (core/roi-thu.ts) */
export interface RoiThu {
  moc: MocThu[];
  /** nghe tin về con này lần cuối, giờ của lớp mạng */
  nghe: number;
  /** phần sinh lực còn lại theo tin */
  hp: number;
  bac: number;
  /** chỗ đang vẽ lệch bao nhiêu so với chỗ theo tin, giảm dần cho khỏi giật */
  lx: number;
  ly: number;
  /** cờ của mốc đang diễn */
  co: number;
  /** sát thương mình đã gửi mà người giữ chưa báo là đã trừ: [phần, số lô] */
  cho: [number, number][];
  /** chưa gửi: phần sinh lực, lực đẩy, trạng thái mình vừa gây ra */
  d: number;
  kx: number;
  ky: number;
  gay: Partial<Record<'stun' | 'slow' | 'sunder' | 'frozen', number>>;
  keo?: [number, number, number];
  /** ấn: đang có theo sổ, vừa đổi thành gì (-1 là đã xóa) */
  an: number;
  anMoi?: number;
  /** ấn còn bấy lâu ở cuối bước trước; đang bị kéo tới lúc nào */
  anHan?: number;
  keoHan?: number;
  /** giá trị ở cuối bước trước: lớn hơn thế là vừa bị mình đánh thêm */
  bong: Record<'stun' | 'slow' | 'sunder' | 'frozen', number>;
  /** tới lúc này (giờ trong game) thì còn tin máy mình hơn tin nhận được */
  tin: number;
  /** con thú gọi thêm hoặc bãi máy mình không có: người giữ đi thì nó tan */
  ngoai?: boolean;
}

/** Con thú mình đang giữ, báo mỗi lô */
export interface TinThu {
  ma: string;
  x: number;
  y: number;
  a: number;
  hp: number;
  co: number;
  bac: number;
  an: number;
  /** nhận lại từ ai: thứ tự của người đó trong `xong` của lô, -1 là tự kéo từ bãi */
  goc: number;
  /** thủ lĩnh biến dị kiểu mấy (core/bien-di.ts soBien), không có là con thường (T96) */
  bien?: number;
}

/** Phần mình đánh vào con thú người khác giữ */
export interface TinDon {
  ma: string;
  d: number;
  kx: number;
  ky: number;
  stun: number;
  slow: number;
  sunder: number;
  frozen: number;
  /** -2 là không đổi, -1 là vừa nổ mất ấn */
  an: number;
  keo?: [number, number, number];
}

/** Vùng đỏ vừa hiện. lui: hiện trước lúc gửi bao nhiêu mili giây; bao: báo trước mấy giây */
export type TinVung = Pick<DangerZone, 'kind' | 'x' | 'y' | 'r' | 'a' | 'arc' | 'len' | 'halfW' | 'innerR'> & {
  ma: string;
  lui: number;
  bao: number;
  cong: number;
};

/** Một chùm đạn cùng bắn từ một chỗ */
export interface TinDan extends Point {
  ma: string;
  lui: number;
  v: number;
  l: number;
  r: number;
  cong: number;
  k: 'fire' | 'stone';
  goc: number[];
}

export interface TinBay extends Point {
  lui: number;
  k: TerrainTrap['k'];
  r: number;
  l: number;
}

/** Con thú vừa gục, những mã phiên được chia phần */
export interface TinChet {
  ma: string;
  chia: string[];
}

/** Giao con thú cho đồng đội giữ */
export interface TinGiao {
  ma: string;
  cho: string;
  hp: number;
  bac: number;
  n: number;
  goi: boolean;
}

/** Phần cùng săn đi kèm một lô tin */
export interface LoSan {
  /** lô thứ mấy của người gửi trong khu này */
  so: number;
  /** máy người gửi vừa bị treo, chưa chắc họ còn giữ những con này */
  nghi: boolean;
  /** đã xử lý tới lô nào của từng người */
  xong: [string, number][];
  quai: TinThu[];
  don: TinDon[];
  vung: TinVung[];
  dan: TinDan[];
  bay: TinBay[];
  chet: TinChet[];
  giao: TinGiao[];
  /** đang cứu ai, tới đâu */
  cuu: [string, number] | null;
  /** cột băng nào đang vỡ trên sân Bạch Hổ, mỗi cột một bit */
  cot: number;
}

/** Vùng đỏ báo trước đang hiện trên sân của Bạch Hổ (dùng chung cho vẽ, sát thương và bot né) */
export interface DangerZone {
  id: number;
  kind: 'circle' | 'fan' | 'line' | 'ring_gap' | 'vanh';
  x: number;
  y: number;
  /** thời điểm xuất hiện trên mặt đất và tổng thời gian báo trước */
  createdAt: number;
  endAt: number;
  r: number;
  /** góc hướng (quạt, dải lao, hoặc hướng khe thoát vòng gai băng) */
  a?: number;
  /** nửa góc mở quạt hoặc nửa góc khe thoát */
  arc?: number;
  /** chiều dài và nửa bề rộng cho dải lao húc */
  len?: number;
  halfW?: number;
  /** bán kính lõi: vòng gai băng thì lõi cũng trúng, vành khăn ('vanh') thì lõi là chỗ đứng được */
  innerR?: number;
  /** của con nào, mạnh gấp mấy công của nó, đã báo cho đồng đội chưa (O07B) */
  cua?: Foe;
  cong?: number;
  bao?: boolean;
}
