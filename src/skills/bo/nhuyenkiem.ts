// Chín chiêu của bộ Nhuyễn kiếm (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh đường kiếm uốn chữ S luồn nhiều con, giật dải kéo tụ và cường hóa 1,5 giây sau lướt né.
import type { SkillCast } from '../../types';
import { danhCongChuS, giatKeoNganXa, quanNganXa, vuaLuotNhuyenKiem } from '../../combat/an-bo-nhuyenkiem';
import { elementVerb } from '../../combat/element-verbs';
import { noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { OAnh, gfx, net } from '../../render/view';
import { bay, dauDat, hien, ketHe, quaDa } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo, vungBinh } from './chung';
import { daiUonChuS, dauRanMo } from './chung-2';
import { noKet } from './chung-3';

export const NHUYENKIEM_CAST: Record<string, SkillCast> = {
  // 1. Khởi: quất dải kiếm mềm uốn chữ S luồn qua bầy quái, quấn 3 Ngân Xà Ấn. Trong 1,5s sau lướt né +42%
  nhuyenkiem_k(el, c, a, T) {
    const p = game.p;
    const mul = vuaLuotNhuyenKiem() ? 1.42 : 1;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 8, 7] };
    playSound('swing', 1.38, 0.46);
    vungBinh('nhuyenkiem', p.x, p.y - BODY_Y, 64, a, el, 0.4, 1.3);
    const x0 = p.x;
    const y0 = p.y;
    const hitSet = new Set(danhCongChuS(x0, y0, a, 118, 22, 26, 1.15 * mul, el, { lat: 1, khac: true }));
    later(0.14, () => {
      const h2 = danhCongChuS(x0, y0, a, 122, 24, 26, 1.25 * mul, el, { lat: -1, stun: 0.18 });
      for (const e of h2) {
        hitSet.add(e);
      }
      const muc = hitSet.size ? [...hitSet] : foesIn(T.x, T.y, 90);
      for (let i = 0; i < Math.min(3, Math.max(2, muc.length)); i++) {
        const f = muc[i % Math.max(1, muc.length)];
        if (f && !f.dead) {
          addSeal('nhuyen_kiem', f.x, f.y, { e: f });
        }
      }
      playSound('slash', 1.45, 0.36);
      gfx.light(T.x, T.y - 8, 95, c, 0.68);
    });
  },

  // 2. Nối Linh: lưỡi kiếm mềm luồn chữ S liên hoàn qua nhiều mục tiêu và giật kéo các con bị quấn tụ lại. Sau lướt né 1,5s +44%
  nhuyenkiem_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('nhuyen_kiem', 2, T);
    const mul = vuaLuotNhuyenKiem() ? 1.44 : 1;
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: 0.56, a, fr: [5, 6, 8, 7] };
    playSound('swing', 1.28, 0.5);
    vungBinh('nhuyenkiem', x0, y0 - BODY_Y, 70, a, el, 0.5, 1.6);
    for (let i = 0; i < 4; i++) {
      later(0.04 + i * 0.12, () => {
        danhCongChuS(x0, y0, a + (i % 2 ? 0.16 : -0.16), 128, 26, 26, 0.95 * mul, el, {
          lat: i % 2 ? -1 : 1,
          soCung: i === 3 ? 3 : 2,
          slow: 1.8,
        });
        playSound('slash', 1.32 + i * 0.08, 0.32);
      });
    }
    later(0.46, () => {
      const h = giatKeoNganXa(T.x, T.y, 0.8 * mul, el, { slow: 2.5 });
      elementVerb(el, { t: 'arc', x: T.x, y: T.y, a, r: 58, arc: 2.8, w: 'kiem', sm: 1 }, h.length ? h : foesIn(T.x, T.y, 68));
      void c;
    });
  },

  // 3. Nối Thể: lách mềm khoác khiên 12%, xoay dải lụa bạc quanh thân đẩy nhẹ và làm chậm. Trong 1,5s sau lướt né +42%
  nhuyenkiem_the(el, c, a) {
    const p = game.p;
    const mul = vuaLuotNhuyenKiem() ? 1.42 : 1;
    khienBo(0.12, 4.6);
    walkTo(p, p.x - Math.sin(a) * 18, p.y + Math.cos(a) * 18);
    p.swing = { t: 0, d: 0.48, a, spin: 1, fr: [7] };
    playSound('parry', 1.2, 0.48);
    vungBinh('nhuyenkiem', p.x, p.y - BODY_Y, 68, a, el, 0.52, 2.4);
    let m = 0;
    addFx({
      l: 0.62,
      up() {
        if (m < 2 && this.t >= 0.08 + m * 0.22) {
          m++;
          for (const e of foesIn(p.x, p.y, 76)) {
            danhBo(e, 0.94 * mul, el, { a: angleTo(p, e), knockback: 75 });
            e.slow = Math.max(e.slow, 2.4);
            noTrung(e, 14, el, 0.84);
          }
          if (m === 1) {
            ringFx(p.x, p.y, 70, c, 0.3, 0);
          }
        }
      },
      draw() {
        const u = this.t / 0.62;
        const k = hien(this.t, 0.62, 0.06, 0.22);
        const z = a + this.t * 6.5;
        daiUonChuS(p.x - Math.cos(z) * 58, p.y - BODY_Y - Math.sin(z) * 58, 116, z, u, el, {
          soCung: 3,
          bien: 28,
          day: 0.2,
          alpha: k,
          lat: 1,
        });
        gfx.light(p.x, p.y - 8, 115, c, 0.7 * k);
      },
    });
    later(0.36, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 54, w: 'kiem', sm: 1 }, foesIn(p.x, p.y, 76)));
  },

  // 4. Nối Hồn: giật mạnh mọi dải kiếm kéo các con mang Ngân Xà Ấn lại gần nhau, chậm 3s và khựng 0,55s. Sau lướt né 1,5s +44%
  nhuyenkiem_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('nhuyen_kiem', 3, T);
    const mul = vuaLuotNhuyenKiem() ? 1.44 : 1;
    p.swing = { t: 0, d: 0.48, a, fr: [8, 7, 6, 5] };
    playSound('swing', 1.12, 0.54);
    vungBinh('nhuyenkiem', p.x, p.y - BODY_Y, 72, a, el, 0.44, -1.6);
    later(0.12, () => {
      const h = giatKeoNganXa(T.x, T.y, 1.56 * mul, el, { slow: 3, stun: 0.55 });
      if (!h.length) {
        for (const e of foesIn(T.x, T.y, 64)) {
          danhBo(e, 1.56 * mul, el, { a: angleTo(p, e), stun: 0.55 });
          e.slow = Math.max(e.slow, 3);
        }
      }
      shakeScreen(5);
      elementVerb(el, { t: 'pt', x: T.x, y: T.y, a, w: 'kiem', sm: 1 }, h.length ? h : foesIn(T.x, T.y, 56));
      void c;
    });
  },

  // 5. Hợp: tiêu hết Ngân Xà Ấn (>=3 ấn), kéo tụ bầy rồi ngân xà uốn chữ S cuộn siết nổ. Sau lướt né 1,5s hay >=4 ấn +45%
  nhuyenkiem_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('nhuyen_kiem');
    const n = Math.max(3, l.length);
    const mul = vuaLuotNhuyenKiem() || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.84, a, fr: [6, 7, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.55);
    playSound('portal', 0.66, 0.62);
    haSangCanh(1.55);
    // Kéo nhẹ mọi con mang ấn về gần tâm T trước khi siết
    for (const s of l) {
      const f = s.e;
      if (f && !f.dead && f.k !== 'boss' && f.k !== 'coc') {
        const dir = angleTo(f, { x, y });
        const d = Math.hypot(x - f.x, y - f.y);
        if (d > 14) {
          walkTo(f, f.x + Math.cos(dir) * Math.min(48, d - 12), f.y + Math.sin(dir) * Math.min(48, d - 12));
        }
      }
    }
    const L = 1.02;
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 2 && this.t >= 0.16 + tick * 0.28) {
          tick++;
          for (const e of foesIn(x, y, 78)) {
            danhBo(e, 0.58 * mul * P, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.4);
            noTrung(e, 14, el, 0.85);
          }
          playSound('swing', 1.25 + tick * 0.12, 0.42);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.24);
        const z = a + t * 5.2;
        const r = 74 * (1 - clamp(t / L, 0, 1) * 0.35);
        daiUonChuS(x - Math.cos(z) * r, y - BODY_Y - Math.sin(z) * r, r * 2, z, (t * 1.4) % 1, el, {
          soCung: 3,
          bien: 34,
          day: 0.24,
          alpha: k,
          lat: 1,
        });
        dauRanMo(x + Math.cos(z) * r * 0.72, y - 22 + Math.sin(z) * r * 0.46, 38, z + 1.2, el, 0.88 * k);
        gfx.light(x, y - 10, 165, c, 0.88 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = noKet('nhuyenkiem', x, y, 84, el, (1.28 + 0.16 * n) * mul * P, {
          stun: 0.55,
          knock: 55,
          cot: 170,
          rung: 12,
          khung: 0.08,
          anh: OAnh.RONG_NUOC,
          nhuomAnh: 0.22,
          dat: 'nut',
        });
        tanTro(x, y - 12, el, 18, 150);
        later(0.36, () => rootsBurst(x, y, 54, 'kiem', h));
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Lưu Ngân Khúc Kiếm: hai dải lụa bạc uốn ngược chữ S luồn cắt chéo hai nhịp, quấn thêm 1 Ngân Xà Ấn. Sau lướt né 1,5s +42%
  nhuyenkiem_uon(el, c, a, T) {
    const p = game.p;
    const mul = vuaLuotNhuyenKiem() ? 1.42 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 7] };
    playSound('swing', 1.32, 0.52);
    vungBinh('nhuyenkiem', p.x, p.y - BODY_Y, 76, a, el, 0.46, 1.6);
    addFx({
      l: 0.64,
      draw() {
        const u = this.t / 0.64;
        const k = hien(this.t, 0.64, 0.06, 0.22);
        daiUonChuS(x - Math.cos(a) * 68, y - BODY_Y - Math.sin(a) * 68, 140, a, clamp(u * 1.4, 0, 1), el, {
          soCung: 3,
          bien: 34,
          day: 0.24,
          alpha: k,
          lat: 1,
        });
        if (u > 0.28) {
          daiUonChuS(x - Math.cos(a) * 72, y - BODY_Y - Math.sin(a) * 72, 148, a, (u - 0.28) / 0.72, el, {
            soCung: 3,
            bien: 36,
            day: 0.26,
            alpha: k,
            lat: -1,
          });
        }
        gfx.light(x, y - 10, 145, c, 0.8 * k);
      },
    });
    later(0.1, () => {
      const h1 = foesIn(x, y, 76);
      for (const e of h1) {
        danhBo(e, 2.15 * mul, el, { a });
        noTrung(e, 15, el, 0.85);
      }
      if (h1[0]) {
        quanNganXa(h1[0]);
      }
      shakeScreen(5);
    });
    later(0.32, () => {
      const h = foesIn(x, y, 78);
      for (const e of h) {
        danhBo(e, 2.5 * mul, el, { a: a + Math.PI, stun: 0.35 });
        e.slow = Math.max(e.slow, 2.2);
        noTrung(e, 16, el, 0.88);
      }
      tanTro(x, y - 10, el, 12, 130);
      shakeScreen(6);
      playSound('slash', 1.42, 0.5);
      elementVerb(el, { t: 'arc', x, y, a, r: 62, arc: 2.8, w: 'kiem', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Linh Xà Du Ảnh: dải ngân xà uốn lượn số 8 trên sân 1,7s luồn cắt kéo tụ rồi siết nổ. Sau lướt né 1,5s +44%
  nhuyenkiem_xa(el, c, a, T) {
    const mul = vuaLuotNhuyenKiem() ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 1.04, 0.56);
    dauDat(x, y, 86, el, 'nut', 1.75);
    bay(
      L,
      (u) => {
        const s = u * TAU;
        return [x + Math.sin(s) * 70, y + Math.sin(s * 2) * 32, Math.atan2(Math.cos(s * 2) * 64, Math.cos(s) * 70)];
      },
      52,
      1.12 * mul,
      el,
      { toiDa: 4, nhip: 0.36, keo: true },
      (X, Y, rot, k, t) => {
        daiUonChuS(X - Math.cos(rot) * 52, Y - BODY_Y - Math.sin(rot) * 52, 108, rot, (t * 1.8) % 1, el, {
          soCung: 3,
          bien: 26,
          day: 0.22,
          alpha: k,
          lat: 1,
        });
        dauRanMo(X, Y - BODY_Y, 34, rot, el, 0.82 * k);
      },
      () => {
        noKet('nhuyenkiem', x, y, 86, el, 2.45 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.RONG_NUOC,
          nhuomAnh: 0.2,
        });
        ketHe(el, 'kiem', x, y, a, 54);
      },
    );
    void c;
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Ngân Lãng Xà Vực: lĩnh vực 2,5s với 6 dải kiếm uốn viền, đầu rắn mờ luồn chữ S kéo tụ rồi siết nổ. Sau lướt né 1,5s +44%
  nhuyenkiem_trien(el, c, a, T) {
    const mul = vuaLuotNhuyenKiem() ? 1.44 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.6, 0.64);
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
        const dir = angleTo({ x: vx, y: vy }, { x, y });
        daiUonChuS(vx, vy - 18 * u, 42 * u, dir, (t * 1.1 + i * 0.16) % 1, el, {
          soCung: 2,
          bien: 16 * u,
          day: 0.16,
          alpha: 0.84 * k,
          lat: i % 2 ? -1 : 1,
        });
        veBinhBo('nhuyenkiem', el, vx, vy - 20 * u, dir + Math.sin(t * 4 + i) * 0.35, 52 * u, 0.9 * k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.22 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.4);
          }
          playSound('swing', 1.15 + tick * 0.08, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        const z = t * 3.2;
        daiUonChuS(x - Math.cos(z) * R * 0.8, y - BODY_Y - Math.sin(z) * R * 0.8, R * 1.6, z, (t * 0.9) % 1, el, {
          soCung: 3,
          bien: 38,
          day: 0.24,
          alpha: 0.88 * k,
          lat: 1,
        });
        dauRanMo(x + Math.cos(z) * 56, y - 24 + Math.sin(z) * 34, 46, z + 1.2, el, 0.78 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        noKet('nhuyenkiem', x, y, R + 6, el, 3.95 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.RONG_NUOC,
          nhuomAnh: 0.18,
          dat: 'nut',
        });
        ketHe(el, 'kiem', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Cổ Ngân Xà Giới: đại giới 3,4s với 8 dải lụa bạc viền, nhịp lặng rồi ngân xà lớn uốn siết sập tâm. Sau lướt né 1,5s +45%
  nhuyenkiem_long(el, c, a, T) {
    const mul = vuaLuotNhuyenKiem() ? 1.45 : 1;
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.48, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'nut', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const dir = angleTo({ x: vx, y: vy }, { x, y });
        daiUonChuS(vx, vy - 22 * u, 48 * u * (1 + lang * 0.15), dir, (t * 1.1 + i * 0.12) % 1, el, {
          soCung: 2,
          bien: 18 * u,
          day: 0.18,
          alpha: 0.86 * k,
          lat: i % 2 ? -1 : 1,
        });
        veBinhBo('nhuyenkiem', el, vx, vy - 24 * u, dir + Math.sin(t * 4.2 + i) * 0.3, 58 * u * (1 + lang * 0.14), 0.92 * k);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.54 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.5);
          }
          if (tick % 2 === 0) {
            playSound('swing', 1.05 + tick * 0.08, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          const z = t * 3.0;
          daiUonChuS(x - Math.cos(z) * R * 0.84, y - BODY_Y - Math.sin(z) * R * 0.84, R * 1.68, z, (t * 0.9) % 1, el, {
            soCung: 3,
            bien: 42,
            day: 0.26,
            alpha: 0.88 * k,
            lat: 1,
          });
          dauRanMo(x + Math.cos(z) * 66, y - 28 + Math.sin(z) * 40, 56, z + 1.2, el, 0.8 * k);
        } else {
          // Nhịp lặng: đầu ngân xà khổng lồ uốn chữ S cuộn siết vào tâm
          const rSi = R * (0.88 - lang * 0.34);
          daiUonChuS(x - Math.cos(a) * rSi, y - BODY_Y - Math.sin(a) * rSi, rSi * 2, a, lang, el, {
            soCung: 3,
            bien: 48 * (1 - lang * 0.3),
            day: 0.28,
            alpha: 0.94,
            lat: 1,
          });
          dauRanMo(x, y - 42, 74 * (0.8 + lang * 0.3), a, el, 0.88);
        }
      },
      end() {
        screenFlash('#eef8ff', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            daiUonChuS(x - Math.cos(a) * R, y - BODY_Y - Math.sin(a) * R, R * 2, a, u, el, {
              soCung: 3,
              bien: 48,
              day: 0.28,
              alpha: 1 - u * 0.35,
              lat: 1,
            });
            daiUonChuS(x - Math.cos(a) * R, y - BODY_Y - Math.sin(a) * R, R * 2, a, u, el, {
              soCung: 3,
              bien: 48,
              day: 0.22,
              alpha: 0.86 * (1 - u * 0.35),
              lat: -1,
            });
          },
        });
        noKet('nhuyenkiem', x, y, R + 10, el, 5.75 * mul, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.RONG_NUOC,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'kiem', x, y, a, 70);
      },
    });
  },
};
