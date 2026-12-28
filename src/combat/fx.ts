// Mẫu hiệu ứng dùng lại: vệt chém, nổ, gai, cột sét, vòng.
// T23: có tấm vfx.webp thì dùng hình PVFX tô theo linh căn; không có thì vẽ hình cũ.
import type { ElementId, Foe, Point } from '../types';
import { heroBodyY } from './hits';
import { GROUND_D, fxLite, playVfx, vfxTime } from './vfx';
import { BODY_Y } from '../core/constants';
import { reducedMotion } from '../core/env';
import { DAY_LON, DAY_NHO, addFx, addSparks, manDay } from '../core/effects';
import { TAU, clamp, rand } from '../core/math';
import { game } from '../core/state';
import { currentRegion } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { VFX_BURST, VFX_PILLAR, VFX_SPIKE } from '../data/vfx';
import { thuBatXacTuBurst } from '../render/quai-dong';
import { DEPTH_TOP, LoaiHat, UNIT, drawSprite, gfx, net, stripAt, toPxY } from '../render/view';

export const ringFx = (x: number, y: number, r: number, c: string, l = 0.35, lay = 1) =>
  addFx({
    l,
    lay,
    draw() {
      const k = this.t / l;
      if (net.bat()) {
        net.song(x, y, Math.max(8, r), k, { el: c, det: 0.7, alpha: 0.95, manh: r >= 48 ? 1.2 : 0.95 });
        return;
      }
      const q = r * (1 - (1 - k) ** 3);
      gfx.ring(lay, c, x, y, q, q * 0.7, 3 * (1 - k) + 1, 1 - k);
      if (k < 0.6) {
        gfx.ring(lay, '#ffffff', x, y, q * 0.93, q * 0.65, 1, 0.7 * (1 - k));
      }
    },
  });

/** Hiệu ứng nổ/cột tại (x, y) có vùng phủ chạm khung thân nhân vật không (T122) */
function chamThanNguoi(x: number, y: number, rX: number, rTren: number, rDuoi = rTren): boolean {
  const p = game.p;
  if (game.hideP || p.dead || game.mode === 'menu') {
    return false;
  }
  return Math.abs(x - p.x) < rX + 16 && y + rDuoi > p.y - 36 && y - rTren < p.y + 8;
}

/** Độ sâu vẽ ngay sau lưng nhân vật ở nhánh fallback Phaser (khi hiệu ứng chạm thân) */
const sauLungNguoi = () => Math.max(GROUND_D + 4, 100 + toPxY(game.p.y) - 2);

