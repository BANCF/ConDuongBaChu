// Chín chiêu của bộ Nỏ (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh trận địa Cơ Quan, tên thân thẳng xuyên qua Cơ Quan và đứng yên 0,6s lên dây.
import type { ElementId, SkillCast } from '../../types';
import { banTiaNoThang, daLenDay, ghiBayNo, xuyenNapCoQuan } from '../../combat/an-bo-no';
import { elementVerb } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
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
import { banhRangNo, danhBo, khienBo, linhVucBo, muiTenThang, noLonBo, veBinhBo, vungBinh } from './chung';

/** Hiện cỗ nỏ lớn vẽ tay kèm bánh răng cơ quan quay phía sau */
function hienNoLon(x: number, y: number, dai: number, a: number, el: ElementId, l: number): void {
  addFx({
    l,
    draw() {
      const k = hien(this.t, l, 0.08, Math.min(0.35, l * 0.4));
      banhRangNo(x, y + 10, dai * 0.34, this.t * 3.8, el, 0.78 * k, 8);
      veBinhBo('no', el, x, y, a, dai * (0.76 + 0.24 * clamp(this.t / 0.16, 0, 1)), 0.95 * k, 1);
    },
  });
}

export const NO_CAST: Record<string, SkillCast> = {
  // 1. Khởi: bắn loạt tên thẳng và dựng 3 Cơ Quan nỏ máy hình tam giác trên sân. Đứng yên >=0,6s +42%
  no_k(el, c, a, T) {
    const p = game.p;
    const mul = daLenDay() ? 1.42 : 1;
    p.swing = { t: 0, d: 0.44, a, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 1.05, 0.5);
    vungBinh('no', p.x, p.y - BODY_Y, 62, a, el, 0.38, 0.4);
    const x0 = p.x;
    const y0 = p.y;
    const goc = [-0.2, 0, 0.2];
    for (let i = 0; i < 3; i++) {
      later(0.05 + i * 0.07, () => {
        const z = a + goc[i];
        banTiaNoThang(x0, y0, z, 155, 14, 0.48 * mul, el, { day: 2.3 });
        const px = T.x + Math.cos(a + 1.4 + (i * TAU) / 3) * 44;
        const py = T.y + Math.sin(a + 1.4 + (i * TAU) / 3) * 30;
        addSeal('no', px, py, { a: z, b: a });
        ringFx(px, py, 24, c, 0.28, 0);
        playSound('arrow_shoot', 1.18 + i * 0.08, 0.32);
      });
    }
  },

  // 2. Nối Linh: mưa tên nỏ thân thẳng trút xuống vùng chọn, nạp mọi Cơ Quan gần cùng bắn loạt. Đứng yên >=0,6s +44%
  no_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('no', 2, T);
    const { x, y } = T;
    const mul = daLenDay() ? 1.44 : 1;
    p.swing = { t: 0, d: 0.46, a, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.9, 0.52);
    hienNoLon(p.x + Math.cos(a) * 18, p.y - BODY_Y + Math.sin(a) * 14, 68, a, el, 0.56);
    xuyenNapCoQuan(p.x, p.y, a, 170, 0.28 * mul, el, { moiCo: true });
    for (let i = 0; i < 5; i++) {
      later(0.06 + i * 0.14, () => {
        const ox = x + Math.cos(i * 1.8) * 16;
        const oy = y + Math.sin(i * 1.8) * 12;
        for (const e of foesIn(x, y, 66)) {
          danhBo(e, 0.54 * mul, el, { a });
        }
        addFx({
          l: 0.28,
          draw() {
            const u = this.t / 0.28;
            const k = 1 - u * 0.6;
            for (let j = -1; j <= 1; j++) {
              const bx = ox + j * 20;
              const by = oy + (j === 0 ? 0 : 8);
              muiTenThang(bx - 16, by - 95 * (1 - u * 0.65), bx, by, 2.2, el, k);
            }
          },
        });
        playSound('arrow_hit', 1.1 + i * 0.08, 0.28);
      });
    }
    later(0.55, () => elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'cung', sm: 1 }, foesIn(x, y, 64)));
    void c;
  },

  // 3. Nối Thể: bật lùi bước khoác khiên 12%, bỏ lại bẫy răng cưa trên đất làm chậm và đặt thêm 1 Cơ Quan. Đứng yên 0,6s hay bẫy nổ +42%
  no_the(el, c, a, T) {
    const p = game.p;
    const bx = p.x;
    const by = p.y;
    const daDay = daLenDay();
    khienBo(0.12, 4.8);
    // Bật lùi an toàn bằng walkTo
    walkTo(p, p.x - Math.cos(a) * 34, p.y - Math.sin(a) * 34);
    p.swing = { t: 0, d: 0.42, a, fr: [6, 7, 7, 7] };
    playSound('parry', 1.12, 0.48);
    addSeal('no', bx + Math.cos(a) * 20, by + Math.sin(a) * 16, { a, b: a });
    vungBinh('no', p.x, p.y - BODY_Y, 64, a, el, 0.42, 0.5);
    const mul = daDay ? 1.42 : 1;
    // Bắn loạt tên thẳng che chắn phía trước
    for (const off of [-0.14, 0, 0.14]) {
      banTiaNoThang(p.x, p.y, a + off, 160, 14, 0.32 * mul, el, { day: 2.1 });
    }
    // Bẫy răng cưa đặt tại chỗ cũ: quái bước tới trong 2,4s thì nổ làm chậm mạnh (nếu chưa có quái thì tự bung nhẹ cuối giờ)
    let daNo = false;
    addFx({
      lay: 0,
      l: 2.4,
      up() {
        if (daNo) {
          return;
        }
        const gan = foesIn(bx, by, 54);
        if (gan.length && this.t >= 0.18) {
          daNo = true;
          ghiBayNo();
          for (const e of gan) {
            danhBo(e, 0.62 * (daDay ? 1.42 : 1), el, { stun: 0.4, knockback: 90 });
            e.slow = Math.max(e.slow, 2.8);
          }
          ringFx(bx, by, 58, c, 0.32, 0);
          playSound('explosion', 1.15, 0.46);
          this.t = this.l;
        }
      },
      draw() {
        const k = hien(this.t, 2.4, 0.08, 0.3);
        banhRangNo(bx, by, 26, this.t * 4.5, el, 0.88 * k, 8);
      },
    });
    later(0.35, () => elementVerb(el, { t: 'pt', x: T.x, y: T.y, a, w: 'cung', sm: 1 }, foesIn(T.x, T.y, 48)));
  },

  // 4. Nối Hồn: bắn mũi tên neo xích xuyên qua Cơ Quan làm chậm 3s, khựng 0,55s và phá giáp. Đứng yên >=0,6s +44%
  no_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('no', 2, T);
    const mul = daLenDay() ? 1.44 : 1;
    const x0 = p.x;
    const y0 = p.y;
    const dir = angleTo(p, T);
    p.swing = { t: 0, d: 0.48, a: dir, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.78, 0.56);
    hienNoLon(x0 + Math.cos(dir) * 18, y0 - BODY_Y + Math.sin(dir) * 14, 72, dir, el, 0.58);
    xuyenNapCoQuan(x0, y0, dir, 175, 0.45 * mul, el, { rong: 52 });
    later(0.1, () => {
      const h = banTiaNoThang(x0, y0, dir, 185, 28, 2.55 * mul, el, { day: 3.6, stun: 0.55, sunder: 3, l: 0.36 });
      for (const e of h) {
        e.slow = Math.max(e.slow, 3);
      }
      ringFx(T.x, T.y, 54, c, 0.34, 0);
      shakeScreen(6);
      playSound('hit_heavy', 1.05, 0.48);
      elementVerb(el, { t: 'line', x: x0, y: y0, a: dir, r: 155, w: 'cung', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Cơ Quan (>=3 ấn) dựng cỗ nỏ thần khổng lồ lên dây, phóng mũi cự tiễn thẳng tắp xuyên hàng. Đứng yên 0,6s hay >=4 ấn +45%
  no_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('no');
    const n = Math.max(3, l.length);
    const mul = daLenDay() || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const x0 = p.x;
    const y0 = p.y;
    const dir = angleTo(p, T);
    p.swing = { t: 0, d: 0.85, a: dir, fr: [5, 5, 7, 7] };
    playSound('portal', 0.58, 0.62);
    haSangCanh(1.55);
    hienNoLon(x0 + Math.cos(dir) * 22, y0 - BODY_Y + Math.sin(dir) * 16, 118, dir, el, 0.95);
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        const ex = x0 + Math.cos(dir) * 210;
        const ey = y0 - BODY_Y + Math.sin(dir) * 210;
        banhRangNo(x0, y0, 48 * (1.15 - u * 0.3), this.t * 6, el, 0.85, 10);
        gfx.line(1, c, x0, y0 - BODY_Y, ex, ey, 1.5 + u * 2.2, 0.55 + u * 0.35);
      },
    });
    later(0.42, () => {
      screenFlash(c, net.bat() ? 0.2 : 0.1);
      const ex = x0 + Math.cos(dir) * 210;
      const ey = y0 + Math.sin(dir) * 210;
      addFx({
        l: 0.46,
        draw() {
          const u = this.t / 0.46;
          muiTenThang(x0, y0 - BODY_Y, ex, ey - BODY_Y, 5.2 * (1 - u * 0.45), el, 1 - u * 0.35);
        },
      });
      const h = banTiaNoThang(x0, y0, dir, 220, 42, (1.4 + 0.11 * n) * mul * P, el, {
        day: 4.8,
        stun: 0.55,
        sunder: 3.5,
        l: 0.44,
      });
      noLonBo(T.x, T.y, 76, el, (1.12 + 0.08 * n) * mul * P, {
        stun: 0.55,
        cot: 175,
        rung: 13,
        khung: 0.08,
        anh: OAnh.KIEM_KHI,
        nhuomAnh: 0.18,
        dat: 'nut',
      });
      tanTro(T.x, T.y - 12, el, 18, 155);
      rootsBurst(T.x, T.y, 54, 'cung', h);
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Xuyên Giáp Trọng Tiễn — bắn 3 mũi tên nặng thân thẳng xuyên hàng, qua Cơ Quan kích hoạt loạt phụ. Đứng yên >=0,6s +42%
  no_xuyen(el, c, a, T) {
    const p = game.p;
    const mul = daLenDay() ? 1.42 : 1;
    const x0 = p.x;
    const y0 = p.y;
    const dir = angleTo(p, T);
    p.swing = { t: 0, d: 0.48, a: dir, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.85, 0.58);
    hienNoLon(x0 + Math.cos(dir) * 18, y0 - BODY_Y + Math.sin(dir) * 14, 78, dir, el, 0.58);
    xuyenNapCoQuan(x0, y0, dir, 185, 0.45 * mul, el, { rong: 52 });
    const lech = [-0.14, 0, 0.14];
    for (let i = 0; i < 3; i++) {
      later(0.06 + i * 0.11, () => {
        const z = dir + lech[i];
        const ex = x0 + Math.cos(z) * 190;
        const ey = y0 + Math.sin(z) * 190;
        addFx({
          l: 0.34,
          draw() {
            muiTenThang(x0, y0 - BODY_Y, ex, ey - BODY_Y, 3.6, el, 1 - this.t / 0.34);
          },
        });
        const h = banTiaNoThang(x0, y0, z, 190, 26, (i === 1 ? 1.98 : 1.56) * mul, el, {
          day: 3.4,
          an: true,
          stun: i === 2 ? 0.35 : 0,
          sunder: 2.5,
        });
        playSound('arrow_shoot', 0.92 + i * 0.12, 0.42);
        if (i === 2) {
          elementVerb(el, { t: 'line', x: x0, y: y0, a: dir, r: 165, w: 'cung', sm: 1 }, h);
        }
      });
    }
    void c;
  },

  // 7. Vũ kỹ Địa thượng (g=10): Bát Môn Cơ Hãm — dựng vòng bánh răng cơ quan 1,7s liên tục phóng tên thẳng chéo vào tâm rồi nổ. Đứng yên >=0,6s +44%
  no_bay(el, c, a, T) {
    const mul = daLenDay() ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 7, 7] };
    playSound('magic_cast', 0.92, 0.56);
    dauDat(x, y, 86, el, 'nut', 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 5 && this.t >= 0.16 + tick * 0.28) {
          tick++;
          const [ox, oy] = vongTron(x, y, 74, tick, 5, a);
          const dir = angleTo({ x: ox, y: oy }, { x, y });
          banTiaNoThang(ox, oy, dir, 148, 30, 0.52 * mul, el, { day: 2.4 });
          for (const e of foesIn(x, y, 84)) {
            danhBo(e, 0.54 * mul, el, { a: dir });
            e.slow = Math.max(e.slow, 2);
          }
          playSound('arrow_shoot', 1.1 + tick * 0.08, 0.35);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        banhRangNo(x, y, 78 * pop, t * 2.2, el, 0.85 * k, 12);
        banhRangNo(x, y, 48 * pop, -t * 3.4, el, 0.78 * k, 8);
        for (let i = 0; i < 4; i++) {
          const [ox, oy] = vongTron(x, y, 72 * pop, i, 4, t * 0.9);
          veBinhBo('no', el, ox, oy - 12, angleTo({ x: ox, y: oy }, { x, y }), 38, 0.9 * k);
        }
        gfx.light(x, y - 10, 155, c, 0.82 * k);
      },
      end() {
        noLonBo(x, y, 86, el, 2.25 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.2,
        });
        ketHe(el, 'cung', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Thiên Cơ Liên Nỏ Vực — trận địa cơ quan 2,5s với 6 nỏ máy viền xả tên thẳng vào tâm rồi bắn cự tiễn chốt. Đứng yên >=0,6s +44%
  no_tran(el, c, a, T) {
    const { x, y } = T;
    const mul = daLenDay() ? 1.44 : 1;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 6, 7, 7] };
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
        const dir = angleTo({ x: vx, y: vy }, { x, y });
        banhRangNo(vx, vy, 16 * u, t * 3.5 + i, el, 0.8 * k, 6);
        veBinhBo('no', el, vx, vy - 18 * u, dir, 52 * u, 0.92 * k);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (let j = 0; j < 2; j++) {
            const [ox, oy] = vongTron(x, y, R, (tick + j * 3) % 6, 6, 0.25);
            banTiaNoThang(ox, oy, angleTo({ x: ox, y: oy }, { x, y }), R * 1.9, 24, 0.41 * mul, el, { day: 2.3 });
          }
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 0.54 * mul, el, { a: angleTo({ x, y }, e) });
            e.sunder = Math.max(e.sunder, 2.5);
          }
          playSound('arrow_shoot', 0.95 + tick * 0.08, 0.4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        banhRangNo(x, y, R * 0.62, -t * 1.8, el, 0.72 * k, 12);
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        addFx({
          l: 0.44,
          draw() {
            const u = this.t / 0.44;
            const sx = x - Math.cos(a) * R;
            const sy = y - 16 - Math.sin(a) * R;
            const ex = x + Math.cos(a) * R;
            const ey = y - 16 + Math.sin(a) * R;
            muiTenThang(sx, sy, ex, ey, 5.2, el, 1 - u * 0.35);
          },
        });
        noLonBo(x, y, R + 6, el, 2.68 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'cung', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thần Cơ Diệt Thế Giới — đại trận 3,4s với 8 tháp nỏ viền, bánh răng xoay, nhịp lặng rồi cỗ nỏ thần bắn xuyên trời. Đứng yên >=0,6s +45%
  no_than(el, c, a, T) {
    const { x, y } = T;
    const mul = daLenDay() ? 1.45 : 1;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 7, 7] };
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
        banhRangNo(vx, vy, 18 * u * (1 + lang * 0.14), t * 4 + i, el, 0.85 * k, 8);
        veBinhBo('no', el, vx, vy - 22 * u, dir, 58 * u * (1 + lang * 0.14), 0.94 * k);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (let j = 0; j < 2; j++) {
            const [ox, oy] = vongTron(x, y, R, (tick + j * 4) % 8, 8, 0.25);
            banTiaNoThang(ox, oy, angleTo({ x: ox, y: oy }, { x, y }), R * 1.9, 28, 0.49 * mul, el, { day: 2.6 });
          }
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 0.65 * mul, el, { a: angleTo({ x, y }, e) });
            e.sunder = Math.max(e.sunder, 3);
          }
          if (tick % 2 === 0) {
            playSound('arrow_shoot', 0.82 + tick * 0.08, 0.45);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        banhRangNo(x, y, R * 0.74, t * 1.6, el, 0.78 * k, 14);
        banhRangNo(x, y, R * 0.44, -t * 2.8, el, 0.72 * k, 10);
        if (lang >= 0.05) {
          // Nhịp lặng: cỗ nỏ thần khổng lồ hiện phía sau tâm, dây căng rực sáng
          const bx = x - Math.cos(a) * 48;
          const by = y - 26 - Math.sin(a) * 32;
          veBinhBo('no', el, bx, by, a, 128 * (0.75 + lang * 0.35), 0.96, 1.15);
          gfx.line(1, '#ffffff', bx, by, x + Math.cos(a) * R, y - 16 + Math.sin(a) * R, 1.8 + lang * 2.6, 0.9);
        }
      },
      end() {
        screenFlash('#eef8ff', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            const sx = x - Math.cos(a) * R * 1.1;
            const sy = y - 16 - Math.sin(a) * R * 1.1;
            const ex = x + Math.cos(a) * R * 1.1;
            const ey = y - 16 + Math.sin(a) * R * 1.1;
            muiTenThang(sx, sy, ex, ey, 6.2 * (1 - u * 0.4), el, 1 - u * 0.32);
          },
        });
        noLonBo(x, y, R + 10, el, 3.82 * mul, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.KIEM_KHI,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'cung', x, y, a, 70);
      },
    });
  },
};
