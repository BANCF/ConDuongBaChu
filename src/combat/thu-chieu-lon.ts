// Chiêu riêng của từng linh thú (T84, docs/113): tám dáng, mỗi dáng một kiểu hình và cách trúng khác nhau.
import { BODY_Y } from '../core/constants';
import { addShield } from '../core/damage';
import { playSound } from '../core/audio';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleDiff, angleTo, dist, rand } from '../core/math';
import { game } from '../core/state';
import { heSoCua } from '../core/than-thu';
import { nhaoToi, quanh, thuDanh, type Theo } from '../core/than-thu-tran';
import { ELEMENTS } from '../data/elements';
import { LINH_LUC, THU_DON, type ThuChieu } from '../data/than-thu';
import type { LinhId } from '../data/thu-cuoi';
import { LoaiHat, UNIT, gfx, net } from '../render/view';
import type { ElementId, Foe } from '../types';
import { burstFx, clawFx, ringFx, spikeFx } from './fx';
import { MIENG, hinhCau } from './thu-chieu';

type Ra = (s: Theo, e: Foe, id: LinhId) => void;

/** Vòng trận hiện dưới chân rồi tan, có hạt bay lên */
function tranHien(at: { x: number; y: number }, r: number, el: ElementId, l = 0.8): void {
  let hat = false;
  addFx({
    l,
    lay: 0,
    draw() {
      const k = this.t / l;
      const a = Math.min(1, this.t * 7) * Math.min(1, (l - this.t) * 4);
      if (net.bat()) {
        net.tran(at.x, at.y, r * (0.7 + 0.3 * Math.min(1, k * 3)), k, { el, alpha: 0.9 * a, rot: k * 0.8 });
        if (!hat) {
          hat = true;
          net.hat({ x: at.x, y: at.y, el, soLuong: 18, tocDo: r * 1.4, co: 3.6, doi: 0.7, bayLen: 80 });
        }
      } else {
        gfx.ring(0, ELEMENTS[el].c, at.x, at.y, r, r * 0.7, 2.5, 0.8 * a);
      }
      gfx.light(at.x, at.y, r * 1.7, ELEMENTS[el].c, 0.9 * a);
    },
  });
}

/** Khiên bọc quanh chủ: hai vòng sóng khép vào người */
function khien(id: LinhId): void {
  const { el, ch } = LINH_LUC[id];
  const p = game.p;
  addShield(p.max * (ch.khien ?? 0) * heSoCua(id), 6);
  tranHien(p, 34, el, 0.9);
  ringFx(p.x, p.y, 44, ELEMENTS[el].c, 0.5, 1);
  addSparks(p.x, p.y - 16, ELEMENTS[el].c, 16, 70, { up: 60 });
  playSound('parry', 0.8, 0.45);
}

/** Vệt vuốt trăng khuyết quanh một điểm */
function vuot(x: number, y: number, r: number, rot: number, el: ElementId, lat: number): void {
  addFx({
    l: 0.3,
    draw() {
      const k = this.t / 0.3;
      if (net.bat()) {
        net.chem(x, y - BODY_Y, r, rot, k, { el, lat, cung: 2.5, day: 1.25 });
      } else {
        gfx.ring(1, ELEMENTS[el].c, x, y - BODY_Y, r * (0.6 + 0.4 * k), r * 0.7 * (0.6 + 0.4 * k), 3 * (1 - k) + 1, 1 - k);
      }
      gfx.light(x, y, r * 2, ELEMENTS[el].c, 1.1 * (1 - k));
    },
  });
}

/** Một đốm lửa rơi xéo xuống điểm (x, y) */
function lua(x: number, y: number, el: ElementId, l: number, xong: () => void): void {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    lay: 0,
    draw() {
      const k = this.t / l;
      if (net.bat()) {
        net.tran(x, y, 20 * (0.6 + 0.4 * k), k, { el, alpha: 0.6 });
      } else {
        gfx.ring(0, c, x, y, 18 * k, 12 * k, 1.5, 0.6);
      }
    },
  });
  addFx({
    l,
    draw() {
      const k = 1 - (this.t / l) ** 1.6;
      const px = x + k * 46;
      const py = y - (k * 230) / UNIT;
      const rot = Math.atan2(230 / UNIT, -46);
      if (net.bat()) {
        net.cau(px, py, 9, rot, { el, duoi: 3.4 });
      } else {
        gfx.glow(px, py, 18, c, 0.7);
      }
      gfx.light(x, y, 50, c, 0.8 * (1 - k));
    },
    end: xong,
  });
}

