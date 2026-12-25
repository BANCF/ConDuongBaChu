// Linh hồ: ngực bông, chân thon đi tất sẫm, tai rộng chót lửa, đuôi lông xòe quạt chót lửa. Ba, sáu, chín đuôi theo cảnh giới.
import { Than, V, goi, khungRieng } from './dung.mjs';
const TR = '#f3ecf4', BONG = '#cfc3e0', LUA = '#e4481a', DEN = '#4a2430', VANG = '#e8a83a', NGOC = '#35c79a';
const LONG = (a, d, k, n = 0.8, l = 1.4) => [a, d, k, n, l];

/** một đuôi: lông trắng dày dần rồi thon lại, từ moc trở đi cháy dần sang vàng */
export function duoiLua(T, diem, dai, r, o = {}) {
  T.moi().ong(diem, o.n ?? 10, (t) => 0.6 + r * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.75 * (0.42 + 0.72 * t), {
    c: TR, c2: LUA, kieu: 1, moc: dai * 0.6, bong: -dai * 0.48, tron: 2, long: LONG(1.8, 7, 7, 0.85, 1.7), ...o.t,
  });
}
/** đầu hồ quay mặt theo khung D; ham: há miệng */
export function dauHo(T, D, ham = 0) {
  const L = { c: TR, c2: BONG, kieu: 2, moc: 0.15 };
  T.cau(D(0, 0, 0), 7.6, { ...L, long: LONG(0.35, 4, 9) });
  T.non(D(3.4, -1.6, 0), D(11.6, -4, 0), 4.5, 1.6, { c: '#ffffff', tron: 3.4 });
  T.cau(D(12.5, -3.4, 0), 1.35, { c: '#2a1622', bong: 0.9, tron: 0.3 });
  if (ham) {
    T.non(D(3.6, -4.8, 0), D(9.4, -6.2 - ham, 0), 2.7, 1.15, { c: '#ffffff', tron: 0.8 });
    T.non(D(4.2, -4.2, 0), D(9.2, -5 - ham * 0.6, 0), 2, 1.05, { c: '#a8283c', tron: 0.1 });
  }
  for (const s of [-1, 1]) {
    // má bông ba lọn
    T.non(D(0.8, -1.8, s * 4.6), D(-4, -7.6, s * 11.4), 4.6, 0.4, { c: '#ffffff', long: LONG(0.8, 4, 6), tron: 2.6 });
    T.non(D(-0.6, 0.2, s * 5), D(-6.6, -3, s * 12.6), 4, 0.4, { c: '#ffffff', long: LONG(0.8, 4, 6), tron: 2.4 });
    // tai rộng, trong tai sẫm, chùm lông gốc tai
    const g = [-2, 4.6, s * 4.4], t = [-5, 17.4, s * 9.8], n = D.h(1, 0.15, s * 0.5);
    T.non(D(...g), D(...t), 5.6, 0.4, { c: TR, c2: LUA, kieu: 1, moc: 8.4, det: 2.5, n, tron: 1.2 });
    T.non(D(g[0] + 1.7, g[1] + 1, g[2] + s * 0.2), D(t[0] + 1.7, t[1] - 3.6, t[2] - s * 0.6), 3.7, 0.3, { c: '#8a2a34', det: 3, n, tron: 0.2 });
    T.non(D(g[0] + 2.6, g[1], g[2] - s * 1.6), D(g[0] + 1.4, g[1] + 7, g[2] + s * 0.4), 1.7, 0.3, { c: '#ffffff', tron: 0.6 });
    const mt = T.nhom;
    // mắt xếch vàng, viền mi sẫm, vệt lửa đuôi mắt
    T.non(D(6.5, 0.7, s * 2.9), D(4.2, 2.4, s * 6.5), 1.5, 0.65, { c: '#ffc23a', kieu: 9, tron: 0.1, nhom: 900 + s });
    T.non(D(6.6, 0.9, s * 4.3), D(6.3, 1.9, s * 4.8), 0.75, 0.5, { c: '#5a1020', tron: 0.1, nhom: 905 + s });
    T.non(D(6.6, 2.2, s * 2), D(3, 4.7, s * 7.4), 0.7, 0.4, { c: '#4a1a2a', tron: 0.1, nhom: 910 + s });
    T.non(D(3.2, -2, s * 6), D(-1.6, -0.6, s * 8.8), 1.1, 0.4, { c: LUA, tron: 0.1, nhom: 920 + s });
    T.nhom = mt;
  }
  // ấn lửa giữa trán
  T.non(D(6.2, 3.4, 0), D(2, 8.2, 0), 1.3, 0.4, { c: LUA, tron: 0.2, nhom: 930 });
  for (const s of [-1, 1]) T.non(D(5.4, 4.4, s * 0.8), D(2.2, 7, s * 3), 0.9, 0.35, { c: LUA, tron: 0.2, nhom: 930 });
}
/** vòng vàng đeo cổ và hạt ngọc: vc tâm, tr hướng cổ, r bán kính */
export function vongCo(T, vc, tr, r, ngoc) {
  T.moi();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI, a2 = ((i + 1) / 12) * 2 * Math.PI;
    const e1 = [0, 0, 1], e2 = V.nor(V.cross(tr, e1));
    const q = (w) => V.add(V.add(vc, e1, Math.cos(w) * r), e2, Math.sin(w) * r);
    T.non(q(a), q(a2), 1.25, 1.25, { c: VANG, bong: 0.9, tron: 0.5 });
  }
  T.moi().cau(ngoc, 2.4, { c: NGOC, bong: 1.2 });
}
export function hoLy({ huong = 1, duoi = 3, b = {} } = {}) {
  const T = new Than();
  const p = { nhun: 0, lac: 0, chan: [[0, 0], [0, 0], [0, 0], [0, 0]], dau: [0, 0], quay: 0, ngang: 0, ham: 0, vuon: 0, thap: 0, nang: 0, xoe: 1, ...b };
  const y0 = p.nhun;
  const hong = [-13 - p.vuon * 0.5, 28.5 + y0 - p.nang * 0.4, 0], vai = [11 + p.vuon, 29 + y0 - p.thap + p.nang, 0];
  const eo = V.add(V.mix(hong, vai, 0.48), [0, 0.6, 0]);
  const L = { c: TR, c2: BONG, kieu: 2, moc: 0.15 };
  // đuôi xòe quạt sau lưng
  const n = duoi, dn = n > 6 ? 49 : n > 4 ? 46 : 45, rn = n > 6 ? 5.7 : n > 4 ? 6.3 : 7.2;
  for (let i = 0; i < n; i++) {
    const g = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const s = Math.sin(p.lac + i * 1.3) * 0.13, s2 = Math.sin(p.lac - 0.9 + i * 1.3) * 0.2;
    const dai = dn * (0.93 + 0.1 * Math.sin(i * 2.4 + 1));
    let h, vg; // hướng chính, hướng uốn chót
    if (huong === 1) {
      const a = ((130 - g * (n > 6 ? 62 : n > 4 ? 52 : 36) * p.xoe) * Math.PI) / 180 + s;
      h = [Math.cos(a), Math.sin(a), g * 0.22]; vg = [-Math.sin(a) * g, Math.cos(a) * g + 0.25, 0];
    } else {
      const a = ((90 - g * (n > 6 ? 84 : n > 4 ? 76 : 56) * p.xoe) * Math.PI) / 180 + s;
      h = [-0.5, Math.sin(a) * 0.96, Math.cos(a)]; vg = [0, 0.35 + Math.abs(g) * 0.4, -g * 0.3];
    }
    h = V.nor(h);
    const goc = V.add(hong, [-5.5, 3.5, g * 1.6]);
    duoiLua(T, [
      goc,
      V.add(V.add(goc, h, dai * 0.2), [-3.5, -2, 0]),
      V.add(V.add(goc, h, dai * 0.58), vg, -dai * (0.05 + s2 * 0.2)),
      V.add(V.add(goc, h, dai * 0.98), vg, dai * (0.16 + s2 * 0.5)),
    ], dai, rn);
  }
  // thân: hông tròn, eo thon, ngực nở
  T.moi();
  T.non(hong, eo, 8.6, 6.8, { ...L, long: LONG(0.9, 7.4, 8), u: [28, 15], tron: 5 });
  T.non(eo, vai, 6.8, 9.2, { ...L, long: LONG(0.9, 7.4, 8), u: [15, 1], tron: 5 });
  T.cau(V.add(vai, [2.5, -3, 0]), 7.8, { ...L, long: LONG(0.9, 7, 8), tron: 5 });
  // chân: 0, 1 là chân sau; 2, 3 là chân trước
  for (let i = 0; i < 4; i++) {
    const sau = i < 2, z = (i % 2 ? -1 : 1) * (sau ? 5.6 : 4.8), [dx, dy] = p.chan[i];
    if (sau) {
      const goc = V.add(hong, [0.5, -2, z * 0.72]);
      const ban = [hong[0] - 1 + dx, 1.7 + dy, z];
      const co = V.add(ban, [-3.6 - dy * 0.5, 8.2 - dy * 0.12, 0]);
      const k = goi(goc, co, 11.5, 10.5, [1, 0.15, 0]);
      T.non(goc, k, 7.4, 3.4, { ...L, long: LONG(0.8, 6, 6), tron: 3.8 });
      T.non(k, co, 3.1, 2, { c: TR, tron: 2 });
      T.non(co, ban, 2, 1.9, { c: TR, c2: DEN, kieu: 1, moc: 1.5, tron: 1.6 });
      T.non(ban, V.add(ban, [2.8, -0.3, 0]), 2.1, 1.7, { c: DEN, tron: 1.2 });
    } else {
      const goc = V.add(vai, [2.4, -5, z * 0.8]);
      const ban = [vai[0] + 3 + dx, 1.7 + dy, z];
      const k = goi(goc, V.add(ban, [-0.6, 2, 0]), 11, 11, [-1, 0.1, 0]);
      T.non(goc, k, 5, 2.7, { ...L, long: LONG(0.7, 6, 6), tron: 3.4 });
      T.non(k, V.add(ban, [-0.4, 1, 0]), 2.5, 1.9, { c: TR, c2: DEN, kieu: 1, moc: 4, tron: 1.8 });
      T.non(ban, V.add(ban, [2.8, -0.3, 0]), 2.2, 1.8, { c: DEN, tron: 1.2 });
    }
  }
  // cổ và ngực bông: ba tầng lọn lông buông xuống
  const dau = V.add(vai, [12 + p.dau[0], 16.8 + p.dau[1], 0]);
  T.non(V.add(vai, [1.5, 2.6, 0]), V.add(dau, [-3.2, -2.8, 0]), 9, 6, { ...L, long: LONG(1.2, 7, 7), u: [20, 0], tron: 4.4 });
  T.moi();
  for (const [x, y, z, r, d] of [[8.6, 5, 0, 6, 15], [7.4, 6.5, 4, 4.6, 12], [7.4, 6.5, -4, 4.6, 12], [9.8, 8.6, 1.8, 4, 9], [9.8, 8.6, -1.8, 4, 9]])
    T.non(V.add(vai, [x, y, z]), V.add(vai, [x - 1.4, y - d, z * 1.25]), r, 0.4, { c: '#ffffff', long: LONG(1.1, 6, 6, 0.9, 1.7), tron: 2 });
  const vc = V.mix(V.add(vai, [1.5, 3, 0]), V.add(dau, [-3.4, -2.6, 0]), 0.66), tr = V.nor(V.sub(dau, vai));
  vongCo(T, vc, tr, 8, V.add(vc, [6.2, -5.8, 0]));
  T.moi();
  dauHo(T, khungRieng(dau, p.quay, p.ngang), p.ham);
  return T.k;
}
/** 14 nhịp: 0..3 đứng, 4..9 chạy, 10 lấy đà, 11 vồ, 12 thu, 13 trúng đòn */
export function nhip(k) {
  if (k < 4) { const a = (k / 4) * 2 * Math.PI; return { nhun: Math.sin(a) * 0.7, lac: a, dau: [0, Math.sin(a - 0.6) * 0.8] }; }
  if (k < 10) {
    const a = ((k - 4) / 6) * 2 * Math.PI;
    const ch = (f, b) => [Math.cos(a + f) * b, Math.max(0, Math.sin(a + f)) * 5.5];
    return { nhun: Math.abs(Math.sin(a)) * 1.6 - 0.4, lac: a, chan: [ch(0, 8), ch(Math.PI, 8), ch(Math.PI, 8), ch(0, 8)], dau: [1.5, -2 + Math.sin(a * 2) * 0.8], xoe: 0.8 };
  }
  return [
    { nhun: -4, thap: 5, vuon: -2, lac: 2.2, chan: [[3, 0], [1, 0], [-1, 0], [2, 0]], dau: [1, -6], ngang: 6, xoe: 1.12 },
    { nhun: 3, nang: 3, vuon: 5, lac: 4.2, chan: [[-9, 3], [-6, 0], [9, 13], [6, 7]], dau: [3.4, -3.4], ham: 4, ngang: -4, xoe: 0.7 },
    { nhun: -1, thap: 3, vuon: 2, lac: 5.2, chan: [[-3, 0], [-1, 0], [5, 0], [2, 0]], dau: [2.6, -6], ham: 1.5, xoe: 0.9 },
    { nhun: 1, nang: 1, vuon: -2, lac: 1, chan: [[2, 0], [0, 0], [2, 2], [4, 0]], dau: [-4, 0], ngang: 22, ham: 2, xoe: 1.1 },
  ][k - 10];
}
export const HUONG = [[63, 24, 14], [16, 20, 10], [-126, 26, -8]]; // góc quay thân, góc cúi máy ảnh, đầu quay thêm
export function thu(duoi = 6) {
  const kh = [];
  for (const h of [1, 0, 2]) for (const k of [0, 5, 7, 10, 11, 13]) {
    const [yaw, pitch, q] = HUONG[h];
    kh.push({ ten: `${[1, 0, 2].indexOf(h)}-${String(k).padStart(2, '0')}`, yaw, pitch, k: hoLy({ huong: h, duoi, b: { quay: q, ...nhip(k) } }) });
  }
  return { khung: kh, co: { ss: 4, C: [0, 36, 0] } };
}
