// Linh xà: mãng xà cuộn khúc, cổ ngẩng cao bạnh mang, sừng ngọc. Chạy thì trườn lượn sóng.
import { Than, V, cong, khungRieng } from './dung.mjs';
const LUC = '#1f9a78', DAM = '#0f5a5a', BUNG = '#f2dfa6', NGOC = '#9ff0d8', VANG = '#e8b040';
/** đầu mãng xà quay mặt theo khung D: gờ mày, sừng ngọc, vây má, nanh; h: há miệng */
export function dauXa(T, D, h = 0) {
  T.nhom = 70;
  const VAY = { c: LUC, bong: 0.6, long: [0.3, 2.4, 14, 0.6, 0.4] };
  T.non(D(-3.5, 0, 0), D(4, 0.6, 0), 6.4, 6, { ...VAY, tron: 3 });
  T.non(D(3, 0.4, 0), D(14, -1.8, 0), 5.2, 2.7, { ...VAY, det: 1.35, n: D.h(0, 1, 0), tron: 3 });
  for (const s of [-1, 1]) {
    T.non(D(-1, 0.4, s * 3.8), D(5, 0.4, s * 4.4), 3.2, 2.4, { ...VAY, tron: 2 });
    // gờ mày, mắt, lỗ mũi
    T.non(D(9, 3.6, s * 2.4), D(-1, 5.6, s * 5.8), 1.4, 1.1, { c: DAM, bong: 0.5, tron: 0.8 });
    T.non(D(7.6, 2, s * 3.8), D(3.6, 3, s * 6), 1.7, 1, { c: '#ffe04a', kieu: 9, tron: 0.1, nhom: 900 + s });
    T.non(D(6.2, 3.6, s * 5), D(5.6, 0.8, s * 5.6), 0.55, 0.5, { c: '#2a0c18', tron: 0.1, nhom: 905 + s });
    T.cau(D(14.4, -0.4, s * 1.7), 0.7, { c: '#0c2c30', tron: 0.1, nhom: 910 + s });
    // sừng ngọc cong ra sau
    T.nhom = 80 + s;
    T.ong([D(-0.5, 5, s * 3.2), D(-6.5, 10, s * 5.2), D(-14, 12.4, s * 5.6), D(-20, 11, s * 4.6)], 5, (t) => 2.1 * (1 - t) + 0.35, { c: NGOC, bong: 1.1, tron: 0.6 });
    // vây má
    for (let i = 0; i < 3; i++) T.non(D(-2, 1 - i * 2.4, s * 5.4), D(-9 + i * 1.4, 3.6 - i * 4.4, s * (11.5 - i * 1.4)), 2, 0.3, { c: DAM, c2: NGOC, kieu: 1, moc: 5, det: 2.4, n: D.h(0.4, 0, s), tron: 0.5, nhom: 84 + s });
    T.nhom = 70;
  }
  // hàm dưới, họng đỏ, nanh, lưỡi chẻ
  T.non(D(0, -3.6, 0), D(12, -4.4 - h, 0), 4, 2, { c: BUNG, det: 1.5, n: D.h(0, 1, 0), tron: h ? 0.8 : 2, bong: 0.3 });
  if (h > 1.5) {
    T.non(D(1, -2.6, 0), D(11.4, -3 - h * 0.6, 0), 3.4, 1.8, { c: '#a01e34', tron: 0.1, nhom: 90 });
    for (const s of [-1, 1]) {
      T.non(D(11.6, -2.6, s * 1.9), D(10.8, -9.4, s * 2.1), 0.95, 0.25, { c: '#fffaf0', bong: 0.6, tron: 0.1, nhom: 91 + s });
      T.non(D(10.6, -4.6 - h, s * 1.5), D(10.4, -1.8 - h, s * 1.6), 0.7, 0.25, { c: '#fffaf0', tron: 0.1, nhom: 93 + s });
    }
  }
  const lu = D(13, -3.4 - h * 0.5, 0), l1 = D(19.5, -4.6 - h * 0.7, 0);
  T.non(lu, l1, 0.75, 0.6, { c: '#e8364a', tron: 0.1, nhom: 96 });
  for (const s of [-1, 1]) T.non(l1, D(23.5, -4 - h * 0.7 - s * 0.6, s * 2), 0.6, 0.35, { c: '#e8364a', tron: 0.1, nhom: 96 });
}
export function xa({ huong = 1, b = {} } = {}) {
  const T = new Than();
  const p = { lac: 0, truon: 0, cao: 0, vuon: 0, quay: 0, ngang: 0, ham: 0, mang: 1, ngua: 0, ...b };
  const R = (t) => (t < 0.55 ? 1 + 6.6 * Math.sin((t / 0.55) * (Math.PI / 2)) ** 0.8 : 7.6 - 2 * ((t - 0.55) / 0.45));
  let P;
  const co = [14 + p.vuon, 0, 0]; // chân cổ
  if (p.truon) {
    // trườn: thân lượn ngang theo sóng chạy từ cổ về đuôi
    P = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, x = -46 + u * 56 + p.vuon * u;
      const w = Math.sin(p.lac - (1 - u) * 5.6) * 11 * (1 - 0.55 * u);
      P.push([x, 1.5 + 5.8 * Math.min(1, u * 1.8), w]);
    }
  } else {
    // cuộn hai vòng rồi dựng cổ
    P = [];
    const s = Math.sin(p.lac) * 1.4;
    for (let i = 0; i <= 13; i++) {
      const u = i / 13, a = -2.5 + u * 10.4, r = 21 - u * 7.5 + (u < 0.12 ? 7 : 0);
      P.push([-7 + Math.cos(a) * r * 1.12, 2 + 5.6 * Math.min(1, u * 2.4) + u * 10 + s * u * 0.4, -Math.sin(a) * r * 0.86]);
    }
  }
  // cổ dựng: từ khúc cuối lên đầu
  const g = P.at(-1);
  const dau = [co[0] + 7 + p.vuon * 0.6 - p.ngua * 9, 50 + p.cao + Math.sin(p.lac - 0.5) * 1.1, 0];
  P.push(V.add(V.mix(g, dau, 0.3), [p.truon ? 3 : 7 - p.ngua * 3, -3, 0]), V.add(dau, [-9.5 - p.ngua * 3, -17, 0]), V.add(dau, [-5.5, -4, 0]));
  const n = 46, Q = cong(P, n);
  // mỗi đốt một khối, lưng là hướng ngửa lên hoặc ngửa ra sau khi dựng cổ
  let u = 0, lung = [0, 1, 0];
  const DO = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, tr = V.nor(V.sub(Q[i + 1], Q[i])), L = V.len(V.sub(Q[i + 1], Q[i]));
    const muon = tr[1] > 0.45 ? [-1, 0.2, 0] : [0, 1, 0];
    lung = V.nor(V.mix(lung, muon, 0.42)); lung = V.nor(V.sub(lung, V.mul(tr, V.dot(lung, tr))));
    DO.push([Q[i], Q[i + 1], lung, u, u + L, t]); u += L;
  }
  DO.forEach(([a, c, l, u0, u1, t], i) => {
    // cách vài đốt đổi nhóm để khúc này không hòa vào khúc kia
    T.nhom = 10 + Math.floor(i / 5);
    T.non(a, c, R(t), R(t + 1 / n), { c: LUC, c2: BUNG, kieu: 4, moc: 15, n: l, u: [u0, u1], tron: 1.6, bong: 0.55, long: [0.55, 2.6, 13, 0.55, 0.3] });
  });
  // mang bạnh
  if (p.mang > 0) {
    T.nhom = 60;
    const m0 = V.add(dau, [-8.4 - p.ngua * 2, -17, 0]), m1 = V.add(dau, [-4.4, -2, 0]);
    for (const s of [-1, 1]) {
      const w = 6.4 * p.mang;
      T.non(V.add(m0, [0, 1, s * 2]), V.add(V.mix(m0, m1, 0.6), [0.2, 0, s * w]), 3, 6.2, { c: LUC, c2: BUNG, kieu: 4, moc: 9, n: [-1, 0.25, -s * 0.35], det: 2.4, tron: 4, bong: 0.4, u: [0, 14], long: [0.4, 2.6, 13, 0.55, 0.3] });
      T.non(V.add(V.mix(m0, m1, 0.6), [0.2, 0, s * w]), V.add(m1, [0.6, 0.6, s * 2]), 6.2, 3.4, { c: LUC, c2: BUNG, kieu: 4, moc: 9, n: [-1, 0.25, -s * 0.35], det: 2.4, tron: 4, bong: 0.4, u: [14, 24], long: [0.4, 2.6, 13, 0.55, 0.3] });
      // mắt mang
      T.non(V.add(V.mix(m0, m1, 0.64), [-3.2, 0.4, s * (w + 0.4)]), V.add(V.mix(m0, m1, 0.64), [-3.4, 2.6, s * (w + 1.2)]), 2, 1.4, { c: VANG, det: 2, n: [-1, 0.2, 0], bong: 0.7, tron: 0.2, nhom: 62 + s });
    }
  }
  dauXa(T, khungRieng(dau, p.quay, p.ngang), p.ham);
  return T.k;
}
export function nhip(k) {
  if (k < 4) { const a = (k / 4) * 2 * Math.PI; return { lac: a, cao: Math.sin(a) * 1.2, ngang: Math.sin(a - 0.8) * 3 }; }
  if (k < 10) { const a = ((k - 4) / 6) * 2 * Math.PI; return { truon: 1, lac: a, cao: -9 + Math.sin(a * 2) * 1.2, vuon: 4, mang: 0.5, ngang: -4 }; }
  return [
    { lac: 1, cao: 2, ngua: 1, vuon: -3, mang: 1.25, ngang: 14, ham: 3 },
    { lac: 3, cao: -16, vuon: 14, mang: 0.8, ngang: -14, ham: 8 },
    { lac: 4, cao: -6, vuon: 6, mang: 1, ngang: -4, ham: 3 },
    { lac: 2, cao: 0, ngua: 1.2, vuon: -4, mang: 0.7, ngang: 26, ham: 4 },
  ][k - 10];
}
export const HUONG = [[58, 24, 22], [16, 22, 12], [-126, 26, -8]];
export function thu() {
  const kh = [];
  for (const h of [1, 0, 2]) for (const k of [0, 5, 7, 10, 11, 13]) {
    const [yaw, pitch, q] = HUONG[h];
    kh.push({ ten: `${[1, 0, 2].indexOf(h)}-${String(k).padStart(2, '0')}`, yaw, pitch, k: xa({ huong: h, b: { quay: q, ...nhip(k) } }) });
  }
  return { khung: kh, co: { w: 112, h: 92, ss: 4, C: [0, 32, 0] } };
}
