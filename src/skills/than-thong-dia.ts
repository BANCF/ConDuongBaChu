// Thần thông của tám công pháp Địa cấp (T56 đợt 2b, docs/78): mỗi đại lục hai quyển, cảnh lớn nhiều lớp bằng dai-chieu.
import type { Point } from '../types';
import { boltFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bay, giang, hien, muot, noLon, veAnh, veBinh, veThu, veTran, vongTron, vung } from './dai-chieu';
import { threadFx } from './shared';
import { aim, area, color, near, type PowerCtx } from './than-thong-chung';

export const DIA_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // ===== Băng Thiên =====
  // ba đóa băng hoa lớn nở rõ sáu cánh dưới chân quái gần rồi lần lượt vỡ tan
  ngoc_lo(v) {
    const p = game.p;
    const gan = near(p, 185, 3);
    if (!gan.length) {
      return false;
    }
    const cho: Point[] = gan.map((e) => ({ x: e.x, y: e.y }));
    while (cho.length < 3) {
      const z = cho.length * 2.1 + 0.4;
      cho.push({ x: cho[0].x + Math.cos(z) * 48, y: cho[0].y + Math.sin(z) * 32 });
    }
    const c = color('bang');
    playSound('freeze', 0.9, 0.45);
    cho.forEach((o, i) => {
      const tre = i * 0.16;
      const noLuc = 0.56 + tre;
      addFx({
        l: noLuc,
        draw() {
          const t = this.t - tre;
          if (t < 0) {
            return;
          }
          const u = clamp(t / 0.56, 0, 1);
          const mo = muot(u);
          veTran(o.x, o.y, 44 * mo, 'bang', Math.min(1, u * 4), t, 2, 0.78);
          veAnh(OAnh.SEN, 'bang', o.x, o.y - 4, 28 * mo, 0.62, { det: 0.72, rot: t * 1.2, nhuom: 0.45, sang: 1.05 });
          // sáu cánh hoa băng xoay nở cân đối
          for (let j = 0; j < 6; j++) {
            const z = (j * TAU) / 6 + t * 1.3;
            const r = 34 * mo;
            const x2 = o.x + Math.cos(z) * r;
            const y2 = o.y - 4 + Math.sin(z) * r * 0.68;
            const xL = o.x + Math.cos(z - 0.28) * r * 0.58;
            const yL = o.y - 4 + Math.sin(z - 0.28) * r * 0.39;
            const xR = o.x + Math.cos(z + 0.28) * r * 0.58;
            const yR = o.y - 4 + Math.sin(z + 0.28) * r * 0.39;
            if (net.bat()) {
              net.doanTia(o.x, o.y - 4, x2, y2, 3.6, { el: 'bang', alpha: 0.88 * mo });
              net.doanTia(xL, yL, x2, y2, 2.2, { el: 'trang', alpha: 0.72 * mo });
              net.doanTia(xR, yR, x2, y2, 2.2, { el: 'trang', alpha: 0.72 * mo });
            } else {
              gfx.line(1, c, o.x, o.y - 4, x2, y2, 3, 0.85 * mo);
              gfx.line(1, '#ffffff', xL, yL, x2, y2, 1.4, 0.8 * mo);
              gfx.line(1, '#ffffff', xR, yR, x2, y2, 1.4, 0.8 * mo);
            }
          }
          gfx.light(o.x, o.y, 95, c, 0.65 * mo);
        },
        end() {
          const trung = noLon(o.x, o.y, 48, 'bang', v, {
            noReact: true,
            cot: 72,
            rung: 5,
            khung: 0.02,
            tieng: 1.2,
            nut: i == 0,
          });
          for (const e of trung) {
            e.slow = Math.max(e.slow, 3);
          }
          if (net.bat()) {
            net.hat({
              x: o.x,
              y: o.y,
              el: 'bang',
              loai: LoaiHat.MANH_BANG,
              soLuong: 14,
              tocDo: 175,
              co: 4.2,
              doi: 0.55,
              bayLen: 85,
            });
          } else {
            spikeFx(o.x, o.y + 2, 'bang', 0.9, 0.5);
          }
          playSound('break_pot', 1.25, 0.35);
        },
      });
    });
  },

  // tám kim kiếm dựng thành vòng quanh mục tiêu, chúi mũi khép lồng rồi nghiền nát
  bach_luyen(v, q) {
    const T = aim(q.a, 72);
    const c = color('kim');
    const R = 72;
    const L = 0.88;
    playSound('slash', 0.65, 0.55);
    haSangCanh(1.1);
    const vong = Array.from({ length: 8 }, (_, i) => vongTron(T.x, T.y, R, i, 8, q.a));
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const dung = muot(clamp(t / 0.26, 0, 1));
        const khep = muot(clamp((t - 0.48) / 0.4, 0, 1));
        const k = hien(t, L, 0.14, 0.05);
        veTran(T.x, T.y, R * (1.04 - khep * 0.48), 'kim', k, t, 2, 0.88);
        if (net.bat()) {
          net.chem(T.x, T.y - 10, R * (1 - khep * 0.45), t * 6.5, 0.3, { el: 'kim', cung: 4.2, alpha: 0.65 * k });
        }
        for (let i = 0; i < 8; i++) {
          const z = (i * TAU) / 8 + q.a + khep * 1.05;
          const r = R * (1 - khep * 0.68);
          const x = T.x + Math.cos(z) * r;
          const y = T.y + Math.sin(z) * r * 0.68;
          const dir = Math.atan2(T.y - 10 - (y - 18), T.x - x);
          const rot = (Math.PI / 2) * (1 - khep) + dir * khep;
          if (net.bat() && t < 0.36) {
            net.cot(vong[i][0], vong[i][1] + 2, 16, 62 * dung, t / 0.36, { el: 'kim', alpha: 0.72 });
          }
          if (net.bat() && khep > 0.06) {
            net.tia(x - Math.cos(dir) * 34, y - 16 - Math.sin(dir) * 34, 40, 14, dir, 0.24, { el: 'kim', alpha: 0.82 * khep });
          }
          veBinh('kiem', 'kim', x, y - 20 * dung, rot, 54 + 16 * khep, k, 1.5);
        }
        gfx.light(T.x, T.y - 12, 160, c, 0.85 * k);
      },
      end() {
        noLon(T.x, T.y, 68, 'kim', v, {
          noReact: true,
          stun: 0.35,
          cot: 170,
          rung: 10,
          khung: 0.05,
        });
        addFx({
          l: 0.46,
          draw() {
            const u = this.t / 0.46;
            const k = 1 - u;
            if (net.bat()) {
              net.chem(T.x, T.y - 10, 78, q.a, u, { el: 'kim', cung: 3.6, day: 2 });
              net.chem(T.x, T.y - 10, 68, q.a + Math.PI, u, { el: 'trang', cung: 3.0, alpha: 0.8 });
              net.tran(T.x, T.y, 66 * (0.9 + 0.25 * u), u, { el: 'kim', kieu: 2, alpha: 0.6 * k });
            }
            // tám kiếm bung xòe mờ dần sau vụ nổ
            for (let i = 0; i < 8; i++) {
              const z = (i * TAU) / 8 + q.a + 1.05;
              const rr = 22 + 54 * muot(u);
              veBinh('kiem', 'kim', T.x + Math.cos(z) * rr, T.y - 14 + Math.sin(z) * rr * 0.68, z, 44, 0.8 * k, 1.2);
            }
          },
        });
        playSound('hit_heavy', 1.2, 0.5);
      },
    });
  },

  // ===== U Nguyên =====
  // rồng đá trồi quanh người thành khiên rồi lao xuyên bầy quái bằng sắc đất vàng nâu
  dia_mach_c(v, q) {
    const p = game.p;
    const c = color('tho');
    addShield(p.max * 0.16, 5.5);
    playSound('parry', 0.6, 0.55);
    const COIL = 0.54;
    addFx({
      l: COIL,
      draw() {
        const t = this.t;
        const u = t / COIL;
        const k = hien(t, COIL, 0.12, 0.08);
        veTran(p.x, p.y, 56 * muot(Math.min(1, u * 2)), 'tho', k, t, 2, 0.9);
        const z = t * 8.5;
        const rx = p.x + Math.cos(z) * 40;
        const ry = p.y - 10 + Math.sin(z) * 26;
        if (net.bat()) {
          for (let j = 8; j > 0; j--) {
            const w = z - j * 0.4;
            net.cau(p.x + Math.cos(w) * 40, p.y - 10 + Math.sin(w) * 26, 15 - j * 0.9, w + Math.PI / 2, {
              el: 'tho',
              el2: 'bui',
              alpha: (0.94 - j * 0.07) * k,
              duoi: 1.7,
            });
          }
        } else {
          gfx.ring(1, c, p.x, p.y - 8, 40, 26, 4.5, 0.85 * k);
        }
        veThu(OAnh.RONG_SET, 'tho', rx, ry - 8, 42, z + Math.PI / 2, k, 0.92);
        gfx.light(p.x, p.y, 120, c, 0.75 * k);
      },
      end() {
        const T = aim(q.a, 120);
        const x0 = p.x;
        const y0 = p.y;
        const a = angleTo(p, T);
        const LEN = Math.max(120, Math.min(215, Math.hypot(T.x - x0, T.y - y0) + 40));
        const L = 0.72;
        const cho = (u: number): [number, number, number] => {
          const d = 16 + LEN * u;
          const w = Math.sin(u * 8) * 16 * (1 - u * 0.4);
          const dw = Math.cos(u * 8) * 0.5 * (1 - u * 0.4);
          return [x0 + Math.cos(a) * d - Math.sin(a) * w, y0 + Math.sin(a) * d + Math.cos(a) * w * 0.75, a + dw];
        };
        playSound('boss_roar', 1.35, 0.4);
        bay(
          L,
          cho,
          44,
          v * 0.45,
          'tho',
          { noReact: true, toiDa: 2, nhip: 0.28, stun: 0.45, knock: 75 },
          (X, Y, r, k, t) => {
            const u = t / L;
            if (net.bat()) {
              net.khoi(X, Y, 34, 0.35, { el: 'bui', alpha: 0.55 * k });
              for (let j = 10; j > 0; j--) {
                const sv = u - j * 0.024;
                if (sv > 0) {
                  const [bx, by, br] = cho(sv);
                  net.cau(bx, by - 8, 17 - j * 0.9, br, {
                    el: 'tho',
                    el2: 'bui',
                    alpha: (0.96 - j * 0.06) * k,
                    duoi: 1.8,
                  });
                }
              }
              net.hat({ x: X, y: Y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 3, tocDo: 95, co: 4.5, doi: 0.5 });
            } else {
              gfx.glow(X, Y - 8, 28, c, 0.75 * k);
              gfx.ring(0, c, X, Y, 30, 20, 2.4, 0.7 * k);
            }
            veThu(OAnh.RONG_SET, 'tho', X, Y - 14, 52, r, 0.78 * k, 0.98);
            if (net.bat()) {
              net.cau(X, Y - 14, 20, r, { el: 'tho', el2: 'kim', alpha: 0.92 * k, duoi: 2.1 });
            }
          },
          (X, Y) => {
            noLon(X, Y, 66, 'tho', v * 0.55, {
              noReact: true,
              stun: 0.55,
              cot: 135,
              rung: 11,
              khung: 0.05,
            });
            if (net.bat()) {
              net.hat({ x: X, y: Y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 20, tocDo: 200, co: 5, doi: 0.65, bayLen: 110 });
            }
          },
        );
      },
    });
  },

  // gốc cây cổ vỏ gỗ đậm mọc lên từ xác quái, tán xanh và sáu rễ quất quanh
  u_lam(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const c = color('moc');
    const L = 1.32;
    const R = 78;
    playSound('chop', 0.8, 0.5);
    let dot = 0;
    vung(
      x,
      y,
      R,
      L,
      3,
      v / 3,
      'moc',
      { noReact: true, stun: 0.35 },
      (X, Y, k, t) => {
        const moc = muot(clamp(t / 0.26, 0, 1));
        const h = 76 * moc;
        veTran(X, Y, R * moc, 'moc', k, t, 2, 0.78);
        // thân cổ thụ vỏ gỗ đậm có nhánh xòe và mạch linh khí xanh
        gfx.ell(0, '#1c2b14', X, Y + 2, 22 * moc, 11 * moc, 0.65 * k);
        gfx.line(1, '#3d2412', X - 3, Y + 2, X - 1, Y - h, 10, 0.95 * k);
        gfx.line(1, '#684020', X + 2, Y + 2, X + 1, Y - h * 0.96, 6, 0.9 * k);
        for (const s of [-1, 1]) {
          gfx.line(1, '#4b2d16', X, Y - h * 0.62, X + s * 28 * moc, Y - h * 0.94, 5.5, 0.9 * k);
          gfx.line(1, '#4b2d16', X, Y - h * 0.45, X + s * 36 * moc, Y - h * 0.72, 4, 0.85 * k);
        }
        if (net.bat()) {
          net.cot(X, Y + 4, 22, h * 1.15, 0.28 + 0.45 * (t / L), { el: 'moc', manh: 1.05, alpha: 0.62 * k });
        } else {
          gfx.ell(1, '#4ca63e', X, Y - h * 0.85, 42 * moc, 24 * moc, 0.75 * k);
        }
        veAnh(OAnh.LOC_LA, 'moc', X, Y - h * 0.82, 58 * moc, 0.92 * k, { rot: t * 0.75, nhuom: 0.22, sang: 1.1 });
        // sáu rễ cổ uốn lượn hai khúc quất quanh gốc (không thẳng như tia)
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + Math.sin(t * 7 + i) * 0.3 + t * 0.8;
          const d = R * (0.48 + 0.5 * Math.sin(clamp(t * 2.6 - i * 0.08, 0, 1) * Math.PI * 0.55));
          const uon = (i % 2 ? 1 : -1) * 0.42;
          const mx = X + Math.cos(z + uon) * d * 0.54;
          const my = Y + Math.sin(z + uon) * d * 0.36 - 5;
          const ex = X + Math.cos(z - uon * 0.35) * d;
          const ey = Y + Math.sin(z - uon * 0.35) * d * 0.68;
          gfx.line(1, '#3f2614', X, Y - 4, mx, my, 6, 0.92 * k);
          gfx.line(1, '#58371c', mx, my, ex, ey, 3.8, 0.88 * k);
          if (net.bat()) {
            net.doanTia(X, Y - 4, mx, my, 3.0, { el: 'moc', alpha: 0.75 * k });
            net.doanTia(mx, my, ex, ey, 2.4, { el: 'moc', alpha: 0.82 * k });
          } else {
            gfx.line(1, c, mx, my, ex, ey, 2.6, 0.85 * k);
          }
        }
        if (t > 0.15 + dot * 0.4 && dot < 3) {
          dot++;
          for (const e of near({ x: X, y: Y }, R, 4)) {
            threadFx(X, Y - 14, e, c, 0.45);
            e.slow = Math.max(e.slow, 2.5);
          }
          if (net.bat()) {
            net.hat({ x: X, y: Y - 48, el: 'moc', loai: LoaiHat.LA, soLuong: 12, tocDo: 115, co: 4.5, doi: 0.75, bayLen: 55 });
          }
        }
        gfx.light(X, Y - 24, 145, c, 0.72 * k);
      },
      () => {
        burstFx(x, y - 10, 48, 'moc', 1.2);
        ringFx(x, y, R, c, 0.45, 0);
      },
    );
  },

  // ===== Hoàng Sa =====
  // ba vầng mặt trời chói rực (vành quang + tia nắng) nối nhau ép xuống chỗ quái
  xich_sa(v, q) {
    const T = aim(q.a, 74);
    const c = color('hoa');
    const buoc: [dx: number, dy: number, R: number, ty: number, tre: number][] = [
      [-24, 8, 36, 0.28, 0],
      [24, -8, 44, 0.32, 0.26],
      [0, 0, 58, 0.4, 0.54],
    ];
    playSound('fireball', 0.75, 0.5);
    buoc.forEach(([dx, dy, R, ty, tre], i) =>
      later(tre, () =>
        giang(
          T.x + dx,
          T.y + dy,
          R,
          'hoa',
          { t: i == 2 ? 0.42 : 0.32, h: 120, nghieng: 0.12 * (i - 1) },
          (X, Y, k, u) => {
            const rr = R * (0.58 + 0.18 * u);
            // vầng dương cầu rực + vành xoay + tám tia nắng (không dùng bóng phượng)
            gfx.glow(X, Y - 12, rr * 1.5, c, 0.58 * k);
            gfx.ell(1, '#ff9824', X, Y - 12, rr * 0.72, rr * 0.72, 0.85 * k);
            gfx.ell(1, '#fff6cc', X, Y - 12, rr * 0.42, rr * 0.42, 0.96 * k);
            if (net.bat()) {
              net.chem(X, Y - 12, rr * 1.05, u * 5 + i, 0.28, { el: 'hoa', el2: 'kim', cung: 5.2, alpha: 0.9 * k });
              for (let j = 0; j < 8; j++) {
                const z = (j * TAU) / 8 + u * 2.2;
                net.doanTia(
                  X + Math.cos(z) * rr * 0.55,
                  Y - 12 + Math.sin(z) * rr * 0.55,
                  X + Math.cos(z) * rr * 1.35,
                  Y - 12 + Math.sin(z) * rr * 1.35,
                  3.2,
                  { el: 'kim', alpha: 0.85 * k },
                );
              }
            } else {
              gfx.ring(1, c, X, Y - 12, rr, rr, 3, 0.9 * k);
            }
          },
          () => {
            const trung = noLon(T.x + dx, T.y + dy, R, 'hoa', v * ty, {
              noReact: true,
              stun: i == 2 ? 0.35 : 0.12,
              cot: i == 2 ? 155 : 85,
              rung: 5 + i * 3,
              khung: i == 2 ? 0.05 : 0.02,
              nut: i == 2,
            });
            for (const e of trung) {
              e.burn = Math.max(e.burn, 3.5);
            }
          },
        ),
      ),
    );
  },

  // ba cơn bão cát vàng nâu nối thành hàng quét thẳng về phía trước qua bầy quái
  dai_mac(v, q) {
    const T = aim(q.a, 110);
    const a = angleTo({ x: q.x, y: q.y }, T);
    const c = color('phong');
    const LEN = 185;
    playSound('magic_cast', 0.65, 0.55);
    haSangCanh(1.25);
    [-1, 0, 1].forEach((s, idx) => {
      later(idx * 0.16, () => {
        const sx = q.x - Math.sin(a) * s * 32;
        const sy = q.y + Math.cos(a) * s * 22;
        const L = 0.98;
        bay(
          L,
          (u) => [sx + Math.cos(a) * (12 + LEN * u), sy + Math.sin(a) * (12 + LEN * u), a],
          40,
          v / 3.4,
          'phong',
          { noReact: true, toiDa: 2, nhip: 0.32, keo: true, stun: 0.15 },
          (X, Y, _r, k, t) => {
            if (net.bat()) {
              net.khoi(X, Y - 6, 40, 0.35, { el: 'bui', alpha: 0.65 * k });
              net.cot(X, Y + 4, 46, 108, 0.25 + 0.5 * (t / L), { el: 'tho', el2: 'bui', manh: 1.25, alpha: 0.92 * k });
              net.chem(X, Y - 24, 44, t * 9.5 + idx, 0.3, { el: 'tho', el2: 'phong', cung: 4.8, alpha: 0.82 * k });
              net.chem(X, Y - 52, 52, -t * 7.5 + idx, 0.3, { el: 'bui', el2: 'phong', cung: 4.2, alpha: 0.7 * k });
              net.song(X, Y, 40, (t * 2.2) % 1, { el: 'tho', alpha: 0.65 * k });
              net.hat({ x: X, y: Y - 18, el: 'bui', loai: LoaiHat.BUI_DA, soLuong: 3, tocDo: 120, co: 4.2, doi: 0.5 });
            } else {
              for (let j = 0; j < 6; j++) {
                const rr = 12 + j * 4.5;
                gfx.ring(1, j % 2 ? '#e0b068' : c, X, Y - j * 12, rr * k, rr * 0.42 * k, 2.6, 0.85 * k);
              }
            }
          },
          (X, Y) => {
            burstFx(X, Y - 10, 34, 'tho', 1.1);
            if (idx == 1) {
              shakeScreen(6);
            }
          },
        );
        playSound('swing', 0.7 + idx * 0.1, 0.38);
      });
    });
  },

  // ===== Hải Châu =====
  // trăng tròn bạc mọc trên mặt nước, rồng nước nhảy vòng cầu qua vầng trăng rồi bổ xuống bầy
  trieu_sinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 92);
    const c = color('thuy');
    const L = 1.45;
    playSound('portal', 1.05, 0.5);
    haSangCanh(1.55);
    // trăng tròn thanh khiết nằm gọn trong khung và mặt nước soi bóng trăng
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.25);
        const moc = muot(clamp(t / 0.36, 0, 1));
        const my = T.y - 58 + 20 * (1 - moc);
        veTran(T.x, T.y, 76 * moc, 'thuy', k, t, 2, 0.86);
        // đĩa trăng tròn ánh bạc và vầng sáng mềm
        gfx.glow(T.x, my, 48 * moc, '#9be0ff', 0.55 * k);
        gfx.ell(1, '#e6f6ff', T.x, my, 22 * moc, 22 * moc, 0.94 * k);
        gfx.ell(1, '#c0e2f8', T.x - 6, my - 4, 5 * moc, 4 * moc, 0.65 * k);
        gfx.ell(1, '#c0e2f8', T.x + 7, my + 5, 6 * moc, 4.5 * moc, 0.55 * k);
        gfx.ell(0, '#bfeaff', T.x, T.y + 2, 28 * moc, 11 * moc, 0.34 * k);
        if (net.bat()) {
          net.tia(T.x, my + 16, 66, 36, Math.PI / 2, 0.3, { el: 'thuy', el2: 'trang', alpha: 0.32 * k });
        }
        gfx.light(T.x, T.y - 26, 185, '#9be0ff', 0.85 * k);
      },
    });
    // rồng nước nhảy vòng cầu gọn khung qua vầng trăng rồi bổ xuống
    later(0.2, () => {
      const x0 = p.x;
      const y0 = p.y;
      const BAY = 0.86;
      const cho = (u: number): [number, number, number] => {
        const x = x0 + (T.x - x0) * u;
        const baseY = y0 + (T.y - y0) * u;
        const arc = Math.sin(u * Math.PI) * 64;
        const u2 = Math.min(1, u + 0.02);
        const nx = x0 + (T.x - x0) * u2;
        const ny = y0 + (T.y - y0) * u2 - Math.sin(u2 * Math.PI) * 64;
        return [x, baseY - arc, Math.atan2(ny - (baseY - arc), nx - x || 0.001)];
      };
      playSound('swing', 0.65, 0.55);
      bay(
        BAY,
        cho,
        46,
        v * 0.45,
        'thuy',
        { noReact: true, toiDa: 2, nhip: 0.32, knock: 55 },
        (X, Y, r, k, t) => {
          const u = t / BAY;
          if (net.bat()) {
            for (let j = 10; j > 0; j--) {
              const sv = u - j * 0.022;
              if (sv > 0) {
                const [bx, by, br] = cho(sv);
                net.cau(bx, by, 16 - j * 0.9, br, { el: 'thuy', el2: 'trang', alpha: (0.95 - j * 0.06) * k, duoi: 1.9 });
              }
            }
            net.hat({ x: X, y: Y, el: 'thuy', loai: LoaiHat.GIOT_NUOC, soLuong: 3, tocDo: 95, co: 4, doi: 0.5 });
          } else {
            gfx.glow(X, Y, 30, c, 0.8 * k);
          }
          veThu(OAnh.RONG_NUOC, 'thuy', X, Y - 6, 56, r, k, 0.68);
        },
        () => {
          noLon(T.x, T.y, 72, 'thuy', v * 0.55, {
            noReact: true,
            stun: 0.45,
            cot: 165,
            rung: 11,
            khung: 0.05,
          });
          if (net.bat()) {
            net.hat({
              x: T.x,
              y: T.y - 10,
              el: 'thuy',
              loai: LoaiHat.GIOT_NUOC,
              soLuong: 24,
              tocDo: 200,
              co: 4.8,
              doi: 0.65,
              bayLen: 120,
            });
          }
        },
      );
    });
  },

  // màn mây sét phủ rõ trên đầu vùng địch, chớp năm nhịp liên tiếp
  loi_truong(v, q) {
    const T = q.e ? { x: q.e.x, y: q.e.y } : aim(q.a, 74);
    const c = color('loi');
    const L = 1.65;
    const R = 78;
    playSound('magic_cast', 0.65, 0.5);
    haSangCanh(L);
    const may = Array.from({ length: 6 }, (_, i) => vongTron(T.x, T.y - 56, 46, i, 6, 0.4));
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.25);
        veTran(T.x, T.y, R, 'loi', k, t, 3, 0.85);
        // tầng mây đen tím nằm trọn trong khung nhìn
        gfx.ell(1, '#1a1130', T.x, T.y - 58, 76 * k, 24 * k, 0.58 * k);
        if (net.bat()) {
          net.toiNen(T.x, T.y - 54, 114, 0.35, 0.44 * k);
          for (let i = 0; i < 6; i++) {
            const [mx, my] = may[i];
            net.khoi(mx + Math.sin(t * 2 + i) * 7, my, 42, 0.35, { el: 'khoi', el2: 'loi', alpha: 0.68 * k, seed: i * 0.17 });
          }
          const idx = Math.floor(t * 14) % 6;
          const [ax, ay] = may[idx];
          const [bx, by] = may[(idx + 2) % 6];
          net.set(ax, ay, bx, by, 0.3, { el: 'loi', alpha: 0.9 * k, day: 1.3 });
        } else {
          gfx.ring(0, c, T.x, T.y, R * k, R * 0.68 * k, 2.2, 0.8 * k);
        }
        gfx.light(T.x, T.y - 26, 175, c, 0.78 * k);
      },
    });
    for (let n = 0; n < 5; n++) {
      later(0.16 + n * 0.28, () => {
        const cuoi = n == 4;
        const list = near(T, R, 2);
        const p1 = list[0]
          ? { x: list[0].x, y: list[0].y }
          : { x: T.x + Math.cos(n * 1.9) * 24, y: T.y + Math.sin(n * 1.9) * 16 };
        const p2 = list[1]
          ? { x: list[1].x, y: list[1].y }
          : { x: T.x - Math.cos(n * 1.9) * 28, y: T.y - Math.sin(n * 1.9) * 18 };
        addFx({
          l: 0.32,
          draw() {
            const u = this.t / 0.32;
            if (net.bat()) {
              net.set(p1.x - 10, p1.y - 68, p1.x, p1.y, u, { el: 'loi', day: cuoi ? 2.6 : 1.6, seed: n * 0.19 });
              net.set(p2.x + 12, p2.y - 66, p2.x, p2.y, u, { el: 'loi', day: 1.3, seed: n * 0.31 });
              net.song(p1.x, p1.y, cuoi ? 84 : 48, u, { el: 'loi', manh: cuoi ? 1.4 : 1 });
              if (cuoi) {
                veAnh(OAnh.SET_TIM, 'loi', T.x, T.y - 36, 82, 1 - u * 0.4, { nhuom: 0.25, sang: 1.3 });
              }
            } else {
              boltFx({ x: p1.x, y: p1.y - 66 }, p1, c);
              pillarFx(p1.x, p1.y, 'loi', cuoi ? 1.3 : 0.85);
            }
          },
        });
        area(T.x, T.y, R, v / 5, 'loi', { stun: cuoi ? 0.4 : 0.12 });
        if (cuoi) {
          shakeScreen(9);
          playSound('explosion', 1.25, 0.45);
        } else {
          shakeScreen(3.5);
          playSound('magic_hit', 1.05 + n * 0.1, 0.36);
        }
      });
    }
  },
};
