// Đòn sau lướt né, mang linh căn thứ ba.
import { looseArrow } from './combos';
import { elementVerb } from './element-verbs';
import { boomFx, dustFx, slashFx, spinFX, thrustFX } from './fx';
import { hitArc, hitLine, lunge } from './hits';
import { playSound } from '../core/audio';
import { hitArea } from '../core/damage';
import { addFx, later } from '../core/effects';
import { game } from '../core/state';
import { drawSprite, gfx } from '../render/view';

export const DASH_ATTACK = {
  kiem(a, el, c) {
    lunge(a, 260);
    game.p.invulnT = Math.max(game.p.invulnT, 0.15);
    later(0.04, () => {
      const h = hitLine(a, 62, 14, 0.95, el, {
        knockback: 20,
        stop: 0.06,
      });
      slashFx(a, 40, 1, el, 1.4);
      thrustFX(a, 70, el, {
        w: 1.2,
      });
      if (h.length) {
        elementVerb(
          el,
          {
            t: 'arc',
            x: game.p.x,
            y: game.p.y,
            a,
            r: 34,
            arc: 1.8,
            w: 'kiem',
            sm: 1,
          },
          h,
        );
      }
    });
    playSound('slash', 1.3, 0.5);
  },
  dao(a, el, c) {
    lunge(a, 140);
    later(0.08, () => {
      const h = hitArc(a, 46, 3, 1.25, el, {
        knockback: 220,
        stop: 0.08,
        quake: 5,
      });
      slashFx(a, 44, -1, el, 1.8);
      if (h.length) {
        elementVerb(
          el,
          {
            t: 'fan',
            x: game.p.x,
            y: game.p.y,
            a,
            r: 52,
            w: 'dao',
            sm: 1,
          },
          h,
        );
      }
    });
    playSound('chop', 0.75, 0.55);
  },
  thuong(a, el, c) {
    lunge(a, 300);
    game.p.invulnT = Math.max(game.p.invulnT, 0.15);
    later(0.03, () => {
      const h = hitLine(a, 72, 11, 1.1, el, {
        knockback: 110,
        tip: 1,
        stop: 0.06,
      });
      thrustFX(a, 84, el, {
        w: 1.4,
        l: 0.24,
      });
      if (h.length) {
        elementVerb(
          el,
          {
            t: 'line',
            x: game.p.x,
            y: game.p.y,
            a,
            r: 78,
            w: 'thuong',
            sm: 1,
          },
          h,
        );
      }
    });
    playSound('swing', 0.95, 0.55);
  },
  quyen(a, el, c) {
    lunge(a, 200);
    later(0.05, () => {
      const h = hitArc(a, 34, 9, 0.8, el, {
        knockback: 40,
        stun: 0.4,
        stop: 0.05,
      });
      spinFX(32, el, 0.26, 0.7);
      dustFx(game.p.x, game.p.y, 10);
      if (h.length) {
        elementVerb(
          el,
          {
            t: 'pt',
            x: h[0].x,
            y: h[0].y,
            a,
            w: 'quyen',
            sm: 1,
          },
          h,
        );
      }
    });
    playSound('swing', 0.8, 0.5);
  },
  cung(a, el, c) {
    lunge(a + Math.PI, 260);
    for (const i of [-1, 0, 1]) {
      later(0.04 + Math.abs(i) * 0.04, () =>
        looseArrow(
          a + i * 0.1,
          el,
          0.32,
          i
            ? {}
            : {
                fin: el,
              },
        ),
      );
    }
  },
  truong(a, el, c) {
    const q = game.p.from || game.p;
    const x = q.x;
    const y = q.y;
    playSound('portal', 1.5, 0.3);
    addFx({
      lay: 0,
      l: 0.5,
      draw() {
        const k = this.t / 0.5;
        drawSprite('ci/' + (k < 0.3 ? 1 : 2), x, y, {
          s: 0.9,
          a: 0.9,
          d: 14,
        });
        gfx.light(x, y, 60, c, k);
      },
      end() {
        const h = game.foes.filter((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 34 + e.r);
        hitArea(x, y, 34, 1, el, {
          st: 1,
          knockback: 80,
          stun: 0.25,
        });
        boomFx(x, y, 34, el);
        playSound('explosion', 1.1, 0.4);
        elementVerb(
          el,
          {
            t: 'ring',
            x,
            y,
            a,
            r: 30,
            w: 'truong',
            sm: 1,
          },
          h,
        );
      },
    });
  },
};
