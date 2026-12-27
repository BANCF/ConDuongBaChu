// Treo máy ngồi thiền (T102, docs/109): đan điền cạn thì hấp thu linh khí đất trời, và phần bế quan lúc ẩn tab, khóa máy, tắt game.
import { ELEMENTS } from '../data/elements';
import {
  BE_QUAN_BAO,
  BE_QUAN_MAX,
  SAN_MOI_PHUT,
  TREO_BAC,
  TREO_MU,
  TREO_NGAY,
  TREO_NO,
  TREO_PHAN,
  TREO_TROI,
} from '../data/treo-may';
import {
  EXP_NEED,
  KILL_BASE,
  KILL_PACE,
  KILL_STAGE_STEP,
  LINH_TUYEN_MUL,
  ORIGIN_RATE,
  ROOT_RATE,
  THIEN_FULL_SEC,
} from '../data/tu-vi';
import { DAY, dayOf, now } from './gio';
import { knThienMul } from './ky-ngo-lich';
import { atLinhTuyen, khiMul } from './linh-khi';
import { clamp } from './math';
import { phucThu } from './phuc-thu';
import { absorbLinhKhi, danDienCap, gainExp, prog, waitingBreakthrough } from './progress';
import { build, game } from './state';
import { pushNews } from './tin';

/** Mọi thứ làm thiền nhanh chậm: xuất thân, nơi ngồi, công pháp, linh thú. Kỳ ngộ chỉ tính lúc đang ngồi thật. */
export const thienTroi = (kn = true): number =>
  (ORIGIN_RATE[build.org]?.thien ?? 1) *
  (atLinhTuyen() ? LINH_TUYEN_MUL : 1) *
  (game.p.thienMul ?? 1) *
  (kn ? knThienMul() : 1) *
  phucThu('thien') *
  khiMul();

/** Tu vi mỗi giây của người cùng cảnh giới đang đi săn */
export const nhipSan = (realm = prog.realm, stage = prog.stage, can = build.root.length): number =>
  (SAN_MOI_PHUT / 60) * KILL_BASE[realm - 1] * (1 + KILL_STAGE_STEP * (stage - 1)) * KILL_PACE * ROOT_RATE[can];

/** Tu vi mỗi giây hấp thu từ đất trời, khi còn trong giờ đủ nhịp */
export const nhipTroi = (kn = true): number =>
  nhipSan() * TREO_PHAN * TREO_BAC[prog.realm - 1] * clamp(thienTroi(kn) ** TREO_MU, TREO_TROI[0], TREO_TROI[1]);

/** Nhịp thật lúc này: hết giờ đủ nhịp thì chỉ còn một phần. Đầy tu vi thì đứng yên. */
export const nhipNay = (): number => (waitingBreakthrough() ? 0 : nhipTroi() * (treoCon() > 0 ? 1 : TREO_NO));

/** "4,1" hay "1.250": tu vi mỗi phút để hiện cho người chơi */
export const chuNhip = (moiGiay: number): string => {
  const n = moiGiay * 60;
  return n.toLocaleString('vi-VN', { maximumFractionDigits: n < 100 ? 1 : 0 });
};

/** Sang ngày mới thì mở lại giờ đủ nhịp. Vặn đồng hồ lùi thì giữ sổ cũ; sổ lỡ ghi ngày tương lai quá xa thì kéo về hôm nay. */
function sangNgay() {
  const s = prog.treo;
  const d = dayOf();
  if (d > s.ngay) {
    s.ngay = d;
    s.dung = 0;
  } else if (s.ngay > dayOf(now() + 2 * DAY)) {
    s.ngay = d;
  }
}

/** Số giây đủ nhịp còn lại hôm nay */
export function treoCon(): number {
  if (!now()) {
    return TREO_NGAY;
  }
  sangNgay();
  return Math.max(0, TREO_NGAY - prog.treo.dung);
}

/** Tu vi còn thiếu tới Viên mãn của bậc đang ở */
export function thieuVienMan(): number {
  const can = EXP_NEED[prog.realm - 1];
  let n = -prog.exp;
  for (let i = prog.stage - 1; i < can.length; i++) {
    n += can[i];
  }
  return Math.max(0, n);
}

/** Hấp thu linh khí đất trời trong bấy nhiêu giây. Trả về tu vi nhận được. */
export function hapThu(giay: number, nhip = nhipTroi()): number {
  if (giay <= 0 || waitingBreakthrough()) {
    return 0;
  }
  const du = Math.min(giay, treoCon());
  prog.treo.dung += du;
  const n = Math.min(thieuVienMan(), nhip * (du + (giay - du) * TREO_NO));
  gainExp(n);
  return n;
}

/** "6 giờ 5 phút" */
export const chuGio = (giay: number): string => {
  const p = Math.floor(giay / 60);
  const g = Math.floor(p / 60);
  return g ? `${g} giờ${p % 60 ? ` ${p % 60} phút` : ''}` : `${p} phút`;
};

/** Đang tính bù: lên kỳ lúc này không bay chữ, vì dòng "Xuất quan" đã đứng đúng chỗ đó */
export let dangXuat = false;

/** Trở lại sau khi rời máy lúc đang thiền: tính bù phần đã ngồi. Trả về tu vi nhận được. */
export function xuatQuan(): number {
  const s = prog.treo;
  const giay = Math.min(BE_QUAN_MAX, (now() - s.moc) / 1000);
  s.moc = 0;
  if (!(giay > 0)) {
    return 0;
  }
  const p = game.p;
  dangXuat = giay >= BE_QUAN_BAO;
  let n = absorbLinhKhi((danDienCap() / THIEN_FULL_SEC) * thienTroi(false) * giay);
  n += hapThu(giay, nhipTroi(false));
  dangXuat = false;
  if (giay >= BE_QUAN_BAO) {
    p.hp = p.max;
    p.mp = p.mpMax;
    if (n >= 1) {
      const so = Math.round(n).toLocaleString('vi-VN');
      const sub = `${chuGio(giay)} · Tu vi +${so}`;
      game.zoneBanner = { name: 'Xuất quan', sub, t: 4.5 };
      pushNews(`Bế quan ${chuGio(giay)}: tu vi +${so}`, ELEMENTS[build.root[0]].c, 'i/lotuslamp');
    }
  }
  return n;
}
