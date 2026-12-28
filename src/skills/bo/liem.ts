// Chín chiêu của bộ Liêm (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh rìa lưỡi khắc Hồn Ngân và gặt hồn mờ bay về.
import type { ElementId, Foe, SkillCast } from '../../types';
import { coHonNgan, duoiNguongGat, gatHonNgan, heSoGatYeu, khacHonRia } from '../../combat/an-bo-liem';
import { elementVerb } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { TAU, angleDiff, angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { OAnh, gfx, net } from '../../render/view';
import { bay, dauDat, hien, ketHe, muot, quaDa, veAnhDac, vongTron } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, hoiMauBo, khienBo, linhVucBo, noLonBo, veBinhBo, vetGat, mucGat } from './chung';

/** Lưỡi hái vẽ tay vung theo vệt trăng khuyết: món binh khí đi ở đầu vệt, vệt sáng mảnh kéo phía sau */
function veBongLiem(x: number, y: number, r: number, rot: number, age: number, el: ElementId, lat = 1, alpha = 1): void {
  vetGat(x, y, r, rot, age, el, { lat, cung: 2.5, day: 0.7, alpha });
  const g = rot + lat * 0.7;
  veBinhBo('liem', el, x + Math.cos(g) * r * 0.42, y + Math.sin(g) * r * 0.42 * 0.86, g, r * 1.2, 0.95 * alpha, 0.9, lat < 0);
}

/** Đánh theo cung lưỡi hái tầm rg: trúng ở rìa (xa hơn nửa tầm) mạnh thêm 42% và khắc Hồn Ngân */
function chemRia(
  x: number,
  y: number,
  a: number,
  rg: number,
  arc: number,
  co: number,
  el: ElementId,
  o: { bonus?: number; khac?: boolean; knock?: number; stun?: number } = {},
): Foe[] {
  const ds: Foe[] = [];
  const bonus = o.bonus ?? 1.42;
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const d = dist({ x, y }, e);
    if (d - e.r > rg) {
      continue;
    }
    if (arc <= 6 && angleDiff(angleTo({ x, y }, e), a) > arc * 0.5 + Math.atan2(e.r, Math.max(8, d))) {
      continue;
    }
    ds.push(e);
    const oRia = d > rg * 0.5;
    danhBo(e, co * (oRia ? bonus : 1), el, { a: angleTo({ x, y }, e), knockback: o.knock, stun: o.stun });
    if (o.khac && oRia) {
      khacHonRia(e);
    }
  }
  return ds;
}

