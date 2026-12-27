// Luật chọn, đổi và kích hoạt ý cảnh vũ kỹ (T105, docs/111). Chỉ chạy trong thế giới, mở khi chiêu đạt Đại thành.
import { SKILLS } from '../data/skills';
import { Y_CANH, YC_CHIEU, YC_GIA } from '../data/y-canh';
import { playSound } from './audio';
import { emit } from './events';
import { capOf } from './pham-cap';
import { prog } from './progress';
import { game } from './state';
import { skillRank } from './vu-ky';

export interface YcTrangThai {
  /** Mã ý cảnh đang chạy, null nếu chưa mở hoặc chưa chọn */
  ma: string | null;
  /** Độ mạnh: 0 chưa chạy, 1 Đại thành, 2 Viên mãn */
  muc: 0 | 1 | 2;
}

export interface ChonYcKetQua {
  ok: boolean;
  loi?: string;
}

/** Hai mã ý cảnh hợp với chiêu k, hoặc null nếu chiêu không có ý cảnh */
export function ycDoi(k: string): readonly [string, string] | null {
  return YC_CHIEU[k] ?? null;
}

/** Chiêu k đã mở khóa chọn ý cảnh chưa (có trong bảng và đạt ít nhất Đại thành, skillRank >= 2) */
export function ycMo(k: string): boolean {
  return !!YC_CHIEU[k] && skillRank(k) >= 2;
}

/** Giá linh thạch để chọn hoặc đổi ý cảnh của chiêu k: lần chọn đầu miễn phí, đổi thì tính theo bậc */
export function giaYc(k: string): number {
  const info = SKILLS[k];
  if (!info || info.g === undefined || !YC_CHIEU[k]) {
    return 0;
  }
  if (!prog.yc[k]) {
    return 0;
  }
  return YC_GIA[capOf(info.g)];
}

/** Ý cảnh đang chạy cho chiêu k và độ mạnh (0 nếu chưa đạt Đại thành, chưa chọn hoặc không ở thế giới) */
export function ycCua(k: string): YcTrangThai {
  if (!game || game.mode !== 'world') {
    return { ma: null, muc: 0 };
  }
  const rank = skillRank(k);
  if (rank < 2) {
    return { ma: null, muc: 0 };
  }
  const doi = YC_CHIEU[k];
  const ma = prog.yc[k];
  if (!doi || !ma || !doi.includes(ma) || !Y_CANH[ma]) {
    return { ma: null, muc: 0 };
  }
  return { ma, muc: rank >= 3 ? 2 : 1 };
}

/** Chọn hoặc đổi ý cảnh cho chiêu k; lần đầu miễn phí, đổi thì trừ linh thạch đúng giá theo bậc */
export function chonYc(k: string, ma: string): ChonYcKetQua {
  const doi = YC_CHIEU[k];
  if (!SKILLS[k] || !doi) {
    return { ok: false, loi: 'Chiêu này không có ý cảnh.' };
  }
  if (!ycMo(k)) {
    return { ok: false, loi: 'Cần luyện chiêu đạt Đại thành mới chọn được ý cảnh.' };
  }
  if (!doi.includes(ma) || !Y_CANH[ma]) {
    return { ok: false, loi: 'Ý cảnh này không hợp với chiêu đang chọn.' };
  }
  if (prog.yc[k] === ma) {
    return { ok: true };
  }
  const gia = giaYc(k);
  if (prog.coin < gia) {
    return { ok: false, loi: `Thiếu linh thạch (cần ${gia}).` };
  }
  if (gia > 0) {
    prog.coin -= gia;
  }
  prog.yc[k] = ma;
  playSound('unlock', 1.15, 0.35);
  emit('progress');
  return { ok: true };
}
