// Vẽ tọa kỵ, linh thú lên các khung canvas trong trang Thú (T59, docs/87): sân khấu lớn có người ngồi trên lưng, và hình nhỏ trên từng thẻ.
import { taiHinh } from '../assets';
import { reducedMotion } from '../core/env';
import { heroOutfit } from '../core/ngoai-hinh';
import { HAO_THU } from '../data/hao-thu';
import { THU, type ThuId } from '../data/thu-cuoi';
import { BAY_DUOI, BAY_NHIP } from '../data/thu-bay';
import { THU_GHE, THU_TAM } from '../data/thu-tam';
import { NGUOI, NGUOI_CAO } from '../data/nguoi-net';
import { thanNet } from '../render/nguoi-net';
import { boi } from '../render/hao-thu';
import { DAI_GIAY, laBay, mauCucQuang, uon } from '../render/thu-bay';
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

/** Dải cực quang sau đuôi tọa kỵ bay, vẽ trong khung của trang (gốc tọa độ ở chân con thú, điểm của tranh) */
function dai(g: CanvasRenderingContext2D, id: ThuId, i: number, t: number): void {
  const [dx, dz] = BAY_DUOI[id]![0][i];
  let px = dx * 2;
  let py = -dz * 2;
  g.save();
  g.lineCap = 'round';
  for (let j = 1; j <= 24; j++) {
    const u = j / 24;
    const a = u * DAI_GIAY;
    const w = uon(a, t - a) * 2.2;
    const x = dx * 2 + -230 * u;
    const y = -dz * 2 + w * 0.8 - 26 * u;
    g.strokeStyle = mauCucQuang(u);
    for (const [r, m] of [
      [17, 0.2],
      [8, 0.42],
    ]) {
      g.globalAlpha = m * (1 - u);
      g.lineWidth = r * (1 - 0.4 * u);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(x, y);
      g.stroke();
    }
    g.lineWidth = 1.8;
    g.globalAlpha = 0.5 * (1 - u);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - 26 * Math.abs(Math.sin(j * 1.9 + t * 5)) * (1 - 0.5 * u));
    g.stroke();
    g.strokeStyle = '#f2fffb';
    g.globalAlpha = 0.8 * (1 - u);
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(x, y);
    g.stroke();
    px = x;
    py = y;
  }
  g.restore();
}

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
  const [i, tho] = nhipThu(id, chay, T);
  const n = thuHuong(id);
  const q = n === 1 ? 0 : r;
  g.save();
  g.translate(cx, dat);
  // một hướng thì xoay là lật lại
  g.scale(n === 1 && r === 2 ? -k : k, k * tho);
  if (nguoi && laBay(id)) {
    dai(g, id, i, T);
    // bóng mờ của nhịp vây trước
    g.globalAlpha = 0.16;
    g.drawImage(img, ((i + BAY_NHIP[id]! - 1) % BAY_NHIP[id]!) * w, q * h, w, h, -ax, -ay, w, h);
    g.globalAlpha = 1;
  }
  const manh = (hang: number) => g.drawImage(img, i * w, hang * h, w, h, -ax, -ay, w, h);
  if (nguoi) {
    // quầng sáng ôm sát hình, thở nhẹ
    g.shadowColor = HAO_THU[id].c;
    g.shadowBlur = (22 + 8 * Math.sin(T * 2.4)) * HAO_THU[id].m;
    manh(q);
    g.shadowBlur = 0;
  }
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

/** Sao lấp lánh quanh con thú trên sân khấu, cùng màu với ngoài cảnh */
function saoSan(g: CanvasRenderingContext2D, id: ThuId, t: number, cx: number, dat: number, k: number): void {
  if (reducedMotion) {
    return;
  }
  const [w, h, ax, ay] = THU_TAM[id];
  const { h: c, m } = HAO_THU[id];
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 12; j++) {
    const tt = t * 0.62 + j * 0.618;
    const v = Math.floor(tt);
    const s = Math.sin((tt - v) * Math.PI);
    const x = cx + (boi(v, j + 1) * 1.1 - 0.05) * w * k - ax * k;
    const y = dat - ay * k + boi(v + 7, j + 3) * h * k;
    const r = (9 + 9 * boi(v, j + 5)) * s * m;
    g.globalAlpha = 0.95 * s;
    for (const [mau, day] of [
      [c, 0.16],
      ['#ffffff', 0.08],
    ] as const) {
      g.fillStyle = mau;
      g.beginPath();
      for (let q = 0; q < 8; q++) {
        const a = (q * Math.PI) / 4;
        const R = q % 2 ? r * day : r;
        g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
      }
      g.fill();
    }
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
    const k = laBay(san.id) ? 1.3 : ky ? 1.72 : 2.7;
    veCon(g, san.id, san.huong, san.chay, t, cv.width / 2, cv.height * 0.84, k, ky);
    saoSan(g, san.id, t, cv.width / 2, cv.height * 0.84, k);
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
