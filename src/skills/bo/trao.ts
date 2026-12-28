// Chín chiêu của bộ Trảo (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh Dấu Vuốt săn mồi, vồ nhảy liên tiếp, đánh sau lưng và con đang chảy máu.
import type { ElementId, Foe, SkillCast } from '../../types';
import { conMoiCoDau, heSoSanMoi, khacDauVuot, sauLungQuai, voNhayToi } from '../../combat/an-bo-trao';
import { clawBleedCount } from '../../combat/dang-can';
import { elementVerb } from '../../combat/element-verbs';
import { burstFx, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleDiff, angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, muot, quaDa, veThu, vongTron } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, hoiMauBo, khienBo, linhVucBo, noLonBo, tiaRachTrao, veBinhBo, vetCaoTrao, vungBinh } from './chung';

const dangChayMau = (e: Foe): boolean => !e.dead && clawBleedCount(e) > 0;

/** Cào trước mặt theo quạt rộng, thưởng mạnh khi đánh sau lưng hoặc con đang chảy máu */
function caoQuat(
  x: number,
  y: number,
  a: number,
  rg: number,
  arc: number,
  co: number,
  el: ElementId,
  o: { bonus?: number; stun?: number; knock?: number; sunder?: number; khac?: boolean } = {},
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
    const m = heSoSanMoi(e, bonus, { x, y }, dangChayMau(e));
    danhBo(e, co * m, el, { a: angleTo({ x, y }, e), stun: o.stun, knockback: o.knock });
    if (o.sunder) {
      e.sunder = Math.max(e.sunder, o.sunder);
    }
    if (o.khac) {
      khacDauVuot(e);
    }
  }
  return ds;
}

/** Hiện vệt cào song song ngắn theo hướng a tại điểm (x, y) */
function hienCao(x: number, y: number, dai: number, a: number, el: ElementId, so = 3, cong = 1, l = 0.28): void {
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = hien(this.t, l, 0.05, l * 0.55);
      vetCaoTrao(x, y, dai, a, u, el, { so, cong, alpha: k, day: so >= 4 ? 2.8 : 2.3 });
    },
  });
}