export const burstFx = (x: number, y: number, r: number, el: ElementId, sc = 1) => {
  thuBatXacTuBurst(x, y, BODY_Y, REGIONS[currentRegion()].el, reducedMotion);
  const coGoc = r * sc;
  const nho = coGoc <= 28;
  if (manDay(nho ? DAY_NHO : DAY_LON)) {
    return;
  }
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    if (nho) {
      const rad = Math.min(14, Math.max(7, coGoc * 0.56));
      const l = 0.2;
      let didHat = false;
      addFx({
        l,
        draw() {
          const k = this.t / l;
          if (!didHat) {
            didHat = true;
            net.hat({
              x,
              y,
              el,
              soLuong: Math.min(6, Math.max(3, Math.round(rad * 0.4))),
              tocDo: 68 + rad * 1.8,
              co: Math.max(2.2, rad * 0.16),
              doi: 0.22,
              bayLen: 24,
              alpha: 0.78,
            });
          }
          net.no(x, y, rad, k, { el, alpha: 0.72, manh: 0.8, toiNen: 0, tranh: 0 });
          gfx.light(x, y, rad * 1.7, c, 0.34 * (1 - k));
        },
      });
      return;
    }
    const rad = Math.max(12, r * 1.18 * sc);
    const ganNguoi = chamThanNguoi(x, y, rad * 0.95, rad * 0.95);
    let didHat = false;
    addFx({
      l: 0.42,
      draw() {
        const k = this.t / 0.42;
        if (!didHat) {
          didHat = true;
          net.hat({
            x,
            y,
            el,
            soLuong: Math.min(22, Math.max(6, Math.round(rad * 0.32))),
            tocDo: 75 + rad * 2.2,
            co: Math.max(3.2, rad * 0.13),
            doi: 0.42,
            bayLen: 45,
          });
        }
        if (rad >= 26) {
          net.khoi(x, y + rad * 0.18, rad * 0.78, k, { el: el === 'tho' ? 'bui' : 'khoi', alpha: ganNguoi ? 0.28 : 0.38 });
        }
        // Khi tâm nổ gần khung thân người: bỏ tranh phủ đục để không xóa nhân vật, giữ nguyên vành lửa, sóng và hạt văng
        net.no(x, y, rad, k, {
          el,
          alpha: ganNguoi ? 0.78 : 0.88,
          manh: ganNguoi ? 0.86 : rad >= 38 ? 1.05 : 0.92,
          toiNen: !ganNguoi && rad >= 34 ? 0.34 : 0,
          tranh: ganNguoi || (el === 'kim' && coGoc <= 36) ? 0 : undefined,
        });
        if (k < 0.78) {
          net.song(x, y + rad * 0.15, rad * 1.05, k / 0.78, { el, alpha: 0.62 });
        }
        gfx.light(x, y, r * 2.4, c, (ganNguoi ? 0.28 : 0.95) * (1 - k));
      },
    });
    return;
  }
  if (nho) {
    const rad = Math.min(13, Math.max(7, coGoc * 0.5));
    const l = 0.2;
    const [n, k0, dy] = VFX_BURST[el];
    const ganNguoi = chamThanNguoi(x, y, rad, rad);
    const body =
      el === 'kim'
        ? null
        : playVfx(n, x, y + rad * dy, {
            el,
            rad: rad * k0 * 0.82,
            v: 3.1,
            a: 0.72,
            fx: (Math.round(x) + Math.round(y)) & 1,
            d: ganNguoi ? sauLungNguoi() : DEPTH_TOP + 40,
          });
    addFx({
      l,
      draw() {
        const k = this.t / l;
        const a = 1 - k;
        if (!body) {
          const d = rad * (0.45 + 0.55 * k);
          gfx.line(1, c, x - d, y, x + d, y, 2.2 * a + 0.6, 0.85 * a);
          gfx.line(1, c, x, y - d, x, y + d, 2.2 * a + 0.6, 0.85 * a);
          gfx.line(1, '#fff4cc', x - d * 0.65, y - d * 0.65, x + d * 0.65, y + d * 0.65, 1.3 * a + 0.4, 0.8 * a);
          gfx.line(1, '#fff4cc', x - d * 0.65, y + d * 0.65, x + d * 0.65, y - d * 0.65, 1.3 * a + 0.4, 0.8 * a);
        }
        gfx.glow(x, y, rad * 0.9 * (1 - k * 0.5), c, 0.18 * a);
        gfx.light(x, y, rad * 1.6, c, 0.4 * a);
      },
    });
    return;
  }
  const [n, k0, dy] = VFX_BURST[el];
  const ganNguoi = chamThanNguoi(x, y, coGoc, coGoc);
  const lopVe = ganNguoi ? sauLungNguoi() : DEPTH_TOP + 40;
  // lõi: nổ PVFX theo linh căn; mọc từ đất thì hạ xuống. Lật theo vị trí cho đỡ lặp, không dùng
  // rand() để hình không làm lệch chuỗi số ngẫu nhiên của luật đánh
  const body = playVfx(n, x, y + r * dy * sc, {
    el,
    rad: Math.max(12, r) * k0 * sc,
    v: 1.7,
    fx: (Math.round(x) + Math.round(y)) & 1,
    d: lopVe,
  });
  if (body && r >= 30) {
    playVfx('khoi', x, y + r * 0.3, {
      el: 'khoi',
      rad: r * 0.65 * sc,
      v: 1.3,
      a: 0.4,
      d: ganNguoi ? lopVe - 1 : DEPTH_TOP + 38,
      phu: true,
    });
  }
  addFx({
    l: 0.36,
    draw() {
      const k = this.t / 0.36;
      if (!body) {
        stripAt('bu', el, x, y, this.t + 2.02 / 14, 11, {
          s: Math.max(0.5, r / 27) * sc,
          r: x * 0.7,
          d: lopVe,
        });
      }
      gfx.glow(x, y, r * 1.4 * (1 - k * 0.6), c, (ganNguoi ? 0.18 : fxLite ? 0.22 : 0.36) * (1 - k));
      gfx.light(x, y, r * 2.4, c, (ganNguoi ? 0.55 : 0.95) * (1 - k));
    },
  });
};

