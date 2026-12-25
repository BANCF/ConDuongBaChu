// Hư ảnh trong chiêu yêu thân (T51), dựng từ cùng mô hình với yêu hình, vẽ xám (hu: 1) để game nhuộm theo linh căn.
// Mỗi mục trả về danh sách khung { ten, k: khối, o: { w, h, dv, C, M, hu }, neo: điểm neo trong toạ độ thú }.
import { Than, V, cong, khungRieng, mayAnh, phong } from './dung.mjs';
import { dauHo, duoiLua, hoLy, nhip as nhipHoLy, vongCo } from './ho_ly.mjs';
import { ho } from './ho.mjs';
import { dauXa, xa } from './xa.mjs';
import { ung } from './ung.mjs';
import { maiQuy, quy } from './quy.mjs';

const TR = '#fbf5f8', DEN = '#4a2430';
const TAU = Math.PI * 2;

/** linh hồ ngồi quay mặt ra, chín đuôi xòe kín sau lưng. Trả thêm chót đuôi để chiêu biết chỗ châm lửa */
function cuuVi(lac) {
  const T = new Than();
  const L = { c: TR, c2: '#cfc3e0', kieu: 2, moc: 0.15 };
  const hong = [-8, 13, 0], nguc = [5, 31, 0], dau = [11, 52, 0];
  const chot = [];
  for (let i = 0; i < 9; i++) {
    const g = (i / 8) * 2 - 1, s = Math.sin(lac + i * 1.3) * 0.09, s2 = Math.sin(lac - 0.9 + i * 1.3) * 0.12;
    const a = ((90 - g * 96) * Math.PI) / 180 + s, dai = 84 - Math.abs(g) * 8 + 3 * Math.sin(i * 2.4);
    // nhìn từ phía trước: phải màn hình là -z
    const h = V.nor([-0.16, Math.sin(a), -Math.cos(a)]), vg = [0, 0.3 + Math.abs(g) * 0.7, g * 0.18];
    const goc = V.add(hong, [-5, 5, -g * 5]);
    const p3 = V.add(V.add(goc, h, dai), vg, dai * (0.14 + s2 * 0.6));
    duoiLua(T, [goc, V.add(goc, h, dai * 0.26), V.add(V.add(goc, h, dai * 0.62), vg, -dai * (0.04 + s2 * 0.2)), p3], dai, 11.4, { n: 12, t: { bong: -dai * 0.42, long: [2, 15, 6, 0.9, 1.6] } });
    chot.push(p3);
  }
  // thân ngồi
  T.moi();
  T.non(hong, V.mix(hong, nguc, 0.6), 13, 10.5, { ...L, long: [1, 8, 9, 0.8, 1.4], tron: 6 });
  T.non(V.mix(hong, nguc, 0.6), nguc, 10.5, 9.6, { ...L, long: [1, 8, 8, 0.8, 1.4], tron: 6 });
  T.non(nguc, V.add(dau, [-3, -4, 0]), 9.6, 6.6, { ...L, long: [1.2, 7, 7, 0.8, 1.4], tron: 5 });
  for (const s of [-1, 1]) {
    // đùi sau gập hai bên, chân trước chống thẳng
    T.moi().non([-6, 10, s * 10], [4, 8, s * 13], 8.6, 6.4, { ...L, long: [1, 7, 7, 0.8, 1.4], tron: 4 });
    T.non([4, 4, s * 13], [13, 2.4, s * 14], 3.4, 2.6, { c: TR, c2: DEN, kieu: 1, moc: 5, tron: 2 });
    T.moi().non(V.add(nguc, [3, -4, s * 5]), [11, 13, s * 5.2], 5.2, 3, { ...L, long: [0.8, 6, 6, 0.8, 1.4], tron: 3 });
    T.non([11, 13, s * 5.2], [12, 2.4, s * 5.4], 3, 2.4, { c: TR, c2: DEN, kieu: 1, moc: 4, tron: 2 });
    T.non([12, 2.2, s * 5.4], [15.4, 1.9, s * 5.6], 2.7, 2.1, { c: DEN, tron: 1.4 });
  }
  T.moi();
  for (const [x, y, z, r, d] of [[9, 6, 0, 7, 18], [7.4, 7, 5, 5.2, 14], [7.4, 7, -5, 5.2, 14], [10.4, 9, 2.2, 4.4, 10], [10.4, 9, -2.2, 4.4, 10]])
    T.non(V.add(nguc, [x - 3, y, z]), V.add(nguc, [x - 2.4, y - d, z * 1.2]), r, 0.4, { c: '#ffffff', long: [1.2, 6, 6, 0.9, 1.7], tron: 2 });
  vongCo(T, V.add(nguc, [3, 12.5, 0]), V.nor([0.25, 1, 0]), 8.4, V.add(nguc, [12.4, 8.6, 0]));
  T.moi();
  phong(T, khungRieng(V.add(dau, [0, 3, 0]), 0, -7), 1.3, (D) => dauHo(T, D, 0));
  return { k: T.k, chot };
}