export const TRAO_CAST: Record<string, SkillCast> = {
  // 1. Khởi: lao nhanh cào chéo 4 vệt rách liên tiếp khắc 3 Dấu Vuốt. Sau lưng hay con chảy máu +42%
  trao_k(el, c, a, T) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 7, 8, 7] };
    playSound('slash', 1.38, 0.45);
    vungBinh('trao', x0, y0 - BODY_Y, 64, a, el, 0.42, 1.1);
    const goc = [-0.45, 0.45, -0.32, 0.32];
    const hitSet = new Set<Foe>();
    for (let i = 0; i < 4; i++) {
      later(0.04 + i * 0.09, () => {
        const cx = p.x + Math.cos(a) * 28;
        const cy = p.y + Math.sin(a) * 28;
        const h = caoQuat(p.x, p.y, a, 58, 2.2, i === 3 ? 1.3 : 0.82, el, {
          bonus: 1.42,
          stun: i === 3 ? 0.2 : 0,
        });
        for (const e of h) {
          hitSet.add(e);
        }
        hienCao(cx, cy - BODY_Y, i === 3 ? 64 : 50, a + goc[i], el, i === 3 ? 4 : 3, i % 2 ? -1 : 1, 0.28);
        tiaRachTrao(cx, cy - BODY_Y, el, 5, 110);
        playSound('slash', 1.32 + i * 0.12, 0.32);
      });
    }
    later(0.36, () => {
      const muc = hitSet.size ? [...hitSet] : foesIn(T.x, T.y, 90);
      for (let i = 0; i < Math.min(3, Math.max(2, muc.length)); i++) {
        const f = muc[i % Math.max(1, muc.length)];
        if (f && !f.dead) {
          addSeal('trao', f.x, f.y, { e: f });
        }
      }
      shakeScreen(4);
      gfx.light(p.x + Math.cos(a) * 32, p.y - 10 + Math.sin(a) * 32, 90, c, 0.7);
    });
  },

  // 2. Nối Linh: vồ nhảy liên tiếp qua tối đa 4 con mồi mang Dấu Vuốt, mỗi bước cào 3 vệt rách. Sau lưng hay chảy máu +44%
  trao_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('trao', 2, T);
    const goc0 = { x: p.x, y: p.y };
    const ds = conMoiCoDau(p, 260);
    const muc = ds.length ? ds.slice(0, 4) : foesIn(T.x, T.y, 120).slice(0, 3);
    p.swing = { t: 0, d: 0.56, a, fr: [5, 7, 8, 7] };
    playSound('swing', 1.35, 0.5);
    vungBinh('trao', p.x, p.y - BODY_Y, 70, a, el, 0.5, 1.3);
    if (!muc.length) {
      hienCao(p.x + Math.cos(a) * 44, p.y - BODY_Y + Math.sin(a) * 44, 66, a, el, 3, 1, 0.36);
      return;
    }
    const buoc = Math.min(4, Math.max(2, muc.length));
    // Giữ trạng thái sau lưng/chảy máu tại thời điểm mở vồ (không tự bật thưởng khi bước vồ vòng ra sau)
    const thuongTruoc = new Map<Foe, number>();
    for (const f of muc) {
      thuongTruoc.set(f, heSoSanMoi(f, 1.44, goc0, dangChayMau(f)));
    }
    for (let i = 0; i < buoc; i++) {
      later(0.05 + i * 0.13, () => {
        const f = muc[i % muc.length];
        if (!f || f.dead) {
          return;
        }
        voNhayToi(f, el, false);
        const dir = angleTo(p, f);
        const m = thuongTruoc.get(f) ?? heSoSanMoi(f, 1.44, p, dangChayMau(f));
        danhBo(f, 1.58 * m, el, { a: dir, stun: i === buoc - 1 ? 0.22 : 0 });
        for (const q of foesIn(f.x, f.y, 32)) {
          if (q !== f) {
            danhBo(q, 0.44 * m, el, { a: dir });
          }
        }
        hienCao(f.x, f.y - BODY_Y, 58, dir + (i % 2 ? 0.45 : -0.45), el, 3, i % 2 ? -1 : 1, 0.3);
        tiaRachTrao(f.x, f.y - BODY_Y, el, 7, 130);
        burstFx(f.x, f.y - BODY_Y, 16, el, 0.85);
        playSound('slash', 1.25 + i * 0.1, 0.4);
      });
    }
    later(0.08 + buoc * 0.13, () => {
      shakeScreen(5);
      const px = p.x + Math.cos(p.aim) * 28;
      const py = p.y + Math.sin(p.aim) * 28;
      elementVerb(el, { t: 'pt', x: px, y: py, a: p.aim, w: 'quyen', sm: 1 }, muc);
      void c;
    });
  },

  // 3. Nối Thể: lách vòng ra sau lưng mục tiêu gần nhất, khoác khiên 12%, chạy nhanh 3s và cào xoay. Sau lưng hay chảy máu +42%
  trao_the(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const gan = foesIn(p.x, p.y, 145).sort((u, v) => dist(p, u) - dist(p, v))[0];
    const kheo = gan ? sauLungQuai(gan, goc0) || dangChayMau(gan) : false;
    const mul = kheo ? 1.42 : 1;
    khienBo(0.12, 4.6);
    p.haste = Math.max(p.haste, 3);
    p.swing = { t: 0, d: 0.48, a, spin: 1, fr: [7] };
    playSound('parry', 1.15, 0.48);
    if (gan) {
      voNhayToi(gan, el, true);
    } else {
      walkTo(p, p.x + Math.cos(a) * 32, p.y + Math.sin(a) * 32);
    }
    const cx = p.x;
    const cy = p.y;
    vungBinh('trao', cx, cy - BODY_Y, 68, p.aim, el, 0.46, 2.2);
    addFx({
      l: 0.46,
      draw() {
        const u = this.t / 0.46;
        const k = hien(this.t, 0.46, 0.06, 0.22);
        vetCaoTrao(cx, cy - BODY_Y, 68, p.aim - 0.5 + u * 2.2, u, el, { so: 4, cong: 1.2, alpha: k, day: 2.6 });
        vetCaoTrao(cx, cy - BODY_Y, 60, p.aim + Math.PI + u * 2.2, u, el, { so: 3, cong: -1.2, alpha: 0.85 * k, day: 2.2 });
        gfx.light(cx, cy - 8, 115, c, 0.72 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.08 + i * 0.18, () => {
        const h = foesIn(cx, cy, 88);
        for (const e of h) {
          danhBo(e, 1.1 * mul, el, { a: angleTo({ x: cx, y: cy }, e), knockback: 55 });
        }
        if (i === 0) {
          ringFx(cx, cy, 72, c, 0.3, 0);
          tiaRachTrao(cx, cy - BODY_Y, el, 8, 125);
        }
      });
    }
    later(0.32, () => elementVerb(el, { t: 'ring', x: cx, y: cy, a: p.aim, r: 52, w: 'quyen', sm: 1 }, foesIn(cx, cy, 76)));
    void T;
  },

  // 4. Nối Hồn: nhảy bổ khóa gân con mồi mang Dấu Vuốt làm chậm 3s, khựng 0,55s và phá giáp 3s. Sau lưng hay chảy máu +44%
  trao_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('trao', 2, T);
    const goc0 = { x: p.x, y: p.y };
    const muc = conMoiCoDau(p, 240)[0] ?? foesIn(T.x, T.y, 120)[0];
    const tx = muc ? muc.x : T.x;
    const ty = muc ? muc.y : T.y;
    const kheo = muc ? sauLungQuai(muc, goc0) || dangChayMau(muc) : false;
    const mul = kheo ? 1.44 : 1;
    p.swing = { t: 0, d: 0.5, a, jump: 0.55, fr: [5, 7, 8, 8] };
    playSound('swing', 0.92, 0.52);
    if (muc) {
      voNhayToi(muc, el, false);
    }
    addFx({
      l: 0.58,
      draw() {
        const u = this.t / 0.58;
        const k = hien(this.t, 0.58, 0.08, 0.24);
        veThu(OAnh.BACH_HO, el, tx, ty - 26, 48 * quaDa(clamp(u * 3.4, 0, 1)), a, 0.72 * k, 0.22, 0.32);
        vetCaoTrao(tx, ty - BODY_Y, 72, a + 0.45, u, el, { so: 4, cong: 1, alpha: k, day: 2.8 });
        vetCaoTrao(tx, ty - BODY_Y, 72, a - 0.45, u, el, { so: 4, cong: -1, alpha: k, day: 2.8 });
        gfx.light(tx, ty - 10, 130, c, 0.8 * k);
      },
    });
    later(0.14, () => {
      const h = foesIn(tx, ty, 66);
      for (const e of h) {
        danhBo(e, 3.25 * mul, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        e.sunder = Math.max(e.sunder, 3);
      }
      ringFx(tx, ty, 62, c, 0.34, 0);
      tiaRachTrao(tx, ty - BODY_Y, el, 12, 145);
      shakeScreen(6);
      playSound('hit_heavy', 1.1, 0.52);
      elementVerb(el, { t: 'pt', x: tx, y: ty, a, w: 'quyen', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Dấu Vuốt (>=3 ấn), bóng mãnh thú vồ liên hoàn rồi xé năm vệt lớn, hồi 5% máu. Sau lưng, chảy máu hay >=4 ấn +45%
  trao_h(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const l = spendSeals('trao');
    const n = Math.max(3, l.length);
    const muc = [...new Set(l.map((o) => o.e).filter((e): e is Foe => !!e && !e.dead))];
    const kheo = n >= 4 || muc.some((e) => sauLungQuai(e, goc0) || dangChayMau(e));
    const mul = kheo ? 1.45 : 1;
    const P = purePathBonus();
    const { x, y } = T;
    p.swing = { t: 0, d: 0.85, a, fr: [6, 7, 8, 8] };
    p.invulnT = Math.max(p.invulnT, 0.55);
    playSound('portal', 0.62, 0.6);
    haSangCanh(1.5);
    vungBinh('trao', p.x, p.y - BODY_Y, 92, a, el, 0.62, 1.4);
    const soBuoc = Math.min(4, Math.max(3, muc.length));
    for (let i = 0; i < soBuoc; i++) {
      later(0.08 + i * 0.14, () => {
        const f = muc[i % Math.max(1, muc.length)];
        const fx = f ? f.x : x + Math.cos(a + i * 1.4) * 28;
        const fy = f ? f.y : y + Math.sin(a + i * 1.4) * 20;
        if (f && !f.dead) {
          voNhayToi(f, el, false);
        }
        for (const e of foesIn(fx, fy, 46)) {
          danhBo(e, 0.91 * mul * P, el, { a: a + i * 0.8 });
        }
        hienCao(fx, fy - BODY_Y, 68, a + (i % 2 ? 0.55 : -0.55), el, 4, i % 2 ? -1 : 1, 0.34);
        tiaRachTrao(fx, fy - BODY_Y, el, 8, 145);
        playSound('slash', 1.15 + i * 0.1, 0.44);
        shakeScreen(5);
      });
    }
    later(0.18 + soBuoc * 0.14, () => {
      screenFlash(c, net.bat() ? 0.2 : 0.1);
      addFx({
        l: 0.64,
        draw() {
          const u = this.t / 0.64;
          const k = hien(this.t, 0.64, 0.08, 0.28);
          veThu(OAnh.BACH_HO, el, x, y - 34, 78 * quaDa(clamp(u * 3.2, 0, 1)), a, 0.78 * k, 0.18, 0.38);
          vetCaoTrao(x, y - BODY_Y, 108, a + 0.38, u, el, { so: 4, cong: 1.1, alpha: k, day: 3.3 });
          vetCaoTrao(x, y - BODY_Y, 108, a - 0.38, u, el, { so: 4, cong: -1.1, alpha: k, day: 3.3 });
        },
      });
      hoiMauBo(0.05);
      const h = noLonBo(x, y, 88, el, (2.8 + 0.16 * n) * mul * P, {
        stun: 0.55,
        knock: 60,
        cot: 165,
        rung: 13,
        khung: 0.08,
        anh: OAnh.BACH_HO,
        nhuomAnh: 0.18,
        dat: 'nut',
      });
      tanTro(x, y - 12, el, 18, 155);
      later(0.38, () => rootsBurst(x, y, 54, 'quyen', h));
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Tứ Trảo Toái Phong — lướt sát cào chéo 4 vệt chữ X rồi vồ bồi sau lưng. Sau lưng hay chảy máu +42%
  trao_xe(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const x0 = p.x;
    const y0 = p.y;
    const muc = foesIn(T.x, T.y, 52)[0];
    const kheo = foesIn(T.x, T.y, 52).some((e) => sauLungQuai(e, goc0) || dangChayMau(e));
    const mul = kheo ? 1.42 : 1;
    p.swing = { t: 0, d: 0.48, a, fr: [5, 7, 8, 7] };
    playSound('slash', 1.24, 0.55);
    vungBinh('trao', x0, y0 - BODY_Y, 76, a, el, 0.5, 1.3);
    const tx = muc ? muc.x : T.x;
    const ty = muc ? muc.y : T.y;
    addFx({
      l: 0.66,
      draw() {
        const u = this.t / 0.66;
        const k = hien(this.t, 0.66, 0.06, 0.24);
        vetCaoTrao(tx, ty - BODY_Y, 84, a + 0.52, clamp(u * 1.4, 0, 1), el, { so: 4, cong: 1, alpha: k, day: 2.9 });
        if (u > 0.28) {
          vetCaoTrao(tx, ty - BODY_Y, 90, a - 0.52, (u - 0.28) / 0.72, el, { so: 4, cong: -1, alpha: k, day: 3.1 });
        }
        gfx.light(tx, ty - 10, 145, c, 0.8 * k);
      },
    });
    later(0.1, () => {
      for (const e of foesIn(tx, ty, 64)) {
        danhBo(e, 2.52 * mul, el, { a });
        khacDauVuot(e);
      }
      tiaRachTrao(tx, ty - BODY_Y, el, 10, 135);
      shakeScreen(5);
    });
    later(0.32, () => {
      if (muc && !muc.dead) {
        voNhayToi(muc, el, true);
      }
      const h = foesIn(tx, ty, 68);
      for (const e of h) {
        danhBo(e, 2.98 * mul, el, { a: a + Math.PI, stun: 0.35 });
      }
      tiaRachTrao(tx, ty - BODY_Y, el, 12, 150);
      shakeScreen(7);
      playSound('slash', 1.4, 0.52);
      elementVerb(el, { t: 'pt', x: tx, y: ty, a, w: 'quyen', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Bôn Thú Liệt Hầu — bóng mãnh thú vồ hai lượt chữ Z để rãnh cào sáng 1,6s rồi xé nổ. Sau lưng hay chảy máu +44%
  trao_vo(el, c, a, T) {
    const p = game.p;
    const goc0 = { x: p.x, y: p.y };
    const { x, y } = T;
    const kheo = foesIn(x, y, 52).some((e) => sauLungQuai(e, goc0) || dangChayMau(e));
    const mul = kheo ? 1.44 : 1;
    p.swing = { t: 0, d: 0.56, a, fr: [5, 7, 8, 8] };
    playSound('slash', 0.92, 0.6);
    dauDat(x, y, 82, el, 'nut', 1.7);
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const diem: [number, number][] = [
      [x - Math.cos(a) * 56 - nx * 36, y - Math.sin(a) * 56 - ny * 26],
      [x + Math.cos(a) * 54 + nx * 34, y + Math.sin(a) * 54 + ny * 24],
      [x - Math.cos(a) * 44 + nx * 40, y - Math.sin(a) * 44 + ny * 28],
      [x + Math.cos(a) * 58 - nx * 36, y + Math.sin(a) * 58 - ny * 26],
    ];
    const L = 1.65;
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 3 && this.t >= 0.14 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, 88)) {
            danhBo(e, 1.32 * mul, el, { a: a + (tick % 2 ? 0.5 : -0.5) });
            e.sunder = Math.max(e.sunder, 2.5);
          }
          tiaRachTrao(x, y - BODY_Y, el, 10, 140);
          playSound('slash', 1.1 + tick * 0.12, 0.4);
          shakeScreen(5);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.1, 0.3);
        for (let i = 0; i < 3; i++) {
          const [ax, ay] = diem[i];
          const [bx, by] = diem[i + 1];
          const u = clamp((t - i * 0.22) / 0.24, 0, 1);
          if (u <= 0) {
            continue;
          }
          const ex = ax + (bx - ax) * muot(u);
          const ey = ay + (by - ay) * muot(u);
          gfx.line(1, c, ax, ay - 8, ex, ey - 8, 3.6, 0.78 * k);
          gfx.line(1, '#ffffff', ax, ay - 8, ex, ey - 8, 1.3, 0.9 * k);
          if (u >= 0.95) {
            vetCaoTrao((ax + bx) * 0.5, (ay + by) * 0.5 - BODY_Y, 64, Math.atan2(by - ay, bx - ax), (t * 0.9) % 1, el, {
              so: 3,
              cong: i % 2 ? -1 : 1,
              alpha: 0.72 * k,
            });
          }
        }
        const seg = Math.min(2, Math.floor(t / 0.45));
        const su = clamp((t - seg * 0.45) / 0.45, 0, 1);
        const [sx, sy] = diem[seg];
        const [tx2, ty2] = diem[seg + 1];
        const bx = sx + (tx2 - sx) * su;
        const by = sy + (ty2 - sy) * su;
        veThu(OAnh.BACH_HO, el, bx, by - 22, 54, Math.atan2(ty2 - sy, tx2 - sx), 0.72 * k, 0.2, 0.3);
        veBinhBo('trao', el, bx, by - 14, Math.atan2(ty2 - sy, tx2 - sx), 56, 0.9 * k);
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
      end() {
        noLonBo(x, y, 86, el, 2.25 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.BACH_HO,
          nhuomAnh: 0.18,
        });
        ketHe(el, 'quyen', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Vạn Thú Liệp Vực — săn trường 2,5s với 6 bóng trảo viền, vồ chớp giữa các Dấu Vuốt rồi xé đôi sân. Chảy máu hay >=4 ấn +44%
  trao_san(el, c, a, T) {
    const { x, y } = T;
    const kheo = sealsOf('trao').length >= 4 || foesIn(x, y, 108).some((e) => dangChayMau(e));
    const mul = kheo ? 1.44 : 1;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.62, a, fr: [5, 7, 8, 8] };
    playSound('portal', 0.56, 0.64);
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
        veBinhBo('trao', el, vx, vy - 20 * u, dir, 56 * u, 0.92 * k, 1, i % 2 > 0);
        vetCaoTrao(vx, vy - 16 * u, 30 * u, dir + Math.sin(t * 3 + i) * 0.3, (t + i * 0.16) % 1, el, {
          so: 3,
          cong: i % 2 ? -1 : 1,
          alpha: 0.72 * k,
          day: 1.9,
        });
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
            danhBo(e, 1.08 * mul, el, { a: angleTo({ x, y }, e) + 0.9 });
            e.sunder = Math.max(e.sunder, 2.5);
          }
          tiaRachTrao(x, y - BODY_Y, el, 10, 145);
          playSound('slash', 1.05 + tick * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        const z = t * 3.8;
        veThu(OAnh.BACH_HO, el, x + Math.cos(z) * 42, y - 24 + Math.sin(z) * 24, 54, z + Math.PI * 0.5, 0.68 * k, 0.2, 0.3);
        vetCaoTrao(x, y - BODY_Y, R * 0.85, z, (t * 1.2) % 1, el, { so: 4, cong: 1, alpha: 0.78 * k, day: 2.5 });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        addFx({
          l: 0.48,
          draw() {
            const u = this.t / 0.48;
            vetCaoTrao(x, y - BODY_Y, R * 1.1, a + 0.45, u, el, { so: 4, cong: 1.1, alpha: 1 - u * 0.3, day: 3.4 });
            vetCaoTrao(x, y - BODY_Y, R * 1.1, a - 0.45, u, el, { so: 4, cong: -1.1, alpha: 1 - u * 0.3, day: 3.4 });
          },
        });
        noLonBo(x, y, R + 6, el, 3.2 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.BACH_HO,
          nhuomAnh: 0.16,
          dat: 'nut',
        });
        ketHe(el, 'quyen', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Cổ Thú Hoàng Giới — đại giới săn mồi 3,4s với 8 đại trảo viền, nhịp lặng rồi bóng mãnh thú giáng 5 vệt rách trời. Chảy máu hay >=4 ấn +45%
  trao_cuong(el, c, a, T) {
    const { x, y } = T;
    const kheo = sealsOf('trao').length >= 4 || foesIn(x, y, 120).some((e) => dangChayMau(e));
    const mul = kheo ? 1.45 : 1;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.68, a, fr: [5, 7, 8, 8] };
    playSound('portal', 0.46, 0.7);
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
        veBinhBo('trao', el, vx, vy - 24 * u, dir, 66 * u * (1 + lang * 0.14), 0.94 * k, 1, i % 2 > 0);
        vetCaoTrao(vx, vy - 18 * u, 34 * u, dir + (i % 2 ? 0.3 : -0.3), (t * 1.1 + i * 0.12) % 1, el, {
          so: 3,
          cong: i % 2 ? -1 : 1,
          alpha: 0.78 * k,
          day: 2.1,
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
            danhBo(e, 1.35 * mul, el, { a: angleTo({ x, y }, e) + 1.1 });
            e.sunder = Math.max(e.sunder, 3);
          }
          tiaRachTrao(x, y - BODY_Y, el, 12, 160);
          if (tick % 2 === 0) {
            playSound('slash', 0.9 + tick * 0.08, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          const z = t * 3.4;
          const bx = x + Math.cos(z) * 52;
          const by = y - 28 + Math.sin(z) * 30;
          veThu(OAnh.BACH_HO, el, bx, by, 64, z + Math.PI * 0.5, 0.72 * k, 0.18, 0.34);
          vetCaoTrao(x, y - BODY_Y, R * 0.92, z, (t * 1.0) % 1, el, { so: 4, cong: 1, alpha: 0.8 * k, day: 2.8 });
          vetCaoTrao(x, y - BODY_Y, R * 0.74, -z, (t * 1.2) % 1, el, { so: 3, cong: -1, alpha: 0.72 * k, day: 2.3 });
        } else {
          // Nhịp lặng: hai bóng trảo ép chéo vào tâm, bóng mãnh thú gầm phía trên
          for (const s of [-1, 1]) {
            const [ox, oy] = vongTron(x, y, R * (0.72 - lang * 0.36), s > 0 ? 0 : 1, 2, a + Math.PI * 0.5);
            veBinhBo('trao', el, ox, oy - 18, a + s * 0.6, 86, 0.95, 1, s < 0);
          }
          veThu(OAnh.BACH_HO, el, x, y - 48, 86 * (0.8 + lang * 0.35), a, 0.85, 0.14, 0.44);
        }
      },
      end() {
        screenFlash('#fff6ec', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.54,
          draw() {
            const u = this.t / 0.54;
            vetCaoTrao(x, y - BODY_Y, R * 1.2, a + 0.42, u, el, { so: 4, cong: 1.15, alpha: 1 - u * 0.3, day: 3.8 });
            vetCaoTrao(x, y - BODY_Y, R * 1.2, a - 0.42, u, el, { so: 4, cong: -1.15, alpha: 1 - u * 0.3, day: 3.8 });
            vetCaoTrao(x, y - BODY_Y, R * 1.05, a, u, el, { so: 5, cong: 0.2, alpha: 0.9 * (1 - u * 0.35), day: 3.1 });
          },
        });
        noLonBo(x, y, R + 10, el, 4.66 * mul, {
          stun: 0.6,
          cot: 230,
          rung: 16,
          khung: 0.1,
          anh: OAnh.BACH_HO,
          nhuomAnh: 0.14,
          dat: 'nut',
        });
        tanTro(x, y - 18, el, 22, 175);
        ketHe(el, 'quyen', x, y, a, 70);
      },
    });
  },
};
