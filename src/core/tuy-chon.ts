// Tùy chọn của người chơi trên máy này (T04, T37): âm lượng, rung màn hình, khí tức quanh người, cỡ nút, phím.
// Lõi chỉ giữ số; đọc ghi vào trình duyệt nằm ở ui/tuy-chon-nho.ts.

import type { DongLevel } from './env';

export type AuraLevel = 'tat' | 'gon' | 'day';
export type SkyLevel = 'tat' | 'ngay' | 'day';
/** hiện đồ mặc lên người (T13): đủ, ẩn mũ, chỉ vũ khí */
export type WearLevel = 'du' | 'mu' | 'tat';
/** người chơi khác trong khu (O07A): đủ, gọn là không dựng chiêu, tắt là không nối */
export type NguoiLevel = 'du' | 'gon' | 'tat';

/** nét hình (T66): tự chọn theo sức máy, luôn vẽ nét, luôn vẽ nhẹ */
export type NetLevel = 'tu' | 'cao' | 'nhe';

/** chữ phím in trên ô chiêu (T76): tự chọn thì chỉ người mới thấy, hoặc luôn hiện, hoặc ẩn hẳn */
export type ChuPhimLevel = 'tu' | 'hien' | 'an';

export interface Options {
  /** 0 tới 1 */
  am: number;
  /** 0 là không rung, 1 là như cũ */
  rung: number;
  khi: AuraLevel;
  /** ngày đêm và thời tiết (T26) */
  troi: SkyLevel;
  mac: WearLevel;
  nguoi: NguoiLevel;
  net: NetLevel;
  /** chuyển động (T59): theo cài đặt của máy, luôn đủ, luôn giảm */
  dong: DongLevel;
  chuPhim: ChuPhimLevel;
  /** hệ số cỡ cụm nút cảm ứng */
  nut: number;
  /** việc -> phím đang gán; chỉ ghi việc nào khác mặc định */
  phim: Record<string, string>;
}

export const DEFAULT_OPTIONS: Options = {
  am: 1,
  rung: 1,
  khi: 'gon',
  troi: 'day',
  mac: 'du',
  nguoi: 'du',
  net: 'tu',
  dong: 'tu',
  chuPhim: 'tu',
  nut: 1,
  phim: {},
};

export const opts: Options = { ...DEFAULT_OPTIONS, phim: {} };

export const RUNG_LEVELS: [number, string][] = [
  [0, 'Tắt'],
  [0.5, 'Nhẹ'],
  [1, 'Đủ'],
];
export const KHI_LEVELS: [AuraLevel, string][] = [
  ['tat', 'Tắt'],
  ['gon', 'Gọn'],
  ['day', 'Đầy đủ'],
];
export const TROI_LEVELS: [SkyLevel, string][] = [
  ['tat', 'Tắt'],
  ['ngay', 'Ngày đêm'],
  ['day', 'Đầy đủ'],
];
export const MAC_LEVELS: [WearLevel, string][] = [
  ['du', 'Đủ bộ'],
  ['mu', 'Ẩn mũ'],
  ['tat', 'Chỉ vũ khí'],
];
export const NGUOI_LEVELS: [NguoiLevel, string][] = [
  ['du', 'Đủ'],
  ['gon', 'Gọn'],
  ['tat', 'Tắt'],
];
export const NET_LEVELS: [NetLevel, string][] = [
  ['tu', 'Tự chọn'],
  ['cao', 'Nét'],
  ['nhe', 'Nhẹ'],
];
export const DONG_LEVELS: [DongLevel, string][] = [
  ['tu', 'Theo máy'],
  ['du', 'Đủ'],
  ['giam', 'Giảm'],
];
export const CHU_PHIM_LEVELS: [ChuPhimLevel, string][] = [
  ['tu', 'Tự chọn'],
  ['hien', 'Hiện'],
  ['an', 'Ẩn'],
];
export const NUT_LEVELS: [number, string][] = [
  [0.88, 'Nhỏ'],
  [1, 'Vừa'],
  [1.15, 'To'],
];

/** Có in chữ phím lên ô chiêu không: để Tự chọn thì chỉ in khi còn Luyện Khí sơ kỳ, quen tay rồi thì ô chiêu chỉ còn hình */
export const inChuPhim = (canhGioi: number, tieuCanh: number): boolean =>
  opts.chuPhim === 'hien' || (opts.chuPhim === 'tu' && canhGioi <= 1 && tieuCanh <= 1);

