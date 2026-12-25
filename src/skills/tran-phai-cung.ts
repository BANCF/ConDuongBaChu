// Vũ kỹ trấn phái cho cung (T47, docs/52): Bách Hoa, Thiên Cơ, Thất Sát.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, pillarFx, ringFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, OAnh, drawSprite, gfx, net as hdNet } from '../render/view';
import { AS_SKILL, foesIn } from './shared';
import { cung, env, net, type XY } from './tran-phai-chung';

export const TRAN_PHAI_CUNG: Record<string, SkillCast> = {
  // ===== CUNG =====
  // Bách Hoa Tông: mũi tên bung thành bão hoa, mỗi cánh hoa là một lưỡi dao nhỏ
  cung_bh(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const { x, y } = T;
    const L = 1.95;
    const R = 66;
    let m = 0;
    p.swing = { t: 0, d: 0.4, a, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 1, 0.5);
    addFx({
      l: L,
      up() {
        if (this.t > 0.22 + m * 0.15 && m < 9) {
          m++;
          for (const e of foesIn(x, y, R + 6)) {
            hitFoe(e, 0.36 + 0.015 * n, el, { sk: 1, a: angleTo({ x, y }, e) + 1.7, knockback: 8 });
            e.slow = Math.max(e.slow, 0.5);
            addSparks(e.x, e.y - BODY_Y, '#ffb0d0', 2, 60);
          }
          if (m % 3 == 1) {
            playSound('slash', 1.5 + m * 0.03, 0.2);
          }
        }
      },
      draw() {
        const k = env(this.t, L, 5, 4);
        gfx.ell(0, c, x, y, R * k, R * 0.68 * k, 0.14 * k);
        gfx.ring(0, '#ffd6e6', x, y, R * k, R * 0.68 * k, 1.8, 0.6 * k);
        if (hdNet.bat()) {
          hdNet.tran(x, y, R * k, this.t / L, { el: 'hong', el2: el, alpha: 0.72 * k });
          hdNet.anh(OAnh.LOC_LA, x, y - 24, R * 0.92, (this.t * 0.8) % 1, { el: 'hong', alpha: 0.65 * k, nhuom: 0.45 });
        }
        // ba tầng gió xoáy, tầng trên hẹp hơn
        for (let j = 0; j < 3; j++) {
          const r = R * (1 - j * 0.17);
          const z = this.t * (5 + j) + j * 2;
          net(1, j % 2 ? '#ffffff' : c, cung(x, y - j * 22, r, z, z + 2.4, 9), 4, 0.5 * k);
          net(1, '#ffffff', cung(x, y - j * 22, r, z + Math.PI, z + Math.PI + 1.8, 8), 2.4, 0.5 * k);
        }
        for (let i = 0; i < 34; i++) {
          const u = (i * 0.618 + this.t * 0.55) % 1;
          const r = R * (0.25 + 0.75 * Math.sqrt(((i * 37) % 34) / 34)) * (1 - u * 0.25);
          const z = i * 2.4 + this.t * (4.6 - r * 0.022);
          drawSprite(
            'nt/canh_dao_to/' + (Math.floor(this.t * 8 + i) % 2),
            x + Math.cos(z) * r,
            y - 6 - u * 62 + Math.sin(z) * r * 0.66,
            {
              r: z * 1.7,
              s: 0.95 + (i % 3) * 0.28,
              a: Math.min(1, (1 - u) * 3) * k,
              d: DEPTH_TOP + (Math.sin(z) > 0 ? 9 : 4),
            },
          );
        }
        gfx.light(x, y - 20, 120, '#ffc0dc', 0.7 * k);
      },
    });
    later(1.55, () => {
      // cả trận hoa kết thành một đóa lớn rồi nở bung
      addFx({
        l: 0.75,
        draw() {
          const u = 1 - (1 - clamp(this.t / 0.22, 0, 1)) ** 2;
          const k = clamp((0.75 - this.t) * 3.4, 0, 1);
          drawSprite('nt/sen', x, y - 4, { s: 0.5 + 2.1 * u, a: k, d: GROUND_D + 4 });
          drawSprite('nt/sen', x, y - 12, { s: 0.3 + 1.2 * u, r: 0.4, a: 0.9 * k, d: DEPTH_TOP + 6 });
          for (let i = 0; i < 12; i++) {
            const z = (i * TAU) / 12;
            const r = 18 + u * 70;
            drawSprite('nt/canh_dao_to/' + (i % 2), x + Math.cos(z) * r, y - 14 + Math.sin(z) * r * 0.68, {
              r: z,
              s: 1.5,
              a: k,
              d: DEPTH_TOP + 8,
            });
          }
          gfx.light(x, y, 150, '#ffc0dc', 1.1 * k);
        },
      });
      boomFx(x, y, 50, el);
      hitArea(x, y, 62, 2.15 + 0.14 * n, el, { sk: 1, stun: 0.45 });
      elementVerb(el, { t: 'ring', x, y, a, r: 42, w: 'cung' }, foesIn(x, y, 60));
      const e = nearestFoe({ x, y }, 90);
      if (e) {
        addSeal('cung', e.x, e.y, { e });
      }
      shakeScreen(8);
      playSound('explosion', 1.25, 0.5);
    });
  },

  // Thiên Cơ Điện: tám ngôi sao đóng cọc quanh bầy quái, lưới sao thít dần vào giữa
  cung_tc(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const { x, y } = T;
    const R = 78;
    const DONG = 0.5;
    const THIT = 1.35;
    const L = 1.95;
    p.swing = { t: 0, d: 0.45, a: -Math.PI / 2, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.9, 0.5);
    let m = 0;
    addFx({
      l: L,
      up(dt: number) {
        if (this.t < DONG) {
          return;
        }
        const r = R * (1 - 0.55 * clamp((this.t - DONG) / (THIT - DONG), 0, 1));
        for (const e of foesIn(x, y, R + 14)) {
          e.slow = Math.max(e.slow, 0.4);
          // chạm lưới thì bị kéo vào trong
          const d = Math.hypot(e.x - x, e.y - y);
          if (d > r && e.k != 'coc' && e.k != 'boss') {
            e.vx -= ((e.x - x) / d) * 900 * dt;
            e.vy -= ((e.y - y) / d) * 900 * dt;
          }
        }
        if (this.t > DONG + m * 0.16 && m < 6) {
          m++;
          for (const e of foesIn(x, y, r + 18)) {
            hitFoe(e, 0.55 + 0.024 * n, el, { sk: 1, stun: 0.1 });
          }
          playSound('magic_hit', 1.2 + m * 0.06, 0.24);
        }
      },
      draw() {
        const k = env(this.t, L, 8, 5);
        const thit = clamp((this.t - DONG) / (THIT - DONG), 0, 1);
        const r = R * (1 - 0.55 * thit);
        const quay = a + thit * 0.7;
        const sao = (i: number, w = r): XY => [
          x + Math.cos(quay + (i * TAU) / 8) * w,
          y + Math.sin(quay + (i * TAU) / 8) * w * 0.68,
        ];
        const co = Math.min(8, this.t / 0.055);
        gfx.ell(0, '#0b1030', x, y, r * 1.02, r * 0.7, 0.35 * k);
        if (hdNet.bat()) {
          hdNet.tran(x, y, r * 1.04, this.t / L, { el, alpha: 0.92 * k });
          hdNet.anh(OAnh.BAT_QUAI, x, y, r * 1.06, this.t / L, { el, det: 0.7, alpha: 0.65 * k, nhuom: 0.45 });
        }
        for (let i = 0; i < 8; i++) {
          if (i > co) {
            break;
          }
          const [X, Y] = sao(i);
          if (this.t > DONG - 0.1) {
            const sang = 0.45 + 0.4 * Math.sin(this.t * 16 + i);
            // lưới đan: viền, và dây chéo nối cách ba cọc
            gfx.line(1, c, ...sao(i), ...sao(i + 1), 2.6, 0.8 * k);
            gfx.line(1, '#ffffff', ...sao(i), ...sao(i + 1), 1, 0.9 * k);
            gfx.line(0, c, ...sao(i), ...sao(i + 3), 1.8, (0.35 + 0.35 * sang) * k);
            gfx.line(0, '#cfe0ff', ...sao(i, r * 0.55), ...sao(i + 1, r * 0.55), 1.3, 0.6 * k);
          }
          const roi = clamp((this.t - i * 0.055) / 0.12, 0, 1);
          gfx.line(1, c, X, Y - 120 * (1 - roi), X, Y, 4 * (1 - roi) + 1, 0.8 * (1 - roi) + 0.15);
          drawSprite('nt/sao', X, Y - 6 - 90 * (1 - roi), { s: 1.9, r: this.t * 3 + i, a: k, d: DEPTH_TOP + 9 });
          gfx.glow(X, Y - 6, 16, c, 0.7 * k);
        }
        gfx.light(x, y, 130, c, 0.6 * k);
      },
    });
    for (let i = 0; i < 8; i++) {
      later(i * 0.055 + 0.1, () => playSound('arrow_hit', 1.1 + i * 0.06, 0.2));
    }
    later(1.6, () => {
      const list = foesIn(x, y, 70);
      pillarFx(x, y, el, 1.7);
      boomFx(x, y, 52, el);
      ringFx(x, y, 82, '#ffffff', 0.42, 0);
      hitArea(x, y, 60, 3 + 0.2 * n, el, { sk: 1, stun: 0.7 });
      elementVerb(
        el,
        { t: 'ring', x, y, a, r: 40, w: 'cung' },
        list.filter((e) => !e.dead),
      );
      const e = nearestFoe({ x, y }, 90);
      if (e) {
        addSeal('cung', e.x, e.y, { e });
      }
      shakeScreen(10);
      game.stop = 0.05;
      playSound('explosion', 1, 0.55);
    });
  },

  // Thất Sát Giáo: bảy mũi nỏ đuổi theo từng con, mũi sau trên cùng một con nặng hơn mũi trước
  cung_ts(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const trung = new Map<Foe, number>();
    playSound('arrow_shoot', 0.7, 0.55);
    for (let i = 0; i < 7; i++) {
      const cuoi = i == 6;
      later(0.05 + i * 0.12, () => {
        p.swing = { t: 0.02, d: 0.11, a, fr: [7] };
        p.attackT = 0.12;
        const list = foesIn(p.x + Math.cos(a) * 100, p.y + Math.sin(a) * 100, 150).sort(
          (q, r) => q.hp / q.max - r.hp / r.max || dist(q, T) - dist(r, T),
        );
        let x = p.x + Math.cos(a) * 14;
        let y = p.y - 14 + Math.sin(a) * 14;
        let z = a + (i % 2 ? 1 : -1) * (0.55 + (i % 3) * 0.25);
        let e: Foe | undefined = list[i % Math.max(1, Math.min(3, list.length))];
        const vet: XY[] = [];
        playSound('arrow_shoot', 1.2 + i * 0.06, 0.32);
        addFx({
          l: 1.1,
          up(dt: number) {
            if (!e || e.dead) {
              e = nearestFoe({ x, y }, 190) ?? undefined;
            }
            if (e) {
              const want = Math.atan2(e.y - BODY_Y - y, e.x - x);
              z += clamp(Math.atan2(Math.sin(want - z), Math.cos(want - z)), -13 * dt, 13 * dt) * (1 + this.t * 3);
            }
            const v = 300 + this.t * 420;
            x += Math.cos(z) * v * dt;
            y += Math.sin(z) * v * dt;
            vet.push([x, y]);
            if (vet.length > 11) {
              vet.shift();
            }
            if (e && Math.hypot(e.x - x, e.y - BODY_Y - y) < e.r + 9) {
              const lan = trung.get(e) ?? 0;
              trung.set(e, lan + 1);
              const yeu = e.hp / e.max < 0.3 ? 1.4 : 1;
              const X = e.x;
              const Y = e.y;
              hitFoe(e, (cuoi ? 2.5 : 1.12 + 0.16 * Math.min(4, lan) + 0.05 * n) * yeu, el, { sk: 1, a: z, stun: 0.08 });
              burstFx(X, Y - BODY_Y, cuoi ? 34 : 17, el, cuoi ? 1.2 : 0.8);
              hitArea(X, Y, 26, 0.3, el, AS_SKILL);
              if (cuoi) {
                boomFx(X, Y, 42, el);
                hitArea(X, Y, 46, 1.1 + 0.08 * n, el, { sk: 1, stun: 0.35 });
                elementVerb(el, { t: 'pt', x: X, y: Y, a: z, w: 'cung', sm: 1 }, foesIn(X, Y, 44));
                const q = nearestFoe({ x: X, y: Y }, 80);
                if (q) {
                  addSeal('cung', q.x, q.y, { e: q });
                }
                shakeScreen(8);
              }
              playSound('arrow_hit', 0.8 + lan * 0.12, 0.4);
              this.t = this.l;
            }
          },
          draw() {
            net(1, '#1a0410', vet, 13, 0.55);
            net(1, c, vet, 8, 0.85);
            net(1, '#ffffff', vet.slice(-6), 2.8, 0.9);
            drawSprite('ar/' + el, x, y, { r: z, s: cuoi ? 2.3 : 1.5, d: DEPTH_TOP + 9 });
            gfx.glow(x, y, cuoi ? 28 : 16, c, 0.7);
            // dấu truy hồn hiện trên con đang bị nhắm
            if (e && !e.dead) {
              const r = e.r + 9 + 3 * Math.sin(this.t * 14);
              for (let j = 0; j < 3; j++) {
                const w = this.t * 4 + (j * TAU) / 3;
                net(1, c, cung(e.x, e.y - 8, r, w, w + 1.2, 5), 3, 0.8);
              }
            }
            gfx.light(x, y, 60, c, 0.7);
          },
        });
      });
    }
  },
};
