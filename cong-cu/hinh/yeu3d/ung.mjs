// Kim Sí Đại Bằng: đại bàng lông nâu sẫm, đầu trắng, cánh vàng xếp ba lớp lông vũ, bay lơ lửng vỗ cánh.
import { Than, V, khungRieng } from './dung.mjs';
const MAU = { NAU: '#7a4524', SAM: '#3a2030', VANG: '#e9a83c', KEM: '#fbe6b0', TR: '#fbf4ea', MO: '#f2a62a' };
/** them(T, moc): vẽ thêm yên cho tọa kỵ (T59) */
export function ung({ huong = 1, b = {}, mau = {}, them = null } = {}) {
  const { NAU, SAM, VANG, KEM, TR, MO } = { ...MAU, ...mau };
  const T = new Than();
  // vai: góc nâng cánh (độ), co: gập cổ tay, cao: độ cao thân, ngua: thân ngửa ra sau
  // dung: dựng cả thân lẫn cánh lên, phô trọn mặt cánh về phía trước (hư ảnh đại bằng)
  const p = { vai: 20, co: 0, cao: 0, ngua: 0, quay: 0, ngang: 0, ham: 0, vuot: 0, xoe: 1, lui: 0, dung: 0, to: 1, ...b };
  const to = p.to; // cánh to: hư ảnh đại bằng sải cánh rộng hơn thân thật
  const goc = [0 - p.lui, 34 + p.cao, 0];
  const K = khungRieng(goc, 0, 24 + p.ngua + p.dung); // thân chếch lên
  const H = khungRieng([0, 0, 0], 0, p.dung).h;
  const LV = { long: [0.8, 3.6, 13, 0.7, 1] };
  // thân
  T.non(K(-11, 0, 0), K(-1, 0.4, 0), 5.6, 8, { c: NAU, c2: SAM, kieu: 2, moc: 0.45, tron: 4, ...LV, u: [24, 14] });
  T.non(K(-1, 0.4, 0), K(9, 0.8, 0), 8, 7, { c: NAU, c2: SAM, kieu: 2, moc: 0.45, tron: 4, ...LV, u: [14, 4] });
  // ngực vàng kim, cổ trắng
  const dau = V.add(K(15, 0, 0), [3.4, 6.5, 0]);
  T.non(K(8, 1, 0), V.add(dau, [-2.4, -2, 0]), 6.8, 5, { c: TR, c2: VANG, kieu: 1, moc: 9, tron: 4, long: [1.1, 3.6, 11, 0.8, 1.4], u: [14, 0] });
  // đầu trắng, mỏ khoằm
  const D = khungRieng(dau, p.quay, p.ngang);
  T.moi();
  T.non(D(-1.5, 0, 0), D(2.4, 0.2, 0), 5.6, 5, { c: TR, tron: 2.4, long: [0.5, 2.6, 12, 0.8, 1.2], u: [3, 0] });
  // mào lông dựng
  for (let i = 0; i < 4; i++) T.non(D(-0.5 - i * 1.8, 4 - i * 0.9, 0), D(-7 - i * 2.6, 9.6 - i * 3, (i % 2 ? 1.4 : -1.4)), 2, 0.3, { c: TR, c2: VANG, kieu: 1, moc: 4.5, tron: 0.8 });
  T.non(D(5.6, 0.4, 0), D(9.4, -0.4, 0), 2.9, 2.2, { c: MO, bong: 0.7, tron: 0.8 });
  T.non(D(9.4, -0.4, 0), D(11.6, -4.6, 0), 2.1, 0.4, { c: MO, bong: 0.7, tron: 1 });
  T.non(D(5, -2.4, 0), D(8.8, -3.2 - p.ham, 0), 1.9, 0.8, { c: '#c87a1c', tron: 0.4 });
  if (p.ham) T.non(D(5, -1.8, 0), D(8.8, -2.2 - p.ham * 0.6, 0), 1.6, 0.7, { c: '#a01e34', tron: 0.1, nhom: 890 });
  for (const s of [-1, 1]) {
    T.non(D(4.4, 1, s * 3.6), D(2.4, 1.4, s * 4.8), 1.35, 0.9, { c: '#ffcf30', kieu: 9, tron: 0.1, nhom: 900 + s });
    T.non(D(6.6, 2.2, s * 2.4), D(1.2, 3.6, s * 5), 1, 0.7, { c: SAM, tron: 0.1, nhom: 905 + s });
  }
  // cánh: vai → khuỷu → cổ tay; lông sơ cấp xòe từ cổ tay, lông thứ cấp dọc cẳng, lớp phủ ngắn đè lên
  for (const s of [-1, 1]) {
    const a = (p.vai * Math.PI) / 180, w = ((p.vai + p.co) * Math.PI) / 180;
    const S0 = K(5, 3.4, s * 5.4);
    const dA = H(-0.16, Math.sin(a), s * Math.cos(a)), dB = H(0.1, Math.sin(w), s * Math.cos(w)), truoc = H(1, 0, 0);
    const E = V.add(S0, V.nor(dA), 14 * to), W = V.add(E, V.nor(dB), 15 * to);
    const nA = V.nor(V.cross(truoc, V.mul(V.nor(dA), s))), nB = V.nor(V.cross(truoc, V.mul(V.nor(dB), s)));
    const LG = (g, h, dai, r, n, c, c2, moc, nh) => T.non(g, V.add(g, V.nor(h), dai), r, r * 0.55, { c, c2, kieu: 6, moc, det: 4.2, n, tron: 0.3, nhom: nh, bong: 0.2, u: [0, 1] });
    const sau = H(-1, -0.12, 0);
    // sơ cấp: 8 lông dài, xòe từ chót cánh ra sau
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const h = V.nor(V.add(V.mul(V.nor(dB), 1 - u * 0.92), sau, 0.12 + u * 0.98));
      LG(V.add(V.mix(W, E, u * 0.42), nB, -0.5 - i * 0.16), h, (31 - u * 9) * (0.94 + 0.06 * p.xoe) * to, 2.7 * to ** 1.6, nB, VANG, SAM, 0.42, 200 + s * 60 + i);
    }
    // thứ cấp: 7 lông
    for (let i = 0; i < 7; i++) {
      const u = i / 6, G = u < 0.5 ? V.mix(V.mix(W, E, 0.45), E, u * 2) : V.mix(E, S0, (u - 0.5) * 1.7);
      const n = u < 0.5 ? nB : nA;
      LG(V.add(G, n, -0.9), V.nor(H(-1, -0.16, s * 0.12 * (1 - u))), (21 - u * 4) * to, 2.8 * to ** 1.3, n, NAU, SAM, 0.5, 210 + s * 60 + i);
    }
    // lớp phủ: hai hàng lông ngắn vàng kim, kem
    for (let hg = 0; hg < 2; hg++)
      for (let i = 0; i < 11; i++) {
        const u = i / 10, G = u < 0.55 ? V.mix(W, E, u / 0.55) : V.mix(E, S0, (u - 0.55) / 0.45);
        const n = u < 0.5 ? nB : nA;
        LG(V.add(V.add(G, n, 0.8 + hg * 0.8), H(1 + hg, 0, 0)), V.nor(V.add(H(-1, -0.1, 0), V.nor(dB), u < 0.2 ? 0.7 : 0.12)), (hg ? 8.4 : 13.5) * to, 2.5 * to, n, hg ? KEM : VANG, hg ? VANG : NAU, 0.5, 230 + s * 60 + hg * 12 + i);
      }
    // xương cánh
    T.nhom = 300 + s;
    T.non(S0, E, 3.6, 2.7, { c: KEM, tron: 2, long: [0.5, 2.8, 8, 0.8, 1] });
    T.non(E, W, 2.7, 2, { c: KEM, tron: 2, long: [0.5, 2.8, 8, 0.8, 1] });
    // chân: đùi lông, cẳng vàng, vuốt
    T.nhom = 310 + s;
    const h0 = K(-5, -4.5, s * 3.6), vt = p.vuot;
    const g1 = V.add(h0, [1.5 + vt * 4, -6.5 + vt * 2, s * 0.6]), g2 = V.add(g1, [-1.5 + vt * 6.5, -5.5 + vt * 3.4, 0]);
    T.non(h0, g1, 4, 2.4, { c: NAU, tron: 2, long: [0.7, 3, 8, 0.8, 1.2] });
    T.non(g1, g2, 1.3, 1.2, { c: MO, tron: 0.6 });
    for (const q of [-1, 0, 1]) { const m = V.add(g2, [3 + vt * 1.4, -1.8 + vt * 0.6, q * 2]); T.non(g2, m, 1.1, 0.9, { c: MO, tron: 0.4 }); T.non(m, V.add(m, [1.6, -2.4 + vt, q * 0.4]), 0.8, 0.25, { c: '#2a1a22', tron: 0.2 }); }
    T.non(g2, V.add(g2, [-2.6, -2, 0]), 1, 0.3, { c: '#2a1a22', tron: 0.2 });
  }
  // đuôi quạt
  for (let i = 0; i < 7; i++) {
    const g = (i - 3) / 3, n = K.h(0, 1, 0);
    const h = V.nor(V.add(K.h(-1, -0.12, 0), [0, 0.02, 1], g * 0.5));
    T.non(K(-11, 0.4 - Math.abs(g) * 0.4, g * 2.4), V.add(K(-11, 0.4, g * 2.4), h, 21 - Math.abs(g) * 3), 2.7, 1.9, { c: NAU, c2: TR, kieu: 6, moc: 0.6, det: 4, n, tron: 0.3, nhom: 400 + i, u: [0, 1] });
  }
  them?.(T, { K, dau, D, p });
  return T.k;
}
export function nhip(k) {
  // vỗ cánh: 0..3 lơ lửng, 4..9 bay nhanh
  if (k < 4) { const a = (k / 4) * 2 * Math.PI; return { vai: 16 + 30 * Math.sin(a), co: -26 * Math.cos(a) - 6, cao: -Math.sin(a) * 2.4 + 2 }; }
  if (k < 10) { const a = ((k - 4) / 6) * 2 * Math.PI; return { vai: 12 + 40 * Math.sin(a), co: -34 * Math.cos(a) - 6, cao: -Math.sin(a) * 3 + 2, ngua: -16 }; }
  return [
    { vai: 62, co: -18, cao: 7, ngua: 14, ham: 2, vuot: 0.4 },
    { vai: -14, co: -30, cao: -2, ngua: -30, lui: -8, ham: 3, vuot: 1 },
    { vai: 6, co: -10, cao: 0, ngua: -14, lui: -4, ham: 1 },
    { vai: 44, co: 30, cao: 4, ngua: 26, lui: 4, ham: 3 },
  ][k - 10];
}
export const HUONG = [[64, 26, 14], [20, 24, 8], [-122, 28, -8]];
export function thu() {
  const kh = [];
  for (const h of [1, 0, 2]) for (const k of [0, 1, 3, 5, 10, 11]) {
    const [yaw, pitch, q] = HUONG[h];
    kh.push({ ten: `${[1, 0, 2].indexOf(h)}-${String(k).padStart(2, '0')}`, yaw, pitch, k: ung({ huong: h, b: { quay: q, ...nhip(k) } }) });
  }
  return { khung: kh, co: { w: 120, h: 100, ss: 4, C: [0, 36, 0] } };
}
