// Chín chiêu của bộ Đinh ba (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh triều dâng ba lớp, ba mũi song song, sóng cuộn có ngọn bọt, xoáy nước hút nhẹ và cột nước xoắn ở bậc cao; con trúng đủ ba lớp sóng chịu mạnh thêm.
import type { SkillCast } from '../../types';
import { chupBaLop, ghiLopSong } from '../../combat/an-bo-dinhba';
import { elementVerb } from '../../combat/element-verbs';
import { noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa, vongTron } from '../dai-chieu';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo } from './chung';
import { baVetDinhBa, cotNuocXoan, noKet4, songCuonBot, veXoayNuoc } from './chung-4';

export const DINHBA_CAST: Record<string, SkillCast> = {
  // 1. Khởi: đâm ba mũi song song đẩy ba lớp sóng cuộn có ngọn bọt, mở 3 Xoáy Triều hút nhẹ quanh T. Đủ 3 lớp sóng +42%
  dinhba_k(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 80));
    p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 7, 8] };
    playSound('swing', 1.08, 0.5);
    addFx({
      l: 0.54,
      draw() {
        const k = hien(this.t, 0.54, 0.05, 0.22);
        baVetDinhBa(x0, y0 - BODY_Y, a, 108, el, k, 13);
        for (let i = 0; i < 3; i++) {
          const su = clamp((this.t - i * 0.1) / 0.34, 0, 1);
          if (su > 0 && su < 1) {
            songCuonBot(x0 + Math.cos(a) * (24 + i * 24), y0 - 8 + Math.sin(a) * (24 + i * 24), 38 + i * 12, a, su, el, {
              cung: 2.0,
              alpha: k,
              lop: 2,
            });
          }
        }
        gfx.light(x, y - 8, 115, c, 0.72 * k);
      },
    });
    for (let lop = 0; lop < 3; lop++) {
      later(0.06 + lop * 0.11, () => {
        for (const e of foesIn(x, y, 58)) {
          const m = san.has(e) ? 1.42 : 1;
          danhBo(e, 0.63 * m, el, { a, knockback: 26, stun: lop === 2 ? 0.18 : 0 });
          ghiLopSong(e, 1);
          noTrung(e, 14, el, 0.84);
        }
        if (lop === 2) {
          for (let i = 0; i < 3; i++) {
            const z = a + 0.9 + (i * TAU) / 3;
            addSeal('dinh_ba', x + Math.cos(z) * 40, y + Math.sin(z) * 28, { a: z });
          }
          shakeScreen(5);
        }
        playSound('swing', 1.14 + lop * 0.1, 0.34);
      });
    }
  },

  // 2. Nối Linh: phóng ba lớp sóng cuộn nối nhau qua mọi Xoáy Triều, ngọn bọt cắt dài liên tiếp. Đủ 3 lớp sóng +44%
  dinhba_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('dinh_ba', 2, T);
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 90));
    const an = sealsOf('dinh_ba').map((o) => ({ x: o.x, y: o.y }));
    p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('portal', 1.05, 0.5);
    const L = 0.86;
    let lop = 0;
    addFx({
      l: L,
      up() {
        if (lop < 3 && this.t >= 0.08 + lop * 0.22) {
          lop++;
          for (const e of foesIn(x, y, 76)) {
            const m = san.has(e) ? 1.44 : 1;
            danhBo(e, 1.03 * m, el, { a, knockback: 28, stun: lop === 3 ? 0.22 : 0 });
            ghiLopSong(e, 1);
            noTrung(e, 15, el, 0.86);
          }
          playSound('swing', 1.02 + lop * 0.12, 0.4);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.06, 0.24);
        baVetDinhBa(p.x, p.y - BODY_Y, a, 118, el, 0.86 * k, 14);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.2) / 0.42, 0, 1);
          if (su > 0 && su < 1) {
            const d = 18 + i * 24 + su * 24;
            songCuonBot(p.x + Math.cos(a) * d, p.y - 8 + Math.sin(a) * d, 48 + i * 14, a, su, el, {
              cung: 2.25,
              alpha: k,
              lop: 2,
            });
          }
        }
        for (const o of an) {
          veXoayNuoc(o.x, o.y, 26, t * 7, el, 0.82 * k);
        }
        gfx.light(x, y - 8, 130, c, 0.78 * k);
      },
    });
    later(0.58, () => elementVerb(el, { t: 'fan', x: p.x, y: p.y, a, r: 90, w: 'thuong', sm: 1 }, foesIn(x, y, 76)));
  },

  // 3. Nối Thể: khoác khiên 13%, gọi ba vòng sóng cuộn đồng tâm từ trong ra ngoài đẩy bầy và đặt 1 Xoáy Triều. Đủ 3 lớp sóng +42%
  dinhba_the(el, c, a) {
    const p = game.p;
    const san = chupBaLop(foesIn(p.x, p.y, 88));
    khienBo(0.13, 5);
    p.swing = { t: 0, d: 0.52, a, spin: 1, fr: [7] };
    playSound('parry', 1.02, 0.5);
    const L = 1.15;
    let lop = 0;
    addFx({
      l: L,
      up() {
        if (lop < 3 && this.t >= 0.08 + lop * 0.3) {
          lop++;
          for (const e of foesIn(p.x, p.y, 74)) {
            const m = san.has(e) ? 1.42 : 1;
            danhBo(e, 0.5 * m, el, { a: angleTo(p, e), knockback: 95 });
            ghiLopSong(e, 1);
            noTrung(e, 14, el, 0.84);
          }
          ringFx(p.x, p.y, 44 + lop * 14, c, 0.28, 0);
          playSound('swing', 1.0 + lop * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.26);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.24) / 0.55, 0, 1);
          if (su > 0 && su < 1) {
            songCuonBot(p.x, p.y - 8, 34 + (i * 18 + su * 36), a + i * 2.1 + t * 2, su, el, {
              cung: 3.1,
              alpha: 0.88 * k,
              lop: 2,
            });
          }
        }
        veBinhBo('dinhba', el, p.x, p.y - BODY_Y, a + t * 8, 62, 0.9 * k);
        gfx.light(p.x, p.y - 6, 120, c, 0.74 * k);
      },
    });
    later(0.42, () => {
      addSeal('dinh_ba', p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 28, { a });
      elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 58, w: 'thuong', sm: 1 }, foesIn(p.x, p.y, 74));
    });
  },

  // 4. Nối Hồn: khuấy mạnh mọi Xoáy Triều hút quái tụ tâm T, ba lớp xoáy dâng chậm 3s, khựng 0,55s và phá giáp. Đủ 3 lớp sóng +44%
  dinhba_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('dinh_ba', 2, T);
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 76));
    p.swing = { t: 0, d: 0.5, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.9, 0.52);
    const L = 0.72;
    let lop = 0;
    addFx({
      l: L,
      up() {
        if (lop < 3 && this.t >= 0.08 + lop * 0.18) {
          lop++;
          for (const e of foesIn(x, y, 58)) {
            const m = san.has(e) ? 1.44 : 1;
            danhBo(e, 0.63 * m, el, { a: angleTo(e, { x, y }), stun: lop === 3 ? 0.55 : 0 });
            e.slow = Math.max(e.slow, 3);
            e.sunder = Math.max(e.sunder, 3);
            ghiLopSong(e, 1);
            if (!e.dead && e.k !== 'boss' && e.k !== 'coc') {
              const d = dist(e, { x, y });
              if (d > 14) {
                const g = angleTo(e, { x, y });
                walkTo(e, e.x + Math.cos(g) * Math.min(d - 12, 22), e.y + Math.sin(g) * Math.min(d - 12, 22));
              }
            }
            noTrung(e, 15, el, 0.86);
          }
          if (lop === 3) {
            shakeScreen(6);
            playSound('hit_heavy', 1.05, 0.48);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.06, 0.24);
        veXoayNuoc(x, y, 54, t * 7.5, el, 0.92 * k);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.16) / 0.42, 0, 1);
          if (su > 0 && su < 1) {
            songCuonBot(x, y - 8, 60 - i * 12, a + i * 2.1 + t * 3, su, el, { cung: 2.5, alpha: k, lop: 2 });
          }
        }
        veBinhBo('dinhba', el, x, y - 22, Math.PI * 0.5, 68, 0.92 * k);
        gfx.light(x, y - 8, 128, c, 0.78 * k);
      },
    });
    later(0.46, () => elementVerb(el, { t: 'pt', x, y, a, w: 'thuong', sm: 1 }, foesIn(x, y, 58)));
  },

  // 5. Hợp: tiêu hết Xoáy Triều (>=3 ấn), gọi ba đợt đại triều cuộn bọt rồi dựng ba cột nước xoắn sập tâm. Đủ 3 lớp sóng hay >=4 ấn +45%
  dinhba_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('dinh_ba');
    const n = Math.max(3, l.length);
    const bonusAn = n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 96));
    p.swing = { t: 0, d: 0.86, a, fr: [6, 7, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.58);
    playSound('portal', 0.56, 0.62);
    haSangCanh(1.6);
    const L = 1.1;
    let lop = 0;
    addFx({
      l: L,
      up() {
        if (lop < 3 && this.t >= 0.14 + lop * 0.28) {
          lop++;
          for (const e of foesIn(x, y, 86)) {
            const m = Math.max(bonusAn, san.has(e) ? 1.45 : 1);
            danhBo(e, 0.72 * m * P, el, { a: angleTo({ x, y }, e) + 1.1 });
            ghiLopSong(e, 1);
            noTrung(e, 15, el, 0.86);
          }
          playSound('swing', 0.96 + lop * 0.12, 0.44);
          shakeScreen(4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.26);
        veXoayNuoc(x, y, 76, t * 6.2, el, 0.9 * k);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.24) / 0.52, 0, 1);
          if (su > 0 && su < 1) {
            songCuonBot(x, y - 10, 48 + i * 18 + su * 24, a + i * 2.1, su, el, { cung: 2.8, alpha: k, lop: 2 });
          }
        }
        gfx.light(x, y - 10, 170, c, 0.9 * k);
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = foesIn(x, y, 90);
        for (const e of h) {
          const m = Math.max(bonusAn, san.has(e) ? 1.45 : 1);
          danhBo(e, (2.16 + 0.3 * n) * m * P, el, { a, stun: 0.55, knockback: 85 });
        }
        noKet4('dinhba', x, y, 90, el, 0.01, { rung: 14, khung: 0.09, dat: 'nuoc' });
        later(0.36, () => rootsBurst(x, y, 54, 'thuong', h));
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Tam Phong Tiệt Ba: phóng ba vệt đinh ba song song kéo ba lớp sóng cuộn nối tiếp, để lại 1 Xoáy Triều cuối tầm. Đủ 3 lớp sóng +42%
  dinhba_ba(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 88));
    p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.0, 0.54);
    addFx({
      l: 0.72,
      draw() {
        const t = this.t;
        const k = hien(t, 0.72, 0.05, 0.24);
        baVetDinhBa(x0, y0 - BODY_Y, a, 134, el, k, 15);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.16) / 0.36, 0, 1);
          if (su > 0 && su < 1) {
            const d = 24 + i * 26 + su * 24;
            songCuonBot(x0 + Math.cos(a) * d, y0 - 8 + Math.sin(a) * d, 52 + i * 14, a, su, el, {
              cung: 2.3,
              alpha: k,
              lop: 2,
            });
          }
        }
        gfx.light(x, y - 8, 150, c, 0.8 * k);
      },
    });
    for (let lop = 0; lop < 3; lop++) {
      later(0.08 + lop * 0.17, () => {
        const h = foesIn(x, y, 78);
        for (const e of h) {
          const m = san.has(e) ? 1.42 : 1;
          danhBo(e, 1.55 * m, el, { a, stun: lop === 2 ? 0.36 : 0, knockback: lop === 2 ? 75 : 22 });
          ghiLopSong(e, 1);
          noTrung(e, 16, el, 0.88);
        }
        shakeScreen(lop === 2 ? 7 : 4);
        playSound('swing', 1.06 + lop * 0.12, 0.44);
        if (lop === 2) {
          addSeal('dinh_ba', x + Math.cos(a) * 28, y + Math.sin(a) * 20, { a });
          elementVerb(el, { t: 'fan', x: x0, y: y0, a, r: 120, w: 'thuong', sm: 1 }, h);
        }
      });
    }
  },

  // 7. Vũ kỹ Địa thượng (g=10): Tam Tuyền Quyển Hải: dựng ba xoáy triều lồng vòng 1,7s hút nhẹ và cuộn ba lớp sóng bọt rồi phun cột nước chốt. Đủ 3 lớp sóng +44%
  dinhba_xoay(el, c, a, T) {
    const { x, y } = T;
    const san = chupBaLop(foesIn(x, y, 96));
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.58, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.88, 0.56);
    dauDat(x, y, 86, el, 'nuoc', 1.75);
    let lop = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (lop < 3 && this.t >= 0.24 + lop * 0.42) {
          lop++;
          for (const e of foesIn(x, y, 86)) {
            const m = san.has(e) ? 1.44 : 1;
            danhBo(e, 1.5 * m, el, { a: angleTo({ x, y }, e) + 1.1 });
            e.slow = Math.max(e.slow, 2.4);
            ghiLopSong(e, 1);
            noTrung(e, 16, el, 0.86);
          }
          playSound('swing', 0.94 + lop * 0.12, 0.42);
          shakeScreen(5);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        for (let i = 0; i < 3; i++) {
          const [ox, oy] = vongTron(x, y, 52 * pop, i, 3, a + t * 1.4);
          veXoayNuoc(ox, oy, 30 * pop, t * 6.5 + i * 2, el, 0.9 * k);
        }
        songCuonBot(x, y - 8, 76 * pop, a + t * 3.2, (t * 0.9) % 1, el, { cung: 2.6, alpha: 0.86 * k, lop: 2 });
        veBinhBo('dinhba', el, x, y - 22, Math.PI * 0.5, 72 * pop, 0.9 * k);
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
      end() {
        for (const e of foesIn(x, y, 86)) {
          const m = san.has(e) ? 1.44 : 1;
          danhBo(e, 2.63 * m, el, { a, stun: 0.42 });
        }
        noKet4('dinhba', x, y, 86, el, 0.01, { rung: 11, khung: 0.06, dat: 'nuoc' });
        ketHe(el, 'thuong', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Vạn Lãng Tam Triều Vực: thủy vực 2,5s với 6 xoáy triều viền, ba đợt sóng cuộn nối nhau rồi ba cột nước xoắn dâng chốt. Đủ 3 lớp sóng +44%
  dinhba_trieu(el, c, a, T) {
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    const san = chupBaLop(foesIn(x, y, R + 10));
    game.p.swing = { t: 0, d: 0.64, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.54, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'nuoc', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        veXoayNuoc(vx, vy, 24 * u, t * 5.8 + i, el, 0.9 * k);
        if (i % 2 === 0) {
          veBinhBo('dinhba', el, vx, vy - 26 * u, Math.PI * 0.5, 58 * u, 0.92 * k);
        }
      },
      0.34,
    );
    let lop = 0;
    addFx({
      l: L,
      up() {
        if (lop < 3 && this.t >= 0.42 + lop * 0.62) {
          lop++;
          for (const e of foesIn(x, y, R)) {
            const m = san.has(e) ? 1.44 : 1;
            danhBo(e, 2.08 * m, el, { a: angleTo({ x, y }, e) + 1.1 });
            e.slow = Math.max(e.slow, 2.6);
            ghiLopSong(e, 1);
          }
          playSound('swing', 0.88 + lop * 0.12, 0.46);
          shakeScreen(5);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        for (let i = 0; i < 3; i++) {
          const su = (t * 0.9 + i * 0.33) % 1;
          songCuonBot(x, y - 10, R * (0.35 + 0.55 * su), a + i * 2.1 + t * 2, su, el, { cung: 2.5, alpha: 0.82 * k, lop: 2 });
        }
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        for (const e of foesIn(x, y, R + 6)) {
          const m = san.has(e) ? 1.44 : 1;
          danhBo(e, 3.91 * m, el, { a, stun: 0.55 });
        }
        noKet4('dinhba', x, y, R + 6, el, 0.01, { rung: 14, khung: 0.08, dat: 'nuoc' });
        ketHe(el, 'thuong', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Cổ Triều Hải Giới: đại giới triều dâng 3,4s với 8 xoáy nước viền, nhịp lặng rồi ba tầng hải triều bọt cuộn cùng cột nước khổng lồ sập tâm. Đủ 3 lớp sóng +45%
  dinhba_hai(el, c, a, T) {
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    const san = chupBaLop(foesIn(x, y, R + 12));
    game.p.swing = { t: 0, d: 0.7, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.44, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'nuoc', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        veXoayNuoc(vx, vy, 26 * u * (1 + lang * 0.14), t * 6.5 + i, el, 0.92 * k);
        if (i % 2 === 0) {
          veBinhBo('dinhba', el, vx, vy - 28 * u, Math.PI * 0.5, 66 * u * (1 + lang * 0.12), 0.94 * k);
        }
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
            const m = san.has(e) ? 1.45 : 1;
            danhBo(e, 1.54 * m, el, { a: angleTo({ x, y }, e) + 1.1 });
            e.slow = Math.max(e.slow, 2.8);
            ghiLopSong(e, 1);
          }
          if (tick % 2 === 0) {
            playSound('swing', 0.84 + tick * 0.08, 0.46);
            shakeScreen(5);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          for (let i = 0; i < 3; i++) {
            const su = (t * 0.85 + i * 0.33) % 1;
            songCuonBot(x, y - 10, R * (0.32 + 0.62 * su), a + i * 2.1 + t * 2.2, su, el, {
              cung: 2.6,
              alpha: 0.84 * k,
              lop: 2,
            });
          }
        } else {
          // Nhịp lặng: ba cột nước xoắn dâng quanh tâm và cự đinh ba giơ cao chuẩn bị giáng xuống
          for (let i = 0; i < 3; i++) {
            const [ox, oy] = vongTron(x, y, R * (0.62 - lang * 0.24), i, 3, a + t * 2);
            cotNuocXoan(ox, oy, 20, 84 * (0.6 + 0.5 * lang), lang * 0.7, el, 0.92);
          }
          veBinhBo('dinhba', el, x, y - 58 - (1 - lang) * 32, Math.PI * 0.5, 132, 0.98, 1.15);
        }
      },
      end() {
        screenFlash('#e8f8ff', net.bat() ? 0.22 : 0.11);
        for (const e of foesIn(x, y, R + 10)) {
          const m = san.has(e) ? 1.45 : 1;
          danhBo(e, 5.56 * m, el, { a, stun: 0.6 });
        }
        noKet4('dinhba', x, y, R + 10, el, 0.01, { rung: 17, khung: 0.11, dat: 'nuoc' });
        ketHe(el, 'thuong', x, y, a, 70);
      },
    });
  },
};
