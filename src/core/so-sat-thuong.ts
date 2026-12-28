// Gộp số sát thương cùng nhịp và giữ trần số nổi trên màn hình (T122). Hàm thuần, không phụ thuộc DOM hay Phaser.
import { shortNum } from './math';

/** Tối đa số sát thương / hồi máu / mất máu nổi cùng lúc trên màn hình */
export const MAX_SO = 6;
/** Cửa sổ thời gian (giây) giữa hai đòn liên tiếp để gộp vào cùng một nhịp */
export const GOP_CUA_SO = 0.08;
/** Một số chỉ nhận gộp tối đa trong 0,25 giây kể từ lúc sinh ra, quá thì mở số mới để không đứng mãi */
export const GOP_TOI_DA = 0.25;
/** Bán kính (đơn vị sân) để gộp các đòn thường cùng nhịp quanh cụm quái */
export const GOP_TAM = 150;

export type LoaiSoPhu = 'hoi' | 'mat';

export interface SoNoi {
  x: number;
  y: number;
  s: string | number;
  c: string;
  z: number;
  t: number;
  cr?: 1;
  cho?: number;
  /** là con số (sát thương, hồi máu, mất máu) tính vào trần MAX_SO */
  so?: 1;
  /** là số sát thương lên quái */
  dmg?: 1;
  /** phân loại số phụ: 'hoi' là hồi sinh lực, 'mat' là sinh lực nhân vật bị mất */
  loai?: LoaiSoPhu;
  /** tổng sát thương gốc chưa làm tròn, dùng để gộp đúng tổng */
  v?: number;
  /** số đòn đã gộp vào mục này */
  n?: number;
  /** mốc tuổi t của đòn cuối cùng đã gộp vào mục này (không kéo lùi o.t) */
  gopT?: number;
}

const laSo = (o: SoNoi): boolean => !!(o.so || o.dmg);

/**
 * Giữ tối đa `max` số nổi cùng lúc.
 * Thứ tự bỏ khi vượt trần:
 * 1. Sát thương thường cũ nhất
 * 2. Hồi máu cũ nhất (và số phụ không phải mất máu)
 * 3. Chí mạng (nếu có từ hai số chí mạng trở lên thì gộp hai số cũ nhất để không mất tổng và cờ chí mạng)
 * 4. Số mất máu của nhân vật ("-123" đỏ) là quan trọng nhất, chỉ bỏ cuối cùng khi tất cả đều là mất máu.
 */
export function giuTranSo(texts: SoNoi[], max = MAX_SO): void {
  for (;;) {
    let dem = 0;
    let cuThuong = -1;
    let cuHoi = -1;
    let cuCr1 = -1;
    let cuCr2 = -1;
    let cuMat = -1;
    for (let i = 0; i < texts.length; i++) {
      const o = texts[i];
      if (!laSo(o)) {
        continue;
      }
      dem++;
      if (o.dmg && !o.cr) {
        if (cuThuong < 0 || o.t > texts[cuThuong].t) {
          cuThuong = i;
        }
      } else if (!o.dmg && !o.cr && o.loai !== 'mat') {
        if (cuHoi < 0 || o.t > texts[cuHoi].t) {
          cuHoi = i;
        }
      } else if (o.cr) {
        if (cuCr1 < 0 || o.t > texts[cuCr1].t) {
          cuCr2 = cuCr1;
          cuCr1 = i;
        } else if (cuCr2 < 0 || o.t > texts[cuCr2].t) {
          cuCr2 = i;
        }
      } else if (o.loai === 'mat') {
        if (cuMat < 0 || o.t > texts[cuMat].t) {
          cuMat = i;
        }
      }
    }
    if (dem <= max) {
      return;
    }
    if (cuThuong >= 0) {
      texts.splice(cuThuong, 1);
      continue;
    }
    if (cuHoi >= 0) {
      texts.splice(cuHoi, 1);
      continue;
    }
    if (cuCr1 >= 0 && cuCr2 >= 0) {
      const bo = texts[cuCr1];
      const giu = texts[cuCr2];
      if (bo.v !== undefined && giu.v !== undefined) {
        giu.v += bo.v;
        giu.n = (giu.n ?? 1) + (bo.n ?? 1);
        giu.s = shortNum(giu.v);
      }
      texts.splice(cuCr1, 1);
      continue;
    }
    if (cuCr1 >= 0) {
      texts.splice(cuCr1, 1);
      continue;
    }
    if (cuMat >= 0) {
      texts.splice(cuMat, 1);
      continue;
    }
    return;
  }
}

/**
 * Ghi một số sát thương lên quái:
 * - Đòn thường cùng nhịp (cách đòn trước <= GOP_CUA_SO, tuổi số <= GOP_TOI_DA = 0,25s) trong cụm quái (<= GOP_TAM) gộp đúng tổng.
 * - Không kéo lùi tuổi o.t để số luôn bay lên và tan đi đúng hạn trong chuỗi đòn dày.
 * - Chí mạng KHÔNG gộp vào đòn thường và đòn thường không gộp vào chí mạng.
 * - Luôn giữ tổng số nổi không vượt quá MAX_SO.
 */
export function themSoSatThuong(texts: SoNoi[], x: number, y: number, d: number, c: string, cr: boolean, max = MAX_SO): SoNoi {
  if (!cr) {
    for (let i = texts.length - 1; i >= 0; i--) {
      const o = texts[i];
      if (
        o.dmg &&
        !o.cr &&
        o.t >= 0 &&
        o.t <= GOP_TOI_DA &&
        o.t - (o.gopT ?? 0) <= GOP_CUA_SO &&
        Math.hypot(o.x - x, o.y - y) <= GOP_TAM
      ) {
        const cu = o.n ?? 1;
        const moi = cu + 1;
        o.v = (o.v ?? 0) + d;
        o.n = moi;
        o.x = (o.x * cu + x) / moi;
        o.y = Math.min(o.y, y);
        o.s = shortNum(o.v);
        o.gopT = o.t;
        return o;
      }
    }
  }
  const muc: SoNoi = {
    x,
    y,
    s: shortNum(d),
    c,
    z: cr ? 1.5 : 1,
    t: 0,
    so: 1,
    dmg: 1,
    v: d,
    n: 1,
    gopT: 0,
    ...(cr ? { cr: 1 as const } : {}),
  };
  texts.push(muc);
  giuTranSo(texts, max);
  return muc;
}

/** Ghi một số phụ (hồi máu 'hoi' hoặc mất máu nhân vật 'mat') và giữ trần MAX_SO */
export function themSoPhu(
  texts: SoNoi[],
  x: number,
  y: number,
  s: string,
  c: string,
  loai: LoaiSoPhu,
  z = 1,
  max = MAX_SO,
): SoNoi {
  const muc: SoNoi = { x, y, s, c, z, t: 0, so: 1, loai };
  texts.push(muc);
  giuTranSo(texts, max);
  return muc;
}
