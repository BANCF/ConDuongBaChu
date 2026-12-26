// Mãnh hổ: vai gồ, đầu thấp, bờm má xù, nanh dài, giáp vai sắt viền vàng.
import { Than, V, goi, khungRieng } from './dung.mjs';
const MAU = { CAM: '#e8842a', VAN: '#2a1620', TR: '#f8ecd8', SAT: '#4a4a62', VANG: '#e8a83a', kieu: 3 };
const LONG = (a, d, k, n = 0.8, l = 1.4) => [a, d, k, n, l];
/** them(T, moc): vẽ thêm phần riêng của con khác dùng chung khung này (tọa kỵ T59); su: đầu sư tử, không vằn mặt, không giáp */
export function ho({ huong = 1, b = {}, mau = {}, su = 0, them = null } = {}) {
  const { CAM, VAN, TR, SAT, VANG, kieu } = { ...MAU, ...mau };
  const T = new Than();
  const p = { nhun: 0, lac: 0, chan: [[0, 0], [0, 0], [0, 0], [0, 0]], dau: [0, 0], quay: 0, ngang: 0, ham: 0, vuon: 0, thap: 0, nang: 0, xoe: 1, tran: 0, ...b }; // tran: 1 là không mặc giáp (hư ảnh)
  const y0 = p.nhun;
  const hong = [-20 - p.vuon * 0.5, 32 + y0 - p.nang * 0.4, 0], vai = [15 + p.vuon, 33.5 + y0 - p.thap + p.nang, 0];
  const eo = V.add(V.mix(hong, vai, 0.46), [0, -0.5, 0]);
  const VA = { c: CAM, c2: kieu === 3 ? VAN : TR, kieu, ...(kieu === 3 ? {} : { bong: 0.15 }) };
  // đuôi dài khoanh vằn, chót đen
  const s = Math.sin(p.lac), s2 = Math.cos(p.lac);
  const g = V.add(hong, [-9, 4, 0]);
  const dg = huong === 1 ? [[-12, 2, 1], [-23, 13 + s * 2, 2], [-20 + s2 * 2, 29 + s * 2, 3], [-28 + s * 3, 37, 3]] : [[-10, 1, 3], [-15, 12 + s * 2, 13], [-14, 30, 14 + s2 * 2], [-15, 38 + s, 22 + s * 3]];
  T.ong([g, ...dg.map((d) => V.add(g, d))], 14, (t) => 3.5 - t * 0.5 + (t > 0.9 ? -1.6 * (t - 0.9) * 10 : 0), { ...VA, moc: kieu === 3 ? 7 : 0.4, tron: 2, long: LONG(0.7, 3.4, 9) });
  // thân
  T.moi();
  T.non(hong, eo, 10.4, 8.2, { ...VA, long: LONG(0.7, 4.6, 18), u: [40, 22], tron: 5 });
  T.non(eo, vai, 8.2, 12, { ...VA, long: LONG(0.7, 4.6, 18), u: [22, 1], tron: 5 });
  T.cau(V.add(vai, [-1, 5.5, 0]), 9.4, { ...VA, long: LONG(0.7, 4.6, 16), tron: 5 }); // gù vai
  T.cau(V.add(vai, [5, -4, 0]), 10, { ...VA, long: LONG(0.9, 4.6, 14), tron: 5 });
  for (let i = 0; i < 4; i++) {
    const sau = i < 2, z = (i % 2 ? -1 : 1) * (sau ? 7.6 : 7.8), [dx, dy] = p.chan[i];
    const LG = { ...VA, moc: kieu === 3 ? 6.5 : 0.4 };
    let ban, co;
    if (sau) {
      const goc = V.add(hong, [1, -2, z * 0.72]);
      ban = [hong[0] - 1 + dx, 2.8 + dy, z];
      co = V.add(ban, [-4.6 - dy * 0.5, 8.4 - dy * 0.12, 0]);
      const k = goi(goc, co, 13, 12, [1, 0.12, 0]);
      T.non(goc, k, 9, 4.8, { ...LG, long: LONG(0.7, 4, 12), tron: 4 });
      T.non(k, co, 4.6, 2.9, { ...LG, tron: 3 });
      T.non(co, ban, 2.9, 3.2, { ...LG, tron: 2.4 });
    } else {
      const goc = V.add(vai, [3, -5, z * 0.82]);
      ban = [vai[0] + 4 + dx, 2.8 + dy, z];
      const k = goi(goc, V.add(ban, [-0.8, 3, 0]), 12.6, 12, [-1, 0.1, 0]);
      T.non(goc, k, 7.8, 4.9, { ...LG, long: LONG(0.7, 4, 12), tron: 4 });
      T.non(k, V.add(ban, [-0.6, 1.5, 0]), 4.7, 3.6, { ...LG, tron: 3 });
    }
    // bàn chân to, vuốt
    T.non(ban, V.add(ban, [3.4, -0.2, 0]), 4, 3.7, { c: TR, tron: 2 });
    for (const q of [-2.2, 0, 2.2]) T.non(V.add(ban, [5.6, -0.6, q]), V.add(ban, [8.6, -2, q * 1.15]), 1, 0.35, { c: '#fff4d8', tron: 0.2, nhom: 600 + i });
  }
  // cổ
  const dau = V.add(vai, [19 + p.dau[0], 11.5 + p.dau[1], 0]);
  T.non(V.add(vai, [3, 2, 0]), V.add(dau, [-3, -1, 0]), 11, 8.4, { ...VA, moc: kieu === 3 ? 6 : 0.4, long: LONG(1.2, 5, 14), tron: 5 });
  // đầu
  const D = khungRieng(dau, p.quay, p.ngang);
  T.moi();
  T.cau(dau, 9.4, { ...VA, moc: kieu === 3 ? 0.001 : 2, c2: CAM, long: LONG(0.4, 3, 16), tron: 3 });
  // bờm má trắng xù
  for (const s of [-1, 1]) {
    for (const [x, y, z, r, c] of [[-3, -11.5, 6.5, 3.6, TR], [-6, -8, 11, 3.6, TR], [-8, -2.5, 14, 3.4, TR], [-8.5, 3.4, 13.6, 3, CAM], [-7, 8.4, 11, 2.6, CAM]])
      T.non(D(0.5, y * 0.24, s * z * 0.42), D(x, y, s * z), r + 1.2, 0.4, { c, c2: VAN, kieu: 1, moc: 11.5, tron: 1.2, long: LONG(0.5, 3, 7, 0.9) });
    // tai tròn
    T.non(D(-2.4, 7, s * 5.8), D(-3.4, 11.4, s * 8.2), 3.7, 2.6, { c: CAM, det: 2.2, n: D.h(1, 0.1, s * 0.3), tron: 1 });
    T.non(D(-1.2, 7.4, s * 6), D(-2, 10.8, s * 7.8), 2.2, 1.5, { c: '#5a2a30', det: 2.4, n: D.h(1, 0.1, s * 0.3), tron: 0.2 });
  }
  // mõm to
  for (const s of [-1, 1]) T.non(D(5, -2.6, s * 2), D(11.6, -4.2, s * 2.3), 4.2, 3.2, { c: TR, tron: 1.6 });
  T.non(D(4, 1.6, 0), D(12.4, -0.8, 0), 4, 2.4, { c: CAM, tron: 2 });
  T.non(D(13.8, -1.4, -1.2), D(13.8, -1.4, 1.2), 1.5, 1.5, { c: '#c86a6a', bong: 0.8, tron: 0.4 });
  // hàm, họng, nanh
  const h = p.ham;
  T.non(D(3, -6.4, 0), D(10, -7.6 - h, 0), 3.8, 2.7, { c: TR, tron: 1 });
  if (h) T.non(D(4, -5.2, 0), D(11, -6 - h * 0.55, 0), 3.4, 2.2, { c: '#8a1c2c', tron: 0.1, nhom: 700 });
  for (const s of [-1, 1]) {
    T.non(D(12, -5.4, s * 2.7), D(12.4, -12.4 - h * 0.3, s * 2.9), 1.25, 0.4, { c: '#fffaf0', bong: 0.6, tron: 0.1, nhom: 702 + s });
    if (h) T.non(D(10, -6.6 - h, s * 1.9), D(10.6, -3.8 - h * 0.7, s * 2), 0.95, 0.35, { c: '#fffaf0', tron: 0.1, nhom: 705 + s });
    // mắt vàng rực, gờ mày
    T.non(D(8.4, 1.4, s * 2.8), D(6, 3.2, s * 6.8), 1.9, 0.8, { c: '#ffd23a', kieu: 9, tron: 0.1, nhom: 900 + s });
    T.non(D(9.4, 3, s * 1.8), D(5.6, 6, s * 7.6), 1.15, 0.8, { c: VAN, tron: 0.1, nhom: 910 + s });
    T.non(D(5, 5.6, s * 2.4), D(4, 7, s * 5.6), 1.2, 0.5, { c: TR, tron: 0.1, nhom: 915 + s });
    if (su) continue;
    // vằn má, vằn trán
    T.non(D(2.6, -0.4, s * 8.4), D(-1.8, 1, s * 10.4), 1, 0.4, { c: VAN, tron: 0.1, nhom: 920 + s });
    T.non(D(1.6, -4, s * 9), D(-3, -3.6, s * 11.4), 1, 0.4, { c: VAN, tron: 0.1, nhom: 925 + s });
    T.non(D(3.6, 7.6, s * 1.2), D(-1, 9.4, s * 4.4), 1, 0.4, { c: VAN, tron: 0.1, nhom: 930 + s });
  }
  if (!su) T.non(D(6.6, 5.4, 0), D(-2, 9.6, 0), 1.1, 0.6, { c: VAN, tron: 0.1, nhom: 935 });
  // bờm dựng dọc gáy tới giữa lưng, chót như than hồng
  T.moi();
  const gay = [D(1, 8.5, 0), D(-6, 8, 0), V.add(vai, [6, 13.5, 0]), V.add(vai, [-1, 14.5, 0]), V.add(vai, [-8, 11, 0]), V.add(vai, [-15, 7.5, 0])];
  if (!su) gay.forEach((q, i) => {
    for (const s of i % 2 ? [-0.7, 0.7] : [0]) T.non(V.add(q, [1.5, -3, s * 2.4]), V.add(q, [-7.5 - (i % 3), 5.6 - i * 0.5, s * 4.5]), 3.4, 0.4, { c: VAN, c2: '#ff7a1e', kieu: 1, moc: 5.6, bong: -7, tron: 1, long: LONG(0.5, 3, 6, 0.9) });
  });
  // giáp vai: hai lớp mảnh sắt viền vàng, đinh nhọn
  for (const s of p.tran || su ? [] : [-1, 1]) {
    for (const [i, y, r, x] of [[0, 2.5, 7.6, 1.5], [1, 7.6, 6.6, 0.5]]) {
      T.nhom = 940 + s * 3 + i;
      const q = V.add(vai, [x, y, s * (11.6 - i * 1.5)]), n = V.nor([0, 0.32 + i * 0.35, s]);
      T.non(V.add(q, [-2, 0, 0]), V.add(q, [2.4, 0, 0]), r, r, { c: SAT, det: 2.7, n, bong: 0.8, tron: 0.3 });
      T.non(V.add(q, [-2, -0.6, -s * 0.9]), V.add(q, [2.4, -0.6, -s * 0.9]), r + 1.2, r + 1.2, { c: VANG, det: 6, n, bong: 0.9, tron: 0.1 });
    }
    T.nhom = 960 + s;
    T.non(V.add(vai, [0.5, 11, s * 9.4]), V.add(vai, [-2.5, 21, s * 14]), 2.4, 0.3, { c: VANG, bong: 1, tron: 0.6 });
    T.cau(V.add(vai, [1.6, 2.2, s * 15]), 1.9, { c: '#d83a2a', bong: 1.2, nhom: 965 + s });
  }
  them?.(T, { duoi: dg.map((d) => V.add(g, d)), hong, vai, eo, dau, D, p, huong });
  T.nhom = 1000;
  return T.k;
}
/** 14 nhịp: 0..3 đứng, 4..9 chạy, 10 lấy đà, 11 vồ, 12 thu, 13 trúng đòn */
export function nhip(k) {
  if (k < 4) { const a = (k / 4) * 2 * Math.PI; return { nhun: Math.sin(a) * 0.8, lac: a, dau: [0, Math.sin(a - 0.6) * 1] }; }
  if (k < 10) {
    const a = ((k - 4) / 6) * 2 * Math.PI;
    const ch = (f, b) => [Math.cos(a + f) * b, Math.max(0, Math.sin(a + f)) * 5];
    return { nhun: Math.abs(Math.sin(a)) * 1.8 - 0.6, lac: a, chan: [ch(0, 8), ch(Math.PI, 8), ch(Math.PI, 8), ch(0, 8)], dau: [1, -2 + Math.sin(a * 2)], };
  }
  return [
    { nhun: -4, thap: 5, vuon: -3, lac: 2.2, chan: [[3, 0], [1, 0], [-1, 0], [2, 0]], dau: [0, -4], ngang: 4, ham: 2 },
    { nhun: 3, nang: 5, vuon: 5, lac: 4.2, chan: [[-8, 2], [-5, 0], [10, 15], [7, 8]], dau: [3, -2], ham: 6, ngang: 2 },
    { nhun: -2, thap: 3, vuon: 2, lac: 5.2, chan: [[-3, 0], [-1, 0], [6, 0], [2, 0]], dau: [2, -5], ham: 3 },
    { nhun: 1, nang: 1, vuon: -3, lac: 1, chan: [[2, 0], [0, 0], [2, 2], [4, 0]], dau: [-4, 2], ngang: 20, ham: 4 },
  ][k - 10];
}
export const HUONG = [[60, 24, 20], [18, 20, 12], [-126, 26, -8]];
export function thu() {
  const kh = [];
  for (const h of [1, 0, 2]) for (const k of [0, 5, 7, 10, 11, 13]) {
    const [yaw, pitch, q] = HUONG[h];
    kh.push({ ten: `${[1, 0, 2].indexOf(h)}-${String(k).padStart(2, '0')}`, yaw, pitch, k: ho({ huong: h, b: { quay: q, ...nhip(k) } }) });
  }
  return { khung: kh, co: { w: 120, h: 92, ss: 4, C: [0, 32, 0] } };
}
