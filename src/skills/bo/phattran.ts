// Chín chiêu của bộ Phất trần (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Nút Vân Ti giăng tơ, giật, siết và cuốn đạn địch.
import type { ElementId, SkillCast } from '../../types';
import { cuonDanThanhTo, giatSoiTo, sietVongTo } from '../../combat/an-bo-phattran';
import { elementVerb } from '../../combat/element-verbs';
import { ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, muot, quaDa, vongTron } from '../dai-chieu';
import { netThuyMac, tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { chumToMem, danhBo, khienBo, linhVucBo, noLonBo, vungBinh } from './chung';

/** Vẽ lưới tơ đa giác nhiều sợi trắng mảnh quanh (x,y) bán kính r */
function veLuoiTo(x: number, y: number, r: number, soCanh: number, rot: number, t: number, el: ElementId, k: number): void {
  const pts = Array.from({ length: soCanh }, (_, i) => vongTron(x, y, r, i, soCanh, rot));
  for (let i = 0; i < soCanh; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % soCanh];
    chumToMem(ax, ay - 10, bx, by - 10, 2, t + i * 0.4, el, 0.82 * k, 4.5);
    if (i < soCanh / 2) {
      const [cx, cy] = pts[(i + Math.floor(soCanh / 2)) % soCanh];
      chumToMem(ax, ay - 10, cx, cy - 10, 2, t + i, el, 0.52 * k, 5.5);
    }
  }
}

