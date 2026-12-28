// Chín chiêu của bộ Phiến (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Mắt Gió, nhập lốc và thổi bạt đạn địch.
import type { ElementId, Foe, SkillCast } from '../../types';
import { coLocNhap, dayMatGio, nhapHaiMatGio, thoiBatDan, trangThaiMatGio } from '../../combat/an-bo-phien';
import { elementVerb, pullTo } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { SEAL_LIFE, addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { BienTheHe, OAnh, gfx, net } from '../../render/view';
import { bay, dauDat, hien, ketHe, muot, quaDa, veAnhDac, vongTron } from '../dai-chieu';
import { netThuyMac, tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { trongDai } from '../tran-phai-chung';
import { daiGioCong, danhBo, gocDeu, hatGio, khienBo, linhVucBo, noLonBo, vungBinh } from './chung';

/** Đánh vòng tròn theo luật Phiến (tôn trọng trần choáng) */
function danhVong(x: number, y: number, r: number, co: number, el: ElementId, stun = 0, knockback = 0): Foe[] {
  const ds = foesIn(x, y, r);
  for (const e of ds) {
    danhBo(e, co, el, { a: angleTo({ x, y }, e), stun, knockback });
  }
  return ds;
}

export const PHIEN_CAST: Record<string, SkillCast> = {
  // 1. Khởi: phất đôi cánh gió chéo rải 3 Mắt Gió quanh mục tiêu. Mắt Gió mới chạm ấn cũ nhập lốc +40%
  phien_k(el, c, a, T) {
    const p = game.p;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.15, 0.48);
    const cu = [...sealsOf('phien')];
    thoiBatDan(p.x, p.y, 76, a, 2.4, el);
    vungBinh('phien', p.x, p.y - BODY_Y, 72, a, el, 0.42, 0.7);
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        const k = hien(this.t, 0.42, 0.08, 0.22);
        daiGioCong(p.x + Math.cos(a) * 16, p.y - BODY_Y + Math.sin(a) * 16, 48 + u * 20, a - 0.25, u, el, {
          lat: 1,
          cung: 2.1,
          lop: 3,
          alpha: k,
        });
        daiGioCong(p.x + Math.cos(a) * 16, p.y - BODY_Y + Math.sin(a) * 16, 46 + u * 20, a + 0.25, u, el, {
          lat: -1,
          cung: 2.1,
          lop: 3,
          alpha: k,
        });
      },
    });
    const diem = [0, 1, 2].map((i) => {
      const z = a + gocDeu(i, 3, 1.65);
      return [x + Math.cos(z) * 44, y + Math.sin(z) * 30, z] as const;
    });
    const kheo = diem.some(([X, Y]) => cu.some((o) => o.t > 0 && dist(o, { x: X, y: Y }) < 18));
    const mul = kheo ? 1.4 : 1;
    for (let i = 0; i < 3; i++) {
      const [X, Y, z] = diem[i];
      later(0.08 + i * 0.1, () => {
        const cham = cu.find((o) => o.t > 0 && dist(o, { x: X, y: Y }) < 18);
        if (cham) {
          addSeal('phien', X, Y, { a: z });
          const moi = sealsOf('phien')[sealsOf('phien').length - 1];
          if (moi && moi !== cham) {
            nhapHaiMatGio(cham, moi, el);
          }
        } else {
          addSeal('phien', X, Y, { a: z });
        }
        danhVong(X, Y, 30, 0.78 * mul, el, 0.16, 20);
        ringFx(X, Y, 28, c, 0.34, 0);
        hatGio(X, Y - 8, el, 6, 85);
        playSound('magic_hit', 1.05 + i * 0.14, 0.32);
      });
    }
  },

  // 2. Nối Linh: tung luồng gió thẳng đẩy mọi Mắt Gió trước mặt bay vút cắt xuyên bầy. Đẩy trúng lốc đã nhập +42%
  phien_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('phien', 2, T);
    const { coLoc } = dayMatGio(p.x, p.y, a, 170, 2.2, 260, 0.28, el);
    const mul = coLoc ? 1.42 : 1;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 7, 8] };
    playSound('swing', 0.9, 0.54);
    thoiBatDan(p.x, p.y, 125, a, 1.9, el);
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 175;
    addFx({
      l: 0.52,
      draw() {
        const u = this.t / 0.52;
        const k = hien(this.t, 0.52, 0.08, 0.24);
        const d = 24 + LEN * muot(u);
        const cx = x0 + Math.cos(a) * d;
        const cy = y0 - BODY_Y + Math.sin(a) * d;
        daiGioCong(cx, cy, 42 + u * 22, a, u, el, { cung: 1.9, lop: 3, alpha: k });
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 24 * (1 - u * 0.4), a, u, { el, el2: 'phong', alpha: 0.72 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, cx, cy, 4.5 * k, 0.72 * k);
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, cx, cy, 1.6 * k, 0.85 * k);
        }
        gfx.light(cx, cy, 105, c, 0.75 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.06 + i * 0.11, () => {
        const h = trongDai(x0, y0, a, LEN, 34, -4);
        for (const e of h) {
          danhBo(e, 0.71 * mul, el, { a, knockback: 65 });
          burstFx(e.x, e.y - 10, 14, el, 0.85);
        }
        hatGio(x0 + Math.cos(a) * (46 + i * 42), y0 + Math.sin(a) * (46 + i * 42) - 8, el, 6, 115);
      });
    }
    later(0.38, () => {
      const mx = x0 + Math.cos(a) * 90;
      const my = y0 + Math.sin(a) * 90;
      elementVerb(el, { t: 'line', x: x0, y: y0, a, r: 150, w: 'truong', sm: 1 }, foesIn(mx, my, 52));
    });
  },

  // 3. Nối Thể: xoay màn gió quanh thân khoác khiên 12%, thổi bạt đạn địch và đẩy Mắt Gió ra ngoài cắt quái. Bạt đạn hay đẩy lốc +42%
  phien_the(el, c, a) {
    const p = game.p;
    ensureSeals('phien', 2, p);
    khienBo(0.12, 4.8);
    const bat = thoiBatDan(p.x, p.y, 118, a, 9, el);
    const { coLoc } = dayMatGio(p.x, p.y, a, 125, 9, 230, 0.52, el, (o) => angleTo(p, o));
    const mul = bat > 0 || coLoc ? 1.42 : 1;
    p.swing = { t: 0, d: 0.5, a, spin: 1, fr: [7] };
    playSound('parry', 0.92, 0.52);
    playSound('swing', 1.1, 0.44);
    let m = 0;
    addFx({
      l: 2.2,
      lay: 0,
      up() {
        if (this.t > 0.08 + m * 0.36 && m < 6) {
          m++;
          thoiBatDan(p.x, p.y, 76, a, 9, el);
          for (const e of foesIn(p.x, p.y, 64)) {
            danhBo(e, 0.52 * mul, el, { a: angleTo(p, e), knockback: 115 });
          }
          if (m % 2 === 1) {
            ringFx(p.x, p.y, 62, c, 0.32, 0);
            hatGio(p.x, p.y - 8, el, 6, 95);
          }
        }
      },
      draw() {
        const k = hien(this.t, 2.2, 0.14, 0.35);
        const q = this.t * 5.2;
        daiGioCong(p.x, p.y - BODY_Y, 56, q, (this.t * 1.6) % 1, el, { cung: 3.1, lop: 3, alpha: 0.9 * k });
        daiGioCong(p.x, p.y - BODY_Y, 44, q + Math.PI, (this.t * 1.6 + 0.5) % 1, el, {
          lat: -1,
          cung: 2.8,
          lop: 2,
          alpha: 0.8 * k,
        });
        if (net.bat()) {
          net.tran(p.x, p.y, 58, (this.t * 0.45) % 1, { el, alpha: 0.6 * k, kieu: 1, rot: q * 0.35 });
        } else {
          gfx.ring(0, c, p.x, p.y, 56, 38, 2, 0.72 * k);
        }
        gfx.light(p.x, p.y, 110, c, 0.7 * k);
      },
    });
    later(0.35, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 50, w: 'truong', sm: 1 }, foesIn(p.x, p.y, 64)));
  },

  // 4. Nối Hồn: xoáy tâm hút quái và mọi Mắt Gió tụ về giữa làm chậm mạnh. Có sẵn lốc nhập hoặc gom >=4 ấn +44%
  phien_hon(el, c, a, T) {
    ensureSeals('phien', 2, T);
    const l = sealsOf('phien');
    const mul = coLocNhap(l) || l.length >= 4 ? 1.44 : 1;
    const { x, y } = T;
    playSound('portal', 0.72, 0.52);
    // Kéo mọi Mắt Gió trên sân tụ dần về tâm xoáy
    dayMatGio(x, y, a, 240, 9, 130, 0.12, el, (o) => angleTo(o, { x, y }));
    let tick = 0;
    addFx({
      l: 1.5,
      lay: 0,
      up() {
        pullTo(x, y, 128, 24);
        if (tick < 4 && this.t >= 0.14 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 0.22 * mul, el, { stun: tick === 1 ? 0.35 : 0 });
            e.slow = Math.max(e.slow, 2.8);
          }
          hatGio(x, y - 8, el, 8, 105);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, 1.5, 0.16, 0.32);
        if (net.bat()) {
          net.toiNen(x, y, 74 * k, t / 1.5, 0.34 * k);
          net.tran(x, y, 66 * k, t / 1.5, { el, alpha: 0.78 * k, kieu: 2, rot: -t * 2.2 });
          for (let i = 0; i < 3; i++) {
            const u = 1 - ((t * 1.15 + i / 3) % 1);
            net.song(x, y, 88 * u, 1 - u, { el, alpha: 0.62 * k });
          }
        } else {
          gfx.ring(0, c, x, y, 66 * k, 44 * k, 2, 0.8 * k);
          for (let i = 0; i < 3; i++) {
            const u = 1 - ((t * 1.15 + i / 3) % 1);
            gfx.ring(0, i % 2 ? '#ffffff' : c, x, y, 84 * u, 56 * u, 1.4, 0.55 * k * (1 - u));
          }
        }
        daiGioCong(x, y - 10, 62 * k, -t * 5.8, (t * 1.4) % 1, el, { cung: 3.6, lop: 3, alpha: 0.9 * k });
        gfx.light(x, y, 130, c, 0.9 * k);
      },
    });
    later(0.55, () => elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'truong', sm: 1 }, foesIn(x, y, 64)));
  },

  // 5. Hợp: tiêu hết Mắt Gió (>=3 ấn) dồn vào giữa hóa đại long quyển cắt nhiều nhịp rồi bung nổ lá bụi. >=4 ấn hay có lốc +42%
  phien_h(el, c, a, T) {
    const l = spendSeals('phien');
    const n = Math.max(3, l.length);
    const daCoLoc = l.some((o) => trangThaiMatGio(o).cap >= 2);
    const mul = n >= 4 || daCoLoc ? 1.42 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.72, a, fr: [6, 6, 8, 8] };
    playSound('portal', 0.55, 0.62);
    haSangCanh(1.85);
    vungBinh('phien', game.p.x, game.p.y - BODY_Y, 92, a, el, 0.6, 1.3);
    const L = 1.65;
    let tick = 0;
    addFx({
      l: L,
      up() {
        pullTo(x, y, 136, 30);
        thoiBatDan(x, y, 108, a, 9, el);
        if (tick < 6 && this.t >= 0.24 + tick * 0.2) {
          tick++;
          for (const e of foesIn(x, y, 92)) {
            danhBo(e, (0.48 + 0.05 * n) * mul * P, el, { stun: tick === 1 ? 0.3 : 0 });
          }
          hatGio(x, y - 14, el, 10, 145);
          if (tick % 2 === 1) {
            shakeScreen(4);
            playSound('swing', 0.85 + tick * 0.08, 0.4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.28);
        const pop = quaDa(clamp(t / 0.34, 0, 1));
        if (net.bat()) {
          net.toiNen(x, y, 108, t / L, 0.4 * k);
          net.tran(x, y, 92 * pop, t / L, { el, alpha: 0.82 * k, kieu: 3, rot: -t * 2.5 });
          net.cot(x, y + 6, 48 * pop, 155 * pop, (t * 0.85) % 1, {
            el,
            el2: 'phong',
            bienThe: BienTheHe.GIO,
            alpha: 0.68 * k,
            manh: 1,
          });
          for (const o of l) {
            const u = clamp(t / 0.35, 0, 1);
            const ox = o.x + (x - o.x) * u;
            const oy = o.y + (y - o.y) * u;
            net.doanTia(o.x, o.y - 10, ox, oy - 10, 3.2, { el, el2: 'trang', alpha: (1 - u * 0.7) * k });
          }
        } else {
          gfx.ring(0, c, x, y, 88 * pop, 58 * pop, 2.6, 0.85 * k);
        }
        daiGioCong(x, y - 24, 78 * pop, t * 7.2, (t * 1.4) % 1, el, { cung: 3.8, lop: 3, alpha: 0.95 * k });
        daiGioCong(x, y - 52, 54 * pop, -t * 8.4, (t * 1.6 + 0.3) % 1, el, {
          lat: -1,
          cung: 3.4,
          lop: 2,
          alpha: 0.85 * k,
        });
        veAnhDac(OAnh.LOC_LA, el, x, y - 34, 62 * pop, 0.85 * k, { rot: t * 2.4, nhuom: 0.28, sang: 1.2, nen: 0.42 });
        gfx.light(x, y - 24, 175, c, 1.05 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.22 : 0.12);
        const h = noLonBo(x, y, 98, el, (1.35 + 0.12 * n) * mul * P, {
          stun: 0.55,
          knock: 90,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.2,
          dat: 'nut',
        });
        tanTro(x, y - 16, el, 20, 155);
        rootsBurst(x, y, 56, 'truong', h);
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Phất Lan Tả Hữu — hai dải gió cong đối xứng tạt chéo hai sườn, bạt đạn và dồn Mắt Gió vào giữa. Quét trúng lốc nhập hay bạt đạn +42%
  phien_lan(el, c, a, T) {
    const p = game.p;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.05, 0.56);
    const bat = thoiBatDan(x, y, 92, a, 9, el);
    const { coLoc } = dayMatGio(x, y, a, 125, 9, 175, 0.65, el, (o) => angleTo(o, { x, y }));
    const mul = bat > 0 || coLoc ? 1.42 : 1;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const L = 0.72;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        const ep = 1 - muot(clamp(u / 0.65, 0, 1)) * 0.76;
        for (const s of [-1, 1]) {
          const sx = x + nx * s * 66 * ep;
          const sy = y - 10 + ny * s * 46 * ep;
          daiGioCong(sx, sy, 58, a + s * 0.48, u, el, { lat: s, cung: 2.4, lop: 3, alpha: k });
        }
        if (u > 0.45) {
          netThuyMac(x, y - 10, 74 * quaDa(clamp((u - 0.45) * 3.5, 0, 1)), a, (u - 0.45) / 0.55, el, {
            cung: 2.5,
            day: 0.95,
            alpha: 0.66 * k,
          });
        }
        gfx.light(x, y - 10, 145, c, 0.85 * k);
      },
    });
    later(0.16, () => {
      for (const e of foesIn(x, y, 78)) {
        danhBo(e, 1.85 * mul, el, { a, knockback: -35 });
        e.slow = Math.max(e.slow, 2.2);
      }
      hatGio(x, y - 10, el, 12, 120);
      shakeScreen(5);
    });
    later(0.42, () => {
      const h = danhVong(x, y, 74, 2.15 * mul, el, 0.4, 55);
      ringFx(x, y, 72, c, 0.36, 0);
      tanTro(x, y - 10, el, 12, 110);
      shakeScreen(7);
      playSound('slash', 1.15, 0.5);
      elementVerb(el, { t: 'ring', x, y, a, r: 46, w: 'truong', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Tuyết Lãng Phiến Ba — ba tầng sóng quạt đẩy dài + hành lang gió 1,6s trôi Mắt Gió và bạt đạn. Đẩy lốc nhập +44%
  phien_thoi(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 190;
    p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 8, 8] };
    playSound('swing', 0.8, 0.6);
    const { coLoc } = dayMatGio(x0, y0, a, 190, 2.2, 240, 0.85, el);
    const mul = coLoc ? 1.44 : 1;
    dauDat(T.x, T.y, 76, el, 'nut', 1.65);
    // Ba tầng sóng gió tràn tới
    for (let w = 0; w < 3; w++) {
      later(w * 0.22, () => {
        playSound('swing', 1.0 + w * 0.14, 0.46);
        thoiBatDan(x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60, 125, a, 2.2, el);
        vungBinh('phien', x0, y0 - BODY_Y, 78 + w * 10, a, el, 0.4, w % 2 ? -0.9 : 0.9);
        bay(
          0.56,
          (u) => [x0 + Math.cos(a) * (20 + LEN * u), y0 + Math.sin(a) * (20 + LEN * u), a],
          42 + w * 8,
          (1.25 + w * 0.22) * mul,
          el,
          { toiDa: 1, knock: 50 + w * 20 },
          (X, Y, rot, k, t) => {
            daiGioCong(X, Y - 12, 46 + w * 12, rot, (t * 2) % 1, el, {
              lat: w % 2 ? -1 : 1,
              cung: 2.35,
              lop: 3,
              alpha: k,
            });
          },
        );
      });
    }
    // Hành lang gió tồn tại 1,6 giây tiếp tục đẩy Mắt Gió và cắt nhẹ
    let tick = 0;
    addFx({
      l: 1.65,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.35 + tick * 0.35) {
          tick++;
          const mx = x0 + Math.cos(a) * 95;
          const my = y0 + Math.sin(a) * 95;
          thoiBatDan(mx, my, 96, a, 9, el);
          dayMatGio(mx, my, a, 110, 9, 175, 0.6, el);
          for (const e of trongDai(x0, y0, a, LEN, 44, -6)) {
            danhBo(e, 0.56 * mul, el, { a, knockback: 35 });
          }
          hatGio(mx, my - 8, el, 8, 120);
        }
      },
      draw() {
        const k = hien(this.t, 1.65, 0.16, 0.36);
        const nx = -Math.sin(a);
        const ny = Math.cos(a);
        for (const s of [-1, 1]) {
          const sx = x0 + nx * s * 36;
          const sy = y0 + ny * s * 26;
          const ex = sx + Math.cos(a) * LEN;
          const ey = sy + Math.sin(a) * LEN;
          if (net.bat()) {
            net.doanTia(sx, sy - 6, ex, ey - 6, 3.2, { el, el2: 'trang', alpha: 0.62 * k });
          } else {
            gfx.line(0, c, sx, sy, ex, ey, 2.2, 0.6 * k);
          }
        }
        const flow = (this.t * 1.4) % 1;
        const fx = x0 + Math.cos(a) * (LEN * flow);
        const fy = y0 - 8 + Math.sin(a) * (LEN * flow);
        daiGioCong(fx, fy, 44, a, flow, el, { cung: 1.8, lop: 2, alpha: 0.72 * k });
      },
      end() {
        const ex = x0 + Math.cos(a) * (LEN * 0.65);
        const ey = y0 + Math.sin(a) * (LEN * 0.65);
        noLonBo(ex, ey, 72, el, 1.45 * mul, { stun: 0.4, cot: 120, rung: 8, khung: 0.04, anh: OAnh.LOC_LA, nhuomAnh: 0.2 });
        ketHe(el, 'truong', ex, ey, a, 48);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Lăng Tiêu Phong Vực — lĩnh vực gió xoáy 2,5s với 6 cột lốc viền, xoay tròn Mắt Gió rồi chém gọng gió chốt. Có lốc nhập hay >=4 ấn +44%
  phien_cuc(el, c, a, T) {
    const { x, y } = T;
    const l0 = sealsOf('phien');
    const mul = coLocNhap(l0) || l0.length >= 4 ? 1.44 : 1;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.58, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'nut', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        if (net.bat()) {
          net.cot(vx, vy + 4, 18 * u, 66 * u, (t * 0.9 + i * 0.16) % 1, {
            el,
            bienThe: BienTheHe.GIO,
            alpha: 0.78 * k,
          });
        } else {
          gfx.ring(0, c, vx, vy, 14 * u, 9 * u, 1.8, 0.75 * k);
          gfx.line(1, '#f4fbff', vx, vy, vx, vy - 46 * u, 2.2, 0.75 * k);
        }
        daiGioCong(vx, vy - 20 * u, 20 * u, t * 4.5 + i, (t + i * 0.2) % 1, el, { cung: 2.6, lop: 2, alpha: 0.8 * k });
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        thoiBatDan(x, y, R + 16, a, 9, el);
        // Xoay tròn mọi Mắt Gió trong lĩnh vực theo tiếp tuyến
        for (const o of sealsOf('phien')) {
          if (dist(o, { x, y }) < R + 32) {
            const tang = angleTo({ x, y }, o) + Math.PI * 0.48;
            const s = trangThaiMatGio(o);
            s.vx = Math.cos(tang) * 120;
            s.vy = Math.sin(tang) * 120;
            s.cong = 0.55;
            s.el = el;
            o.t = SEAL_LIFE;
          }
        }
        if (tick < 6 && this.t >= 0.24 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 0.92 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 1.8);
          }
          hatGio(x, y - 12, el, 9, 130);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.32);
        daiGioCong(x, y - 14, R * 0.86, t * 3.8, (t * 1.1) % 1, el, { cung: 2.8, lop: 3, alpha: 0.82 * k });
        daiGioCong(x, y - 14, R * 0.58, -t * 4.4, (t * 1.3 + 0.4) % 1, el, { lat: -1, cung: 2.6, lop: 2, alpha: 0.72 * k });
      },
      end() {
        screenFlash(c, net.bat() ? 0.12 : 0.08);
        vungBinh('phien', x - Math.cos(a) * 60, y - 14 - Math.sin(a) * 60, 190, a, el, 0.62, 1.1);
        addFx({
          l: 0.46,
          draw() {
            const u = this.t / 0.46;
            netThuyMac(x, y - 12, R * 0.94, a - 0.3, u, el, { lat: 1, cung: 2.7, day: 1, alpha: 0.7 * (1 - u * 0.3) });
            netThuyMac(x, y - 12, R * 0.94, a + 0.3, u, el, { lat: -1, cung: 2.7, day: 1, alpha: 0.7 * (1 - u * 0.3) });
          },
        });
        noLonBo(x, y, R + 6, el, 3.6 * mul, {
          stun: 0.55,
          cot: 175,
          rung: 13,
          khung: 0.08,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'truong', x, y, a, 62);
        addSeal('phien', x, y);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Vạn Phong Quy Nhất Giới — đại lĩnh vực bão thiên 3,4s, 8 vòi rồng viền, dải gió thủy mặc, nhịp lặng rồi đại cuồng phong. Có lốc nhập hay >=4 ấn +45%
  phien_thien(el, c, a, T) {
    const { x, y } = T;
    const l0 = sealsOf('phien');
    const mul = coLocNhap(l0) || l0.length >= 4 ? 1.45 : 1;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.66, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.48, 0.7);
    haSangCanh(2.8, 1.3);
    vungBinh('phien', game.p.x, game.p.y - BODY_Y, 104, a, el, 0.8, 1.4);
    dauDat(x, y, R, el, 'nut', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const h = (82 + lang * 26) * u;
        if (net.bat()) {
          net.cot(vx, vy + 4, 22 * u, h, (t * 0.85 + i * 0.12) % 1, {
            el,
            el2: 'phong',
            bienThe: BienTheHe.GIO,
            alpha: 0.62 * k,
            manh: 0.95,
          });
        } else {
          gfx.ring(0, c, vx, vy, 16 * u, 10 * u, 2, 0.8 * k);
          gfx.line(1, '#ffffff', vx, vy, vx, vy - h * 0.72, 2.4, 0.8 * k);
        }
        daiGioCong(vx, vy - 26 * u, 22 * u, t * 5.2 + i, (t * 1.2 + i * 0.15) % 1, el, { cung: 2.5, lop: 2, alpha: 0.85 * k });
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        thoiBatDan(x, y, R + 24, a, 9, el);
        pullTo(x, y, R + 18, 22);
        if (tick < 7 && this.t >= 0.28 + tick * 0.38) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.15 * mul, el, { a: angleTo({ x, y }, e) + 1.3 });
            e.slow = Math.max(e.slow, 2);
          }
          hatGio(x, y - 16, el, 10, 150);
          if (tick % 2 === 0) {
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          // Hai lớp dải gió thủy mặc đối chiều xoay quanh viền ngoài, giữ tâm thoáng
          netThuyMac(x, y - 12, R * 0.86, t * 3.1, (t * 0.9) % 1, el, { cung: 2.4, day: 0.55, alpha: 0.36 * k });
          daiGioCong(x, y - 12, R * 0.66, -t * 3.8, (t * 1.1) % 1, el, { lat: -1, cung: 2.9, lop: 3, alpha: 0.82 * k });
        } else {
          // Nhịp lặng: gió co chặt vào tâm
          const rCo = R * (1 - lang * 0.72);
          daiGioCong(x, y - 14, rCo, t * 8, lang, el, { cung: 4.0, lop: 3, alpha: 0.92 });
        }
      },
      end() {
        screenFlash('#e8fff6', net.bat() ? 0.14 : 0.08);
        // Bốn quạt trời xòe quanh tâm thành một vòng rồi quét bão
        for (let i = 0; i < 4; i++) {
          vungBinh('phien', x, y - 16, 150, a + gocDeu(i, 4), el, 0.7, 1.2);
        }
        addFx({
          l: 0.38,
          draw() {
            const u = this.t / 0.38;
            for (let i = 0; i < 4; i++) {
              const [bx, by] = vongTron(x, y, 42, i, 4, a);
              daiGioCong(bx, by - 16, 62, a + gocDeu(i, 4), u, el, { cung: 2.8, lop: 3, alpha: (1 - u * 0.5) * 0.55 });
            }
          },
        });
        noLonBo(x, y, R + 10, el, 5.2 * mul, {
          stun: 0.6,
          knock: 120,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 24, 180);
        ketHe(el, 'truong', x, y, a, 70);
        addSeal('phien', x, y);
      },
    });
  },
};