const noLuc = new WeakMap<Foe, number>();
/** Đốm nổ trên thân quái vừa trúng đòn. Nhiều tia cùng trúng một con trong 0,22 giây thì chỉ nở một đốm, khỏi chồng trắng và tốn máy */
export function noTrung(e: Foe, r: number, el: ElementId, sc = 1): void {
  const t = noLuc.get(e);
  if (t !== undefined && game.t >= t && game.t - t < 0.22) {
    return;
  }
  noLuc.set(e, game.t);
  const co = Math.min(15, Math.max(8, Math.min(r * sc, e.r * 1.1)));
  burstFx(e.x, e.y - BODY_Y, co, el, 1);
}

export const boomFx = (x: number, y: number, r: number, el: ElementId) => {
  burstFx(x, y - 6, r, el);
  ringFx(x, y, r * 1.2, ELEMENTS[el].c, 0.35, 0);
};

/** ve: sai thì vẫn gieo rand() giữ đúng nhịp luật nhưng không vẽ (khi nổ dây chuyền nhiều con) */
export const spikeFx = (x: number, y: number, el: ElementId, s = 1, hold = 0.25, ve = true) => {
  const fx = rand() < 0.5;
  const l = 0.45 + hold;
  if (!ve || manDay(DAY_LON)) {
    return;
  }
  // Gai băng/đá mọc ngay trên thân nhân vật thì đẩy nhẹ ra mép ngoài vòng chân để khỏi cắm che mặt người (T122)
  if (!game.hideP && !game.p.dead && game.mode !== 'menu') {
    const dxP = x - game.p.x;
    const dyP = y - (game.p.y - 12);
    const dP = Math.hypot(dxP, dyP);
    if (dP < 26) {
      const nx = dP > 0.5 ? dxP / dP : 1;
      const ny = dP > 0.5 ? dyP / dP : 0;
      x = game.p.x + nx * 26;
      y = game.p.y - 12 + ny * 20;
    }
  }
  const ganNguoi = chamThanNguoi(x, y, 22 * s, 46 * s, 10);
  if (net.bat()) {
    let didHat = false;
    addFx({
      l,
      lay: 1,
      draw() {
        const k = this.t / l;
        if (!didHat) {
          didHat = true;
          net.hat({
            x,
            y,
            el,
            soLuong: Math.round(6 + 5 * s),
            tocDo: 70 * s,
            co: 3.4 * s,
            doi: 0.38,
            bayLen: 55,
          });
        }
        net.cot(x, y, 22 * s, 46 * s, k, {
          el,
          alpha: ganNguoi ? 0.78 : 1,
          manh: ganNguoi ? 0.9 : 1.15,
          seed: fx ? 0.21 : 0.77,
          tranh: ganNguoi ? 0 : undefined,
        });
        if (k < 0.5) {
          net.song(x, y, 22 * s, k * 2, { el, alpha: 0.68 });
        }
        gfx.light(x, y - 8, 34 * s, ELEMENTS[el].c, (ganNguoi ? 0.24 : 0.7) * (1 - k));
      },
    });
    return;
  }
  const V = VFX_SPIKE[el];
  if (V) {
    const v = clamp(vfxTime(V[0]) / l, 0.6, 3);
    if (playVfx(V[0], x, y, { el, s: s * V[1], v, fx, light: 34 * s, d: ganNguoi ? sauLungNguoi() : undefined })) {
      return;
    }
  }
  addFx({
    l,
    lay: 1,
    draw() {
      const t = this.t;
      const i = t < 0.05 ? 0 : t < 0.1 ? 1 : t < l - 0.2 ? 2 : t < l - 0.1 ? 3 : 4;
      drawSprite(`sp/${el}/${i}`, x, y, {
        s,
        fx,
        d: ganNguoi ? sauLungNguoi() : undefined,
      });
      if (i < 4) {
        gfx.light(x, y - 8, 34 * s, ELEMENTS[el].c, 0.7);
      }
    },
  });
};

