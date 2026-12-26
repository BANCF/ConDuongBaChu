// Bảng tọa kỵ (T59, docs/87): mỗi con dựng từ mô hình nào, cỡ ô, tâm nhìn, phóng.
import { V } from './dung.mjs';
import { canhVu } from './canh.mjs';
import * as H from './ho.mjs';
import * as HL from './ho_ly.mjs';
import * as N from './ngua.mjs';
import * as Q from './quy.mjs';
import * as U from './ung.mjs';

const O_VAN = { long: '#4a3f5c', bung: '#2a2236', bom: '#1c1626', bom2: '#6a5a8c', mong: '#c8a050', chan: '#2c2438', mui: '#2a2030', phu: '#8a2a30', phu2: '#e0a848', mat: '#ffb03a' };
const BACH_KIEM = { long: '#f2f4fa', bung: '#c4cce0', bom: '#9cc4ec', bom2: '#e8f6ff', mong: '#6a86b8', mui: '#d8c0c4', phu: '#2c5a9c', phu2: '#d8e8f8', mat: '#2a6ad8' };
const THIEN_MA = { long: '#fffaf2', bung: '#dcd4e8', bom: '#ffe9b0', bom2: '#fffdf4', mong: '#f0c050', mui: '#f0c8c0', phu: '#a8283c', phu2: '#f6c860', mat: '#4a7ae0' };

const VIEM_LAN = { long: '#b8321e', bung: '#f0b048', bom: '#e8501c', bom2: '#ffb02a', mong: '#ffd060', chan: '#7c1c1c', mui: '#e0803a', phu: '#28305c', phu2: '#f0c050', mat: '#ffe040' };

/** yên và tấm phủ cho con không phải ngựa: tam là giữa lưng, rong là nửa bề ngang */
function yen(T, tam, rong, [phu, vien], dai = 1) {
  for (const q of [-1, 1]) {
    const n = V.nor([0, 0.3, q]);
    T.nhom = 700 + q * 2;
    for (const [dy, r] of [[-3, 7.4], [-8, 6]]) {
      T.non(V.add(tam, [-5 * dai, dy, q * rong]), V.add(tam, [5 * dai, dy, q * rong]), r, r, { c: phu, det: 4.4, n, tron: 1.2, bong: 0.25 });
      T.non(V.add(tam, [-5 * dai, dy - 0.7, q * (rong - 0.5)]), V.add(tam, [5 * dai, dy - 0.7, q * (rong - 0.5)]), r + 1.2, r + 1.2, { c: vien, det: 7, n, tron: 0.1, bong: 0.7 });
    }
    T.cau(V.add(tam, [0, -7, q * (rong + 1.9)]), 2, { c: vien, bong: 1, tron: 0.1, nhom: 720 + q });
    for (let i = -2; i <= 2; i++) T.non(V.add(tam, [i * 3.4, -15, q * (rong + 0.2)]), V.add(tam, [i * 3.4 - 0.8, -19, q * (rong + 0.4)]), 0.8, 1.2, { c: '#c8322c', tron: 0.2, nhom: 730 + q * 6 + i });
  }
  for (const a of [-7, 7]) T.non(V.add(tam, [a, 2, -3.6]), V.add(tam, [a, 2, 3.6]), 2.2, 2.2, { c: vien, bong: 0.8, tron: 0.8, nhom: 770 });
  T.non(V.add(tam, [-5, 1, 0]), V.add(tam, [5, 1, 0]), 5.4, 5.2, { c: '#7a2c24', det: 1.8, n: [0, 1, 0], tron: 1.4, nhom: 771 });
  T.k.ghe = V.add(tam, [0, 3.4, 0]);
}