/** ống thân mãng xà thẳng, để cắt ra một đốt. chu: quãng lặp của hoa văn, bằng bốn bước rải đốt trong game (combat/hu-anh.ts); pha: 0..1 quãng ấy */
function dotThan(pha, chu) {
  const T = new Than(), u = pha * chu;
  T.non([-chu * 4, 0, 0], [chu * 4, 0, 0], 7.6, 7.6, { c: '#1f9a78', c2: '#f2dfa6', kieu: 4, moc: chu, n: [0, 1, 0], u: [u, u + chu * 8], bong: 0.55, long: [0.6, chu / 6, 11, 0.55, 0.3] });
  return T.k;
}
/** đầu mãng xà nối một quãng cổ */
function dauMang(ham, ngang) {
  const T = new Than();
  T.nhom = 10;
  const P = cong([[-34, 0, 0], [-22, 0, 0], [-10, -0.6, 0], [-3.5, -0.4, 0]], 8);
  let u = 0;
  for (let i = 0; i < 8; i++) {
    const L = V.len(V.sub(P[i + 1], P[i]));
    T.non(P[i], P[i + 1], 7.6 - i * 0.12, 7.5 - i * 0.12, { c: '#1f9a78', c2: '#f2dfa6', kieu: 4, moc: 15, n: [0, 1, 0], u: [u, u + L], bong: 0.55, tron: 1.6, long: [0.6, 3, 11, 0.55, 0.3] });
    u += L;
  }
  dauXa(T, khungRieng([0, 0, 0], 0, ngang), ham);
  return T.k;
}
/** rắn nhỏ bơi ngang, thân lượn sóng */
function ranBay(lac) {
  const T = new Than(), P = [];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9;
    P.push([-62 + u * 60, 0, Math.sin(lac - (1 - u) * 6.4) * 11 * (1 - 0.6 * u)]);
  }
  const n = 26, Q = cong(P, n);
  let u = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, L = V.len(V.sub(Q[i + 1], Q[i])), r = (x) => 0.8 + 6 * Math.sin(Math.min(1, x / 0.6) * (Math.PI / 2)) ** 0.8;
    T.nhom = 10 + Math.floor(i / 6);
    T.non(Q[i], Q[i + 1], r(t), r(t + 1 / n), { c: '#1f9a78', c2: '#f2dfa6', kieu: 4, moc: 15, n: [0, 1, 0], u: [u, u + L], bong: 0.55, tron: 1.6, long: [0.6, 3, 9, 0.55, 0.3] });
    u += L;
  }
  const d = V.nor(V.sub(Q[n], Q[n - 1]));
  dauXa(T, khungRieng(V.add(Q[n], d, 3.4), (Math.atan2(-d[2], d[0]) * 180) / Math.PI, 0), 1.4);
  return T.k;
}
/** rắn quấn quanh một trục, siet: 1 lỏng, nhỏ dần là siết. Đầu ngóc lên trên, há miệng */
function ranQuan(quay, siet) {
  const T = new Than(), P = [];
  const vong = 2.35;
  for (let i = 0; i <= 30; i++) {
    const u = i / 30, a = quay + u * vong * TAU, r = (27 - 3 * u) * siet;
    P.push([Math.cos(a) * r, 5 + u * 40, Math.sin(a) * r]);
  }
  const g = P.at(-1), a = quay + vong * TAU, ra = [Math.cos(a), 0, Math.sin(a)];
  P.push(V.add(V.add(g, ra, 5), [0, 8, 0]), V.add(V.add(g, ra, 12), [0, 13, 0]));
  const n = 96, Q = cong(P, n);
  let u = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, L = V.len(V.sub(Q[i + 1], Q[i]));
    const r = (x) => (x < 0.35 ? 1 + 4.6 * Math.sin((x / 0.35) * (Math.PI / 2)) ** 0.8 : 5.6 - 1 * ((x - 0.35) / 0.65));
    T.nhom = 10 + Math.floor(i / 6);
    const tam = V.nor([Q[i][0], 0.35 * 27, Q[i][2]]);
    T.non(Q[i], Q[i + 1], r(t), r(t + 1 / n), { c: '#1f9a78', c2: '#f2dfa6', kieu: 4, moc: 13, n: tam, u: [u, u + L], bong: 0.55, tron: 1.4, long: [0.5, 2.6, 9, 0.55, 0.3] });
    u += L;
  }
  // đầu nhỏ lại theo cổ
  phong(T, khungRieng(V.add(Q[n], ra, 2), (Math.atan2(-ra[2], ra[0]) * 180) / Math.PI, 8), 0.74, (D) => dauXa(T, D, 5));
  return { k: T.k, than: n };
}
const M = (yaw, pitch) => mayAnh(yaw, pitch);
/** chỉ lấy khối trước hoặc sau trục đứng, theo hướng nhìn; than: số khối của thân, phần còn lại là đầu, đi trọn một lớp */
function nua(k, than, m, truoc) {
  const z = (h) => [0, 1, 2].reduce((s, i) => s + ((h[i] + h[4 + i]) / 2) * m[6 + i], 0) - 25 * m[7];
  const dau = z(k[than]) > 0;
  return k.filter((h, i) => (i < than ? z(h) > 0 : dau) === truoc);
}