export const pillarFx = (x: number, y: number, el: ElementId, s = 1) => {
  if (manDay(DAY_LON)) {
    return;
  }
  const ganNguoi = chamThanNguoi(x, y, 26 * s, 118 * s, 12);
  if (net.bat()) {
    const l = 0.56;
    let didHat = false;
    addFx({
      l,
      draw() {
        const k = this.t / l;
        if (!didHat) {
          didHat = true;
          net.hat({
            x,
            y,
            el,
            soLuong: Math.min(20, Math.round(12 * s)),
            tocDo: 110 * s,
            co: 3.8 * s,
            doi: 0.45,
            bayLen: 95,
          });
        }
        net.cot(x, y + 3, 34 * s, 118 * s, k, {
          el,
          alpha: ganNguoi ? 0.74 : 0.88,
          manh: ganNguoi ? 0.88 : 1.05,
          toiNen: ganNguoi ? 0 : 0.32,
          tranh: ganNguoi ? 0 : undefined,
        });
        if (k < 0.75) {
          net.song(x, y + 2, 44 * s, k / 0.75, { el, alpha: 0.68 });
        }
        gfx.light(x, y, 86 * s, ELEMENTS[el].c, (ganNguoi ? 0.36 : 1.3) * (1 - k));
      },
    });
    return;
  }
  const V = VFX_PILLAR[el];
  if (
    V &&
    playVfx(V[0], x, y + 3, {
      el,
      s: s * V[1],
      v: vfxTime(V[0]) / 0.55,
      glow: ganNguoi ? 14 * s : 26 * s,
      light: 90 * s,
      d: ganNguoi ? sauLungNguoi() : undefined,
    })
  ) {
    return;
  }
  addFx({
    l: 0.36,
    draw() {
      const k = this.t / 0.36;
      stripAt('bo', el, x, y + 3, this.t, 14, {
        s: 1.25 * s,
        d: ganNguoi ? sauLungNguoi() : 100 + toPxY(y) + 1,
      });
      drawSprite('bo/' + el + '/2', x, y - 34 * s, {
        s: 1.25 * s,
        sx: 0.9 * s,
        a: k < 0.45 ? 0.9 : 0,
        d: ganNguoi ? sauLungNguoi() - 1 : 100 + toPxY(y),
      });
      gfx.glow(x, y - 14, 30 * s, ELEMENTS[el].c, (ganNguoi ? 0.18 : 0.35) * (1 - k));
      gfx.light(x, y, 90 * s, ELEMENTS[el].c, (ganNguoi ? 0.72 : 1.3) * (1 - k));
    },
  });
};

/** ve: sai thì chỉ gieo số như thường mà không vẽ (cả bầy cùng nổ phản ứng một lúc) */
export const boltFx = (a: Point, b: Point, c: string, z = BODY_Y, ve = true) => {
  const n = 8;
  const q: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    q.push([
      a.x + ((b.x - a.x) * i) / n + (i % n ? rand(-7, 7) : 0),
      a.y - z + ((b.y - a.y) * i) / n + (i % n ? rand(-7, 7) : 0),
    ]);
  }
  if (!ve || manDay(DAY_LON)) {
    return;
  }
  let didHat = false;
  addFx({
    l: 0.26,
    draw() {
      const k = this.t / 0.26;
      if (net.bat()) {
        if (!didHat) {
          didHat = true;
          net.hat({ x: b.x, y: b.y - z, el: c, loai: LoaiHat.SET_CON, soLuong: 8, tocDo: 110, co: 4.5, doi: 0.26 });
        }
        net.set(a.x, a.y - z, b.x, b.y - z, k, { el: c, day: 1.15 });
        net.no(b.x, b.y - z, 13, k, { el: c, alpha: 0.72, manh: 0.9, tranh: 0 });
        gfx.light((a.x + b.x) / 2, (a.y + b.y) / 2, 48, c, 0.32 * (1 - k));
        return;
      }
      const inv = 1 - k;
      for (let i = 0; i < n; i++) {
        gfx.line(1, c, ...q[i], ...q[i + 1], 4, inv * 0.8);
      }
      for (let i = 0; i < n; i++) {
        gfx.line(1, '#ffffff', ...q[i], ...q[i + 1], 1.5, inv);
      }
      gfx.light((a.x + b.x) / 2, (a.y + b.y) / 2, 70, c, 1.4 * inv);
    },
  });
};