export const PHATTRAN_CAST: Record<string, SkillCast> = {
  // 1. Khởi: vung chùm tơ trắng mảnh đặt 3 Nút Vân Ti tạo tam giác tơ. Quái đang chậm hay sẵn >=4 nút +42%
  phattran_k(el, c, a, T) {
    const p = game.p;
    const kheo = sealsOf('phat_tran').length >= 4 || foesIn(T.x, T.y, 110).some((e) => e.slow > 0);
    const mul = kheo ? 1.42 : 1;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.22, 0.45);
    vungBinh('phattran', p.x, p.y - BODY_Y, 70, a, el, 0.5, 1.5);
    const x0 = p.x;
    const y0 = p.y;
    const pts = Array.from({ length: 3 }, (_, i) => {
      const z = a + 0.5 + (i * TAU) / 3;
      return { x: T.x + Math.cos(z) * 44, y: T.y + Math.sin(z) * 32 };
    });
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.09, () => {
        const pt = pts[i];
        addSeal('phat_tran', pt.x, pt.y);
        for (const e of foesIn(pt.x, pt.y, 44)) {
          danhBo(e, 0.22 * mul, el, { a });
          e.slow = Math.max(e.slow, 2);
        }
        addFx({
          l: 0.36,
          draw() {
            const k = hien(this.t, 0.36, 0.06, 0.18);
            chumToMem(x0, y0 - BODY_Y, pt.x, pt.y - 8, 4, this.t, el, k, 7);
          },
        });
      });
    }
    void c;
  },

  // 2. Nối Linh: giật mạnh mọi sợi tơ kéo quái dọc theo dây và cứa nhiều nhịp. Trúng quái đang chậm +42%
  phattran_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('phat_tran', 2, T);
    const coCham = foesIn(T.x, T.y, 125).some((e) => e.slow > 0);
    const mul = coCham ? 1.42 : 1;
    p.swing = { t: 0, d: 0.46, a, fr: [5, 6, 7, 8] };
    playSound('swing', 1.32, 0.5);
    vungBinh('phattran', p.x, p.y - BODY_Y, 74, a, el, 0.5, -1.7);
    const x0 = p.x;
    const y0 = p.y;
    addFx({
      l: 0.52,
      draw() {
        const k = hien(this.t, 0.52, 0.08, 0.22);
        for (const o of sealsOf('phat_tran')) {
          chumToMem(x0, y0 - BODY_Y, o.x, o.y - 8, 3, this.t * 1.4, el, k, 6);
        }
        gfx.light(T.x, T.y - 8, 120, c, 0.72 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.19, () => {
        const h = giatSoiTo(0.56, el, { heSo: mul, rQuet: 46 });
        if (!h.length) {
          for (const e of foesIn(T.x, T.y, 68)) {
            danhBo(e, 0.56 * mul, el, { a });
            e.slow = Math.max(e.slow, 2.2);
          }
        }
      });
    }
    later(0.56, () => elementVerb(el, { t: 'ring', x: T.x, y: T.y, a, r: 58, w: 'truong', sm: 1 }, foesIn(T.x, T.y, 68)));
  },

  // 3. Nối Thể: xoay màn tơ tròn khoác khiên 14%, cuốn đạn địch hóa Nút Vân Ti mới. Cuốn đạn hay >=4 nút +42%
  phattran_the(el, c, a) {
    const p = game.p;
    khienBo(0.14, 4.8);
    const daCuon = cuonDanThanhTo(p.x, p.y, 118, el);
    const mul = daCuon > 0 || sealsOf('phat_tran').length >= 4 ? 1.42 : 1;
    p.swing = { t: 0, d: 0.5, a, spin: 1, fr: [6] };
    playSound('parry', 1.12, 0.52);
    vungBinh('phattran', p.x, p.y - BODY_Y, 66, a, el, 0.9, 6.2);
    let m = 0;
    addFx({
      l: 1.7,
      lay: 0,
      up() {
        if (m < 5 && this.t >= 0.08 + m * 0.32) {
          m++;
          cuonDanThanhTo(p.x, p.y, 92, el);
          for (const e of foesIn(p.x, p.y, 70)) {
            danhBo(e, 0.61 * mul, el, { a: angleTo(p, e), knockback: 95 });
            e.slow = Math.max(e.slow, 2.2);
          }
          if (m % 2 === 1) {
            ringFx(p.x, p.y, 68, '#eef7ff', 0.3, 0);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, 1.7, 0.12, 0.34);
        veLuoiTo(p.x, p.y, 62, 6, t * 2.2, t, el, k);
        gfx.light(p.x, p.y, 115, c, 0.72 * k);
      },
    });
    later(0.38, () => elementVerb(el, { t: 'ring', x: p.x, y: p.y, a, r: 62, w: 'truong', sm: 1 }, foesIn(p.x, p.y, 70)));
  },

  // 4. Nối Hồn: khép siết vòng Nút Vân Ti co gọn về tâm, làm chậm 3 giây và khựng 0,55s (không choáng trùm). Từ 4 nút hay quái chậm +44%
  phattran_hon(el, c, a, T) {
    ensureSeals('phat_tran', 2, T);
    const kheo = sealsOf('phat_tran').length >= 4 || foesIn(T.x, T.y, 96).some((e) => e.slow > 0);
    const mul = kheo ? 1.44 : 1;
    const { tamX, tamY } = sietVongTo(T.x, T.y, 0.54);
    const { x, y } = { x: tamX, y: tamY };
    playSound('portal', 0.92, 0.48);
    let tick = 0;
    addFx({
      l: 1.55,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.14 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 88)) {
            danhBo(e, 0.36 * mul, el, { stun: tick === 1 ? 0.55 : 0 });
            e.slow = Math.max(e.slow, 3);
            if (tick === 1 && e.k !== 'boss' && e.k !== 'coc') {
              e.pull = { x, y, t: 0.3 };
            }
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, 1.55, 0.16, 0.34);
        const r = 82 * (1 - clamp(t / 1.55, 0, 1) * 0.38);
        veLuoiTo(x, y, r, 6, -t * 1.4, t, el, k);
        if (net.bat()) {
          net.tran(x, y, r, t / 1.55, { el, alpha: 0.52 * k, kieu: 1, rot: -t * 0.6 });
        }
        gfx.light(x, y, 130, c, 0.78 * k);
      },
    });
    later(0.5, () => elementVerb(el, { t: 'ring', x, y, a, r: 50, w: 'truong', sm: 1 }, foesIn(x, y, 76)));
  },

  // 5. Hợp: tiêu hết Nút Vân Ti (>=3 nút) đan đại lưới tơ trắng cứa 6 nhịp rồi giật đứt nổ. Từ 4 nút hay quái chậm +44%
  phattran_h(el, c, a, T) {
    const l = spendSeals('phat_tran');
    const n = Math.max(3, l.length);
    const kheo = n >= 4 || foesIn(T.x, T.y, 110).some((e) => e.slow > 0);
    const mul = kheo ? 1.44 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    game.p.swing = { t: 0, d: 0.76, a, fr: [6, 6, 8, 8] };
    playSound('portal', 0.68, 0.6);
    vungBinh('phattran', x - Math.cos(a) * 40, y - 60, 130, a, el, 0.9, 1.9);
    haSangCanh(1.7);
    const L = 1.45;
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 6 && this.t >= 0.12 + tick * 0.19) {
          tick++;
          for (const e of foesIn(x, y, 96)) {
            danhBo(e, 0.52 * mul * P, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.8);
          }
          playSound('swing', 1.15 + tick * 0.08, 0.34);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.14, 0.24);
        const r = 94 * (1 - clamp(t / L, 0, 1) * 0.26);
        veLuoiTo(x, y, r, 8, t * 1.1, t * 1.4, el, k);
        gfx.light(x, y - 10, 175, c, 0.9 * k);
      },
      end() {
        screenFlash('#f4faff', net.bat() ? 0.22 : 0.11);
        const h = noLonBo(x, y, 102, el, 2.28 * mul * P, {
          stun: 0.55,
          cot: 175,
          rung: 12,
          khung: 0.08,
          anh: OAnh.SEN,
          nhuomAnh: 0.18,
          dat: 'nut',
        });
        tanTro(x, y - 14, el, 18, 145);
        rootsBurst(x, y, 56, 'truong', h);
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Phất Tuyết Tảo Trần — quất 3 roi tơ trắng mảnh hình quạt cuốn đạn địch, đặt thêm 1 Nút Vân Ti cuối tầm. Quái chậm hay cuốn đạn +42%
  phattran_quat(el, c, a) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const daCuon = cuonDanThanhTo(x0 + Math.cos(a) * 62, y0 + Math.sin(a) * 62, 95, el);
    const coCham = foesIn(x0 + Math.cos(a) * 66, y0 + Math.sin(a) * 66, 95).some((e) => e.slow > 0);
    const mul = daCuon > 0 || coCham ? 1.42 : 1;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('swing', 1.16, 0.56);
    vungBinh('phattran', p.x, p.y - BODY_Y, 82, a, el, 0.62, 1.9);
    const goc = [-0.48, 0, 0.48];
    const L = 0.64;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.22);
        const r = 136 * muot(clamp(u * 1.9, 0, 1));
        for (let i = 0; i < 3; i++) {
          const z = a + goc[i];
          chumToMem(x0, y0 - BODY_Y, x0 + Math.cos(z) * r, y0 - BODY_Y + Math.sin(z) * r, 4, this.t * 1.5 + i, el, k, 9);
        }
        gfx.light(x0 + Math.cos(a) * 68, y0 - 10 + Math.sin(a) * 68, 145, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.1 + i * 0.14, () => {
        const z = a + goc[i];
        const tx = x0 + Math.cos(z) * 74;
        const ty = y0 + Math.sin(z) * 74;
        const h = foesIn(tx, ty, 64);
        for (const e of h) {
          danhBo(e, 2.14 * mul, el, { a: z, stun: i === 2 ? 0.35 : 0 });
          e.slow = Math.max(e.slow, 2.4);
        }
        if (i === 2) {
          addSeal('phat_tran', x0 + Math.cos(a) * 116, y0 + Math.sin(a) * 116);
          elementVerb(el, { t: 'fan', x: x0, y: y0, a, r: 108, w: 'truong', sm: 1 }, h);
        }
      });
    }
  },

  // 7. Vũ kỹ Địa thượng (g=10): Triền Vân Phược Hải — mạng tơ bát giác 1,8s cứa chậm nhiều nhịp rồi giật sập vào tâm. Từ 4 nút hay quái chậm +44%
  phattran_trien(el, c, a, T) {
    const kheo = sealsOf('phat_tran').length >= 4 || foesIn(T.x, T.y, 92).some((e) => e.slow > 0);
    const mul = kheo ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.82;
    game.p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 0.96, 0.54);
    dauDat(x, y, 86, el, 'nut', 1.85);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 6 && this.t >= 0.16 + tick * 0.25) {
          tick++;
          for (const e of foesIn(x, y, 88)) {
            danhBo(e, 0.78 * mul, el, { stun: tick === 6 ? 0.35 : 0 });
            e.slow = Math.max(e.slow, 2.6);
          }
          if (tick % 2 === 0) {
            playSound('swing', 1.18 + tick * 0.06, 0.32);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        const co = 1 - clamp((t - 1.2) / 0.62, 0, 1) * 0.34;
        veLuoiTo(x, y, 84 * pop * co, 8, t * 0.8, t * 1.3, el, k);
        gfx.light(x, y - 10, 155, c, 0.82 * k);
      },
      end() {
        noLonBo(x, y, 86, el, 2.02 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.SEN,
          nhuomAnh: 0.2,
        });
        ketHe(el, 'truong', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Vạn Ti Thiên La Vực — lĩnh vực tơ bạc 2,6s với 6 trụ tơ viền, cuốn đạn và giật cắt nhiều hồi. Có khiên hay >=4 nút +44%
  phattran_la(el, c, a, T) {
    const kheo = game.p.shieldHp > 0 || sealsOf('phat_tran').length >= 4;
    const mul = kheo ? 1.44 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.6;
    game.p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.6, 0.64);
    vungBinh('phattran', x, y - 40, 140, a, el, 1.1, 4.2);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'nut', 2.45);
    cuonDanThanhTo(x, y, R + 24, el);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        chumToMem(vx, vy + 4, vx, vy - 58 * u, 3, t + i * 0.5, el, 0.88 * k, 4);
        const [nx, ny] = vongTron(x, y, R, (i + 1) % 6, 6, 0.25);
        chumToMem(vx, vy - 36 * u, nx, ny - 36 * u, 2, t + i, el, 0.72 * k, 5);
      },
      0.35,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.28 + tick * 0.35) {
          tick++;
          cuonDanThanhTo(x, y, R, el);
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.08 * mul, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 2.8);
          }
          if (tick % 2 === 1) {
            playSound('swing', 1.05 + tick * 0.08, 0.36);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        veLuoiTo(x, y, R * 0.74, 6, -t * 0.9, t * 1.2, el, 0.82 * k);
      },
      end() {
        screenFlash('#f2f9ff', net.bat() ? 0.2 : 0.1);
        noLonBo(x, y, R + 6, el, 3.45 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.SEN,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'truong', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Tịnh Thế Ngân Ti Giới — đại vực ngân ti 3,5s với 8 trụ viền, khiên 14%, nhịp lặng rồi búng đứt nghìn sợi thủy mặc. Từ 4 nút hay quái chậm +45%
  phattran_gioi(el, c, a, T) {
    const kheo = sealsOf('phat_tran').length >= 4 || foesIn(T.x, T.y, 118).some((e) => e.slow > 0);
    const mul = kheo ? 1.45 : 1;
    khienBo(0.14, 5.2);
    const { x, y } = T;
    const R = 114;
    const L = 3.5;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.48, 0.7);
    vungBinh('phattran', x, y - 44, 168, a, el, 1.4, 5.6);
    haSangCanh(2.8, 1.3);
    dauDat(x, y, R, el, 'nut', 3.4);
    cuonDanThanhTo(x, y, R + 30, el);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const h = (66 + lang * 18) * u;
        chumToMem(vx, vy + 4, vx, vy - h, 3, t + i * 0.4, el, 0.9 * k, 4.5);
        const [nx, ny] = vongTron(x, y, R * (1 - lang * 0.12), (i + 1) % 8, 8, 0.25);
        chumToMem(vx, vy - h * 0.65, nx, ny - h * 0.65, 2, t + i, el, 0.76 * k, 5);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 7 && this.t >= 0.32 + tick * 0.38) {
          tick++;
          cuonDanThanhTo(x, y, R + 12, el);
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.38 * mul, el, { a: angleTo({ x, y }, e) });
            e.slow = Math.max(e.slow, 3);
          }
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
          veLuoiTo(x, y, R * 0.82, 8, t * 0.7, t * 1.3, el, 0.84 * k);
        } else {
          // Nhịp lặng: tám chùm tơ kéo thẳng căng từ viền gom chặt vào tâm
          for (let i = 0; i < 8; i++) {
            const [ox, oy] = vongTron(x, y, R * (1 - lang * 0.4), i, 8, a);
            chumToMem(ox, oy - 12, x, y - 12, 2, t * 2, el, 0.92, 2);
          }
        }
      },
      end() {
        screenFlash('#f4fbff', net.bat() ? 0.24 : 0.12);
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            netThuyMac(x, y - 12, R * 0.98, a, u, el, { cung: 3.6, day: 1.9, alpha: 1 - u * 0.35 });
            veLuoiTo(x, y, R * (0.5 + 0.55 * u), 8, a + u * 1.5, this.t * 2, el, 1 - u * 0.4);
          },
        });
        noLonBo(x, y, R + 10, el, 5.28 * mul, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.SEN,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 170);
        ketHe(el, 'truong', x, y, a, 70);
      },
    });
  },
};
