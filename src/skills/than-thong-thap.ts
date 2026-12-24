// Đòn của phúc hiếm trong Vấn Tâm Tháp (T43): sen lửa, gió theo gót, sét theo tay, hơi băng. Chạy cùng nhịp với thần thông.
import { boltFx, boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, addSparks, later } from '../core/effects';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { coPhuc } from '../core/thap-phuc';
import type { PowerWhen } from '../data/than-thong';
import { PHUC_DON as D } from '../data/van-tam-thap';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { area, color, drawSlash, hurt, near, type PowerCtx } from './than-thong-chung';

type DonId = keyof typeof D;

/** Sen lửa nở chỗ bóng vừa tan rồi nổ */
function senLua(q: PowerCtx) {
  const { x, y } = q;
  const cho = 0.34;
  addFx({
    l: cho,
    draw() {
      const k = this.t / cho;
      drawSprite('nt/sen', x, y, { s: 0.5 + k * 0.9, r: k * 0.8, t: '#ffb070', a: 0.95, d: 21 });
      gfx.glow(x, y - 4, 20 + 26 * k, '#ff8a4a', 0.5 * k);
    },
  });
  later(cho, () => {
    boomFx(x, y, D.sen_lua.r, 'hoa');
    burstFx(x, y - BODY_Y, 34, 'hoa');
    area(x, y, D.sen_lua.r, D.sen_lua.dmg, 'hoa', { knockback: 50 });
    playSound('explosion', 1.4, 0.3);
  });
}

/** Lưỡi gió quét một vòng ở chỗ vừa lướt đi */
function gotGio() {
  const { x, y } = game.p;
  later(0.16, () => {
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + game.t;
      drawSlash(x, y, a, 'phong', 1.25, i % 2 ? -1 : 1);
    }
    playVfx('chem_song', x, y - BODY_Y, { el: 'phong', rad: 40, v: 1.5, add: 1, d: DEPTH_TOP + 8 });
    ringFx(x, y, D.got_gio.r, color('phong'), 0.35, 0);
    area(x, y, D.got_gio.r, D.got_gio.dmg, 'phong', { knockback: 90 });
    playSound('slash', 1.4, 0.3);
  });
}

function setTay(): boolean {
  const ds = near(game.p, D.set_tay.r, D.set_tay.so);
  if (!ds.length) {
    return false;
  }
  let tu: { x: number; y: number } = { x: game.p.x, y: game.p.y };
  ds.forEach((e, i) => {
    const o = tu;
    later(i * 0.06, () => {
      boltFx(o, e, color('loi'));
      pillarFx(e.x, e.y, 'loi', 0.9);
      hurt(e, D.set_tay.dmg, 'loi', { stun: 0.25 });
    });
    tu = e;
  });
  playSound('magic_hit', 1.4, 0.4);
  return true;
}

function hoiBang() {
  const p = game.p;
  const { r, dmg, cham } = D.hoi_bang;
  ringFx(p.x, p.y, r, color('bang'), 0.5, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    later(i * 0.015, () => spikeFx(p.x + Math.cos(a) * r * 0.6, p.y + Math.sin(a) * r * 0.42, 'bang', 0.8, 1));
  }
  for (const e of near(p, r, 20)) {
    e.slow = Math.max(e.slow, cham);
    hurt(e, dmg, 'bang', { stun: 0.6 });
  }
  addSparks(p.x, p.y - 12, color('bang'), 16, 120);
  playSound('freeze', 1.2, 0.4);
}

const KHI: Partial<Record<PowerWhen, DonId>> = { ha: 'sen_lua', luot: 'got_gio', ket: 'set_tay', biDanh: 'hoi_bang' };
let cua: unknown = null;
let san: Partial<Record<DonId, number>> = {};

/** Gọi từ firePowers, lúc đã chặn vòng lặp (đòn của phúc không gọi thêm đòn khác) */
export function thapPower(when: PowerWhen, q: PowerCtx): void {
  const id = KHI[when];
  if (!id || !coPhuc(id)) {
    return;
  }
  if (cua !== game) {
    cua = game;
    san = {};
  }
  if ((san[id] ?? -1) > game.t) {
    return;
  }
  if (id == 'sen_lua') {
    senLua(q);
  } else if (id == 'got_gio') {
    gotGio();
  } else if (id == 'hoi_bang') {
    hoiBang();
  } else if (!setTay()) {
    return;
  }
  san[id] = game.t + D[id].cd;
}