export const LIEM_CAST: Record<string, SkillCast> = {
  // 1. Khởi: vung lưỡi hái rộng tầm 120 khắc 2..3 Hồn Ngân. Trúng ở rìa (>60) mạnh thêm 42% và khắc thêm
  liem_k(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('slash', 0.82, 0.52);
    const x0 = p.x;
    const y0 = p.y;
    addFx({
      l: 0.44,
      draw() {
        const u = this.t / 0.44;
        const k = hien(this.t, 0.44, 0.08, 0.2);
        veBongLiem(x0, y0 - BODY_Y, 96, a - 0.35 + u * 0.7, u, el, 1, k);
        if (u > 0.35) {
          vetGat(x0, y0 - BODY_Y, 112, a + 0.25, (u - 0.35) / 0.65, el, { lat: -1, cung: 2.3, day: 1.2, alpha: k });
        }
        gfx.light(x0 + Math.cos(a) * 56, y0 - 8 + Math.sin(a) * 56, 125, c, 0.75 * k);
      },
    });
    later(0.14, () => {
      const h = chemRia(x0, y0, a, 120, 2.7, 1.98, el, { bonus: 1.42, khac: true, stun: 0.22 });
      // Khắc bảo đảm 2..3 Hồn Ngân lên quái trúng đòn (ưu tiên quái khác nhau)
      const muc = h.length ? h : foesIn(T.x, T.y, 90);
      for (let i = 0; i < Math.min(3, Math.max(2, muc.length)); i++) {
        const f = muc[i % Math.max(1, muc.length)];
        if (f && !f.dead) {
          addSeal('liem', f.x, f.y, { e: f });
        }
      }
      tanTro(x0 + Math.cos(a) * 78, y0 - 10 + Math.sin(a) * 78, el, 10, 95);
      shakeScreen(5);
    });
  },

  // 2. Nối Linh: gặt ngược thu mọi Hồn Ngân bay thành lát chém về người, hồi tối đa 6% máu. Quái dưới 30% máu +45% (trùm 15%)
  liem_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('liem', 2, T);
    p.swing = { t: 0, d: 0.46, a, fr: [8, 7, 6, 5] };
    playSound('slash', 0.7, 0.56);
    addFx({
      l: 0.48,
      draw() {
        const u = this.t / 0.48;
        const k = hien(this.t, 0.48, 0.08, 0.22);
        mucGat(p.x, p.y - BODY_Y, 74, a + Math.PI * 0.15, u, el, { lat: -1, cung: 2.8, day: 1.4, alpha: k });
        gfx.light(p.x, p.y - 10, 120, c, 0.78 * k);
      },
    });
    later(0.12, () => {
      // Thu mọi Hồn Ngân bay về chém dọc đường và hồi máu
      gatHonNgan(1.06, el, { hoiMoiAn: 0.02, stun: 0.2 });
      shakeScreen(6);
    });
    later(0.32, () => elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 62, arc: 2.8, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 76)));
  },

  // 3. Nối Thể: lùi bước khoác khiên 12%, xoay liêm đẩy quái sát thân ra đúng tầm rìa. Hất quái áp sát (<28) ra rìa +42% và khắc ấn
  liem_the(el, c, a) {
    const p = game.p;
    khienBo(0.12, 4.5);
    const apSat = foesIn(p.x, p.y, 28).length > 0;
    const mul = apSat ? 1.42 : 1;
    p.swing = { t: 0, d: 0.52, a, spin: 1, fr: [7] };
    // Trượt lùi nửa bước giữ khoảng cách rìa lưỡi
    walkTo(p, p.x - Math.cos(a) * 18, p.y - Math.sin(a) * 18);
    playSound('parry', 0.85, 0.5);
    playSound('slash', 0.9, 0.48);
    let m = 0;
    addFx({
      l: 1.35,
      up() {
        if (m < 4 && this.t >= 0.08 + m * 0.3) {
          m++;
          for (const e of foesIn(p.x, p.y, 74)) {
            const dir = angleTo(p, e);
            danhBo(e, 1.42 * mul, el, { a: dir, knockback: 145 });
            if (apSat && m === 1) {
              khacHonRia(e);
            }
          }
          if (m % 2 === 1) {
            ringFx(p.x, p.y, 72, c, 0.3, 0);
          }
        }
      },
      draw() {
        const k = hien(this.t, 1.35, 0.1, 0.3);
        const q = this.t * 9;
        veBongLiem(p.x, p.y - BODY_Y, 72, q, (this.t * 1.8) % 1, el, 1, 0.92 * k);
        vetGat(p.x, p.y - BODY_Y, 56, q + Math.PI, (this.t * 1.8 + 0.5) % 1, el, {
          lat: -1,
          cung: 3.0,
          day: 1.0,
          alpha: 0.78 * k,
        });
        gfx.light(p.x, p.y, 115, c, 0.72 * k);
      },
    });
    later(0.45, () => elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 66, arc: 6.2, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 74)));
  },

  // 4. Nối Hồn: ném lưỡi hái móc vòng cung kéo quái về tầm rìa và làm chậm mạnh. Móc quái mang Hồn Ngân ở rìa (>60) +44% và hồi 3% máu
  liem_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('liem', 1, T);
    const x0 = p.x;
    const y0 = p.y;
    const dx = T.x - x0;
    const dy = T.y - y0;
    const len = clamp(Math.hypot(dx, dy) + 34, 88, 155);
    const dir = Math.atan2(dy || Math.sin(a), dx || Math.cos(a));
    const nx = -Math.sin(dir);
    const ny = Math.cos(dir);
    p.swing = { t: 0, d: 0.54, a: dir, fr: [5, 6, 8, 8] };
    playSound('swing', 0.75, 0.54);
    const mucRia = game.foes.filter((e) => !e.dead && coHonNgan(e) && dist(p, e) > 60 && dist(p, e) < 175);
    const mul = mucRia.length > 0 ? 1.44 : 1;
    if (mucRia.length > 0) {
      hoiMauBo(0.03);
    }
    const L = 0.78;
    const daDanh = new Set<Foe>();
    addFx({
      l: L,
      up() {
        const u = clamp(this.t / L, 0, 1);
        const buoc = u < 0.5 ? muot(u * 2) : muot((1 - u) * 2);
        const cung = Math.sin(u * Math.PI) * 34 * (u < 0.5 ? 1 : -1);
        const mx = x0 + Math.cos(dir) * len * buoc + nx * cung;
        const my = y0 + Math.sin(dir) * len * buoc + ny * cung;
        for (const e of foesIn(mx, my, 42)) {
          if (daDanh.has(e)) {
            continue;
          }
          daDanh.add(e);
          danhBo(e, 1.48 * mul, el, { a: angleTo(e, p), stun: 0.35 });
          e.slow = Math.max(e.slow, 3);
          if (e.k !== 'boss' && e.k !== 'coc') {
            // Kéo về đúng tầm rìa 68px trước mặt người chơi
            const tx = x0 + Math.cos(dir) * 68;
            const ty = y0 + Math.sin(dir) * 68;
            e.pull = { x: tx, y: ty, t: 0.32 };
          }
          burstFx(e.x, e.y - 10, 18, el, 0.9);
        }
      },
      draw() {
        const u = clamp(this.t / L, 0, 1);
        const k = hien(this.t, L, 0.08, 0.2);
        const buoc = u < 0.5 ? muot(u * 2) : muot((1 - u) * 2);
        const cung = Math.sin(u * Math.PI) * 34 * (u < 0.5 ? 1 : -1);
        const mx = x0 + Math.cos(dir) * len * buoc + nx * cung;
        const my = y0 - BODY_Y + Math.sin(dir) * len * buoc + ny * cung;
        if (net.bat()) {
          net.doanTia(x0, y0 - BODY_Y, mx, my, 2.4, { el, el2: 'trang', alpha: 0.8 * k });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, mx, my, 2.2, 0.8 * k);
        }
        veBongLiem(mx, my, 38, this.t * 14, (this.t * 2) % 1, el, 1, k);
        gfx.light(mx, my, 95, c, 0.8 * k);
      },
    });
    later(0.45, () => elementVerb(el, { t: 'pt', x: T.x, y: T.y, a: dir, w: 'dao', sm: 1 }, foesIn(T.x, T.y, 48)));
  },

  // 5. Hợp: tiêu hết Hồn Ngân (>=3 ấn), đại liềm thủy mặc bổ vòng cực rộng rồi gặt hồn mờ bay về, hồi 5% máu. >=4 ấn hay địch <30% máu +45% (trùm 15%)
  liem_h(el, c, a) {
    const p = game.p;
    const l = sealsOf('liem');
    const n = Math.max(3, l.length);
    const coYeu = l.some((o) => o.e && duoiNguongGat(o.e));
    const mulChung = n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: 0.9, a, fr: [6, 6, 6, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.6);
    playSound('portal', 0.55, 0.6);
    haSangCanh(1.45);
    addFx({
      l: 1.05,
      draw() {
        const t = this.t;
        const k = hien(t, 1.05, 0.14, 0.28);
        if (t < 0.42) {
          const u = t / 0.42;
          if (net.bat()) {
            net.toiNen(x0, y0, 108, u, 0.34 * u);
            net.song(x0, y0, 96 * (1 - u * 0.5), u, { el, alpha: 0.72 });
          }
          veBongLiem(x0, y0 - BODY_Y, 84 + 28 * u, a - 1.8 + u * 0.5, u, el, 1, 0.9 * k);
        } else {
          const ku = clamp((t - 0.42) / 0.63, 0, 1);
          mucGat(x0, y0 - BODY_Y, 126, a, ku, el, { cung: 3.4, day: 1.85, alpha: k });
          veBongLiem(x0, y0 - BODY_Y, 118, a + ku * 1.4, ku, el, -1, k);
        }
        gfx.light(x0, y0 - 10, 180, c, 1.05 * k);
      },
    });
    later(0.46, () => {
      screenFlash(c, net.bat() ? 0.24 : 0.12);
      const h = foesIn(x0, y0, 118);
      for (const e of h) {
        const m = coYeu ? heSoGatYeu(e) : mulChung;
        danhBo(e, (2.65 + 0.18 * n) * m * P, el, { a: angleTo(p, e), stun: 0.55, knockback: 55 });
      }
      gatHonNgan(0.96 * P, el, { hoiMoiAn: 0.014, heSo: mulChung, stun: 0.25 });
      hoiMauBo(0.05);
      tanTro(x0, y0 - 12, el, 22, 160);
      shakeScreen(13);
      game.stop = 0.09;
      playSound('explosion', 0.6, 0.72);
      rootsBurst(x0, y0, 62, 'dao', h);
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Hoành Nguyệt Tiệt Ảnh — lướt nghiêng giữ cự ly rìa cắt chéo đôi trăng khuyết. Trúng rìa (>60) +44% và khắc ấn
  liem_hoanh(el, c, a) {
    const p = game.p;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    // Lướt nghiêng sang hông tạo góc cắt chéo
    walkTo(p, p.x + nx * 24, p.y + ny * 24);
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 6, 8, 8] };
    playSound('slash', 0.9, 0.58);
    const L = 0.68;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        veBongLiem(x0 + Math.cos(a) * 18, y0 - BODY_Y + Math.sin(a) * 18, 92, a - 0.42, u, el, 1, k);
        if (u > 0.34) {
          mucGat(x0 + Math.cos(a) * 26, y0 - BODY_Y + Math.sin(a) * 26, 108, a + 0.42, (u - 0.34) / 0.66, el, {
            lat: -1,
            cung: 2.5,
            day: 1.65,
            alpha: k,
          });
        }
        gfx.light(x0 + Math.cos(a) * 58, y0 - 10 + Math.sin(a) * 58, 150, c, 0.85 * k);
      },
    });
    later(0.14, () => {
      chemRia(x0, y0, a, 120, 2.6, 2.62, el, { bonus: 1.44, khac: true });
      shakeScreen(5);
    });
    later(0.36, () => {
      const h = chemRia(x0, y0, a, 124, 2.8, 3.05, el, { bonus: 1.44, khac: true, stun: 0.38 });
      tanTro(x0 + Math.cos(a) * 72, y0 - 10 + Math.sin(a) * 72, el, 14, 120);
      shakeScreen(7);
      playSound('slash', 1.2, 0.52);
      elementVerb(el, { t: 'arc', x: x0, y: y0, a, r: 70, arc: 2.8, w: 'dao', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Câu Hồn Đoạn Dạ — quăng đại liềm bay xoay số 8 để vệt tối 1,6s rồi gặt về. Cắt quái mang ấn ở rìa (>60) +44%
  liem_truy(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const cx = x0 + Math.cos(a) * 68;
    const cy = y0 + Math.sin(a) * 68;
    p.swing = { t: 0, d: 0.54, a, fr: [5, 6, 8, 8] };
    playSound('swing', 0.72, 0.6);
    dauDat(cx, cy, 78, el, 'nut', 1.7);
    const coRiaAn = game.foes.some((e) => !e.dead && coHonNgan(e) && dist(p, e) > 60 && dist(p, e) < 175);
    const mul = coRiaAn ? 1.44 : 1;
    const L = 1.65;
    // Đường bay hình số 8 rộng
    bay(
      L,
      (u) => {
        const s = u * TAU;
        const bx = cx + Math.sin(s) * 74;
        const by = cy + Math.sin(s * 2) * 34;
        return [bx, by, s * 2.5];
      },
      46,
      1.72 * mul,
      el,
      { toiDa: 3, nhip: 0.44 },
      (X, Y, rot, k, t) => {
        veBongLiem(X, Y - 12, 54, rot + t * 10, (t * 2.2) % 1, el, 1, k);
        if (net.bat()) {
          net.toiNen(X, Y, 36, 0.34, 0.28 * k);
        }
      },
      () => {
        // Kết đường bay: gặt nhẹ các Hồn Ngân (giữ ấn để dùng tiếp) và nổ tâm
        gatHonNgan(0.62, el, { giuAn: true, hoiMoiAn: 0.01, heSo: mul });
        noLonBo(cx, cy, 78, el, 2.48 * mul, { stun: 0.42, cot: 135, rung: 9, khung: 0.05, anh: OAnh.TRANG, nhuomAnh: 0.18 });
        ketHe(el, 'dao', cx, cy, a, 54);
      },
    );
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Tàn Nguyệt Thu Hồn Vực — lĩnh vực u nguyệt 2,5s với 6 bóng liềm viền, chém rìa hai nhịp rồi thu hồn. Địch <30% hay >=4 ấn +44% (trùm 15%)
  liem_nguyet(el, c, a, T) {
    const { x, y } = T;
    const l0 = sealsOf('liem');
    const nhieuAn = l0.length >= 4;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.55, 0.64);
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
        veBinhBo('liem', el, vx, vy - 24 * u, -Math.PI * 0.5 + (i % 2 ? 0.2 : -0.2), 62 * u, 0.92 * k, 1, i % 2 > 0);
        vetGat(vx, vy - 18 * u, 24 * u, t * 2.2 + i, (t + i * 0.16) % 1, el, { cung: 1.9, day: 0.85, alpha: 0.78 * k });
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.3 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            const m = nhieuAn ? 1.44 : heSoGatYeu(e);
            danhBo(e, 1.05 * m, el, { a: angleTo({ x, y }, e) + 1.1 });
            e.slow = Math.max(e.slow, 2);
          }
          tanTro(x, y - 12, el, 10, 115);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        veBongLiem(x, y - 14, R * 0.82, t * 3.4, (t * 1.1) % 1, el, 1, 0.85 * k);
        veAnhDac(OAnh.TRANG, el, x, y - 48, 36 * quaDa(clamp(t / 0.35, 0, 1)), 0.72 * k, { nhuom: 0.16, sang: 1.2, nen: 0.4 });
      },
      end() {
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        gatHonNgan(0.65, el, { giuAn: true, hoiMoiAn: 0.012, heSo: nhieuAn ? 1.44 : 1 });
        for (const e of foesIn(x, y, R + 8)) {
          const m = nhieuAn ? 1.44 : heSoGatYeu(e);
          danhBo(e, 2.7 * m, el, { stun: 0.55 });
        }
        noLonBo(x, y, R + 6, el, 0.4, { cot: 185, rung: 14, khung: 0.08, anh: OAnh.TRANG, nhuomAnh: 0.14, dat: 'nut' });
        ketHe(el, 'dao', x, y, a, 64);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Huyền Minh Đoạt Phách Giới — đại vực trăng khuyết 3,4s, 8 đại liềm viền, nhịp lặng rồi hai vầng liềm khép kéo gặt hồn mờ. Địch <30% hay >=4 ấn +45% (trùm 15%)
  liem_minh(el, c, a, T) {
    const { x, y } = T;
    const l0 = sealsOf('liem');
    const nhieuAn = l0.length >= 4;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.46, 0.7);
    haSangCanh(2.8, 1.35);
    dauDat(x, y, R, el, 'nut', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        const s = 62 * u * (1 + lang * 0.16);
        veBinhBo('liem', el, vx, vy - 28 * u, -Math.PI * 0.5 + (i % 2 ? 0.2 : -0.2), s * 1.2, 0.94 * k, 1, i % 2 > 0);
        vetGat(vx, vy - 20 * u, 28 * u, t * 2.5 + i, (t * 1.1 + i * 0.12) % 1, el, {
          cung: 2.1,
          day: 0.95,
          alpha: 0.82 * k,
        });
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
            const m = nhieuAn ? 1.45 : heSoGatYeu(e);
            danhBo(e, 1.25 * m, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.2);
          }
          tanTro(x, y - 16, el, 12, 140);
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
          mucGat(x, y - 14, R * 0.88, t * 2.6, (t * 0.85) % 1, el, { cung: 2.8, day: 1.55, alpha: 0.82 * k });
          veBongLiem(x, y - 14, R * 0.68, -t * 3.1, (t * 1.05) % 1, el, -1, 0.78 * k);
        } else {
          // Nhịp lặng: đôi đại liềm mở rộng hai sườn chuẩn bị khép kéo
          for (const s of [-1, 1]) {
            const [ox, oy] = vongTron(x, y, R * (0.75 - lang * 0.35), s > 0 ? 0 : 1, 2, a + Math.PI * 0.5);
            veBongLiem(ox, oy - 16, 86, a + s * (0.9 - lang * 0.6), lang, el, s, 0.94);
          }
        }
      },
      end() {
        screenFlash('#f4f0ff', net.bat() ? 0.24 : 0.12);
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            mucGat(x, y - 14, R * 1.02, a - 0.35, u, el, { lat: 1, cung: 2.8, day: 2.1, alpha: 1 - u * 0.35 });
            mucGat(x, y - 14, R * 1.02, a + 0.35, u, el, { lat: -1, cung: 2.8, day: 2.1, alpha: 1 - u * 0.35 });
          },
        });
        gatHonNgan(0.85, el, { giuAn: true, hoiMoiAn: 0.015, heSo: nhieuAn ? 1.45 : 1 });
        for (const e of foesIn(x, y, R + 10)) {
          const m = nhieuAn ? 1.45 : heSoGatYeu(e);
          danhBo(e, 4.1 * m, el, { stun: 0.6 });
        }
        noLonBo(x, y, R + 10, el, 0.45, {
          cot: 235,
          rung: 16,
          khung: 0.1,
          anh: OAnh.TRANG,
          nhuomAnh: 0.12,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 24, 175);
        ketHe(el, 'dao', x, y, a, 70);
      },
    });
  },
};
