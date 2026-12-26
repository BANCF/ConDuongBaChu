// Đôi cánh lông vũ gắn vào lưng tọa kỵ (T59): ba lớp lông, mọc chếch về sau. vai, co: góc nâng vai và gập cổ tay, tính bằng độ.
import { V } from './dung.mjs';
export function canhVu(T, goc, { vai, co, to = 1, xuoi = 0.55, mau: [so, so2, thu, thu2, phu, phu2] }) {
  for (const s of [-1, 1]) {
    const a = (vai * Math.PI) / 180, w = ((vai + co) * Math.PI) / 180;
    const S0 = V.add(goc, [0, 0, s * 5.6]);
    const dA = V.nor([-xuoi * 0.5, Math.sin(a), s * Math.cos(a)]), dB = V.nor([-xuoi, Math.sin(w), s * Math.cos(w)]), truoc = [1, 0, 0];
    const E = V.add(S0, dA, 12 * to), W = V.add(E, dB, 13 * to);
    const nA = V.nor(V.cross(truoc, V.mul(dA, s))), nB = V.nor(V.cross(truoc, V.mul(dB, s)));
    const LG = (g, h, dai, r, n, c, c2, moc, nh) => T.non(g, V.add(g, V.nor(h), dai), r, r * 0.55, { c, c2, kieu: 6, moc, det: 4.2, n, tron: 0.3, nhom: nh, bong: 0.2, u: [0, 1] });
    const sau = [-1, -0.1, 0];
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      LG(V.add(V.mix(W, E, u * 0.42), nB, -0.5 - i * 0.16), V.nor(V.add(V.mul(dB, 1 - u * 0.92), sau, 0.12 + u * 0.98)), (28 - u * 8) * to, 2.6 * to, nB, so, so2, 0.5, 200 + s * 60 + i);
    }
    for (let i = 0; i < 6; i++) {
      const u = i / 5, G = u < 0.5 ? V.mix(V.mix(W, E, 0.45), E, u * 2) : V.mix(E, S0, (u - 0.5) * 1.6);
      const n = u < 0.5 ? nB : nA;
      LG(V.add(G, n, -0.9), V.nor([-1, -0.14, s * 0.12 * (1 - u)]), (18 - u * 4) * to, 2.7 * to, n, thu, thu2, 0.5, 210 + s * 60 + i);
    }
    for (let hg = 0; hg < 2; hg++)
      for (let i = 0; i < 9; i++) {
        const u = i / 8, G = u < 0.55 ? V.mix(W, E, u / 0.55) : V.mix(E, S0, (u - 0.55) / 0.45);
        const n = u < 0.5 ? nB : nA;
        LG(V.add(V.add(G, n, 0.8 + hg * 0.8), [1 + hg, 0, 0]), V.nor(V.add([-1, -0.1, 0], dB, u < 0.2 ? 0.7 : 0.12)), (hg ? 7.4 : 12) * to, 2.4 * to, n, hg ? phu2 : phu, hg ? phu : thu, 0.5, 230 + s * 60 + hg * 12 + i);
      }
    T.nhom = 300 + s;
    T.non(S0, E, 3.4, 2.5, { c: phu2, tron: 2, long: [0.5, 2.8, 8, 0.8, 1] });
    T.non(E, W, 2.5, 1.8, { c: phu2, tron: 2, long: [0.5, 2.8, 8, 0.8, 1] });
  }
}