/** f = 1 chém xuôi, -1 chém ngược */
export const slashFx = (a: number, rg: number, f: number, el: ElementId, s = 1) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    let didHat = false;
    addFx({
      l: 0.26,
      draw() {
        const k = this.t / 0.26;
        const x = p.x + Math.cos(a) * rg * 0.22;
        const y = p.y - BODY_Y + Math.sin(a) * rg * 0.22;
        if (!didHat) {
          didHat = true;
          net.hat({
            x: p.x + Math.cos(a) * rg * 0.65,
            y: p.y - BODY_Y + Math.sin(a) * rg * 0.65,
            el,
            soLuong: Math.min(14, Math.round(7 * s)),
            tocDo: 120 * s,
            co: 3.4 * s,
            doi: 0.28,
            goc: a + f * 0.35,
            xoe: 0.75,
          });
        }
        net.chem(x, y, Math.max(24, rg * 0.96 * s), a, k, { el, cung: 2.55, lat: f, day: 0.95 + (s - 1) * 0.3 });
        gfx.light(p.x + Math.cos(a) * rg * 0.48, p.y - BODY_Y + Math.sin(a) * rg * 0.48, rg * 1.6, c, 1.1 * (1 - k));
      },
    });
    return;
  }
  // vệt sáng PVFX bám theo người, xoay theo hướng chém
  const at = {
    get x() {
      return p.x + Math.cos(a) * rg * 0.62;
    },
    get y() {
      return p.y - BODY_Y + Math.sin(a) * rg * 0.62;
    },
  };
  playVfx('chem_song', 0, 0, { el, at, r: a, fy: f < 0, rad: rg * 0.5 * s, v: 2.8, d: DEPTH_TOP + 7, add: 1, phu: true });
  addFx({
    l: 0.24,
    draw() {
      const k = this.t / 0.24;
      const x = p.x + Math.cos(a) * rg * 0.48;
      const y = p.y - BODY_Y + Math.sin(a) * rg * 0.48;
      stripAt('sl', el, x, y, this.t + 0.02, 20, {
        r: a + f * (k - 0.5) * 0.5,
        fy: f < 0,
        s,
        d: DEPTH_TOP + 6,
        a: 0.95,
      });
      gfx.light(x, y, rg * 1.6, c, 1.1 * (1 - k));
    },
  });
};

