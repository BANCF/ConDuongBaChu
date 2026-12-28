// Chín chiêu của bộ Song kiếm (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Âm Dương luân phiên trong 4 giây và đôi đường kiếm sáng tối đối xứng như thái cực.
import type { SkillCast } from '../../types';
import { chuyenTheSongKiem } from '../../combat/an-bo-songkiem';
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
import { dauDat, hien, ketHe, quaDa, vongTron } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo } from './chung';
import { songKiemAmDuong, vungSongKiem } from './chung-2';
import { noKet } from './chung-3';

export const SONGKIEM_CAST: Record<string, SkillCast> = {
  // 1. Khởi (thế Dương): chém đôi vệt kiếm đối xứng sáng tối đan chéo chữ X, sinh 3 Song Kiếm Ảnh. Nối sau thế Âm trong 4s +42%
  songkiem_k(el, c, a) {
    const p = game.p;
    const { he } = chuyenTheSongKiem('duong', 1.42);
    p.swing = { t: 0, d: 0.42, a, fr: [5, 6, 8, 7] };
    playSound('slash', 1.28, 0.46);
    vungSongKiem(p.x, p.y - BODY_Y, 64, a, el, 0.42, 1.35);
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        const k = hien(this.t, 0.42, 0.05, 0.2);
        songKiemAmDuong(p.x, p.y - BODY_Y, 58, a - 0.35 + u * 0.7, u, el, {
          cung: 2.5,
          day: 0.64,
          alpha: k,
          lech: 0.5,
        });
        gfx.light(p.x + Math.cos(a) * 28, p.y - 10 + Math.sin(a) * 28, 95, c, 0.72 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.06 + i * 0.13, () => {
        for (const e of foesIn(p.x, p.y, 60)) {
          danhBo(e, (i === 0 ? 0.85 : 0.95) * he, el, { a: angleTo(p, e), knockback: 26, stun: i === 1 ? 0.18 : 0 });
          noTrung(e, 14, el, 0.82);
        }
        playSound('slash', 1.36 + i * 0.14, 0.36);
      });
    }
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.08, () => addSeal('song_kiem', p.x, p.y, { a: i }));
    }
  },

  // 2. Nối Linh (thế Âm): xoay đôi kiếm sáng tối ngược chiều kiểu thái cực cắt nhiều nhịp quanh thân. Nối sau thế Dương trong 4s +44%
  songkiem_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('song_kiem', 2, T);
    const { he } = chuyenTheSongKiem('am', 1.44);
    const L = 1.05;
    p.swing = { t: 0, d: 0.56, a, spin: 1, fr: [7] };
    playSound('slash', 1.12, 0.5);
    vungSongKiem(p.x, p.y - BODY_Y, 70, a, el, 0.65, 2.2);
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 5 && this.t >= 0.08 + m * 0.18) {
          m++;
          for (const e of foesIn(p.x, p.y, 76)) {
            danhBo(e, 0.68 * he, el, { a: angleTo(p, e) + (m % 2 ? 0.8 : -0.8), knockback: 18 });
            noTrung(e, 14, el, 0.82);
          }
          if (m % 2 === 1) {
            playSound('slash', 1.24 + m * 0.08, 0.34);
          }
        }
      },
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        const r = 68 * (0.76 + 0.24 * Math.sin(u * Math.PI));
        const rot = a + this.t * 8.2;
        songKiemAmDuong(p.x, p.y - BODY_Y, r, rot, (this.t * 2) % 1, el, {
          cung: 2.8,
          day: 0.66,
          alpha: 0.92 * k,
          doiXung: true,
        });
        veBinhBo('songkiem', el, p.x + Math.cos(rot) * r * 0.72, p.y - BODY_Y + Math.sin(rot) * r * 0.52, rot + 1.5, 42, 0.9 * k);
        veBinhBo(
          'songkiem',
          el,
          p.x - Math.cos(rot) * r * 0.72,
          p.y - BODY_Y - Math.sin(rot) * r * 0.52,
          rot - 1.5,
          40,
          0.8 * k,
          0.3,
          true,
        );
        gfx.light(p.x, p.y - 8, 125, c, 0.75 * k);
      },
    });
    later(0.54, () => elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 64, arc: 6.2, w: 'kiem', sm: 1 }, foesIn(p.x, p.y, 76)));
  },

  // 3. Nối Thể (thế Dương): khoác khiên 12%, chạy nhanh 3s, xoay thái cực hai màu đẩy quái. Nối sau thế Âm trong 4s +42%
  songkiem_the(el, c, a) {
    const p = game.p;
    const { he } = chuyenTheSongKiem('duong', 1.42);
    khienBo(0.12, 4.6);
    p.haste = Math.max(p.haste, 3);
    p.swing = { t: 0, d: 0.48, a, spin: 1, fr: [7] };
    playSound('parry', 1.18, 0.48);
    vungSongKiem(p.x, p.y - BODY_Y, 68, a, el, 0.52, 2.4);
    let m = 0;
    addFx({
      l: 0.62,
      up() {
        if (m < 2 && this.t >= 0.08 + m * 0.22) {
          m++;
          for (const e of foesIn(p.x, p.y, 76)) {
            danhBo(e, 0.94 * he, el, { a: angleTo(p, e), knockback: 95 });
            noTrung(e, 14, el, 0.84);
          }
          if (m === 1) {
            ringFx(p.x, p.y, 72, c, 0.3, 0);
          }
        }
      },
      draw() {
        const u = this.t / 0.62;
        const k = hien(this.t, 0.62, 0.06, 0.22);
        songKiemAmDuong(p.x, p.y - BODY_Y, 66, a + this.t * 7.5, u, el, {
          cung: 2.9,
          day: 0.65,
          alpha: k,
          doiXung: true,
        });
        gfx.light(p.x, p.y - 8, 120, c, 0.72 * k);
      },
    });
    later(0.36, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 54, w: 'kiem', sm: 1 }, foesIn(p.x, p.y, 76)));
  },

  // 4. Nối Hồn (thế Âm): đôi kiếm ảnh tối sáng kẹp gọng kìm tại T khóa chậm 3s, khựng 0,55s và phá giáp. Nối sau thế Dương trong 4s +44%
  songkiem_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('song_kiem', 2, T);
    const { he } = chuyenTheSongKiem('am', 1.44);
    const { x, y } = T;
    p.swing = { t: 0, d: 0.46, a, fr: [5, 7, 8, 8] };
    playSound('slash', 0.95, 0.52);
    addFx({
      l: 0.56,
      draw() {
        const u = this.t / 0.56;
        const k = hien(this.t, 0.56, 0.06, 0.22);
        const ep = 1 - clamp(u * 2.4, 0, 1) * 0.52;
        const nx = -Math.sin(a) * 34 * ep;
        const ny = Math.cos(a) * 26 * ep;
        veBinhBo('songkiem', el, x + nx, y - BODY_Y + ny, a + 0.55, 58, 0.94 * k, 1.05, false);
        veBinhBo('songkiem', el, x - nx, y - BODY_Y - ny, a - 0.55, 56, 0.84 * k, 0.3, true);
        songKiemAmDuong(x, y - BODY_Y, 54, a, u, el, { cung: 2.2, day: 0.58, alpha: k, doiXung: true });
        gfx.light(x, y - 10, 125, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      const h = foesIn(x, y, 56);
      for (const e of h) {
        danhBo(e, 1.56 * he, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 16, el, 0.86);
      }
      ringFx(x, y, 54, c, 0.32, 0);
      shakeScreen(5);
      playSound('hit_heavy', 1.1, 0.46);
      elementVerb(el, { t: 'pt', x, y, a, w: 'kiem', sm: 1 }, h);
    });
  },

  // 5. Hợp (Âm Dương Hợp Nhất): tiêu hết Song Kiếm Ảnh (>=3 ấn), hai thế xoay nhập một bùng thái cực. Nối sau bất kỳ thế nào 4s hay >=4 ấn +45%
  songkiem_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('song_kiem');
    const n = Math.max(3, l.length);
    const { he } = chuyenTheSongKiem('hop', 1.45, n);
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.82, a, fr: [6, 7, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.55);
    playSound('portal', 0.64, 0.62);
    haSangCanh(1.55);
    vungSongKiem(p.x, p.y - BODY_Y, 84, a, el, 0.62, 2.2);
    const L = 1.02;
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 2 && this.t >= 0.16 + tick * 0.26) {
          tick++;
          for (const e of foesIn(x, y, 76)) {
            danhBo(e, 0.62 * he * P, el, { a: angleTo({ x, y }, e) + (tick % 2 ? 1 : -1) });
            noTrung(e, 15, el, 0.85);
          }
          playSound('slash', 1.1 + tick * 0.14, 0.44);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.24);
        const co = 1 - clamp(t / L, 0, 1) * 0.44;
        const rot = a + t * 6.8;
        songKiemAmDuong(x, y - BODY_Y, 84 * co, rot, (t * 1.4) % 1, el, {
          cung: 3.0,
          day: 0.72,
          alpha: k,
          doiXung: true,
        });
        for (let i = 0; i < Math.min(6, n + 2); i++) {
          const z = rot + (i * TAU) / Math.min(6, n + 2);
          const ox = x + Math.cos(z) * 58 * co;
          const oy = y - BODY_Y + Math.sin(z) * 38 * co;
          veBinhBo('songkiem', el, ox, oy, z + 1.5, 42, (i % 2 === 0 ? 0.94 : 0.82) * k, i % 2 === 0 ? 1.1 : 0.3, i % 2 > 0);
        }
        gfx.light(x, y - 10, 165, c, 0.9 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = noKet('songkiem', x, y, 82, el, (1.25 + 0.16 * n) * he * P, {
          stun: 0.55,
          knock: 65,
          cot: 170,
          rung: 13,
          khung: 0.08,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.2,
          dat: 'nut',
        });
        tanTro(x, y - 12, el, 18, 150);
        // Phần nổ linh căn nối sau cú nổ chính 0,36 giây cho rõ nhịp
        later(0.36, () => rootsBurst(x, y, 54, 'kiem', h));
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6, thế Dương): Song Yến Xuyên Tuyết: lướt ngắn chém hai cặp kiếm sáng tối giao cắt chéo hai nhịp. Nối sau thế Âm trong 4s +42%
  songkiem_giao(el, c, a, T) {
    const p = game.p;
    const { he } = chuyenTheSongKiem('duong', 1.42);
    const { x, y } = T;
    walkTo(p, p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18);
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 7] };
    playSound('slash', 1.24, 0.54);
    vungSongKiem(p.x, p.y - BODY_Y, 74, a, el, 0.48, 1.5);
    addFx({
      l: 0.64,
      draw() {
        const u = this.t / 0.64;
        const k = hien(this.t, 0.64, 0.06, 0.22);
        songKiemAmDuong(x, y - BODY_Y, 74, a - 0.45, clamp(u * 1.45, 0, 1), el, {
          cung: 2.5,
          day: 0.68,
          alpha: k,
          lech: 0.72,
        });
        if (u > 0.3) {
          songKiemAmDuong(x, y - BODY_Y, 80, a + 0.45, (u - 0.3) / 0.7, el, {
            cung: 2.6,
            day: 0.72,
            alpha: k,
            doiXung: true,
          });
        }
        gfx.light(x, y - 10, 145, c, 0.8 * k);
      },
    });
    later(0.1, () => {
      for (const e of foesIn(x, y, 76)) {
        danhBo(e, 2.15 * he, el, { a });
        noTrung(e, 16, el, 0.86);
      }
      shakeScreen(5);
    });
    later(0.32, () => {
      const h = foesIn(x, y, 78);
      for (const e of h) {
        danhBo(e, 2.5 * he, el, { a: a + Math.PI, stun: 0.35 });
        noTrung(e, 18, el, 0.9);
      }
      tanTro(x, y - 10, el, 12, 130);
      shakeScreen(7);
      playSound('slash', 1.42, 0.52);
      elementVerb(el, { t: 'arc', x, y, a, r: 62, arc: 2.8, w: 'kiem', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10, thế Âm): Huyền Quang Luân Kiếm: trận thái cực 1,7s xoay cặp kiếm sáng tối cắt dồn rồi nhập nổ. Nối sau thế Dương trong 4s +44%
  songkiem_cuc(el, c, a, T) {
    const { he } = chuyenTheSongKiem('am', 1.44);
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 0.98, 0.56);
    dauDat(x, y, 86, el, 'nut', 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.18 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 1.12 * he, el, { a: angleTo({ x, y }, e) + (tick % 2 ? 1.1 : -1.1) });
            e.slow = Math.max(e.slow, 2);
            noTrung(e, 15, el, 0.85);
          }
          playSound('slash', 1.14 + tick * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const rot = a + t * 4.4;
        songKiemAmDuong(x, y - BODY_Y, 80 * pop, rot, (t * 1.1) % 1, el, {
          cung: 2.9,
          day: 0.68,
          alpha: 0.9 * k,
          doiXung: true,
        });
        for (let i = 0; i < 4; i++) {
          const [ox, oy] = vongTron(x, y, 60 * pop, i, 4, rot * 0.8);
          veBinhBo(
            'songkiem',
            el,
            ox,
            oy - 14,
            rot + i * 1.57,
            44,
            (i % 2 === 0 ? 0.94 : 0.82) * k,
            i % 2 === 0 ? 1.05 : 0.3,
            i % 2 > 0,
          );
        }
        gfx.light(x, y - 10, 155, c, 0.82 * k);
      },
      end() {
        noKet('songkiem', x, y, 86, el, 2.45 * he, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.2,
        });
        ketHe(el, 'kiem', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14, thế Dương): Lưỡng Cực Kiếm Vực: lĩnh vực 2,5s với 6 cặp kiếm sáng tối viền, xoay đan cắt rồi khép chốt. Nối sau thế Âm trong 4s +44%
  songkiem_nghi(el, c, a, T) {
    const { he } = chuyenTheSongKiem('duong', 1.44);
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
        const duong = i % 2 === 0;
        if (!duong && net.bat()) {
          net.toiNen(vx, vy - 20 * u, 22 * u, 0.32, 0.4 * k);
        }
        veBinhBo(
          'songkiem',
          el,
          vx,
          vy - 22 * u,
          dir + Math.sin(t * 3 + i) * 0.25,
          56 * u,
          (duong ? 0.94 : 0.84) * k,
          duong ? 1.1 : 0.3,
          !duong,
        );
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
            danhBo(e, 1.22 * he, el, { a: angleTo({ x, y }, e) + (tick % 2 ? 1.1 : -1.1) });
            e.slow = Math.max(e.slow, 2.2);
          }
          playSound('slash', 1.05 + tick * 0.09, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        songKiemAmDuong(x, y - BODY_Y, R * 0.82, t * 3.6, (t * 0.9) % 1, el, {
          cung: 2.9,
          day: 0.72,
          alpha: 0.88 * k,
          doiXung: true,
        });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        noKet('songkiem', x, y, R + 6, el, 3.95 * he, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'kiem', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18, thế Âm): Vạn Tượng Thái Cực Giới: đại giới 3,4s với 8 cặp song kiếm viền, nhịp lặng rồi hai nửa sáng tối khép nổ. Nối sau thế Dương trong 4s +45%
  songkiem_thai(el, c, a, T) {
    const { he } = chuyenTheSongKiem('am', 1.45);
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
        const duong = i % 2 === 0;
        const s = 60 * u * (1 + lang * 0.15);
        if (!duong && net.bat()) {
          net.toiNen(vx, vy - 24 * u, 26 * u, 0.32, 0.42 * k);
        }
        veBinhBo(
          'songkiem',
          el,
          vx,
          vy - 24 * u,
          dir + Math.sin(t * 3.2 + i) * 0.2,
          s,
          (duong ? 0.95 : 0.85) * k,
          duong ? 1.15 : 0.3,
          !duong,
        );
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
            danhBo(e, 1.54 * he, el, { a: angleTo({ x, y }, e) + (tick % 2 ? 1.2 : -1.2) });
            e.slow = Math.max(e.slow, 2.4);
          }
          if (tick % 2 === 0) {
            playSound('slash', 0.94 + tick * 0.08, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          songKiemAmDuong(x, y - BODY_Y, R * 0.88, t * 3.2, (t * 0.85) % 1, el, {
            cung: 3.0,
            day: 0.74,
            alpha: 0.88 * k,
            doiXung: true,
          });
        } else {
          // Nhịp lặng: đôi cự kiếm Dương và Âm ép từ hai phía vào tâm thái cực
          const lech = R * (0.76 - lang * 0.44);
          const [x1, y1] = vongTron(x, y, lech, 0, 2, a + Math.PI * 0.5);
          const [x2, y2] = vongTron(x, y, lech, 1, 2, a + Math.PI * 0.5);
          veBinhBo('songkiem', el, x1, y1 - 20, a + 0.4, 92, 0.96, 1.15, false);
          if (net.bat()) {
            net.toiNen(x2, y2 - 20, 38, 0.3, 0.48);
          }
          veBinhBo('songkiem', el, x2, y2 - 20, a - 0.4, 92, 0.88, 0.3, true);
        }
      },
      end() {
        screenFlash('#f4f6ff', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.5,
          draw() {
            const u = this.t / 0.5;
            songKiemAmDuong(x, y - BODY_Y, R * (0.5 + 0.6 * u), a + u * 2.2, u, el, {
              cung: 3.2,
              day: 0.82,
              alpha: 1 - u * 0.35,
              doiXung: true,
            });
          },
        });
        noKet('songkiem', x, y, R + 10, el, 5.75 * he, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.BAT_QUAI,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'kiem', x, y, a, 70);
      },
    });
  },
};
