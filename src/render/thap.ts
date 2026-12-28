// Vẽ Vấn Tâm Tháp (T43): bia tâm mời chọn, khói quanh bóng, Tâm Ảnh mượn chính hình người chơi, đốm sáng bay trong lòng tháp.
import { BONG_C } from '../combat/bong';
import { reducedMotion } from '../core/env';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { thapRun } from '../core/thap';
import { THAP_NHIP, THAP_SAN } from '../data/van-tam-thap';
import type { Foe, Point, SpriteOptions } from '../types';
import { heroFrame } from './hero-pose';
import { KieuDenLua, net } from './net';
import { DEPTH_TOP, PAD_X, PAD_Y, UNIT, cam, drawSprite, gfx, viewH, viewW } from './view';

type See = (o: Point, m?: number) => boolean;

/** Hình của Tâm Ảnh: quay mặt về phía người, chạy, chém, choáng theo trạng thái */
export function drawMirror(e: Foe, o: SpriteOptions): void {
  const a = Math.atan2(game.p.y - e.y, game.p.x - e.x);
  const r = Math.abs(Math.cos(a)) > 0.4 ? 1 : Math.sin(a) > 0 ? 0 : 2;
  const i =
    e.stun > 0 ? 9 : e.strikeT > 0 ? 7 : e.st == 'win' ? (Math.floor(game.t * 5) % 2 ? 10 : 11) : 1 + (Math.floor(e.ph * 8) % 4);
  const f = heroFrame(game.p, r, i);
  // hai vệt khói bám sau lưng rồi mới tới thân
  for (let k = 2; k > 0; k--) {
    const w = reducedMotion ? 0 : Math.sin(game.t * 5 + k) * 2;
    drawSprite(f, e.x - Math.cos(a) * k * 5 + w, e.y + 2 - Math.sin(a) * k * 4, {
      ...o,
      t: undefined,
      scr: 0,
      lit: 0,
      fill: k > 1 ? '#3a2f66' : '#6a58a8',
      a: (o.a ?? 1) * 0.3,
    });
  }
  drawSprite(f, e.x, e.y + 2, o);
  gfx.glow(e.x, e.y - 14, 26, BONG_C, 0.4);
  gfx.light(e.x, e.y - 14, 90, '#b9a6ff', 0.9);
}

/** Khói tím bốc từ chân bóng */
function smoke(e: Foe, T: number): void {
  // quầng sáng dưới chân để bóng không chìm vào sàn tối
  gfx.ell(0, '#a493ee', e.x, e.y + 1, e.r + 11, (e.r + 11) * 0.55, 0.26);
  gfx.ring(0, '#cdbfff', e.x, e.y + 1, e.r + 11, (e.r + 11) * 0.55, 1.2, 0.5);
  if (reducedMotion) {
    return;
  }
  for (let i = 0; i < 2; i++) {
    const c = (T * 0.9 + i * 0.5 + e.ph * 0.01) % 1;
    drawSprite('cham', e.x + Math.sin(T * 3 + i * 2 + e.r) * (e.r + 2), e.y, {
      z: c * 34,
      s: 0.9 * (1 - c * 0.5),
      a: 0.6 * Math.sin(c * Math.PI),
      t: BONG_C,
      add: 1,
    });
  }
}

function drawBia(see: See, T: number): void {
  const r = thapRun()!;
  r.bia.forEach((b, i) => {
    if (!see(b, 90)) {
      return;
    }
    const tren = r.tren == i;
    const nhip = reducedMotion ? 0.8 : 0.7 + 0.3 * Math.sin(T * 3 + i);
    const R = THAP_NHIP.xa - 6;
    const standK = tren ? clamp(r.dung / THAP_NHIP.dung, 0, 1) : 0;
    if (net.bat()) {
      net.tran(b.x, b.y, R, 0.42, {
        el: b.c,
        el2: tren ? '#ffffff' : undefined,
        alpha: tren ? 0.92 : 0.68 * nhip,
        kieu: tren ? 1.4 : 0.58,
        det: 0.68,
      });
      net.denLua(
        KieuDenLua.MAN_CONG,
        b.x,
        b.y - 24,
        0,
        R * 0.9,
        28 + standK * 22,
        i,
        tren ? 1.15 : 0.72 * nhip,
        tren ? 1.2 : 0.5,
        b.c,
        tren ? 0.76 : 0.52,
      );
    } else {
      gfx.ell(0, b.c, b.x, b.y, R, R * THAP_SAN.dep, tren ? 0.26 : 0.1);
      gfx.ring(0, b.c, b.x, b.y, R, R * THAP_SAN.dep, 2, tren ? 1 : 0.7 * nhip);
      if (tren) {
        gfx.ell(0, '#ffffff', b.x, b.y, R * standK, R * THAP_SAN.dep * standK, 0.35);
      }
      gfx.glow(b.x, b.y - 34, 26, b.c, 0.4 * nhip);
    }
    drawSprite('p/bia_tam', b.x, b.y - 8, { lit: 1 });
    gfx.light(b.x, b.y - 24, 80, b.c, 1.3);
    // hình của phúc lơ lửng trên đầu bia
    drawSprite(b.ic, b.x, b.y - 8, { z: 66 + (reducedMotion ? 0 : Math.sin(T * 2 + i * 1.6) * 3), s: 0.85, d: DEPTH_TOP + 40 });
  });
}

/** Đốm sáng trôi chậm lên phía trên, như bụi sao trong lòng tháp */
function drawMotes(T: number): void {
  if (reducedMotion || net.bat()) {
    return;
  }
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  for (let i = 0; i < 26; i++) {
    const z = 0.7 + (i % 3) * 0.3;
    const x = wrap(i * 131.7 * 3 + Math.sin(T * 0.5 + i) * 14 - cam.sx * (0.6 + z * 0.2), viewW + 20) - 10;
    const y = wrap(i * 77.9 * 5 - T * 9 * z - cam.sy * (0.6 + z * 0.2), viewH + 20) - 10;
    drawSprite('cham', (x + cam.sx - PAD_X) / UNIT, (y + cam.sy - PAD_Y) / UNIT, {
      s: 0.5 * z,
      t: i % 4 ? '#c9bcff' : '#ffe9b0',
      a: 0.6 * (0.4 + 0.6 * Math.sin(T * 1.6 + i * 1.9) ** 2),
      add: 1,
      d: DEPTH_TOP + 300,
    });
  }
}

/** Gọi mỗi khung khi đang ở thế giới, trước lúc vẽ quái và nhân vật */
export function drawThap(see: See, T: number): void {
  if (!thapRun()) {
    return;
  }
  for (const e of game.foes) {
    if (e.bong && !e.dead && e.born <= 0 && see(e, 60)) {
      smoke(e, T);
    }
  }
  drawBia(see, T);
  // vòng ngày tháng khắc trên sàn quay rất chậm
  for (let i = 0; i < 12 && !reducedMotion; i++) {
    const a = T * 0.05 + (i * TAU) / 12;
    gfx.ell(0, '#d8ccff', THAP_SAN.x + Math.cos(a) * 150, THAP_SAN.y + Math.sin(a) * 150 * THAP_SAN.dep, 2.4, 1.8, 0.45);
  }
  drawMotes(T);
}

/** Tên trên bia, để vẽ cùng lượt với tên người (render/text.ts) */
export const biaNames = (): { x: number; y: number; n: string; c: string }[] =>
  (thapRun()?.bia ?? []).map((b) => ({ x: b.x, y: b.y + 27, n: b.n, c: b.c }));