export const clawFx = (a: number, f: number, c: string, p: Point = game.p, o = 20) => {
  let didHat = false;
  addFx({
    l: 0.22,
    draw() {
      const k = this.t / 0.22;
      const x = p.x + Math.cos(a) * o;
      const y = p.y - BODY_Y + Math.sin(a) * o;
      if (net.bat()) {
        if (!didHat) {
          didHat = true;
          net.hat({ x, y, el: c, soLuong: 7, tocDo: 100, co: 3, doi: 0.24, goc: a, xoe: 0.6 });
        }
        const q = a + (Math.PI / 2) * f;
        for (let i = -1; i <= 1; i++) {
          const sx = x + Math.cos(a) * i * 6 - Math.cos(q) * 14;
          const sy = y + Math.sin(a) * i * 6 - Math.sin(q) * 14;
          net.tia(sx, sy, 32 * Math.min(1, k * 2.4), 7, q, k, { el: c, day: i === 0 ? 1.05 : 0.8 });
        }
        gfx.light(x, y, 40, c, 0.9 * (1 - k));
        return;
      }
      const q = a + (Math.PI / 2) * f;
      for (let i = -1; i < 2; i++) {
        const X = x + Math.cos(a) * i * 6;
        const Y = y + Math.sin(a) * i * 6;
        const u = Math.min(1, k * 2.2);
        const cx = (q0) => Math.cos(a) * (5 - (q0 * q0) / 26);
        const n = 7;
        for (let j = 0; j < n; j++) {
          const w0 = -12 + (24 * u * j) / n;
          const w1 = -12 + (24 * u * (j + 1)) / n;
          gfx.line(
            1,
            j > n / 2 ? '#ffffff' : c,
            X + Math.cos(q) * w0 + cx(w0),
            Y + Math.sin(q) * w0 + Math.sin(a) * (5 - (w0 * w0) / 26),
            X + Math.cos(q) * w1 + cx(w1),
            Y + Math.sin(q) * w1 + Math.sin(a) * (5 - (w1 * w1) / 26),
            1 + 3 * Math.sin(((j + 1) / n) * Math.PI),
            1 - k * k,
          );
        }
      }
      gfx.light(x, y, 40, c, 0.9 * (1 - k));
    },
  });
};

// hình đòn
export const spinFX = (rg: number, el: ElementId, l = 0.34, s = 1) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    let didHat = false;
    addFx({
      l,
      draw() {
        const k = this.t / l;
        if (!didHat) {
          didHat = true;
          net.hat({ x: p.x, y: p.y - BODY_Y, el, soLuong: 14, tocDo: 120, co: 3.5, doi: 0.36 });
        }
        const rot = k * TAU * 1.15;
        net.chem(p.x, p.y - BODY_Y * 0.7, rg * 1.08 * s, rot, k, { el, cung: 4.9, day: 1.05 });
        net.song(p.x, p.y - 4, rg * 1.05 * s, k, { el, alpha: 0.85 });
        gfx.light(p.x, p.y - 8, rg * 1.6, c, 0.42 * (1 - k));
      },
    });
    return;
  }
  playVfx('chem_xoay', p.x, p.y, {
    el,
    at: p,
    dy: -BODY_Y * 0.6,
    rad: rg * 1.05 * s,
    v: vfxTime('chem_xoay') / (l * 1.6),
    d: DEPTH_TOP + 7,
    add: 1,
  });
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const a0 = (this.t / l) * TAU * 1.15;
      for (let i = 0; i < 4; i++) {
        const a = a0 - i * 0.62;
        drawSprite(`sl/${el}/${i ? 3 : 2}`, p.x + Math.cos(a) * rg * 0.55, p.y - BODY_Y + Math.sin(a) * rg * 0.42, {
          r: a + 0.9,
          s: s * (1 - i * 0.08),
          a: (1 - i * 0.22) * (1 - k * k),
          d: DEPTH_TOP + 6,
        });
      }
      gfx.ring(1, c, p.x, p.y - 6, rg, rg * 0.7, 3 * (1 - k) + 1, 0.7 * (1 - k));
      gfx.light(p.x, p.y - 8, rg * 2, c, 1.2 * (1 - k));
    },
  });
};

