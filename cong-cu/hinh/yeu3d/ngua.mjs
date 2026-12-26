// Tọa kỵ dáng ngựa (T59, docs/87): ngựa thường, ngựa sừng kiếm, thiên mã có cánh. Có yên, tấm phủ, dây cương; ghế là chỗ người ngồi.
import { Than, V, goi, khungRieng } from './dung.mjs';
import { canhVu } from './canh.mjs';
const VANG = '#e8b04a', DO = '#c8322c';
/** mau: long, bung, bom (bờm), bom2 (chót bờm), mong (móng), phu (tấm phủ), phu2 (viền), mat */
export function ngua({ huong = 1, b = {}, mau: m, sung = 0, canh = null, tua = 1, lan = 0 } = {}) {
  const T = new Than();
  const p = { nhun: 0, lac: 0, chan: [[0, 0], [0, 0], [0, 0], [0, 0]], dau: [0, 0], quay: 0, ngang: 0, vo: 14, co: -10, nga: 0, ...b };
  const y0 = p.nhun, da = { c: m.long, c2: m.bung, kieu: 2, moc: 0.35, bong: lan ? 0.5 : 0.22, ...(lan ? { long: [0.7, 3.4, 15, 0.55, 0.3] } : {}) };
  const LUA = lan ? { bong: -5 } : {};
  const hong = [-17, 36 + y0 - p.nga, 0], vai = [13, 36.5 + y0 + p.nga, 0];
  const bung = V.add(V.mix(hong, vai, 0.5), [0, -1, 0]);
  const s = Math.sin(p.lac), c = Math.cos(p.lac);
  // thân: mông tròn, bụng thon, ngực nở
  T.non(hong, bung, 10.2, 9.2, { ...da, tron: 6 });
  T.non(bung, vai, 9.2, 10, { ...da, tron: 6 });
  T.cau(V.add(hong, [-3.5, 0.4, 0]), 9.6, { ...da, tron: 6 });
  T.cau(V.add(vai, [4.4, -1.4, 0]), 8.8, { ...da, tron: 6 });
  T.cau(V.add(vai, [-1, 5.4, 0]), 6.6, { ...da, tron: 6 });
  // bốn chân: khớp, cổ chân nhỏ, móng
  for (let i = 0; i < 4; i++) {
    const sau = i < 2, z = (i % 2 ? -1 : 1) * 5.6, [dx, dy] = p.chan[i];
    const LG = { c: m.long, c2: m.chan || m.long, kieu: 0, bong: 0.2 };
    let co, ban;
    if (sau) {
      const goc = V.add(hong, [-1, -3, z * 0.72]);
      ban = [hong[0] - 4 + dx, 3.2 + dy, z];
      co = V.add(ban, [-1.6 - dy * 0.4, 13.2 - dy * 0.2, 0]);
      const k = goi(goc, co, 13.4, 11.4, [1, 0.15, 0]);
      T.non(goc, k, 8.6, 4.6, { ...LG, tron: 5 });
      T.non(k, co, 4.2, 2.5, { ...LG, tron: 3 });
      T.non(co, V.add(ban, [-0.6, 2, 0]), 2.4, 1.9, { ...LG, c: m.chan || m.long, tron: 2 });
    } else {
      const goc = V.add(vai, [4, -5, z * 0.76]);
      ban = [vai[0] + 5 + dx, 3.2 + dy, z];
      const cc = V.add(ban, [-0.8 - dy * 0.35, 2, 0]);
      const k = goi(goc, cc, 14.2, 13.4, [1, 0.1, 0]);
      T.non(goc, k, 6.4, 3.1, { ...LG, tron: 5 });
      T.cau(k, 2.9, { ...LG, tron: 2 });
      T.non(k, cc, 2.5, 1.9, { ...LG, c: m.chan || m.long, tron: 2 });
    }
    // lông cổ chân xòe, móng
    T.non(V.add(ban, [-0.8, 3.2, 0]), V.add(ban, [-1, 0.6, 0]), 2.2, 3, { c: m.bom, tron: 1.6, long: [0.5, 2.4, 9, 0.8, 1] });
    T.non(V.add(ban, [0, -0.2, 0]), V.add(ban, [1.4, -2.2, 0]), 2.4, 3, { c: m.mong, bong: 0.7, tron: 0.4, nhom: 600 + i });
  }
  // cổ cong, đầu
  const goi0 = V.add(vai, [6, 5, 0]);
  const gay = V.add(vai, [17 + p.dau[0], 24.5 + p.dau[1], 0]);
  const giua = V.add(V.mix(goi0, gay, 0.55), [2.6, 0.6, 0]);
  T.non(V.add(vai, [3.6, 2, 0]), giua, 8.8, 6.2, { ...da, tron: 5 });
  T.non(giua, gay, 6.2, 4.9, { ...da, tron: 4 });
  const D = khungRieng(gay, p.quay, -36 + p.ngang);
  T.moi();
  T.cau(D(1, -0.4, 0), 5.2, { ...da, tron: 3 });
  T.non(D(2.4, -1.8, 0), D(9, -1.6, 0), 4.6, 3.2, { ...da, tron: 3 });
  T.non(D(8, -1.3, 0), D(15.4, -1.4, 0), 3.2, 2.6, { ...da, tron: 2.4 });
  T.cau(D(16, -1.6, 0), 2.7, { c: m.mui || m.bung, tron: 1.4 });
  T.non(D(10.4, -3.2, 0), D(14.8, -3.6, 0), 1.9, 1.7, { ...da, tron: 1.6 });
  for (const q of [-1, 1]) {
    T.non(D(0.4, 3.6, q * 2.6), D(-0.2, 9.2, q * 3.7), 1.9, 0.4, { c: m.long, det: 1.7, n: D.h(1, 0.1, q * 0.4), tron: 0.8 });
    T.cau(D(17.4, -0.8, q * 1.5), 0.7, { c: '#2a1a22', tron: 0.1, nhom: 880 + q });
    T.cau(D(5.4, 0.9, q * 3.6), 1.35, { c: m.mat || '#1c1420', bong: 1.6, tron: 0.1, nhom: 900 + q });
    T.non(D(3.4, 2.1, q * 3.4), D(7.4, 2, q * 2.9), 0.75, 0.5, { c: m.long, tron: 0.1, nhom: 905 + q });
  }
  // bờm: dải lông dọc gáy thổi về sau, đổ về phía người xem
  T.moi();
  const phia = huong === 2 ? -1 : 1;
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const g = u < 0.5 ? V.mix(D(0.4, 4.4, 0), V.add(giua, [-5, 3.4, 0]), u * 2) : V.mix(V.add(giua, [-5, 3.4, 0]), V.add(goi0, [-7.4, 4, 0]), (u - 0.5) * 2);
    const w = Math.sin(p.lac + i * 0.8) * 1.6;
    const d1 = V.add(g, [-6.4 - (i % 2), 2.4 + w * 0.6, phia * (2.2 + (i % 3))]);
    const d2 = V.add(d1, [-6 - (i % 3), -2 + w, phia * (2 + (i % 2) * 1.6)]);
    T.non(g, d1, 2.9, 2.6, { c: m.bom, c2: m.bom2, kieu: 1, moc: 8, tron: 1.4, ...LUA, long: [0.5, 5, 7, 0.8, 1] });
    T.non(d1, d2, 2.6, 0.4, { c: m.bom, c2: m.bom2, kieu: 1, moc: lan ? 5 : 1, tron: 1, ...LUA, u: [6, 12], long: [0.4, 5, 7, 0.8, 1] });
  }
  T.non(D(1, 4.6, 0), D(7, 3.6, 0.8), 2, 0.5, { c: m.bom, c2: m.bom2, kieu: 1, moc: 5, tron: 1 });
  // đuôi dài bay
  T.moi();
  const g0 = V.add(hong, [-11, 5, 0]);
  const xien = huong === 1 ? 1 : 2.4;
  for (let i = 0; i < 5; i++) {
    const q = (i - 2) * 0.9, w = s * 2.4, v = c * 1.8;
    T.ong([g0, V.add(g0, [-6, 2 + q, q * xien]), V.add(g0, [-13 - i % 2, -3 + w * 0.5 + q, q * 1.6 * xien + v * 0.4]), V.add(g0, [-19 + (i % 3), -13 + w + q * 2, q * 2 * xien + v]), V.add(g0, [-24 + (i % 2) * 3, -20 + w * 1.6 + q * 2, q * 2 * xien + v * 1.6])], 9, (t) => 2.3 + Math.sin(t * 3) * 1.4 - (t > 0.8 ? (t - 0.8) * 13 : 0), { c: m.bom, c2: m.bom2, kieu: 1, moc: lan ? 10 : 21, tron: 1.1, ...(lan ? { bong: -20 } : {}), long: [0.5, 6, 7, 0.8, 1] });
  }
  // yên cương
  const yen = V.add(V.mix(hong, vai, 0.55), [0, 9, 0]);
  if (tua) {
    for (const q of [-1, 1]) {
      T.nhom = 700 + q * 2;
      const n = V.nor([0, 0.16, q]);
      for (const [dy, r, k] of [[-5, 8.2, 0], [-10.4, 6.8, 0]]) {
        T.non(V.add(yen, [-5, dy, q * 9.6]), V.add(yen, [5, dy, q * 9.6]), r, r, { c: m.phu, det: 4.6, n, tron: 1.2, bong: 0.25 });
        T.non(V.add(yen, [-5, dy - 0.7, q * 9.1]), V.add(yen, [5, dy - 0.7, q * 9.1]), r + 1.3, r + 1.3, { c: m.phu2, det: 7, n, tron: 0.1, bong: 0.7 });
      }
      // hoa văn trên tấm phủ, tua mép dưới
      T.cau(V.add(yen, [0, -9, q * 11.6]), 2.1, { c: m.phu2, bong: 1, tron: 0.1, nhom: 720 + q });
      for (let i = -2; i <= 2; i++) T.non(V.add(yen, [i * 3.6, -18.4, q * 9.9]), V.add(yen, [i * 3.6 - 0.8, -22.6, q * 10.2]), 0.8, 1.2, { c: DO, tron: 0.2, nhom: 730 + q * 6 + i });
      // dây cương
      T.non(D(13.4, 0.6, q * 2.8), D(3.4, -3.6, q * 4.6), 0.6, 0.6, { c: VANG, bong: 0.8, tron: 0.1, nhom: 750 + q });
      T.non(D(3.4, -3.6, q * 4.6), D(0.4, 3, q * 4.4), 0.6, 0.6, { c: VANG, bong: 0.8, tron: 0.1, nhom: 750 + q });
      T.non(D(11.6, -2.4, q * 3.4), V.add(yen, [9, 0.6, q * 4.6]), 0.55, 0.55, { c: '#6a3424', tron: 0.1, nhom: 754 + q });
      // dây ngực có tua
      T.non(V.add(yen, [8, -6, q * 9.4]), V.add(vai, [13.4, -3.6, q * 1]), 0.95, 0.95, { c: m.phu2, bong: 0.8, tron: 0.4, nhom: 760 });
    }
    T.non(V.add(vai, [13.6, -3.8, 0]), V.add(vai, [13.8, -9, 0]), 1.3, 2, { c: DO, tron: 0.4, nhom: 764 });
    T.cau(V.add(vai, [13.6, -3.4, 0]), 1.8, { c: VANG, bong: 1.2, tron: 0.2, nhom: 765 });
    for (const [a, c1, r] of [[-7.4, m.phu2, 2.6], [7.2, m.phu2, 2.3]]) T.non(V.add(yen, [a, 1.4, -4]), V.add(yen, [a, 1.4, 4]), r, r, { c: c1, bong: 0.8, tron: 0.8, nhom: 770 });
    T.non(V.add(yen, [-5, 0.4, 0]), V.add(yen, [5, 0.4, 0]), 5.6, 5.4, { c: '#7a2c24', det: 1.8, n: [0, 1, 0], tron: 1.4, nhom: 771 });
    T.non(D(13.6, 1.4, -2), D(13.6, 1.4, 2), 0.9, 0.9, { c: VANG, bong: 0.8, tron: 0.1, nhom: 753 });
  }
  if (sung) {
    T.non(D(6, 2.6, 0), D(9.4, 6, 0), 1.9, 1.5, { c: VANG, bong: 1, tron: 0.5, nhom: 780 });
    T.non(D(8.6, 5.2, 0), D(20, 17.4, 0), 1.9, 0.3, { c: '#bfe4ff', c2: '#ffffff', kieu: 1, moc: 9, det: 2.4, n: [0, 0, 1], bong: 1.6, tron: 0.1, nhom: 781 });
  }
  if (lan) {
    // gạc hai nhánh, râu, mày lửa, lửa ở cổ chân
    for (const q of [-1, 1]) {
      T.nhom = 790 + q;
      const g = D(1.4, 3.8, q * 2.2), g1 = D(-3.4, 10.4, q * 4.6), g2 = D(-9.6, 15.4, q * 5.4);
      T.non(g, g1, 1.7, 1.3, { c: VANG, bong: 1, tron: 0.8 });
      T.non(g1, g2, 1.3, 0.3, { c: VANG, bong: 1, tron: 0.8 });
      T.non(g1, D(-1, 16.4, q * 6.4), 1.1, 0.3, { c: VANG, bong: 1, tron: 0.8 });
      T.ong([D(15.6, -1.6, q * 2.4), D(17.6, -5, q * 4), D(14.4, -9 + s, q * 5.4), D(11, -12 + c, q * 5)], 6, (t) => 0.75 - t * 0.5, { c: VANG, bong: 0.8, tron: 0.3, nhom: 795 + q });
      T.non(D(4.4, 2.6, q * 3), D(-2.6, 5.4, q * 7), 1.3, 0.3, { c: m.bom, c2: m.bom2, kieu: 1, moc: 3, tron: 0.3, nhom: 798 + q });
    }
    T.non(D(9, -4, 0), D(5, -11.4, 0), 2, 0.4, { c: m.bom, c2: m.bom2, kieu: 1, moc: 3.4, tron: 0.6, nhom: 801, ...LUA });
    // gai lửa dọc sống lưng phía mông
    for (let i = 0; i < 3; i++) T.non(V.add(hong, [2 - i * 5, 8.4 - i * 0.8, 0]), V.add(hong, [-4 - i * 5.4, 15 - i * 1.6 + s, 0]), 2.4, 0.3, { c: m.bom, c2: m.bom2, kieu: 1, moc: 4, tron: 0.8, nhom: 804, ...LUA });
  }
  if (canh) canhVu(T, V.add(vai, [-3, 6, 0]), { vai: p.vo, co: p.co, ...canh });
  T.nhom = 1000;
  T.k.ghe = V.add(yen, [0, 3, 0]);
  return T.k;
}
/** 10 nhịp: 0..3 đứng, 4..9 phi */
export function nhip(k) {
  if (k < 4) {
    const a = (k / 4) * 2 * Math.PI;
    return { nhun: Math.sin(a) * 0.5, lac: a, dau: [Math.sin(a) * 0.5, Math.sin(a - 0.7) * 1.2], vo: 26 + 7 * Math.sin(a), co: -14 - 6 * Math.cos(a) };
  }
  const a = ((k - 4) / 6) * 2 * Math.PI;
  const ch = (f, b, h) => [Math.cos(a + f) * b, Math.max(0, Math.sin(a + f)) * h];
  return {
    nhun: 1.2 + Math.sin(a * 2 + 0.6) * 1.6,
    nga: Math.sin(a + 0.4) * 1.8,
    lac: a,
    chan: [ch(0, 14, 9), ch(0.7, 14, 9), ch(3.5, 14, 10), ch(4.2, 14, 10)],
    dau: [1.5 + Math.sin(a) * 1.4, -4 + Math.sin(a + 1.2) * 1.8],
    ngang: 9,
    vo: 20 + 30 * Math.sin(a),
    co: -26 * Math.cos(a) - 4,
  };
}
export const HUONG = [[58, 24, 14], [14, 20, 8], [-124, 26, -8]];
