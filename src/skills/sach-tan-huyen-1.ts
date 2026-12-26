// Mẻ 2a: Bảy vũ kỹ Huyền cấp (g 6 và 7, T91) cho kiếm, đao, thương và dùng chung: hai nhịp dưới 1 giây, có khống chế hay di chuyển.
import type { Foe, SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { hien, ketHe, quaDa, veBinh, vongTron } from './dai-chieu';
import { foesIn } from './shared';
import {
  coTrangThai,
  dungTam,
  luoiTrangKhuyet,
  netThuyMac,
  sauLuot,
  setCoNhanh,
  tanTro,
  tayChung,
  tuSauLung,
} from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_HUYEN_1: Record<string, SkillCast> = {
  // 7. Hồi Phong Chiết Ảnh (kiem g=6): nhịp 1 lướt xuyên chém, nhịp 2 rút kiếm bật tia ngang; sau lưng +45% và bạo kích
  kiem_phan(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    const sauLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && tuSauLung(e)));
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 112;
    p.invulnT = Math.max(p.invulnT, 0.25);
    p.dash = { t: 0.16, a, v: 320 };
    p.swing = { t: 0, d: 0.45, a, fr: [5, 7, 7] };
    playSound('slash', 1.25, 0.55);
    const L1 = 0.44;
    addFx({
      l: L1,
      draw() {
        const u = this.t / L1;
        const k = clamp((L1 - this.t) / 0.22, 0, 1);
        luoiTrangKhuyet(x0 + Math.cos(a) * (24 + LEN * 0.5 * u), y0 - BODY_Y + Math.sin(a) * (24 + LEN * 0.5 * u), 58, a, u, el, {
          cung: 2.3,
          day: 1.5,
          alpha: k,
        });
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, LEN * Math.min(1, u * 3), 18 * k, a, u, { el, el2: 'trang', alpha: 0.88 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * LEN, y0 - BODY_Y + Math.sin(a) * LEN, 5 * k, 0.85 * k);
        }
      },
    });
    later(0.1, () => {
      for (const e of trongDai(x0, y0, a, LEN, 34, -10)) {
        const sau = sauLucRa.has(e);
        hitFoe(e, (2.1 + 0.08 * n) * (sau ? 1.45 : 1), el, { sk: 1, a, crit: sau ? 1 : 0, knockback: 25 });
        burstFx(e.x, e.y - BODY_Y, 16, el, 0.9);
      }
      shakeScreen(5);
    });
    // nhịp 2: rút kiếm bật tia ngang ở chỗ dừng
    later(0.36, () => {
      const rx = p.x;
      const ry = p.y;
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      playSound('slash', 1.5, 0.55);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          luoiTrangKhuyet(rx, ry - BODY_Y, 72, a + Math.PI, u, el, { lat: -1, cung: 2.9, day: 1.75, alpha: k });
          if (net.bat()) {
            net.doanTia(rx - nx * 64, ry - BODY_Y - ny * 64, rx + nx * 64, ry - BODY_Y + ny * 64, 4.2 * k, {
              el: 'trang',
              el2: el,
              alpha: 0.92 * k,
            });
          } else {
            gfx.line(1, '#ffffff', rx - nx * 60, ry - BODY_Y - ny * 60, rx + nx * 60, ry - BODY_Y + ny * 60, 3 * k, 0.92 * k);
          }
          gfx.light(rx, ry - 10, 145, c, 0.82 * k);
        },
      });
      for (const e of foesIn(rx, ry, 76)) {
        const sau = sauLucRa.has(e);
        hitFoe(e, (2.5 + 0.1 * n) * (sau ? 1.45 : 1), el, {
          sk: 1,
          a: angleTo({ x: rx, y: ry }, e),
          crit: sau ? 1 : 0,
          stun: 0.3,
        });
      }
      tanTro(rx, ry - 8, el, 12, 95);
      ketHe(el, 'kiem', rx, ry, a, 40);
      addSeal('kiem', rx, ry);
      shakeScreen(7);
    });
  },

  // 8. Tứ Tượng Tỏa Kiếm (kiem g=7): nhịp 1 cắm 4 phi kiếm vây bốn góc, nhịp 2 giật sét nối vào tâm; >=2 ấn kiếm +40% và chậm
  kiem_tuong(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const n = sealCount('kiem');
    const mul = n >= 2 ? 1.4 : 1;
    const { x, y } = T;
    const R = 58;
    const goc = Array.from({ length: 4 }, (_, i) => vongTron(x, y, R, i, 4, Math.PI / 4));
    playSound('slash', 0.95, 0.55);
    const L = 0.86;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.24);
        const pop = quaDa(clamp(t / 0.22, 0, 1));
        for (let i = 0; i < 4; i++) {
          const [gx, gy] = goc[i];
          const [hx, hy] = goc[(i + 1) % 4];
          veBinh('kiem', el, gx, gy - 16 * pop, Math.PI / 2, 46 * Math.min(1.08, pop), 0.95 * k, 1.4);
          if (t > 0.24) {
            setCoNhanh(gx, gy - 12, hx, hy - 12, t / L, el, { day: 1.5, seed: 0.15 + i * 0.2, alpha: k });
          }
          if (t > 0.44) {
            setCoNhanh(gx, gy - 12, x, y - 10, t / L, el, { day: 2, seed: 0.3 + i * 0.19, alpha: k });
          }
        }
        gfx.light(x, y - 10, 150, c, 0.85 * k);
      },
    });
    // nhịp 1: kiếm cắm khóa vùng
    later(0.16, () => {
      for (const e of foesIn(x, y, R + 12)) {
        hitFoe(e, (1.8 + 0.08 * n) * mul, el, { sk: 1, stun: 0.22 });
        if (n >= 2) {
          e.slow = Math.max(e.slow, 2.5);
        }
      }
      shakeScreen(5);
    });
    // nhịp 2: bốn tia sét giật hội tụ nổ tâm
    later(0.48, () => {
      for (const e of foesIn(x, y, R + 14)) {
        hitFoe(e, (2.7 + 0.1 * n) * mul, el, { sk: 1, stun: 0.35, knockback: 35 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(x, y - 10, el, 14, 110);
      ketHe(el, 'kiem', x, y, a, 44);
      addSeal('kiem', x, y);
      shakeScreen(8);
      playSound('explosion', 1.15, 0.5);
    });
  },

  // 9. Truy Phong Đảo Trảm (dao g=6): nhịp 1 quạt đao kéo quái lại, nhịp 2 lùi bước bổ nét thủy mặc; sau lướt né +40% và hút máu
  dao_truy(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const kheo = sauLuot();
    const mul = kheo ? 1.4 : 1;
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: 0.34, a, fr: [5, 6, 7] };
    playSound('chop', 0.85, 0.55);
    addFx({
      l: 0.4,
      draw() {
        const u = this.t / 0.4;
        const k = clamp((0.4 - this.t) / 0.2, 0, 1);
        luoiTrangKhuyet(x0 + Math.cos(a) * 28, y0 - BODY_Y + Math.sin(a) * 28, 76, a, u, el, { cung: 2.5, day: 1.6, alpha: k });
      },
    });
    later(0.1, () => {
      const tx = x0 + Math.cos(a) * 32;
      const ty = y0 + Math.sin(a) * 32;
      for (const e of foesIn(x0, y0, 102)) {
        if (angleDiff(angleTo({ x: x0, y: y0 }, e), a) < 1.2 || dist(e, { x: x0, y: y0 }) < 34) {
          hitFoe(e, (1.85 + 0.08 * n) * mul, el, { sk: 1, a: a + Math.PI, lifesteal: kheo ? 0.05 : 0.02 });
          if (e.k != 'boss' && e.k != 'coc') {
            e.pull = { x: tx, y: ty, t: 0.25 };
          }
        }
      }
      shakeScreen(5);
    });
    // nhịp 2: lùi nhẹ rồi bổ nét thủy mặc đen viền trắng
    later(0.38, () => {
      p.dash = { t: 0.1, a: a + Math.PI, v: 260 };
      p.swing = { t: 0, d: 0.34, a, fr: [5, 8, 8] };
      playSound('slash', 0.6, 0.65);
      const bx = p.x;
      const by = p.y;
      addFx({
        l: 0.48,
        draw() {
          const u = this.t / 0.48;
          const k = clamp((0.48 - this.t) / 0.26, 0, 1);
          netThuyMac(bx + Math.cos(a) * 44, by - BODY_Y + Math.sin(a) * 44, 82, a, u, el, {
            lat: -1,
            cung: 2.4,
            day: 2.1,
            alpha: k,
          });
          veBinh('dao', el, bx + Math.cos(a) * 56, by - BODY_Y + Math.sin(a) * 56, a + 0.4, 72, 0.92 * k, 1.5);
          gfx.light(bx + Math.cos(a) * 52, by + Math.sin(a) * 52, 145, c, 0.82 * k);
        },
      });
      for (const e of trongDai(bx, by, a, 122, 42, -14)) {
        hitFoe(e, (2.6 + 0.1 * n) * mul, el, { sk: 1, a, stun: 0.32, knockback: 65, lifesteal: kheo ? 0.06 : 0.02 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(bx + Math.cos(a) * 68, by - 8 + Math.sin(a) * 68, el, 12, 100);
      ketHe(el, 'dao', bx + Math.cos(a) * 56, by + Math.sin(a) * 56, a, 42);
      addSeal('dao', bx + Math.cos(a) * 60, by + Math.sin(a) * 60, { a });
      shakeScreen(8);
    });
  },

  // 10. Đoạn Cốt Liên Phách (dao g=7): đôi nhát đao cắt chéo chữ X, nhịp 2 choáng; quái có trạng thái/ấn +45%
  dao_sat(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const coLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && coTrangThai(e)));
    const cx = p.x + Math.cos(a) * 46;
    const cy = p.y + Math.sin(a) * 46;
    const nhat = (idx: number) => {
      const f = idx == 0 ? 1 : -1;
      const g = a + f * 0.48;
      p.swing = { t: 0, d: 0.28, a: g, fr: idx == 0 ? [5, 6, 7] : [5, 8, 8] };
      playSound('chop', idx == 0 ? 0.85 : 0.62, 0.62);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          luoiTrangKhuyet(cx, cy - BODY_Y, idx == 0 ? 74 : 86, g, u, el, { lat: f, cung: 2.45, day: 1.8 + idx * 0.4, alpha: k });
          veBinh('dao', el, cx + Math.cos(g) * 20, cy - BODY_Y + Math.sin(g) * 20, g + f * 0.4, 68 + idx * 14, 0.9 * k, 1.5);
          gfx.light(cx, cy - 8, 150, c, 0.82 * k);
        },
      });
      for (const e of foesIn(cx, cy, 78)) {
        const mul = coLucRa.has(e) ? 1.45 : 1;
        hitFoe(e, (idx == 0 ? 2.1 : 2.8 + 0.12 * n) * mul, el, {
          sk: 1,
          a,
          stun: idx == 1 ? 0.45 : 0.14,
          knockback: idx == 1 ? 75 : 20,
        });
        e.sunder = Math.max(e.sunder, 3.5);
        burstFx(e.x, e.y - BODY_Y, 20, el, 1);
      }
      shakeScreen(idx == 1 ? 9 : 5);
      if (idx == 1) {
        tanTro(cx, cy - 8, el, 14, 115);
        ketHe(el, 'dao', cx, cy, a, 46);
        addSeal('dao', cx, cy, { a });
      }
    };
    nhat(0);
    later(0.32, () => nhat(1));
  },

  // 11. Hồi Mã Xuyên Tâm (thuong g=6): nhịp 1 nhảy lùi quét đẩy, nhịp 2 phóng thương xuyên 155; đứng cách 65..145 +45%
  thuong_hoi(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const x0 = p.x;
    const y0 = p.y;
    p.dash = { t: 0.16, a: a + Math.PI, v: 300 };
    p.swing = { t: 0, d: 0.3, a, fr: [6, 7, 7] };
    playSound('swing', 1.15, 0.55);
    addFx({
      l: 0.36,
      draw() {
        const u = this.t / 0.36;
        const k = clamp((0.36 - this.t) / 0.18, 0, 1);
        luoiTrangKhuyet(x0 + Math.cos(a) * 20, y0 - BODY_Y + Math.sin(a) * 20, 64, a, u, el, { cung: 2.6, day: 1.4, alpha: k });
      },
    });
    for (const e of foesIn(x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 26, 62)) {
      hitFoe(e, 1.65 + 0.06 * n, el, { sk: 1, a, knockback: 110, stun: 0.2 });
    }
    // nhịp 2: từ vị trí lùi đâm thẳng xuyên dài 165
    later(0.34, () => {
      const bx = p.x;
      const by = p.y;
      const LEN = 165;
      p.swing = { t: 0, d: 0.34, a, fr: [5, 7, 7] };
      playSound('slash', 0.85, 0.62);
      addFx({
        l: 0.46,
        draw() {
          const u = this.t / 0.46;
          const k = clamp((0.46 - this.t) / 0.24, 0, 1);
          const d = LEN * Math.min(1, u * 3.5);
          const hx = bx + Math.cos(a) * d;
          const hy = by - BODY_Y + Math.sin(a) * d;
          if (net.bat()) {
            net.tia(bx, by - BODY_Y, d, 30 * k, a, u, { el, day: 1.85, alpha: 0.94 * k });
            net.tia(bx, by - BODY_Y, d * 0.94, 10 * k, a, u, { el: 'trang', day: 1.25, alpha: 0.95 * k });
          } else {
            gfx.line(1, c, bx, by - BODY_Y, hx, hy, 8 * k, 0.86 * k);
            gfx.line(1, '#ffffff', bx, by - BODY_Y, hx, hy, 2.6 * k, 0.95 * k);
          }
          veBinh('thuong', el, hx - Math.cos(a) * 22, hy - Math.sin(a) * 22, a, 86, 0.96 * k, 1.65);
          gfx.light(hx, hy, 145, c, 0.85 * k);
        },
      });
      for (const e of trongDai(bx, by, a, LEN, 30, 0)) {
        const chuan = dungTam(e.x, e.y, 65, 148);
        hitFoe(e, (2.6 + 0.1 * n) * (chuan ? 1.45 : 1), el, { sk: 1, a, stun: chuan ? 0.38 : 0.2, knockback: 60 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(bx + Math.cos(a) * 110, by - 8 + Math.sin(a) * 110, el, 12, 105);
      ketHe(el, 'thuong', bx + Math.cos(a) * 95, by + Math.sin(a) * 95, a, 38);
      addSeal('thuong', bx + Math.cos(a) * 105, by + Math.sin(a) * 105, { a });
      shakeScreen(8);
    });
  },

  // 12. Toàn Long Quét Vĩ (thuong g=7): nhịp 1 xoay thương lốc hút quái, nhịp 2 nện sét nhánh; dồn >=3 quái +40%
  thuong_cuon(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const cx = p.x + Math.cos(a) * 34;
    const cy = p.y + Math.sin(a) * 34;
    const R = 80;
    p.swing = { t: 0, d: 0.42, a, fr: [5, 6, 7, 8], spin: 1 };
    playSound('swing', 0.72, 0.6);
    addFx({
      l: 0.5,
      draw() {
        const u = this.t / 0.5;
        const k = clamp((0.5 - this.t) / 0.2, 0, 1);
        luoiTrangKhuyet(cx, cy - BODY_Y, R * 0.88, a + u * 5.2, u, el, { cung: 3.6, day: 1.5, alpha: k });
        veBinh(
          'thuong',
          el,
          cx + Math.cos(a + u * 6.5) * 28,
          cy - BODY_Y + Math.sin(a + u * 6.5) * 20,
          a + u * 6.5,
          66,
          0.9 * k,
          1.4,
        );
      },
    });
    later(0.12, () => {
      for (const e of foesIn(cx, cy, R + 12)) {
        hitFoe(e, 1.85 + 0.08 * n, el, { sk: 1, stun: 0.18 });
        if (e.k != 'boss' && e.k != 'coc') {
          e.pull = { x: cx, y: cy, t: 0.3 };
        }
      }
      shakeScreen(5);
    });
    // nhịp 2: nện mũi thương giật sét có nhánh
    later(0.44, () => {
      const list = foesIn(cx, cy, R);
      const mul = list.length >= 3 ? 1.4 : 1;
      playSound('explosion', 1.05, 0.55);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          setCoNhanh(cx, cy - 110, cx, cy, u, el, { day: 2.5, seed: 0.41, alpha: k });
          if (net.bat()) {
            net.song(cx, cy, R * (0.4 + 0.75 * u), u, { el, manh: 1.35, alpha: k });
          } else {
            gfx.ring(1, c, cx, cy, R * (0.4 + 0.75 * u), R * 0.66 * (0.4 + 0.75 * u), 3.6, 0.85 * k);
          }
          gfx.light(cx, cy - 12, 160, c, 0.88 * k);
        },
      });
      for (const e of list) {
        hitFoe(e, (2.65 + 0.12 * n) * mul, el, { sk: 1, stun: 0.42, knockback: 55 });
        burstFx(e.x, e.y - BODY_Y, 22, el, 1);
      }
      tanTro(cx, cy - 8, el, 14, 110);
      ketHe(el, 'thuong', cx, cy, a, 46);
      addSeal('thuong', cx, cy, { a });
      shakeScreen(9);
    });
  },

  // 19. Lăng Ba Chuyển Thân (chung g=6): nhịp 1 lướt vòng để lại tàn ảnh, nhịp 2 tàn ảnh và người chém gọng kìm; sau lưng/sau lướt +40%
  chung_than(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const kheoLuot = sauLuot();
    const sauLucRa = new Set<Foe>(game.foes.filter((e) => !e.dead && tuSauLung(e)));
    const far = clamp(dist(p, T) + 18, 56, 115);
    const z = dist(p, T) > 6 ? angleTo(p, T) : a;
    p.invulnT = Math.max(p.invulnT, 0.3);
    p.dash = { t: 0.16, a: z, v: far / 0.16 };
    playSound('swing', 1.25, 0.55);
    addFx({
      l: 0.55,
      draw() {
        const u = this.t / 0.55;
        const k = clamp((0.55 - this.t) / 0.25, 0, 1);
        if (net.bat()) {
          net.doanTia(x0, y0 - BODY_Y, p.x, p.y - BODY_Y, 4 * k, { el, el2: 'trang', alpha: 0.85 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, p.x, p.y - BODY_Y, 4 * k, 0.8 * k);
        }
        luoiTrangKhuyet(x0, y0 - BODY_Y, 48, z, u, el, { cung: 2.2, day: 1.4, alpha: 0.78 * k });
      },
    });
    later(0.12, () => {
      for (const e of foesIn(x0, y0, 62)) {
        const mul = kheoLuot || sauLucRa.has(e) ? 1.4 : 1;
        hitFoe(e, 1.75 * mul, el, { sk: 1, a: z, stun: 0.2 });
      }
    });
    // nhịp 2: hai đường cắt gọng kìm từ đầu cũ và đầu mới kẹp về tâm
    later(0.36, () => {
      const mx = (x0 + p.x) * 0.5;
      const my = (y0 + p.y) * 0.5;
      playSound('slash', 1.35, 0.6);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const k = clamp((0.44 - this.t) / 0.24, 0, 1);
          luoiTrangKhuyet(mx, my - BODY_Y, 72, z + 0.5, u, el, { cung: 2.4, day: 1.7, alpha: k });
          luoiTrangKhuyet(mx, my - BODY_Y, 72, z - 0.5 + Math.PI, u, el, { lat: -1, cung: 2.4, day: 1.7, alpha: k });
          gfx.light(mx, my - 10, 145, c, 0.85 * k);
        },
      });
      for (const e of foesIn(mx, my, 78)) {
        const mul = kheoLuot || sauLucRa.has(e) ? 1.4 : 1;
        hitFoe(e, 2.75 * mul, el, { sk: 1, a: z, stun: 0.36, knockback: 45 });
        burstFx(e.x, e.y - BODY_Y, 20, el, 0.95);
      }
      tanTro(mx, my - 8, el, 12, 100);
      ketHe(el, tayChung(), mx, my, z, 42);
      shakeScreen(7);
    });
  },
};