const TIM = '#7a3ad0', TIM2 = '#d08cff', TIM3 = '#4a1c94';
function suVuong(o) {
  return H.ho({
    ...o, su: 1, mau: { CAM: '#e8bc74', TR: '#fdeccb', VAN: '#5a3a3c', kieu: 2 },
    them(T, { vai, eo, D, p, duoi }) {
      // bờm tím ba vòng quanh cổ và đầu
      const LG = [0.6, 4, 7, 0.8, 1];
      for (let v = 0; v < 3; v++) {
        T.nhom = 810 + v;
        const n = 13 - v;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI + v * 0.24, cy = Math.cos(a), cz = Math.sin(a);
          const r = 7.4 + v * 1.4, x = -2.4 - v * 5.2, d = 9.4 + v * 1.2 + (i % 2) * 1.8, w = Math.sin(p.lac + i * 1.7 + v) * 0.9;
          const g = D(x, cy * r - v * 1.4, cz * r), h = D(x - 6.4 - v * 1.4, cy * (r + d) - v * 2.6 + w, cz * (r + d * 0.82));
          T.non(g, h, 3.9, 0.5, { c: v === 2 ? TIM3 : TIM, c2: v === 2 ? TIM : TIM2, kieu: 1, moc: 5.6, tron: 1, long: LG });
        }
      }
      // chỏm đuôi tím
      const q = duoi.at(-1), hg = V.nor(V.sub(q, duoi.at(-2)));
      T.nhom = 820;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 2 * Math.PI;
        T.non(V.add(q, hg, -5), V.add(V.add(q, hg, 7 + (i % 2) * 2), [Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4]), 3.4, 0.4, { c: TIM, c2: TIM2, kieu: 1, moc: 6, tron: 1.2, long: LG });
      }
      canhVu(T, V.add(vai, [-4, 9, 0]), { vai: p.vo ?? 26, co: p.co ?? -14, to: 1.08, mau: ['#f4e4ff', '#8a4cd8', '#e8d0fa', '#6a34b4', '#ffffff', '#f6e8ff'] });
      yen(T, V.add(eo, [1, 9, 0]), 10, ['#2c2a5c', '#f0c050']);
    },
  });
}
function suNhip(k) {
  const n = H.nhip(k), a = k < 4 ? (k / 4) * 2 * Math.PI : ((k - 4) / 6) * 2 * Math.PI;
  return k < 4 ? { ...n, vo: 28 + 8 * Math.sin(a), co: -14 - 6 * Math.cos(a) } : { ...n, vo: 24 + 30 * Math.sin(a), co: -26 * Math.cos(a) - 4 };
}
const tuyetUng = (o) => U.ung({
  ...o, mau: { NAU: '#b8cce8', SAM: '#4a6ab0', VANG: '#eaf4ff', KEM: '#ffffff', TR: '#ffffff', MO: '#f0b040' },
  them(T, { K }) { yen(T, K(-0.5, 6.4, 0), 6.4, ['#2a4c8c', '#d8ecff'], 0.7); },
});

/** tọa kỵ: [hàm dựng, nhịp, ba góc quay, cỡ ô, tâm nhìn, điểm cảnh cho một đơn vị] */
export const TOA_KY = {
  o_van: [(o) => N.ngua({ ...o, mau: O_VAN }), N.nhip, N.HUONG, 128, 108, [0, 34, 0], 1],
  bach_kiem: [(o) => N.ngua({ ...o, mau: BACH_KIEM, sung: 1 }), N.nhip, N.HUONG, 128, 112, [0, 36, 0], 1],
  thien_ma: [
    (o) => N.ngua({ ...o, mau: THIEN_MA, canh: { mau: ['#fffdf6', '#ffd890', '#fff6e4', '#e8d0e8', '#ffffff', '#fff2cc'] } }),
    N.nhip, N.HUONG, 144, 128, [0, 40, 0], 1,
  ],
  viem_lan: [(o) => N.ngua({ ...o, mau: VIEM_LAN, lan: 1 }), N.nhip, N.HUONG, 136, 124, [0, 38, 0], 1],
  tu_su: [suVuong, suNhip, H.HUONG, 144, 124, [0, 40, 0], 1],
  tuyet_ung: [tuyetUng, U.nhip, U.HUONG, 152, 140, [0, 38, 0], 0.8],
};

const nganHo = (o) => H.ho({ ...o, b: { ...o.b, tran: 1 }, mau: { CAM: '#f2f5fc', TR: '#ffffff', VAN: '#38487c' } });
/** linh thú theo người: cùng mô hình với yêu thân, thu nhỏ; doi: xoay sắc màu nóng (độ) lúc đóng gói */
export const LINH_THU = {
  nguyet_ho: [(o) => HL.hoLy({ ...o, duoi: 3 }), HL.nhip, HL.HUONG, 58, 52, [-4, 38, 0], 2.25],
  ngan_ho: [nganHo, H.nhip, H.HUONG, 60, 48, [0, 34, 0], 2.25],
  kim_bang: [U.ung, U.nhip, U.HUONG, 60, 54, [0, 40, 0], 2.3],
  ngoc_quy: [Q.quy, Q.nhip, Q.HUONG, 56, 44, [-4, 32, 0], 2.4],
};
