// Huyền Quy: rùa thần mai núi viền vàng, tinh thể ngọc mọc trên mai, đầu rồng có sừng, đuôi rắn.
import { Than, V, goi, khungRieng } from './dung.mjs';
const DA = '#5b7f86', DAM = '#2c4a5c', MAI = '#3f6a5e', RANH = '#14262e', VANG = '#e0a23a', NGOC = '#6ff0d2', KEM = '#e6dcb8';
/** mai: vòm ô sáu cạnh, viền vàng gấp khúc. m: tâm, N: hướng đỉnh mai */
export function maiQuy(T, m, N) {
  T.nhom = 40;
  T.cau(V.add(m, N, 1), 25, { c: MAI, c2: RANH, kieu: 5, det: 1.42, n: N, bong: 0.55 });
  T.nhom = 41;
  const e1 = V.nor([N[1], -N[0], 0]), e2 = [0, 0, 1];
  const vong = (a, r, h) => V.add(V.add(V.add(m, e1, Math.cos(a) * r), e2, Math.sin(a) * r), N, h);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 2 * Math.PI, c = ((i + 1) / 18) * 2 * Math.PI, g = (a + c) / 2;
    T.non(vong(a, 25.6, -2.6), vong(g, 27.6, -4), 2.3, 2.5, { c: VANG, bong: 0.9, tron: 0.8 });
    T.non(vong(g, 27.6, -4), vong(c, 25.6, -2.6), 2.5, 2.3, { c: VANG, bong: 0.9, tron: 0.8 });
  }
}
/** ba ngọn núi tuyết, thông xanh dưới chân */
function nuiTren(T, dinh) {
  for (const [x, z, h, r] of [[-3, 0, 34, 13], [10, 5, 21, 9.5], [-15, -4, 24, 10], [3, -12, 17, 8.4], [-9, 12, 18, 8.6]]) {
    T.moi();
    const g = dinh(x, z);
    T.non(V.add(g, [0, -5, 0]), V.add(g, [0, h, 0]), r, 0.7, { c: '#55707c', c2: '#ffffff', kieu: 1, moc: h * 0.62, tron: 2, long: [1.6, 9, 7, 0.7, 1.8] });
    for (const [a, k] of [[0.6, 0.55], [2.6, 0.5], [4.4, 0.6]])
      T.non(V.add(g, [Math.cos(a) * r * 0.5, -5, Math.sin(a) * r * 0.5]), V.add(g, [Math.cos(a) * r * 0.42, h * k, Math.sin(a) * r * 0.42]), r * 0.62, 0.5, { c: '#4a6470', c2: '#ffffff', kieu: 1, moc: h * k * 0.7, tron: 2.4, long: [1.4, 8, 6, 0.7, 1.8] });
  }
}
export function quy({ huong = 1, b = {} } = {}) {
  const T = new Than();
  const p = { nhun: 0, lac: 0, chan: [[0, 0], [0, 0], [0, 0], [0, 0]], dau: [0, 0], quay: 0, ngang: 0, ham: 0, thut: 0, nghieng: 0, nui: 0, ...b };
  const y0 = p.nhun;
  const N = V.nor([Math.sin((p.nghieng * Math.PI) / 180), 1, 0]);
  const m = [-3, 25 + y0, 0]; // tâm mai
  const VAY = { long: [0.6, 3, 9, 0.6, 0.6], bong: 0.15 };
  // thân dưới mai
  T.non([-14, 19 + y0, 0], [9, 19 + y0, 0], 12, 12, { c: DAM, det: 1.5, n: [0, 1, 0], tron: 4 });
  // chân cột
  for (let i = 0; i < 4; i++) {
    const sau = i < 2, z = (i % 2 ? -1 : 1) * (sau ? 13.5 : 14.5), [dx, dy] = p.chan[i];
    const goc = [sau ? -17 : 11, 19 + y0, z * 0.78];
    const ban = [(sau ? -20 : 15) + dx, 3.6 + dy, z];
    const k = goi(goc, V.add(ban, [0, 3, 0]), 8.6, 8.6, sau ? [-1, 0.4, 0] : [1, 0.5, 0]);
    T.nhom = 20 + i;
    T.non(goc, k, 7.6, 6.2, { c: DA, c2: DAM, kieu: 2, moc: 0.5, tron: 3, ...VAY });
    T.non(k, ban, 6, 5.4, { c: DA, c2: DAM, kieu: 2, moc: 0.5, tron: 3, ...VAY, u: [8, 18] });
    T.non(ban, V.add(ban, [2.4, -0.4, 0]), 5.4, 5, { c: DA, tron: 2 });
    for (const q of [-3.2, 0, 3.2]) T.non(V.add(ban, [5.8, -1.2, q]), V.add(ban, [9.4, -2.8, q * 1.15]), 1.5, 0.5, { c: KEM, bong: 0.4, tron: 0.2, nhom: 30 + i });
  }
  maiQuy(T, m, N);
  // tinh thể ngọc mọc trên mai; nui: thay bằng ba ngọn núi tuyết (cự quy đội núi)
  const e1 = V.nor([N[1], -N[0], 0]), e2 = [0, 0, 1];
  T.nhom = 42;
  const dinh = (x, z) => V.add(V.add(V.add(m, e1, x), e2, z), N, 1 + (25 / 1.42) * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 625)));
  if (p.nui) nuiTren(T, dinh);
  else for (const [x, z, h, r, ng, nz] of [[-2, 0, 17, 3.4, -0.12, 0], [5, 3, 11, 2.6, 0.3, 0.3], [-9, -3, 12, 2.8, -0.4, -0.3], [-6, 6, 9, 2.3, -0.2, 0.55], [4, -6, 8, 2.1, 0.3, -0.5], [-14, 3, 7, 2, -0.6, 0.2]]) {
    const g = dinh(x, z), h1 = V.nor([N[0] + ng, N[1], nz]);
    T.nhom += 1;
    T.non(V.add(g, h1, -2), V.add(g, h1, h * 0.7), r, r * 0.92, { c: '#2fb49a', c2: NGOC, kieu: 1, moc: h * 0.36, bong: 1, tron: 0.1 });
    T.non(V.add(g, h1, h * 0.7), V.add(g, h1, h), r * 0.92, 0.2, { c: NGOC, bong: 1.2, tron: 0.1, kieu: 0 });
  }
  // đuôi rắn
  T.nhom = 60;
  const s = Math.sin(p.lac) * 3, d0 = [-26, 17 + y0, 0];
  const dd = huong === 1 ? [d0, [-37, 14 + y0, 1], [-45, 21 + s * 0.4, 2], [-41, 32 + s * 0.6, 3], [-46, 40 + s, 3], [-53, 39 + s, 3]] : [d0, [-36, 14 + y0, 5], [-40, 21, 15 + s * 0.4], [-38, 32, 14 + s], [-38, 40, 20 + s], [-37, 40, 27 + s]];
  T.ong(dd, 16, (t) => 3.9 - t * 1.5 + (t > 0.86 ? 1 : 0), { c: '#2f8a6a', c2: KEM, kieu: 4, moc: 9, tron: 1.4, bong: 0.4, long: [0.4, 2.4, 9, 0.55, 0.3] });
  const c1 = dd.at(-1), hc = V.nor(V.sub(dd.at(-1), dd.at(-2)));
  T.non(c1, V.add(c1, hc, 5), 3, 1.4, { c: '#2f8a6a', tron: 1.2, bong: 0.4 });
  T.cau(V.add(V.add(c1, hc, 1.6), [0, 1.8, 1.6]), 0.9, { c: '#ffd23a', kieu: 9, tron: 0.1, nhom: 62 });
  T.non(V.add(c1, hc, 6), V.add(V.add(c1, hc, 10), [0, -1, 0]), 0.6, 0.3, { c: '#e8364a', tron: 0.1, nhom: 63 });
  // cổ, đầu rồng
  const dau = [31 + p.dau[0] - p.thut, 31 + y0 + p.dau[1] - p.thut * 0.5, 0];
  T.nhom = 70;
  T.non([14, 21 + y0, 0], V.add(dau, [-4, -2.5, 0]), 8, 6, { c: DA, c2: KEM, kieu: 2, moc: 0.35, tron: 3, ...VAY });
  const D = khungRieng(dau, p.quay, p.ngang);
  T.non(D(-2.5, 0, 0), D(3, 0.6, 0), 6.8, 6.4, { c: DA, tron: 3, long: [0.5, 2.6, 12, 0.6, 0.5], bong: 0.2 });
  T.non(D(3, -0.6, 0), D(11, -1.8, 0), 5.2, 3.8, { c: DA, tron: 2.4, bong: 0.2 });
  T.non(D(1, -4, 0), D(9.4, -4.8 - p.ham, 0), 4, 2.9, { c: KEM, tron: p.ham ? 0.7 : 2 });
  if (p.ham > 1) T.non(D(3, -3.2, 0), D(10, -3.6 - p.ham * 0.55, 0), 3.4, 2.3, { c: '#a01e34', tron: 0.1, nhom: 75 });
  for (const q of [-1, 1]) {
    T.non(D(5.4, 3, q * 3), D(1.6, 4.4, q * 6), 1.8, 1.4, { c: DAM, tron: 0.8 });
    T.non(D(6.6, 1.6, q * 3.6), D(3.4, 2.4, q * 6.1), 1.6, 0.9, { c: '#ffd23a', kieu: 9, tron: 0.1, nhom: 900 + q });
    T.cau(D(14, 0.2, q * 1.7), 0.8, { c: '#16242c', tron: 0.1, nhom: 903 + q });
    if (p.ham > 1) T.non(D(12, -3, q * 2.2), D(12, -6.6, q * 2.3), 0.9, 0.3, { c: '#fffaf0', tron: 0.1, nhom: 906 + q });
    // sừng, râu, bờm tai
    T.nhom = 80 + q;
    T.ong([D(-0.5, 5.4, q * 3.4), D(-5, 10.5, q * 5.4), D(-11, 12.6, q * 6)], 4, (t) => 2 * (1 - t) + 0.35, { c: VANG, bong: 0.9, tron: 0.5 });
    for (let i = 0; i < 3; i++) T.non(D(-2.5, 1.5 - i * 2.6, q * 5.4), D(-9.5 + i, 4 - i * 4.4, q * (10.5 - i)), 2.1, 0.3, { c: '#8fd8c8', c2: '#ffffff', kieu: 1, moc: 5, tron: 0.6, nhom: 84 + q, long: [0.5, 2.6, 6, 0.9, 1.2] });
    T.nhom = 88 + q;
    T.ong([D(11.6, -1.4, q * 3), D(15, -5, q * 6), D(12, -10, q * 7.4)], 4, (t) => 0.75 - t * 0.4, { c: KEM, tron: 0.4 });
    T.nhom = 70;
  }
  T.non(D(7.6, -7.4 - p.ham, 0), D(5, -15 - p.ham, 0), 2.2, 0.3, { c: '#e8f4ee', tron: 0.6, long: [0.6, 3, 6, 0.9, 1.2], nhom: 95 });
  return T.k;
}
export function nhip(k) {
  if (k < 4) { const a = (k / 4) * 2 * Math.PI; return { nhun: Math.sin(a) * 0.9, lac: a, dau: [0, Math.sin(a - 0.7) * 1.3] }; }
  if (k < 10) {
    const a = ((k - 4) / 6) * 2 * Math.PI;
    const ch = (f) => [Math.cos(a + f) * 5, Math.max(0, Math.sin(a + f)) * 4.5];
    return { nhun: Math.abs(Math.sin(a)) * 1.2, nghieng: Math.sin(a) * 3, lac: a, chan: [ch(0), ch(Math.PI), ch(Math.PI), ch(0)], dau: [Math.cos(a) * 1.4, Math.sin(a * 2)] };
  }
  return [
    { nhun: -3, nghieng: -6, lac: 2, dau: [-6, -2], ham: 2, chan: [[1, 0], [1, 0], [2, 0], [2, 0]] },
    { nhun: 4, nghieng: -14, lac: 4, dau: [5, 9], ham: 5, ngang: 8, chan: [[0, 0], [0, 0], [6, 11], [6, 9]] },
    { nhun: -2, nghieng: 5, lac: 5, dau: [3, -4], ham: 3, chan: [[0, 0], [0, 0], [4, 0], [4, 0]] },
    { nhun: 0, thut: 9, nghieng: -4, lac: 1, dau: [0, -4], ham: 1 },
  ][k - 10];
}
export const HUONG = [[62, 26, 16], [20, 24, 10], [-124, 28, -8]];
export function thu() {
  const kh = [];
  for (const h of [1, 0, 2]) for (const k of [0, 5, 7, 10, 11, 13]) {
    const [yaw, pitch, q] = HUONG[h];
    kh.push({ ten: `${[1, 0, 2].indexOf(h)}-${String(k).padStart(2, '0')}`, yaw, pitch, k: quy({ huong: h, b: { quay: q, ...nhip(k) } }) });
  }
  return { khung: kh, co: { w: 116, h: 92, ss: 4, C: [-2, 28, 0] } };
}