export const CHIEU_THU: Record<ThuChieu, Ra> = {
  khien: (_s, _e, id) => khien(id),

  chan(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    nhaoToi(s, s.x + (e.x - s.x) * 0.4, s.y + (e.y - s.y) * 0.4, 0.34, 26);
    later(0.34, () => {
      const { x, y } = s;
      tranHien({ x, y }, THU_DON.vong, el, 0.9);
      ringFx(x, y, THU_DON.vong + 14, ELEMENTS[el].c, 0.55, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        later(0.03 * i, () => spikeFx(x + Math.cos(a) * 48, y + Math.sin(a) * 34, el, 0.8, 0.2));
      }
      for (const q of quanh(x, y, THU_DON.vong + 8)) {
        thuDanh(q, ch.co, { a: angleTo({ x, y }, q), knockback: 90, cham: 2.5 });
      }
      shakeScreen(4);
      playSound('explosion', 0.75, 0.45);
      khien(id);
    });
  },

  vo(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    const ben = s.x < e.x ? -1 : 1;
    nhaoToi(s, e.x + ben * (e.r + 10), e.y + 2, 0.26, 30);
    playSound('swing', 0.7, 0.45);
    later(0.26, () => {
      const a = angleTo(s, e);
      clawFx(a, 1, ELEMENTS[el].c, e, 0);
      later(0.07, () => clawFx(a, -1, ELEMENTS[el].c, e, 0));
      vuot(e.x, e.y, 36, a, el, 1);
      burstFx(e.x, e.y - 12, 26, el);
      thuDanh(e, ch.co, { a, knockback: 60, stun: 0.8 });
      shakeScreen(3);
      playSound('hit_heavy', 1.1, 0.45);
    });
  },

  tram(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    nhaoToi(s, e.x + (s.x < e.x ? -1 : 1) * (e.r + 8), e.y + 2, 0.18, 12);
    for (let i = 0; i < ch.so; i++) {
      later(0.18 + i * 0.17, () => {
        const a = angleTo(s, e) + rand(-0.35, 0.35);
        vuot(e.x, e.y, 46 + i * 9, a, el, i % 2 ? -1 : 1);
        clawFx(a, i % 2 ? -1 : 1, '#fff2c8', e, 0);
        for (const q of quanh(e.x, e.y, 42 + i * 8)) {
          thuDanh(q, ch.co, { a: angleTo(s, q), knockback: 24 });
        }
        if (i == ch.so - 1) {
          ringFx(e.x, e.y, 64, ELEMENTS[el].c, 0.4, 0);
          shakeScreen(3);
        }
        playSound('slash', 1 + i * 0.1, 0.42);
      });
    }
  },

  nhao(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    for (let i = 0; i < ch.so; i++) {
      later(i * 0.34, () => {
        if (e.dead) {
          return;
        }
        const ben = i % 2 ? 1 : -1;
        nhaoToi(s, e.x + ben * (e.r + 14), e.y + 2, 0.3, 44);
        later(0.24, () => {
          const a = angleTo(s, e);
          addFx({
            l: 0.26,
            draw() {
              const k = this.t / 0.26;
              const x0 = e.x - ben * 46;
              const y0 = e.y - BODY_Y - 34;
              if (net.bat()) {
                net.doanTia(x0, y0, e.x + ben * 14, e.y - BODY_Y + 8, 8, { el, age: k, alpha: 1 - k * 0.6 });
              } else {
                gfx.line(1, ELEMENTS[el].c, x0, y0, e.x + ben * 14, e.y - BODY_Y + 8, 4 * (1 - k), 1 - k);
              }
            },
          });
          burstFx(e.x, e.y - BODY_Y, 18, el);
          thuDanh(e, ch.co, { a });
          playSound('swing', 1.3 + i * 0.1, 0.4);
        });
      });
    }
  },

  cau(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    const ds = [e, ...quanh(e.x, e.y, 80).filter((q) => q !== e)];
    playSound('magic_cast', 1.2, 0.4);
    for (let i = 0; i < ch.so; i++) {
      later(i * 0.13, () => {
        const q = ds[i % ds.length];
        hinhCau(s, q, el, 0.42, i - 1 || 0.3, 10);
        later(0.42, () => {
          thuDanh(q, ch.co, { cham: 1.8 });
          playSound('freeze', 1.3, 0.25);
        });
      });
    }
  },

  tho(s, e, id) {
    const { el, ch } = LINH_LUC[id];
    const a = angleTo(s, e);
    const c = ELEMENTS[el].c;
    const dai = Math.max(120, dist(s, e) + 46);
    const l = ch.so * 0.14 + 0.2;
    const mx = s.x + Math.cos(a) * 12;
    const my = s.y - MIENG + Math.sin(a) * 6;
    let luc = 0;
    playSound('boss_roar', 1.7, 0.3);
    addFx({
      l,
      draw() {
        const k = this.t / l;
        const vao = Math.min(1, this.t * 6);
        const ra = Math.min(1, (l - this.t) * 5);
        const tam = dai * vao;
        if (net.bat()) {
          // lõi sáng mảnh, ngoài là các luồng lửa nối nhau cuộn từ miệng ra, càng xa càng to
          net.tia(mx, my, tam, 13 * ra, a, 0.3, { el, day: 0.8, alpha: 0.8 * ra });
          for (let i = 0; i < 8; i++) {
            const u = (this.t * 1.9 + i / 8) % 1;
            const g = a + Math.sin(this.t * 13 + i * 2.1) * 0.09;
            const xa = tam * u;
            net.cau(mx + Math.cos(g) * xa, my + Math.sin(g) * xa, (4 + 7 * u) * ra, g, {
              el,
              duoi: 2.8,
              alpha: ra * Math.min(1, (1 - u) * 4),
              seed: i / 8,
            });
          }
          net.khoi(mx + Math.cos(a) * tam, my + Math.sin(a) * tam + 6, 26 * ra, k, { el, alpha: 0.3 * ra });
          if (this.t > luc) {
            luc = this.t + 0.05;
            net.hat({ x: mx, y: my, el, soLuong: 7, tocDo: 330, co: 4.2, doi: 0.4, goc: a, xoe: 0.28, loai: LoaiHat.DOM });
          }
        } else {
          gfx.line(1, c, mx, my, mx + Math.cos(a) * tam, my + Math.sin(a) * tam, 12 * ra, 0.8);
          gfx.glow(mx + Math.cos(a) * tam, my + Math.sin(a) * tam, 24, c, 0.6 * ra);
        }
        gfx.light(mx + Math.cos(a) * tam * 0.6, my + Math.sin(a) * tam * 0.6, 110, c, 1.1 * ra * (1 - k * 0.3));
      },
    });
    for (let i = 0; i < ch.so; i++) {
      later(0.12 + i * 0.14, () => {
        for (const q of quanh(s.x, s.y, dai)) {
          if (angleDiff(angleTo(s, q), a) < 0.3 + Math.atan2(q.r, Math.max(10, dist(s, q)))) {
            thuDanh(q, ch.co, { a, knockback: 12 });
          }
        }
      });
    }
  },

  mua(_s, e, id) {
    const { el, ch } = LINH_LUC[id];
    const { x, y } = e;
    playSound('fireball', 0.9, 0.45);
    for (let i = 0; i < ch.so; i++) {
      later(i * 0.11, () => {
        // ba đốm bám con đang đánh, còn lại rải quanh chỗ nó đứng lúc ra chiêu
        const bam = i % 2 == 0 && !e.dead;
        const X = (bam ? e.x : x) + rand(-1, 1) * (bam ? 8 : 48);
        const Y = (bam ? e.y : y) + rand(-1, 1) * (bam ? 6 : 34);
        lua(X, Y, el, 0.42, () => {
          burstFx(X, Y - 6, 22, el);
          ringFx(X, Y, 28, ELEMENTS[el].c, 0.3, 0);
          for (const q of quanh(X, Y, 24)) {
            thuDanh(q, ch.co, { chay: 2.5 });
          }
          playSound('magic_hit', rand(0.9, 1.2), 0.25);
        });
      });
    }
  },
};
