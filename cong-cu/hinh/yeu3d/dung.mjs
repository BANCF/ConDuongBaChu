// Bộ dựng thú: gom khối nón tròn đầu thành thân, chân, đuôi. Toạ độ thú: +x là phía trước, +y lên trên, +z bên phải.
export const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  len: (a) => Math.hypot(...a),
  nor: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const mau = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 1.6); };
export class Than {
  constructor() { this.k = []; this.nhom = 1; }
  /** nhóm mới: không hòa vào nhóm trước */
  moi() { this.nhom += 1; return this; }
  /** khối nón tròn hai đầu từ a tới b. t: c màu, c2 màu hai, kieu, moc (chỗ đổi màu), tron (độ hòa), det (độ dẹt), n (pháp tuyến của mặt dẹt, mốc góc 0), long [cao, dài, số cột, độ nhọn, độ lệch], u (đầu, cuối), bong */
  non(a, b, r1, r2, t = {}) {
    const L = V.len(V.sub(b, a));
    const tr = V.nor(V.sub(b, a));
    let n = t.n || (Math.abs(tr[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
    n = V.nor(V.sub(n, V.mul(tr, V.dot(n, tr))));
    const u = t.u || [0, L];
    const l = t.long || [0, 1, 6, 1, 0];
    this.k.push([
      ...a, r1, ...b, r2, t.id || 0, t.tron ?? 3, t.det || 1, t.nhom || this.nhom, ...n, u[0],
      u[1], l[0], l[1], 0, ...mau(t.c || '#ffffff'), t.kieu ?? 0, ...mau(t.c2 || t.c || '#ffffff'), t.moc ?? 0, l[2], l[3], l[4] ?? 1, t.bong || 0,
    ]);
    return this;
  }
  cau(a, r, t = {}) { return this.non(a, V.add(a, [0.01, 0, 0]), r, r, t); }
  /** ống cong qua các điểm: r là hàm bán kính theo 0..1 */
  ong(pts, n, r, t = {}) {
    const P = cong(pts, n);
    let u = t.u0 || 0;
    for (let i = 0; i < n; i++) {
      const L = V.len(V.sub(P[i + 1], P[i]));
      this.non(P[i], P[i + 1], r(i / n), r((i + 1) / n), { ...t, u: [u, u + L] });
      u += L;
    }
    return P;
  }
}
/** đường cong trơn qua các điểm (Catmull-Rom), n đoạn */
export function cong(p, n) {
  const q = [V.add(p[0], V.sub(p[0], p[1])), ...p, V.add(p.at(-1), V.sub(p.at(-1), p.at(-2)))];
  const ra = [];
  const m = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const s = Math.min(m - 1e-6, (i / n) * m);
    const j = Math.floor(s), t = s - j;
    const [a, b, c, d] = [q[j], q[j + 1], q[j + 2], q[j + 3]];
    ra.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  return ra;
}
/** đầu gối của chân hai đốt từ goc tới dich, gập về phía h */
export function goi(goc, dich, l1, l2, h) {
  const d = V.sub(dich, goc);
  const L = Math.min(V.len(d), (l1 + l2) * 0.999);
  const e = V.nor(d);
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const c = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const w = V.nor(V.sub(h, V.mul(e, V.dot(h, e))));
  return V.add(V.add(goc, e, a), w, c);
}
/** khung toạ độ riêng cho đầu, cánh: quay quanh trục đứng (quay), ngẩng (ngang) và nghiêng (do), tính bằng độ */
export function khungRieng(tam, quay = 0, ngang = 0, do_ = 0) {
  const [a, b, c] = [quay, ngang, do_].map((v) => (v * Math.PI) / 180);
  const xo = (v) => {
    let [x, y, z] = v;
    [y, z] = [y * Math.cos(c) - z * Math.sin(c), y * Math.sin(c) + z * Math.cos(c)];
    [x, y] = [x * Math.cos(b) - y * Math.sin(b), x * Math.sin(b) + y * Math.cos(b)];
    return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  };
  const f = (x, y, z) => V.add(tam, xo([x, y, z]));
  f.h = (x, y, z) => xo([x, y, z]);
  return f;
}
/** dựng f(khung) với mọi thứ nhân cỡ k quanh khung D: khối của f sinh ra được phóng cả bán kính lẫn lông */
export function phong(T, D, k, f) {
  const E = (x, y, z) => D(x * k, y * k, z * k), n = T.k.length;
  E.h = D.h;
  f(E);
  for (let i = n; i < T.k.length; i++) for (const j of [3, 7, 9, 17, 18]) T.k[i][j] *= k;
}
/** ma trận máy ảnh (cột: phải, lên, về phía mắt) khi thú quay yaw (0 là nhìn sang phải màn hình, 90 là nhìn thẳng mặt người xem), máy cúi xuống pitch */
export function mayAnh(yaw, pitch) {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  // trục màn hình viết trong toạ độ thú
  const phai = [Math.cos(y), 0, -Math.sin(y)];
  const mat0 = [Math.sin(y), 0, Math.cos(y)];
  const len = [-mat0[0] * Math.sin(p), Math.cos(p), -mat0[2] * Math.sin(p)];
  const mat = [mat0[0] * Math.cos(p), Math.sin(p), mat0[2] * Math.cos(p)];
  return [...phai, ...len, ...mat];
}
