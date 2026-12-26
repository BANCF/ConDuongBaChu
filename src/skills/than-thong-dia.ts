// Thần thông của tám công pháp Địa cấp (T56 đợt 2b, T74, docs/78): dựng lại bằng tranh hư ảnh vẽ tay, dấu đất và nhịp lực.
import type { Point } from '../types';
import { boltFx, burstFx, pillarFx, spikeFx } from '../combat/fx';
import { nutDat } from '../combat/hu-anh';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import {
  bay,
  bongMem,
  bungNhanh,
  dauDat,
  giang,
  hien,
  muot,
  noLon,
  quaDa,
  tuoi,
  veAnh,
  veAnhDac,
  veBinh,
  veThu,
  vongTron,
  vung,
} from './dai-chieu';
import { threadFx } from './shared';
import { aim, area, color, near, type PowerCtx } from './than-thong-chung';

export const DIA_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // ===== Băng Thiên =====
  // ba đóa tinh thể băng hoa vẽ tay nở bừng dưới chân quái gần rồi lần lượt vỡ tung thành mảnh băng
  ngoc_lo(v) {
    const p = game.p;
    const gan = near(p, 185, 3);
    if (!gan.length) {
      return false;
    }
    const cho: Point[] = gan.map((e) => ({ x: e.x, y: e.y }));
    while (cho.length < 3) {
      const z = cho.length * 2.1 + 0.4;
      cho.push({ x: cho[0].x + Math.cos(z) * 56, y: cho[0].y + Math.sin(z) * 38 });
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
          const pop = quaDa(clamp(u * 2.2, 0, 1));
          const k = Math.min(1, u * 4.5);
          bongMem(o.x, o.y + 2, 46 * Math.min(1, pop), 0.44 * k, 0.56);
          veAnhDac(OAnh.BANG_NO, 'bang', o.x, o.y - 4, 48 * pop, 0.94 * k, {
            det: 0.72,
            rot: t * 0.9 + i * 0.7,
            nhuom: 0.12,
            sang: 0.92,
            nen: 0.64,
          });
          if (net.bat()) {
            net.khoi(o.x, o.y + 2, 40 * Math.min(1, pop), 0.34, { el: 'bang', alpha: 0.24 * k });
          }
          gfx.light(o.x, o.y, 100, c, 0.62 * k);
        },
        end() {
          const trung = noLon(o.x, o.y, 48, 'bang', v, {
            noReact: true,
            cot: 72,
            rung: 5,
            khung: 0.02,
            tieng: 1.2,
            nut: i == 0,
            dat: 'bang',
            anh: OAnh.BANG_NO,
            nhuomAnh: 0.08,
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
              soLuong: 16,
              tocDo: 185,
              co: 4.5,
              doi: 0.6,
              bayLen: 90,
            });
          } else {
            spikeFx(o.x, o.y + 2, 'bang', 0.9, 0.5);
          }
          playSound('break_pot', 1.25, 0.35);
        },
      });
    });
  },

  // kiếm luân vàng mở khóa trận cùng tám kim kiếm dựng vòng quanh mục tiêu, lấy đà rồi khép nghiền nát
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
        const pop = quaDa(clamp(t / 0.24, 0, 1));
        const dung = muot(clamp(t / 0.26, 0, 1));
        const khep = bungNhanh(clamp((t - 0.44) / 0.44, 0, 1));
        const k = hien(t, L, 0.14, 0.05);
        veAnhDac(OAnh.KIEM_LUAN, 'kim', T.x, T.y, R * (1.06 - khep * 0.44) * Math.min(1.08, pop), 0.9 * k, {
          det: 0.64,
          rot: t * 2.2,
          nhuom: 0.42,
          sang: 1.26,
          nen: 0.52,
        });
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
            net.tia(x - Math.cos(dir) * 34, y - 16 - Math.sin(dir) * 34, 42, 14, dir, 0.24, { el: 'kim', alpha: 0.85 * khep });
          }
          veBinh('kiem', 'kim', x, y - 20 * dung, rot, 56 + 16 * khep, k, 1.55);
        }
        gfx.light(T.x, T.y - 12, 165, c, 0.88 * k);
      },
      end() {
        noLon(T.x, T.y, 68, 'kim', v, {
          noReact: true,
          stun: 0.35,
          cot: 170,
          rung: 10,
          khung: 0.05,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.22,
          dat: 'nut',
        });
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            const k = (1 - u) ** 1.2;
            veAnh(OAnh.CHEM_VANG, 'kim', T.x, T.y - 10, 74 * (0.85 + 0.25 * u), 0.86 * k, {
              rot: q.a + u * 2.5,
              nhuom: 0.12,
              sang: 1.25,
              nen: 0.32,
            });
            for (let i = 0; i < 8; i++) {
              const z = (i * TAU) / 8 + q.a + 1.05;
              const rr = 22 + 56 * muot(u);
              veBinh('kiem', 'kim', T.x + Math.cos(z) * rr, T.y - 14 + Math.sin(z) * rr * 0.68, z, 46, 0.85 * k, 1.25);
            }
          },
        });
        playSound('hit_heavy', 1.2, 0.5);
      },
    });
  },

  // ===== U Nguyên =====
  // rồng đá đặc khối màu đất vàng đậm trồi cùng núi đá quanh người thành khiên rồi lao xuyên bầy quái
  dia_mach_c(v, q) {
    const p = game.p;
    const c = color('tho');
    const DAT_DAM = '#6e3204';
    const DAT_VANG = '#b85c08';
    const veRongDat = (X: number, Y: number, r: number, rot: number, phai: boolean, k: number) => {
      if (net.bat()) {
        gfx.ell(0, '#3a1f08', X, Y + 4, r * 0.58, r * 0.42, 0.65 * k);
      }
      bongMem(X, Y + r * 0.22, r * 0.9, 0.74 * k, 0.5);
      if (net.bat()) {
        net.toiNen(X, Y, r * 0.96, 0.34, 0.92 * k);
      }
      veAnh(OAnh.NUI, 'tho', X, Y + 2, r * 0.48, 0.9 * k, { nhuom: 0.05, sang: 1.15, nen: 0 });
      veAnh(OAnh.RONG_SET, DAT_VANG, X, Y, r, 0.98 * k, {
        el2: DAT_DAM,
        rot,
        lat: phai,
        nhuom: 0.96,
        sang: 0.88,
        nen: 0,
      });
    };
    addShield(p.max * 0.16, 5.5);
    playSound('parry', 0.6, 0.55);
    const COIL = 0.54;
    addFx({
      l: COIL,
      draw() {
        const t = this.t;
        const u = t / COIL;
        const pop = quaDa(clamp(u * 2.4, 0, 1));
        const k = hien(t, COIL, 0.12, 0.08);
        bongMem(p.x, p.y + 3, 56 * Math.min(1, pop), 0.45 * k, 0.55);
        veAnhDac(OAnh.NUI, 'tho', p.x, p.y - 14, 44 * Math.min(1.06, pop), 0.82 * k, {
          nhuom: 0.05,
          sang: 1.25,
          nen: 0.56,
        });
        const z = t * 8.5;
        const rx = p.x + Math.cos(z) * 42;
        const ry = p.y - 10 + Math.sin(z) * 26;
        if (net.bat()) {
          net.khoi(p.x, p.y + 2, 48, 0.34, { el: 'bui', alpha: 0.62 * k });
          for (let j = 8; j > 0; j--) {
            const w = z - j * 0.38;
            net.cau(p.x + Math.cos(w) * 42, p.y - 10 + Math.sin(w) * 26, 16 - j * 0.9, w + Math.PI / 2, {
              el: DAT_VANG,
              el2: DAT_DAM,
              alpha: (0.96 - j * 0.06) * k,
              duoi: 1.8,
            });
          }
        } else {
          gfx.ring(1, c, p.x, p.y - 8, 40, 26, 4.5, 0.85 * k);
        }
        const phai = Math.cos(z + Math.PI / 2) >= 0;
        veRongDat(rx, ry - 8, 52 * Math.min(1.08, pop), 0, phai, k);
        gfx.light(p.x, p.y, 125, c, 0.78 * k);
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
        let nutLuc = 0;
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
            if (t > nutLuc) {
              nutLuc = t + 0.2;
              nutDat(X, Y, 34, 'tho', 1.35);
            }
            if (net.bat()) {
              net.khoi(X, Y + 2, 42, 0.35, { el: 'bui', alpha: 0.72 * k });
              for (let j = 10; j > 0; j--) {
                const sv = u - j * 0.024;
                if (sv > 0) {
                  const [bx, by, br] = cho(sv);
                  net.cau(bx, by - 8, 19 - j * 0.9, br, {
                    el: DAT_VANG,
                    el2: DAT_DAM,
                    alpha: (0.98 - j * 0.05) * k,
                    duoi: 1.9,
                  });
                }
              }
              net.hat({ x: X, y: Y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 4, tocDo: 110, co: 5.0, doi: 0.55 });
            } else {
              gfx.glow(X, Y - 8, 24, c, 0.36 * k);
            }
            const phai = Math.cos(r) >= 0;
            const rot = clamp(Math.atan2(Math.sin(phai ? r : r - Math.PI), Math.cos(phai ? r : r - Math.PI)), -0.65, 0.65);
            veRongDat(X, Y - 14, 66, rot, phai, k);
            if (net.bat()) {
              net.cau(X, Y - 14, 18, r, { el: DAT_VANG, el2: DAT_DAM, alpha: 0.85 * k, duoi: 2.0 });
            }
          },
          (X, Y) => {
            noLon(X, Y, 66, 'tho', v * 0.55, {
              noReact: true,
              stun: 0.55,
              cot: 135,
              rung: 11,
              khung: 0.05,
              dat: 'dat',
              anh: OAnh.NUI,
              nhuomAnh: 0.05,
            });
            if (net.bat()) {
              net.hat({ x: X, y: Y, el: 'tho', loai: LoaiHat.BUI_DA, soLuong: 24, tocDo: 215, co: 5.4, doi: 0.7, bayLen: 115 });
            }
          },
        );
      },
    });
  },

  // cổ thụ linh khí trồi lên từ xác quái bằng khối đá gốc và tán lốc lá xanh rậm, sáu rễ linh quất quanh
  u_lam(v, q) {
    const x = q.e?.x ?? q.x;
    const y = q.e?.y ?? q.y;
    const c = color('moc');
    const L = 1.32;
    const R = 78;
    playSound('chop', 0.8, 0.5);
    dauDat(x, y, R * 0.92, 'moc', 'nut', 1.7);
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
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const moc = Math.min(1.06, pop);
        const NGOC = '#249e72';
        const VANG = '#c8ae44';
        bongMem(X, Y + 3, 48 * moc, 0.46 * k, 0.52);
        // thân cổ thụ gỗ nâu mọc lên nâng tán xanh ngọc pha vàng lá, hạ thấp để không cắt mép trên
        const dinhY = Y - 42 * moc;
        gfx.line(0, '#362010', X, Y + 2, X, dinhY, 15, 0.94 * k);
        gfx.line(0, '#5a361c', X, Y, X, dinhY + 2, 10, 0.92 * k);
        gfx.line(0, '#442814', X - 2, dinhY + 10, X - 24 * moc, dinhY - 3, 6.5, 0.9 * k);
        gfx.line(0, '#442814', X + 2, dinhY + 10, X + 24 * moc, dinhY - 3, 6.5, 0.9 * k);
        veAnhDac(OAnh.NUI, 'moc', X, Y - 12 * moc, 30 * moc, 0.82 * k, {
          det: 1.0,
          nhuom: 0.44,
          sang: 0.96,
          nen: 0.46,
          tuoi: tuoi(t, L, 0.36),
        });
        veAnhDac(OAnh.LOC_LA, NGOC, X, Y - 44 * moc, 52 * pop, 0.9 * k, {
          el2: VANG,
          det: 0.66,
          rot: Math.sin(t * 2) * 0.12,
          nhuom: 0.48,
          sang: 0.94,
          nen: 0.48,
          tuoi: tuoi(t, L, 0.36),
        });
        // sáu rễ linh khí uốn hai khúc quất quanh gốc
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + Math.sin(t * 7 + i) * 0.28 + t * 0.8;
          const d = R * (0.48 + 0.5 * Math.sin(clamp(t * 2.6 - i * 0.08, 0, 1) * Math.PI * 0.55));
          const uon = (i % 2 ? 1 : -1) * 0.42;
          const mx = X + Math.cos(z + uon) * d * 0.54;
          const my = Y + Math.sin(z + uon) * d * 0.36 - 4;
          const ex = X + Math.cos(z - uon * 0.35) * d;
          const ey = Y + Math.sin(z - uon * 0.35) * d * 0.68;
          if (net.bat()) {
            net.doanTia(X, Y - 4, mx, my, 3.6, { el: 'moc', alpha: 0.82 * k });
            net.doanTia(mx, my, ex, ey, 2.6, { el: 'moc', el2: 'kim', alpha: 0.88 * k });
          } else {
            gfx.line(1, c, X, Y - 4, mx, my, 4, 0.85 * k);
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
            net.hat({ x: X, y: Y - 48, el: 'moc', loai: LoaiHat.LA, soLuong: 14, tocDo: 125, co: 4.8, doi: 0.8, bayLen: 60 });
          }
        }
        gfx.light(X, Y - 24, 155, c, 0.78 * k);
      },
      () => {
        burstFx(x, y - 10, 52, 'moc', 1.25);
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            veAnh(OAnh.LOC_LA, 'moc', x, y - 34 - 16 * u, 68 * (0.9 + 0.35 * u), 0.82 * (1 - u), {
              tuoi: 0.45 + 0.55 * u,
              nhuom: 0.16,
              sang: 1.2,
              nen: 0.25,
            });
          },
        });
      },
    );
  },

  // ===== Hoàng Sa =====
  // ba vầng mặt trời NHAT vẽ tay rực cháy nối nhau rơi từ trên cao ép xuống bầy quái, để lại hố cháy dung nham
  xich_sa(v, q) {
    const T = aim(q.a, 74);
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
          { t: i == 2 ? 0.42 : 0.32, h: 118, nghieng: 0.12 * (i - 1), tran: false },
          (X, Y, k, u) => {
            const pop = quaDa(clamp(u * 2.8, 0, 1));
            const rr = R * (0.92 + 0.26 * u) * Math.min(1.12, pop);
            veAnhDac(OAnh.NHAT, 'hoa', X, Y - 14, rr, k, {
              rot: u * 2.4 + i,
              nhuom: 0.06,
              sang: 1.32,
              nen: 0.52,
            });
            if (net.bat() && u > 0.2) {
              net.hat({ x: X, y: Y - 14, el: 'hoa', loai: LoaiHat.TIA_LUA, soLuong: 2, tocDo: 80, co: 4.2, doi: 0.45 });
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
              dat: 'chay',
              anh: i == 2 ? OAnh.DUNG_NHAM : OAnh.NHAT,
              nhuomAnh: 0.08,
            });
            for (const e of trung) {
              e.burn = Math.max(e.burn, 3.5);
            }
          },
        ),
      ),
    );
  },

  // ba cơn lốc bão cát vàng nâu vẽ tay nối thành hàng quét thẳng về phía trước qua bầy quái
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
            const pop = quaDa(clamp(t / 0.2, 0, 1));
            bongMem(X, Y + 4, 42 * Math.min(1, pop), 0.44 * k, 0.52);
            veAnhDac(OAnh.LOC_LA, '#c87a1e', X, Y - 30, 56 * Math.min(1.08, pop), 0.94 * k, {
              el2: '#8a4c10',
              det: 1.15,
              nhuom: 0.92,
              sang: 0.98,
              nen: 0.58,
              seed: idx * 0.27,
            });
            if (net.bat()) {
              net.khoi(X, Y - 4, 42, 0.35, { el: 'bui', alpha: 0.64 * k });
              net.cot(X, Y + 4, 40, 102, 0.25 + 0.5 * (t / L), { el: 'tho', el2: 'bui', manh: 1.15, alpha: 0.72 * k });
              net.hat({ x: X, y: Y - 18, el: 'bui', loai: LoaiHat.BUI_DA, soLuong: 4, tocDo: 130, co: 4.5, doi: 0.55 });
            } else {
              gfx.glow(X, Y - 24, 28, c, 0.32 * k);
            }
          },
          (X, Y) => {
            burstFx(X, Y - 10, 38, 'tho', 1.15);
            dauDat(X, Y, 44, 'tho', 'dat', 1.45);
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
  // vầng trăng TRANG vẽ tay mọc trên mặt nước, rồng nước RONG_NUOC nhảy vòng cầu qua vầng trăng rồi bổ xuống bầy
  trieu_sinh(v, q) {
    const p = game.p;
    const T = aim(q.a, 92);
    const c = color('thuy');
    const L = 1.45;
    playSound('portal', 1.05, 0.5);
    haSangCanh(1.55);
    dauDat(T.x, T.y, 76, 'thuy', 'nuoc', 1.75);
    // vầng trăng bạc vẽ tay mọc gọn trong khung, đổ ánh trăng xuống mặt nước
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.28);
        const pop = quaDa(clamp(t / 0.36, 0, 1));
        const moc = Math.min(1, pop);
        const my = T.y - 56 + 18 * (1 - moc);
        veAnhDac(OAnh.TRANG, 'thuy', T.x, my, 44 * pop, 0.96 * k, {
          tuoi: tuoi(t, L, 0.36),
          nhuom: 0.06,
          sang: 1.28,
          nen: 0.56,
        });
        if (net.bat()) {
          net.tia(T.x, my + 20, 62, 34, Math.PI / 2, 0.3, { el: 'thuy', el2: 'trang', alpha: 0.28 * k });
        } else {
          for (let i = 0; i < 3; i++) {
            const w = (22 - i * 5) * moc;
            gfx.line(0, '#bfeaff', T.x - w, T.y - 2 + i * 5, T.x + w, T.y - 2 + i * 5, 1.8, (0.42 - i * 0.1) * k);
          }
        }
        gfx.light(T.x, T.y - 26, 190, '#9be0ff', 0.88 * k);
      },
    });
    // rồng nước RONG_NUOC nhảy vòng cầu gọn khung qua vầng trăng rồi bổ xuống
    later(0.2, () => {
      const x0 = p.x;
      const y0 = p.y;
      const BAY = 0.86;
      const cho = (u: number): [number, number, number] => {
        const x = x0 + (T.x - x0) * u;
        const baseY = y0 + (T.y - y0) * u;
        const arc = Math.sin(u * Math.PI) * 62;
        const u2 = Math.min(1, u + 0.02);
        const nx = x0 + (T.x - x0) * u2;
        const ny = y0 + (T.y - y0) * u2 - Math.sin(u2 * Math.PI) * 62;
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
            net.hat({ x: X, y: Y, el: 'thuy', loai: LoaiHat.GIOT_NUOC, soLuong: 3, tocDo: 100, co: 4.2, doi: 0.55 });
          } else {
            gfx.glow(X, Y, 24, c, 0.35 * k);
          }
          veThu(OAnh.RONG_NUOC, 'thuy', X, Y - 6, 62 * quaDa(clamp(t / 0.18, 0, 1)), r, k, 0.08, 0.48);
        },
        () => {
          noLon(T.x, T.y, 72, 'thuy', v * 0.55, {
            noReact: true,
            stun: 0.45,
            cot: 165,
            rung: 11,
            khung: 0.05,
            dat: 'nuoc',
            anh: OAnh.SONG_THAN,
            nhuomAnh: 0.1,
          });
          if (net.bat()) {
            net.hat({
              x: T.x,
              y: T.y - 10,
              el: 'thuy',
              loai: LoaiHat.GIOT_NUOC,
              soLuong: 26,
              tocDo: 210,
              co: 5,
              doi: 0.7,
              bayLen: 125,
            });
          }
        },
      );
    });
  },

  // màn mây giông mềm phủ trên đầu kèm bóng lôi long ẩn hiện, năm nhịp sét tím SET_TIM giáng liên tiếp
  loi_truong(v, q) {
    const T = q.e ? { x: q.e.x, y: q.e.y } : aim(q.a, 74);
    const c = color('loi');
    const L = 1.65;
    const R = 78;
    playSound('magic_cast', 0.65, 0.5);
    haSangCanh(L);
    dauDat(T.x, T.y, R, 'loi', 'nut', 1.75);
    const may = Array.from({ length: 6 }, (_, i) => vongTron(T.x, T.y - 54, 46, i, 6, 0.4));
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        bongMem(T.x, T.y - 54, 96 * Math.min(1, pop), 0.56 * k, 0.38);
        if (net.bat()) {
          for (let i = 0; i < 6; i++) {
            const [mx, my] = may[i];
            net.khoi(mx + Math.sin(t * 2 + i) * 7, my, 44, 0.35, { el: 'khoi', el2: 'loi', alpha: 0.7 * k, seed: i * 0.17 });
          }
          const idx = Math.floor(t * 14) % 6;
          const [ax, ay] = may[idx];
          const [bx, by] = may[(idx + 2) % 6];
          net.set(ax, ay, bx, by, 0.3, { el: 'loi', alpha: 0.92 * k, day: 1.4 });
        } else {
          gfx.ring(0, c, T.x, T.y, R * k, R * 0.68 * k, 2.2, 0.8 * k);
        }
        veAnh(OAnh.RONG_SET, 'loi', T.x, T.y - 52, 54 * pop, 0.58 * k, {
          det: 0.72,
          nhuom: 0.22,
          sang: 1.22,
          nen: 0.35,
          tuoi: tuoi(t, L, 0.36),
        });
        gfx.light(T.x, T.y - 26, 180, c, 0.82 * k);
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
        const dur = cuoi ? 0.5 : 0.34;
        if (!net.bat()) {
          boltFx({ x: p1.x, y: p1.y - 66 }, p1, c);
          pillarFx(p1.x, p1.y, 'loi', cuoi ? 1.2 : 0.8);
        }
        addFx({
          l: dur,
          draw() {
            const u = this.t / dur;
            const fade = clamp((dur - this.t) / (dur * 0.45), 0, 1);
            if (net.bat()) {
              if (this.t < 0.065) {
                net.no(p1.x, p1.y - 6, cuoi ? 64 : 36, this.t / 0.065, { el: 'trang', alpha: 0.9 });
              }
              net.set(p1.x - 10, p1.y - 72, p1.x, p1.y, u, { el: 'loi', day: cuoi ? 2.8 : 1.7, seed: n * 0.19 });
              net.set(p2.x + 12, p2.y - 68, p2.x, p2.y, u, { el: 'loi', day: 1.35, seed: n * 0.31 });
              net.song(p1.x, p1.y, cuoi ? 86 : 48, u, { el: 'loi', manh: cuoi ? 1.4 : 1 });
            }
            veAnhDac(OAnh.SET_TIM, 'loi', cuoi ? T.x : p1.x, (cuoi ? T.y : p1.y) - (cuoi ? 42 : 28), cuoi ? 92 : 54, fade, {
              tuoi: tuoi(this.t, dur, dur * 0.45),
              nhuom: 0.1,
              sang: 1.34,
              nen: cuoi ? 0.54 : 0.38,
            });
          },
        });
        if (net.bat()) {
          net.hat({
            x: p1.x,
            y: p1.y,
            el: 'loi',
            loai: LoaiHat.SET_CON,
            soLuong: cuoi ? 18 : 7,
            tocDo: cuoi ? 200 : 135,
            co: 4.5,
            doi: 0.48,
            bayLen: 85,
          });
        }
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