export const thrustFX = (a: number, rg: number, el: ElementId, o: any = {}) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  const side = o.side || 0;
  const l = o.l || 0.2;
  const x0 = p.x - Math.sin(a) * side;
  const y0 = heroBodyY() + Math.cos(a) * side;
  if (net.bat()) {
    let didHat = false;
    addFx({
      l,
      draw() {
        const k = this.t / l;
        const w = (o.w || 1) * 18;
        if (!didHat) {
          didHat = true;
          net.hat({
            x: x0 + Math.cos(a) * rg * 0.45,
            y: y0 + Math.sin(a) * rg * 0.45,
            el,
            soLuong: 9,
            tocDo: 150,
            co: 3.4,
            doi: 0.28,
            goc: a,
            xoe: 0.35,
          });
        }
        net.tia(x0 + Math.cos(a) * (4 + k * 14), y0 + Math.sin(a) * (4 + k * 14), rg * (0.9 + 0.25 * k), w, a, k, {
          el,
          day: 1.05,
        });
        gfx.light(x0 + Math.cos(a) * rg * 0.6, y0 + Math.sin(a) * rg * 0.6, rg, c, (1 - k) * (o.sang ?? 1));
      },
    });
    return;
  }
  playVfx('dam', x0 + Math.cos(a) * 6, y0 + Math.sin(a) * 6, {
    el,
    r: a,
    sx: (rg * UNIT) / 60,
    sy: o.w || 1,
    v: vfxTime('dam') / (l * 2),
    d: DEPTH_TOP + 7,
    add: 1,
    phu: true,
  });
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const f = 8 + k * 14;
      drawSprite('th/' + el, x0 + Math.cos(a) * f, y0 + Math.sin(a) * f, {
        r: a,
        sx: ((rg * UNIT) / 96) * (0.8 + 0.3 * k),
        sy: (o.w || 1) * (1 - k * 0.8),
        a: 1 - k * k,
        d: DEPTH_TOP + 6,
      });
      gfx.light(x0 + Math.cos(a) * rg * 0.6, y0 + Math.sin(a) * rg * 0.6, rg, c, (1 - k) * (o.sang ?? 1));
    },
  });
};

export const fistFX = (a: number, el: ElementId, r = 20, s = 0.55, side = 0) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    let didHat = false;
    addFx({
      l: 0.2,
      draw() {
        const k = this.t / 0.2;
        const x = p.x + Math.cos(a) * (r + k * 10) - Math.sin(a) * side;
        const y = heroBodyY() + Math.sin(a) * (r + k * 10) + Math.cos(a) * side;
        if (!didHat) {
          didHat = true;
          net.hat({ x, y, el, soLuong: 8, tocDo: 130, co: 3.2, doi: 0.26, goc: a, xoe: 0.55 });
        }
        net.no(x, y, Math.max(14, r * 1.15 * s), k, { el, manh: 1.15 });
        net.song(x, y, Math.max(16, r * 1.35 * s), k, { el, rot: a, det: 0.55, alpha: 0.85 });
        gfx.light(x, y, 40, c, 1 - k);
      },
    });
    return;
  }
  playVfx('chuong', p.x + Math.cos(a) * r - Math.sin(a) * side, heroBodyY() + Math.sin(a) * r + Math.cos(a) * side, {
    el,
    r: a,
    s: s * 0.9,
    v: 2.4,
    d: DEPTH_TOP + 7,
    add: 1,
    phu: true,
  });
  addFx({
    l: 0.18,
    draw() {
      const k = this.t / 0.18;
      const x = p.x + Math.cos(a) * (r + k * 8) - Math.sin(a) * side;
      const y = heroBodyY() + Math.sin(a) * (r + k * 8) + Math.cos(a) * side;
      stripAt('bu', el, x, y, this.t + 0.07, 18, {
        r: a,
        s,
        d: DEPTH_TOP + 6,
      });
      gfx.glow(x, y, r * 0.8, c, 0.6 * (1 - k));
      gfx.light(x, y, 40, c, 1 - k);
    },
  });
};

export const dustFx = (x: number, y: number, n = 8) => {
  if (net.bat()) {
    net.hat({
      x,
      y: y + 2,
      el: 'bui',
      loai: LoaiHat.BUI_DA,
      soLuong: Math.min(14, Math.max(4, n)),
      tocDo: 75,
      co: 4.2,
      doi: 0.4,
      bayLen: 38,
      trongLuc: 200,
      alpha: 0.6,
    });
    addFx({
      l: 0.36,
      lay: 0,
      draw() {
        net.khoi(x, y + 2, 12 + n * 1.4, this.t / 0.36, { el: 'bui', alpha: 0.45 });
      },
    });
  } else {
    playVfx('bui', x, y + 2, { el: 'bui', s: 0.35 + n * 0.035, v: 1.6, a: 0.65, phu: true });
  }
  addSparks(x, y, '#b8a284', n, 120, {
    up: 50,
    g: 260,
    b: 1,
  });
};
