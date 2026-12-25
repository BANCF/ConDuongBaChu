// Động tác từng nhịp của chuỗi đòn. Số liệu nằm ở data/combos.ts.
import type { ElementId, Shot } from '../types';
import { elementVerb } from './element-verbs';
import { boomFx, burstFx, clawFx, dustFx, fistFX, ringFx, slashFx, spinFX, thrustFX } from './fx';
import { heroBodyY, hitArc, hitLine, lunge, onHitFeel, roomAhead } from './hits';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea } from '../core/damage';
import { addFx, addShot, later } from '../core/effects';
import { nearestFoe, pickTarget } from '../core/foes';
import { clamp } from '../core/math';
import { build, game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { KHIEN_KINH } from '../data/weapons';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';

export const COMBO_MOVES = {
  tay: [
    function (a, el, c, co) {
      barePunch(a, co, 4);
      playSound('swing', 1.5, 0.3);
    },
    function (a, el, c, co) {
      barePunch(a, co, -4);
      playSound('swing', 1.6, 0.3);
    },
    // cú thứ ba sáng màu linh căn đầu tiên và khác nhau theo đại đạo đầu tiên
    function (a, el, c, co) {
      const way = build.path[0];
      lunge(a, 90);
      later(0.07, () => {
        const p = game.p;
        const o = {
          knockback: way == 'the' ? 150 : 50,
          stop: 0.045,
          quake: 2,
          noReact: 1,
          st: 0,
        };
        const h = way == 'linh' ? hitLine(a, 66, 10, co, el, o) : hitArc(a, 26, 1.7, co, el, o);
        fistFX(a, el, 22, 0.7);
        if (way == 'linh') {
          for (const i of [0, 1, 2]) {
            later(i * 0.04, () =>
              ringFx(p.x + Math.cos(a) * (28 + i * 17), heroBodyY() + Math.sin(a) * (28 + i * 17), 8 + i * 3, c, 0.2),
            );
          }
        } else if (way == 'the' && h.length) {
          addShield(p.max * 0.05, 3);
          ringFx(p.x, p.y, 20, c, 0.3, 0);
        } else if (way == 'hon') {
          for (const e of h) {
            e.slow = Math.max(e.slow, 1);
          }
        }
      });
      playSound('swing', 0.9, 0.4);
    },
  ],
  kiem: [
    function (a, el, c, co) {
      lunge(a, 50);
      later(0.05, () => {
        hitArc(a, 34, 1.9, co, el, {
          knockback: 25,
          stop: 0.03,
        });
        slashFx(a, 34, 1, el, 1.1);
      });
      playSound('slash', 1, 0.4);
    },
    function (a, el, c, co) {
      lunge(a, 50);
      later(0.05, () => {
        hitArc(a, 34, 1.9, co, el, {
          knockback: 25,
          stop: 0.03,
        });
        slashFx(a, 34, -1, el, 1.1);
      });
      playSound('slash', 1.15, 0.4);
    },
    function (a, el, c, co) {
      lunge(a, 110);
      later(0.06, () => {
        hitLine(a, 48, 8, co, el, {
          knockback: 40,
          stop: 0.03,
        });
        thrustFX(a, 48, el, {
          w: 0.8,
        });
      });
      playSound('swing', 1.3, 0.4);
    },
    function (a, el, c, co) {
      later(0.08, () => {
        const h = hitArc(a, 40, 9, co, el, {
          knockback: 90,
          stop: 0.09,
          quake: 4,
        });
        spinFX(42, el, 0.36, 1.05);
        addShot({
          x: game.p.x + Math.cos(a) * 18,
          y: heroBodyY() + Math.sin(a) * 18,
          a,
          v: 260,
          l: 0.55,
          co: 0.36,
          el,
          k: 'wave',
          pierce: 4,
          r: 13,
          c,
        });
        elementVerb(
          el,
          {
            t: 'arc',
            x: game.p.x,
            y: game.p.y,
            a,
            r: 38,
            arc: 2.6,
            w: 'kiem',
          },
          h,
        );
      });
      playSound('slash', 0.8, 0.55);
    },
  ],
  dao: [
    function (a, el, c, co) {
      lunge(a, 60);
      later(0.12, () => {
        hitArc(a, 40, 2, co, el, {
          knockback: 80,
          stop: 0.055,
          quake: 3,
        });
        slashFx(a, 40, 1, el, 1.45);
      });
      playSound('chop', 0.95, 0.45);
    },
    function (a, el, c, co) {
      lunge(a, 60);
      later(0.12, () => {
        hitArc(a, 44, 3.6, co, el, {
          knockback: 110,
          stop: 0.06,
          quake: 4,
        });
        slashFx(a, 42, -1, el, 1.7);
      });
      playSound('chop', 0.8, 0.5);
    },
    function (a, el, c, co) {
      lunge(a, 190);
      game.p.invulnT = Math.max(game.p.invulnT, 0.12);
      playSound('swing', 0.7, 0.5);
      later(0.3, () => {
        const p = game.p;
        const x = p.x + Math.cos(a) * 26;
        const y = p.y + Math.sin(a) * 26;
        const h = hitArc(a, 52, 2, co, el, {
          knockback: 150,
          stop: 0.12,
          quake: 9,
          stun: 0.35,
        });
        slashFx(a, 46, 1, el, 1.9);
        ringFx(x, y, 40, c, 0.4, 0);
        dustFx(x, y, 16);
        playSound('explosion', 0.85, 0.5);
        addFx({
          lay: 0,
          l: 1.4,
          draw() {
            const k = clamp(1.4 - this.t, 0, 1) * 0.7;
            for (let i = 0; i < 6; i++) {
              const q = a + (i - 2.5) * 0.32;
              const L = 20 + (i % 3) * 12;
              gfx.line(0, '#140f1e', x, y, x + Math.cos(q) * L, y + Math.sin(q) * L * 0.8, 3, k);
            }
          },
        });
        elementVerb(
          el,
          {
            t: 'fan',
            x: p.x,
            y: p.y,
            a,
            r: 74,
            w: 'dao',
          },
          h,
        );
      });
    },
  ],
  thuong: [
    function (a, el, c, co) {
      lunge(a, 40);
      later(0.05, () => {
        hitLine(a, 56, 8, co, el, {
          knockback: 35,
          tip: 1,
          stop: 0.03,
        });
        thrustFX(a, 60, el);
      });
      playSound('swing', 1.15, 0.4);
    },
    function (a, el, c, co) {
      for (const i of [0, 1]) {
        later(0.04 + i * 0.13, () => {
          hitLine(a, 56, 8, co, el, {
            knockback: 20,
            tip: 1,
            stop: 0.025,
          });
          thrustFX(a, 60, el, {
            side: i ? 5 : -5,
            w: 0.75,
            l: 0.16,
          });
          lunge(a, 30);
          playSound('swing', 1.3 + i * 0.15, 0.35);
        });
      }
    },
    function (a, el, c, co) {
      lunge(a, 40);
      later(0.1, () => {
        hitArc(a, 48, 2.9, co, el, {
          knockback: 130,
          stop: 0.045,
          quake: 3,
        });
        const p = game.p;
        addFx({
          l: 0.26,
          draw() {
            const k = this.t / 0.26;
            const q = a - 1.35 + k * 2.9;
            for (let i = 0; i < 5; i++) {
              const z = q - i * 0.24;
              drawSprite('th/' + el, p.x + Math.cos(z) * 6, heroBodyY() + Math.sin(z) * 6, {
                r: z,
                sx: 0.78,
                sy: 0.75 - i * 0.12,
                a: (1 - i * 0.19) * (1 - k * k),
                d: DEPTH_TOP + 6 - i,
              });
            }
            gfx.light(p.x + Math.cos(q) * 34, heroBodyY() + Math.sin(q) * 34, 60, c, 1.1 * (1 - k));
          },
        });
        slashFx(a, 44, 1, el, 1.6);
      });
      playSound('slash', 0.75, 0.5);
    },
    function (a, el, c, co) {
      later(0.14, () => {
        const p = game.p;
        p.dash = {
          t: 0.1,
          a,
          v: roomAhead(a, 30) * 10,
        };
        p.invulnT = Math.max(p.invulnT, 0.12);
        const h = hitLine(a, 82, 11, co, el, {
          knockback: 150,
          tip: 1,
          stop: 0.1,
          quake: 5,
          stun: 0.25,
        });
        thrustFX(a, 92, el, {
          w: 1.7,
          l: 0.3,
        });
        burstFx(p.x + Math.cos(a) * 74, heroBodyY() + Math.sin(a) * 74, 20, el);
        playSound('swing', 0.75, 0.6);
        playSound('punch', 0.7, h.length ? 0.5 : 0);
        elementVerb(
          el,
          {
            t: 'line',
            x: p.x,
            y: p.y,
            a,
            r: 104,
            w: 'thuong',
          },
          h,
        );
      });
    },
  ],
  quyen: [
    function (a, el, c, co) {
      lunge(a, 40);
      hitArc(a, 26, 1.5, co, el, {
        knockback: 15,
        stop: 0.02,
      });
      fistFX(a, el, 18, 0.45, 4);
      playSound('swing', 1.5, 0.3);
    },
    function (a, el, c, co) {
      lunge(a, 40);
      hitArc(a, 26, 1.5, co, el, {
        knockback: 15,
        stop: 0.02,
      });
      fistFX(a, el, 18, 0.45, -4);
      playSound('swing', 1.6, 0.3);
    },
    function (a, el, c, co) {
      lunge(a, 40);
      hitArc(a, 28, 1.7, co, el, {
        knockback: 20,
        stop: 0.035,
      });
      clawFx(a, 1, c, game.p, 18);
      fistFX(a, el, 20, 0.55);
      playSound('swing', 1.2, 0.35);
    },
    function (a, el, c, co) {
      lunge(a, 150);
      later(0.07, () => {
        hitArc(a, 30, 1.7, co, el, {
          knockback: 60,
          stop: 0.045,
          quake: 2,
        });
        fistFX(a, el, 22, 0.7);
        dustFx(game.p.x, game.p.y, 4);
      });
      playSound('swing', 0.9, 0.4);
    },
    function (a, el, c, co) {
      later(0.13, () => {
        const p = game.p;
        const h = hitLine(a, 46, 16, co, el, {
          knockback: 170,
          stop: 0.09,
          quake: 6,
        });
        const x = p.x + Math.cos(a) * 32;
        const y = p.y + Math.sin(a) * 32;
        for (let i = 0; i < 3; i++) {
          later(i * 0.04, () => {
            const X = p.x + Math.cos(a) * (18 + i * 13);
            const Y = p.y + Math.sin(a) * (18 + i * 13);
            ringFx(X, Y - BODY_Y + 2, 10 + i * 5, c, 0.24);
          });
        }
        fistFX(a, el, 30, 1);
        if (h.length) {
          addShield(p.max * KHIEN_KINH.phan, 3);
        }
        playSound('hit_heavy', 1.1, 0.4);
        elementVerb(
          el,
          {
            t: 'pt',
            x,
            y,
            a,
            w: 'quyen',
          },
          h,
        );
      });
    },
  ],
  cung: [
    function (a, el, c, co) {
      looseArrow(a, el, co);
    },
    function (a, el, c, co) {
      looseArrow(a, el, co);
      lunge(a + Math.PI, 20);
    },
    function (a, el, c, co) {
      later(0.12, () => {
        for (const i of [-1, 0, 1]) {
          looseArrow(a + i * 0.17, el, co, {
            fin: el,
          });
        }
        lunge(a + Math.PI, 70);
        game.links = [];
        burstFx(game.p.x + Math.cos(a) * 22, heroBodyY() + Math.sin(a) * 20, 12, el);
      });
    },
  ],
  truong: [
    function (a, el, c, co) {
      if (foeTooClose()) {
        return staffSweep(a, el, c, co, 1);
      }
      later(0.1, () => spiritOrb(a, el, co));
    },
    function (a, el, c, co) {
      if (foeTooClose()) {
        return staffSweep(a, el, c, co * 1.7, -1);
      }
      later(0.1, () => {
        spiritOrb(a - 0.75, el, co);
        spiritOrb(a + 0.75, el, co);
      });
    },
    function (a, el, c, co) {
      const T = pickTarget();
      later(0.24, () => {
        const x = T.x;
        const y = T.y;
        const h = game.foes.filter((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 34 + e.r);
        hitArea(x, y, 34, co, el, {
          st: 1,
          knockback: 60,
          stun: 0.2,
        });
        onHitFeel(h, {
          stop: 0.06,
          quake: 5,
        });
        boomFx(x, y, 34, el);
        ringFx(game.p.x, game.p.y, 22, c, 0.3, 0);
        addFx({
          lay: 0,
          l: 0.7,
          draw() {
            drawSprite('ci/2', x, y, {
              s: 1.1,
              a: 0.9 * (1 - this.t / 0.7),
              d: 14,
            });
          },
        });
        playSound('explosion', 1.2, 0.4);
        elementVerb(
          el,
          {
            t: 'ring',
            x,
            y,
            a,
            r: 32,
            w: 'truong',
          },
          h,
        );
      });
      playSound('magic_cast', 0.8, 0.4);
    },
  ],
};

/** Cú đấm thường của tay không: không mang linh căn */
const barePunch = (a: number, co: number, side: number) => {
  const p = game.p;
  lunge(a, 40);
  hitArc(a, 26, 1.5, co, null, {
    knockback: 20,
    stop: 0.02,
  });
  ringFx(p.x + Math.cos(a) * 20 - Math.sin(a) * side, heroBodyY() + Math.sin(a) * 20 + Math.cos(a) * side, 7, '#f3ead8', 0.14);
};

export const looseArrow = (a: number, el: ElementId, co: number, o: Partial<Shot> = {}) => {
  const p = game.p;
  addShot({
    x: p.x + Math.cos(a) * 20,
    y: heroBodyY() + Math.sin(a) * 18,
    a,
    v: 350,
    l: 0.75,
    co,
    el,
    k: 'arrow',
    pierce: 1,
    c: ELEMENTS[el].c,
    r: 5,
    st: 1,
    sweet: 0.22,
    ...o,
  });
  playSound('arrow_shoot', 1, 0.35);
};

export const spiritOrb = (a: number, el: ElementId, co: number) => {
  const p = game.p;
  addShot({
    x: p.x + Math.cos(a) * 20,
    y: heroBodyY() + Math.sin(a) * 18,
    a,
    v: 175,
    l: 1.3,
    co,
    el,
    k: 'orb',
    home: 5,
    boom: 20,
    c: ELEMENTS[el].c,
    r: 8,
  });
  burstFx(p.x + Math.cos(a) * 20, heroBodyY() + Math.sin(a) * 18, 8, el);
  playSound('magic_cast', 1, 0.35);
};

export const foeTooClose = () => {
  const t = nearestFoe(game.p, 26);
  return !!t;
};

export const staffSweep = (a: number, el: ElementId, c: string, co: number, f: number) => {
  game.p.swing.fr = f > 0 ? [14, 15, 16, 17] : [17, 16, 15, 14];
  later(0.08, () => {
    hitArc(a, 36, 2.7, co, el, {
      knockback: 120,
      stop: 0.04,
    });
    slashFx(a, 36, f, el, 1.25);
  });
  playSound('swing', 0.95, 0.4);
};