/** Các việc đổi phím được: mã phím gốc và tên việc */
export const ACTIONS: [string, string][] = [
  ['KeyW', 'Đi lên'],
  ['KeyS', 'Đi xuống'],
  ['KeyA', 'Đi sang trái'],
  ['KeyD', 'Đi sang phải'],
  ['KeyJ', 'Đánh, giữ để ra hết chuỗi đòn (hoặc chuột trái)'],
  ['KeyK', 'Trọng kích: giữ để tụ, thả để đánh (hoặc chuột phải)'],
  ['Space', 'Lướt né'],
  ['Digit1', 'Ô chiêu 1, chiêu khởi'],
  ['Digit2', 'Ô chiêu 2'],
  ['Digit3', 'Ô chiêu 3'],
  ['Digit4', 'Ô chiêu 4'],
  ['Digit5', 'Ô chiêu 5'],
  ['Digit6', 'Ô chiêu 6'],
  ['KeyQ', 'Đổi vũ khí, khí ấn cũ bắn ra'],
  ['KeyH', 'Hồi sinh lực'],
  ['KeyE', 'Nói chuyện, vào lò rèn hoặc Tàng Kinh Các'],
  ['KeyR', 'Nói câu có sẵn với người trong khu'],
  ['KeyG', 'Tự đi tới nhiệm vụ đang theo dõi'],
  ['KeyV', 'Ngồi thiền hoặc đứng dậy'],
  ['KeyX', 'Lên hoặc xuống lưng tọa kỵ'],
  ['KeyM', 'Bản đồ lớn'],
  ['KeyC', 'Trang nhân vật'],
  ['KeyB', 'Trang túi đồ'],
  ['KeyL', 'Trang vũ kỹ'],
  ['KeyP', 'Trang công pháp'],
  ['KeyT', 'Trang nhiệm vụ'],
  ['KeyU', 'Đồ giám yêu thú'],
  ['KeyO', 'Chuyện giang hồ'],
  ['KeyN', 'Trang phúc lợi'],
  ['KeyY', 'Tủ ngoại trang'],
  ['KeyI', 'Trang thú: tọa kỵ, linh thú'],
];

/** Phím gốc của các việc thêm sau khi đã có bản đổi phím (T59) */
const PHIM_THEM = ['KeyI', 'KeyX'];

const IDS = new Set(ACTIONS.map(([id]) => id));

/** Phím nhận gán: chữ, số, dấu cách, Shift, vài dấu câu. Esc, mũi tên, - và = giữ nguyên việc của chúng. */
export const canBind = (code: string): boolean =>
  /^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight|Backquote|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Backslash)$/.test(
    code,
  );

/** Phím đang làm việc này */
export const keyOf = (id: string): string => opts.phim[id] ?? id;

/** Phím vừa bấm là việc nào. Phím gốc của việc đã dời đi chỗ khác thì thành phím trống. */
export function actionOf(code: string): string {
  for (const id in opts.phim) {
    if (opts.phim[id] === code) {
      return id;
    }
  }
  return IDS.has(code) && opts.phim[code] && opts.phim[code] !== code ? '' : code;
}

/** Gán phím cho một việc; phím đang thuộc việc khác thì hai việc đổi phím cho nhau */
export function bindKey(id: string, code: string): boolean {
  if (!IDS.has(id) || !canBind(code)) {
    return false;
  }
  const old = keyOf(id);
  const other = ACTIONS.find(([k]) => k !== id && keyOf(k) === code)?.[0];
  const put = (k: string, c: string) => {
    if (k === c) {
      delete opts.phim[k];
    } else {
      opts.phim[k] = c;
    }
  };
  put(id, code);
  if (other) {
    put(other, old);
  }
  return true;
}

export function resetKeys(): void {
  opts.phim = {};
}

const NAMES: Record<string, string> = {
  Space: 'Cách',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift phải',
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
};

/** Chữ in trên phím của một việc */
export function keyLabel(id: string): string {
  const c = keyOf(id);
  return NAMES[c] ?? c.replace(/^(Key|Digit)/, '');
}

/** Dọn dữ liệu đọc từ trình duyệt: sai kiểu, lạ mã, trùng phím thì về mặc định */
export function loadOptions(raw: unknown): void {
  const o = (raw && typeof raw == 'object' ? raw : {}) as Partial<Options>;
  const num = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v == 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  opts.am = num(o.am, 0, 1, DEFAULT_OPTIONS.am);
  opts.rung = num(o.rung, 0, 1, DEFAULT_OPTIONS.rung);
  opts.nut = num(o.nut, 0.88, 1.15, DEFAULT_OPTIONS.nut);
  opts.khi = KHI_LEVELS.some(([k]) => k === o.khi) ? o.khi! : DEFAULT_OPTIONS.khi;
  opts.troi = TROI_LEVELS.some(([k]) => k === o.troi) ? o.troi! : DEFAULT_OPTIONS.troi;
  opts.mac = MAC_LEVELS.some(([k]) => k === o.mac) ? o.mac! : DEFAULT_OPTIONS.mac;
  opts.nguoi = NGUOI_LEVELS.some(([k]) => k === o.nguoi) ? o.nguoi! : DEFAULT_OPTIONS.nguoi;
  opts.net = NET_LEVELS.some(([k]) => k === o.net) ? o.net! : DEFAULT_OPTIONS.net;
  opts.dong = DONG_LEVELS.some(([k]) => k === o.dong) ? o.dong! : DEFAULT_OPTIONS.dong;
  opts.chuPhim = CHU_PHIM_LEVELS.some(([k]) => k === o.chuPhim) ? o.chuPhim! : DEFAULT_OPTIONS.chuPhim;
  opts.phim = {};
  for (const [id, code] of Object.entries(o.phim ?? {})) {
    if (IDS.has(id) && typeof code == 'string' && canBind(code) && id !== code) {
      opts.phim[id] = code;
    }
  }
  // phím mới thêm sau này có thể trúng phím người chơi đã gán: việc mới nhường, lấy phím người ta vừa bỏ trống
  for (const moi of PHIM_THEM) {
    const cu = Object.keys(opts.phim).find((id) => opts.phim[id] === moi);
    if (cu && !opts.phim[moi]) {
      opts.phim[moi] = cu;
    }
  }
  const used = ACTIONS.map(([id]) => keyOf(id));
  if (new Set(used).size !== used.length) {
    opts.phim = {};
  }
}
