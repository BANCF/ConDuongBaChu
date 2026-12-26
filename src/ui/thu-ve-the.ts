// Vẽ tọa kỵ, linh thú lên các khung canvas trong trang Thú (T59, docs/87): sân khấu lớn có người ngồi trên lưng, và hình nhỏ trên từng thẻ.
import { taiHinh } from '../assets';
import { reducedMotion } from '../core/env';
import { heroOutfit } from '../core/ngoai-hinh';
import { THU, type ThuId } from '../data/thu-cuoi';
import { THU_GHE, THU_TAM } from '../data/thu-tam';
import { NGUOI, NGUOI_CAO } from '../data/nguoi-net';
import { thanNet } from '../render/nguoi-net';
import { moTam, nhipThu, thuHuong } from '../render/tam-thu';
import { canhDem } from './canh-dem';

const anh: Partial<Record<ThuId, HTMLImageElement | HTMLCanvasElement>> = {};
const dang = new Set<ThuId>();
function lay(id: ThuId): HTMLImageElement | HTMLCanvasElement | null {
  if (!anh[id] && !dang.has(id)) {
    dang.add(id);
    taiHinh(`hinh/ky/${id}.webp`)
      .then((i) => (anh[id] = moTam(id, i)))
      .catch(() => setTimeout(() => dang.delete(id), 8000));
  }
  return anh[id] ?? null;
}

let nen: HTMLCanvasElement | null = null;
/** Người trong tranh to bấy nhiêu so với tranh thú (thú gấp đôi cỡ cảnh) */
const NGUOI_K = (NGUOI_CAO * 2) / NGUOI.cao;
const LUN = 22;

function veCon(
  g: CanvasRenderingContext2D,
  id: ThuId,
  r: number,
  chay: boolean,
  t: number,
  cx: number,
  dat: number,
  k: number,
  nguoi: boolean,
) {
  const img = lay(id);
  if (!img) {
    return;
  }
  const [w, h, ax, ay] = THU_TAM[id];
  const T = reducedMotion ? 0 : t;
  const [i, tho] = nhipThu(chay, T);
  const n = thuHuong(id);
  const q = n === 1 ? 0 : r;
  g.save();
  g.translate(cx, dat);
  // một hướng thì xoay là lật lại
  g.scale(n === 1 && r === 2 ? -k : k, k * tho);
  const manh = (hang: number) => g.drawImage(img, i * w, hang * h, w, h, -ax, -ay, w, h);
  manh(q);
  const ghe = THU_GHE[id];
  const than = nguoi && ghe ? thanNet(heroOutfit()) : null;
  if (than && ghe) {
    const [gx, gz] = ghe[q][i];
    g.drawImage(
      than,
      0,
      (n === 1 ? 1 : r) * NGUOI.h,
      NGUOI.w,
      NGUOI.h,
      gx * 2 - NGUOI.x * NGUOI_K,
      -gz * 2 + LUN - NGUOI.y * NGUOI_K,
      NGUOI.w * NGUOI_K,
      NGUOI.h * NGUOI_K,
    );
    manh(q + n);
  }
  g.restore();
}

export interface SanThu {
  id: ThuId;
  huong: number;
  chay: boolean;
}
let san: SanThu | null = null;
let raf = 0;
let luc = 0;

function nhip(now: number): void {
  raf = 0;
  const cv = document.querySelector<HTMLCanvasElement>('#book canvas.thu-san');
  const the = document.querySelectorAll<HTMLCanvasElement>('#book canvas.thu-cv');
  if (!cv && !the.length) {
    return;
  }
  raf = requestAnimationFrame(nhip);
  // 30 hình một giây là đủ mượt cho dáng chạy sáu nhịp
  if (now - luc < 32) {
    return;
  }
  luc = now;
  const t = now / 1000;
  if (cv && san) {
    const g = cv.getContext('2d')!;
    // giữ chiều cao, bề ngang theo khung đang hiện: khung dẹt của điện thoại không cắt mất đầu người
    const rong = Math.round((cv.height * cv.clientWidth) / Math.max(1, cv.clientHeight)) || cv.width;
    if (Math.abs(cv.width - rong) > 2) {
      cv.width = rong;
    }
    if (nen?.width !== cv.width) {
      nen = canhDem(cv.width, cv.height, true);
    }
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(nen, 0, 0);
    const ky = THU[san.id].loai === 'ky';
    veCon(g, san.id, san.huong, san.chay, t, cv.width / 2, cv.height * 0.84, ky ? 1.72 : 2.7, ky);
  }
  for (const c of the) {
    const id = c.dataset.thu as ThuId;
    const g = c.getContext('2d')!;
    const [w, h, ax, ay] = THU_TAM[id];
    const k = Math.min((c.width - 8) / w, (c.height - 8) / h);
    g.clearRect(0, 0, c.width, c.height);
    veCon(g, id, 1, c.matches(':hover'), t, (c.width - w * k) / 2 + ax * k, (c.height - h * k) / 2 + ay * k, k, false);
  }
}

/** Gọi mỗi lần trang vẽ lại chữ: khung canvas mới thì vẽ tiếp từ khung hình sau */
export function dongBoThu(s: SanThu): void {
  san = s;
  if (!raf) {
    raf = requestAnimationFrame(nhip);
  }
}