export function huAnh() {
  const ra = [];
  const them = (ten, k, o, neo = [0, 0, 0], kem) => ra.push({ ten, k, o: { ss: 4, dv: 1, hu: 1, L: [-0.5, 0.85, 0.85], ...o }, neo, kem });
  // hồ: chín đuôi vẫy bốn nhịp; bóng hồ chạy
  for (let i = 0; i < 4; i++) {
    const { k, chot } = cuuVi((i / 4) * TAU);
    them(`cuu_vi/${i}`, k, { w: 268, h: 196, dv: 0.78, C: [0, 52, 0], M: M(90, 10) }, [0, 0, 0], { chot });
  }
  for (let i = 0; i < 6; i++) them(`anh_ho/${i}`, hoLy({ huong: 1, duoi: 3, b: { quay: 16, ...nhipHoLy(4 + i) } }), { w: 116, h: 92, dv: 1.1, C: [-6, 32, 0], M: M(20, 18) });
  // hổ: bổ xuống, chạm đất, ngẩng đầu gầm
  const HO = [
    { nhun: 12, nang: 8, vuon: 6, lac: 4, chan: [[-14, 7], [-10, 3], [15, 17], [17, 8]], dau: [3, -5], ham: 8, ngang: -8, quay: 14 },
    { nhun: -5, thap: 6, vuon: 2, lac: 2.4, chan: [[2, 0], [-1, 0], [6, 0], [3, 0]], dau: [3, -4], ham: 5, ngang: -2, quay: 14 },
    { nhun: 1, nang: 3, vuon: 1, lac: 5, chan: [[-3, 0], [2, 0], [2, 0], [-2, 0]], dau: [-1, 6], ham: 9, ngang: 14, quay: 14 },
  ];
  HO.forEach((b, i) => them(`ho_gam/${i}`, ho({ huong: 1, b: { ...b, tran: 1 } }), { w: 220, h: 176, dv: 0.64, C: [0, 36, 0], M: M(34, 14) }));
  // xà: đầu to và nhỏ ba nấc há miệng, đốt thân, rắn nhỏ, rắn quấn hai lớp trước sau, mãng xà ngóc đầu
  [[0, 0], [4, 3], [10, 8]].forEach(([h, g], i) => {
    them(`mang/${i}`, dauMang(h, g), { w: 128, h: 80, dv: 0.62, C: [-3, 2, 0], M: M(10, 30) });
    them(`mang_nho/${i}`, dauMang(h, g), { w: 68, h: 44, dv: 1.2, C: [-3, 2, 0], M: M(10, 30) });
  });
  for (let i = 0; i < 4; i++) {
    // rộng đúng hai bước rải (14 = 2 x 7 điểm, 8 = 2 x 4 điểm) nên chỗ nào của thân cũng chồng hai lớp
    them(`mang/than${i}`, dotThan(i / 4, 7 * 4 * 0.62), { w: 14, h: 32, dv: 0.62, C: [0, 0, 0], M: M(0, 52) });
    them(`mang_nho/than${i}`, dotThan(i / 4, 4 * 4 * 1.2), { w: 8, h: 18, dv: 1.2, C: [0, 0, 0], M: M(0, 52) });
    them(`ran/${i}`, ranBay((i / 4) * TAU), { w: 76, h: 36, dv: 1.35, C: [-14, 0, 0], M: M(0, 48) }, [-14, 0, 0]);
    const m = M(90, 24), { k, than } = ranQuan((i / 4) * TAU, 1 - 0.09 * (i % 2));
    them(`quan/s${i}`, nua(k, than, m, false), { w: 96, h: 92, C: [0, 28, 0], M: m });
    them(`quan/t${i}`, nua(k, than, m, true), { w: 96, h: 92, C: [0, 28, 0], M: m });
  }
  them('anh_xa/0', xa({ huong: 1, b: { lac: 1, cao: 3, mang: 1.3, ham: 8, ngang: 6, quay: 26 } }), { w: 176, h: 156, dv: 0.64, C: [-4, 32, 0], M: M(36, 16) });
  // ưng: đại bằng vỗ bốn nhịp, nhịp năm là bổ xuống
  const UNG = [
    { vai: 40, co: -8, cao: 0 },
    { vai: 16, co: -22, cao: 1 },
    { vai: -12, co: -10, cao: 2 },
    { vai: 14, co: 18, cao: 1 },
    { vai: 44, co: 14, cao: 0, dung: 64, vuot: 1, ham: 3 },
  ];
  UNG.forEach((b, i) => them(`bang/${i}`, ung({ huong: 0, b: { dung: 58, ngang: 6, vuot: 0.4, to: 1.5, ...b } }), { w: 284, h: 196, dv: 0.68, C: [0, 38, 0], M: M(90, i == 4 ? 20 : 14) }, [0, 34, 0]));
  // quy: cự quy đội núi đứng, chồm, giậm; mai xoay (màu thật, dùng khi thu mình)
  const QUY = [
    { nhun: 0, lac: 1, ham: 1 },
    { nhun: 6, nghieng: -15, lac: 4, dau: [5, 10], ham: 5, ngang: 8, chan: [[0, 0], [0, 0], [6, 13], [6, 11]] },
    { nhun: -3, nghieng: 5, lac: 5, dau: [3, -4], ham: 3, chan: [[0, 0], [0, 0], [4, 0], [4, 0]] },
  ];
  QUY.forEach((b, i) => them(`cu_quy/${i}`, quy({ huong: 1, b: { nui: 1, quay: 10, ...b } }), { w: 240, h: 196, dv: 0.58, C: [-4, 40, 0], M: M(24, 18) }));
  for (let i = 0; i < 4; i++) {
    const T = new Than();
    maiQuy(T, [0, 9, 0], [0, 1, 0]);
    them(`cuon/${i}`, T.k, { w: 72, h: 56, dv: 0.92, C: [0, 9, 0], M: M(i * 15, 34), hu: 0 }, [0, 0, 0]);
  }
  return ra;
}
