// Đài đá của trận truyền tống và cổng qua khu (T101, docs/108): bệ khắc bát quái vẽ tay, xoáy linh khí giữa bệ, tinh thạch bốn góc.
import { reducedMotion } from '../core/env';
import { clamp } from '../core/math';
import { net } from './net';
import { veCongKhuNet } from './net/nhip';
import { UNIT, coVe, drawSprite, gfx } from './view';

export type KieuDai = 'dai/tran_dich' | 'dai/cong_khu';

/** Miệng xoáy rộng bấy nhiêu (đơn vị sân) và đầu tinh thạch lệch tâm bấy nhiêu điểm ảnh của cảnh; đo trên tranh */
const DAI: Record<KieuDai, { xoay: number; tinh: [number, number][] }> = {
  'dai/tran_dich': {
    xoay: 20,
    tinh: [
      [-56, -57],
      [56, -57],
      [-57, 15],
      [57, 15],
    ],
  },
  'dai/cong_khu': {
    xoay: 15,
    tinh: [
      [-46, -42],
      [46, -42],
      [-47, 19],
      [46, 19],
    ],
  },
};
const LAM = '#7ae3ff';

/** Xoáy tụ chạy lặp êm: hai lượt lệch pha, lượt nào cũng hiện dần rồi tan */
export function xoayTu(x: number, y: number, r: number, t: number, el: string, alpha: number, ngang = 1, sang = 0.4): void {
  for (const pha of [0, 0.5]) {
    const k = (t + pha) % 1;
    net.chung('tu', x, y, r, k, { el, alpha: alpha * Math.sin(k * Math.PI), sang, ngang, goc: 0.5 });
  }
}

/** Vẽ bệ và xoáy. Trả false khi chưa có tranh, để nơi gọi vẽ vòng sáng kiểu cũ. dung: 0..1 đứng chờ dịch chuyển */
export function veDaiTran(f: KieuDai, x: number, y: number, r: number, khoa: boolean, dung: number, T: number): boolean {
  if (!coVe(f)) {
    return false;
  }
  // bệ là mặt đất: nằm dưới bóng và chân người
  drawSprite(f, x, y, { d: 20, lit: 1, t: khoa ? '#8a8494' : undefined });
  if (!net.bat()) {
    return true;
  }
  if (!khoa) {
    const t = reducedMotion ? 0.3 : T;
    const nhip = reducedMotion ? 0.85 : 0.8 + 0.2 * Math.sin(T * 2.6 + x);
    const d = DAI[f];
    xoayTu(x, y, d.xoay * 0.74, t * 0.45, LAM, 0.85, 1.36, 0.6);
    for (const [dx, dy] of d.tinh) {
      gfx.glow(x + dx / UNIT, y + dy / UNIT, 7, LAM, 0.75 * nhip);
    }
    if (!reducedMotion && Math.random() < 0.12 + dung * 0.5) {
      const a = Math.random() * Math.PI * 2;
      net.hat({
        x: x + Math.cos(a) * d.xoay,
        y: y + Math.sin(a) * d.xoay * 0.72,
        el: LAM,
        soLuong: 1,
        tocDo: 4,
        co: 1.8,
        doi: 1.3,
        bayLen: 34,
        alpha: 0.8,
      });
    }
  }
  veCongKhuNet(x, y, r, khoa, clamp(dung, 0, 1), T, reducedMotion, DAI[f].xoay);
  return true;
}
