// Vẽ nhân vật, khiên, tụ lực, linh khí bám vũ khí.
import type { Hero, SpriteOptions } from '../types';
import { BODY_Y } from '../core/constants';
import { TAU, clamp, rand } from '../core/math';
import { heroBeast } from '../core/ngoai-hinh';
import { rootAt } from '../core/rules';
import { game, running } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { BEASTS } from '../data/ngoai-hinh';
import { beastFrame, heroFrame, heroPose } from './hero-pose';
import { veHaoCuongHoa } from './cuong-hoa';
import { GIO_CAO, gioCao } from '../core/cot-gio';
import { shownNt } from '../core/ngoai-trang';
import { isMeditating } from '../core/thien';
import { CANH_NT, NGOI_THAP } from '../data/nguoi-net';
import { drawNt } from './ngoai-trang';
import { nguoiNet } from './nguoi-net';
import { veNguyenAnh, veNguyenAnhDanDien } from './nguyen-anh';
import { veNguoi } from './ve-nguoi';
import { syncHero } from './than-nhan-vat';
import { dangCuoi, veLinhThu, veToaKy } from './thu-cuoi';
import { DEPTH_TOP, UNIT, drawSprite, gTop, gfx, hexToInt, net, toPxX, toPxY } from './view';

// Tùy chọn tái sử dụng cho viền mảnh quanh nhân vật (không tạo rác mỗi khung hình)
const RIM_TOI_OPT: SpriteOptions = { lit: 0, bong: 0, fill: '#140f1e' };
const RIM_SANG_OPT: SpriteOptions = { lit: 0, bong: 0, fill: '#fff5d6' };

/** Vẽ viền mảnh dịu quanh thân nhân vật ở nhánh hình điểm ảnh/yêu hình để luôn tách nền */
function veVienHero(f: string, x: number, y: number, fx: boolean, z: number, a: number): void {
  if (game.khung || game.mode === 'menu') {
    return;
  }
  const d = 100 + toPxY(y);
  RIM_TOI_OPT.fx = fx;
  RIM_TOI_OPT.z = z;
  RIM_TOI_OPT.sx = 1.06;
  RIM_TOI_OPT.sy = 1.03;
  RIM_TOI_OPT.a = a * 0.18;
  RIM_TOI_OPT.d = d - 0.18;
  drawSprite(f, x, y, RIM_TOI_OPT);
  RIM_SANG_OPT.fx = fx;
  RIM_SANG_OPT.z = z;
  RIM_SANG_OPT.sx = 1.03;
  RIM_SANG_OPT.sy = 1.015;
  RIM_SANG_OPT.a = a * 0.24;
  RIM_SANG_OPT.d = d - 0.12;
  drawSprite(f, x, y, RIM_SANG_OPT);
}

export function drawHero(p: Hero, thien = !game.khung && isMeditating(), dt = 1 / 60) {
  const T = game.t;
  // người chơi khác đã ghép hình từ trước, từng ô cầm một (render/dong-dao.ts)
  if (!game.khung) {
    syncHero();
  }
  if (veNguyenAnh(p, dt)) {
    return;
  }
  veLinhThu(p);
  const bong = p.form > 0 ? BEASTS[heroBeast()].bong : [0.62, 0.62];
  drawSprite('sh', p.x, p.y, {
    d: 21,
    a: 0.45,
    sx: bong[0] * (1 - 0.45 * gioCao()),
    sy: bong[1] * (1 - 0.45 * gioCao()),
  });
  if (p.rage > 0) {
    drawSprite('glow', p.x, p.y, {
      s: 0.62 + Math.sin(T * 10) * 0.05,
      sy: 0.3,
      t: '#e0301c',
      a: 0.75,
      add: 1,
      d: 22,
    });
    gfx.light(p.x, p.y - 8, 56, '#ff3a20', 1);
  }
  if (p.steel > 0) {
    gfx.ring(0, '#f0dc9a', p.x, p.y, 18, 11, 2, 0.7);
    gfx.light(p.x, p.y - 10, 50, '#ffd98a', 0.8);
  }
  if (p.haste > 0) {
    gfx.ring(0, '#c4f2cc', p.x, p.y, 13 + Math.sin(T * 8) * 2, 7, 1, 0.6);
  }
  const blink =
    p.invulnT > 0 && !p.dash && !game.gio && p.flash <= 0 && !game.over && game.mode != 'menu' && Math.floor(T * 20) % 2
      ? 0.5
      : 1;
  const thu = dangCuoi(p);
  const ngoi = thu ? veToaKy(p, thu, heroPose(p).r, blink) : null;
  const z = ngoi
    ? ngoi.z
    : game.gio
      ? gioCao() * GIO_CAO
      : p.dash
        ? 3
        : p.swing && p.swing.jump
          ? Math.sin(Math.min(1, (p.swing.t / p.swing.d) * 1.15) * Math.PI) * 20 * p.swing.jump
          : 0;
  if (!game.khung && !p.dead && game.mode !== 'menu') {
    net.datThanNguoi(p.x, p.y, z + (p.form > 0 ? 24 : 20), p.form > 0 ? 24 : 19, p.form > 0 ? 28 : 25);
  }
  if (p.form > 0) {
    const h = beastFrame(p);
    const c = ELEMENTS[rootAt(0)].c;
    gfx.light(p.x, p.y - 16, 70, c, 0.4);
    gfx.glow(p.x, p.y - 4, 24, c, 0.14);
    // Quy tộc đang thu mình trong mai thì chỉ còn chiếc mai xoay tít (T48)
    if ((p.cuonT ?? 0) > 0) {
      drawSprite(`y/cuon/${Math.floor(T * 26) % 4}`, p.x, p.y, { z: 3 + 2 * Math.abs(Math.sin(T * 20)), lit: 1 });
      return;
    }
    const o: SpriteOptions = { fx: h.fx, a: blink, z, lit: 1 };
    if (p.flash > 0.07) {
      o.scr = 1;
      o.t = '#9a8a8a';
    }
    if (!p.dead) {
      veVienHero(h.f, p.x, p.y, h.fx, z, blink);
    }
    drawSprite(h.f, p.x, p.y, o);
  } else if (nguoiNet()) {
    // ngồi thiền và ngưng tụ trước thiên kiếp thì xếp bằng, luôn quay mặt ra
    const xep = (thien || game.kiep?.phase == 'tu') && !p.dead && p.flash <= 0;
    const h = { ...heroPose(p), ...ngoi?.huong, ...(xep && { r: 0, fx: false }) };
    const lung = shownNt('lung');
    veNguoi(nguoiNet()!, p, h, z, blink, lung ? CANH_NT[lung] : undefined, xep);
    drawNt(p, xep ? z + 5 - NGOI_THAP : z, h, thien);
    if (thien && !p.dead) {
      veNguyenAnhDanDien(p, z + 5);
    }
  } else {
    const h = { ...heroPose(p), ...ngoi?.huong };
    const q = heroFrame(p, h.r, h.i);
    const bob = !p.moving && !p.swing && !(p.castT > 0) && !p.dead && T % 1.6 > 1.1 ? -1 : 0;
    const o: SpriteOptions = {
      fx: h.fx,
      a: blink,
      z: z - bob,
      lit: 1,
    };
    if (p.flash > 0.07) {
      o.fill = '#ffffff';
    }
    if (!p.dead) {
      veVienHero(q, p.x, p.y, h.fx, z - bob, blink);
    }
    drawSprite(q, p.x, p.y, o);
    drawWeaponAura(p, h, z);
    drawNt(p, z - bob, h, thien);
    if (thien && !p.dead) {
      veNguyenAnhDanDien(p, z - bob);
    }
  }
  ngoi?.truoc();
  if (p.charging) {
    const k = Math.min(1, p.charging.t / 0.8);
    const c = ELEMENTS[rootAt(1)].c;
    gfx.ring(0, c, p.x, p.y, 14 + k * 12, (14 + k * 12) * 0.7, 1.5 + k * 1.5, 0.4 + 0.5 * k);
    gfx.glow(p.x, p.y - 14, 16 + k * 22, c, 0.3 + 0.35 * k + (k >= 1 ? 0.15 * Math.sin(T * 30) : 0));
    gfx.light(p.x, p.y - 10, 50 + k * 50, c, 0.5 + k);
    net.chung('hao', p.x, p.y + 4, 24 + k * 12, T * (0.9 + k * 0.6), { el: c, alpha: 0.45 + 0.5 * k });
    gTop.fillStyle(0x140f1e, 0.9);
    const X = Math.round(toPxX(p.x)) - 14;
    const Y = Math.round(toPxY(p.y)) + 8;
    gTop.fillRect(X, Y, 28, 5);
    gTop.fillStyle(hexToInt(k >= 1 ? '#fff3c4' : c), 1);
    gTop.fillRect(X + 1, Y + 1, Math.round(26 * k), 3);
    gTop.fillStyle(0xffffff, 1);
    gTop.fillRect(X + 1 + Math.round(26 * 0.375), Y + 1, 1, 3);
  }
  if (
    p.shieldHp > 0 &&
    net.chung('khien', p.x, p.y - 14, 27, T * 0.8, { el: '#ffcf5a', alpha: 0.34 * clamp(p.shieldT, 0, 1), sang: 0 })
  ) {
    gfx.light(p.x, p.y - 12, 50, '#f0dc9a', 0.25);
  } else if (p.shieldHp > 0) {
    const k = clamp(p.shieldT, 0, 1);
    gfx.I('glow', p.x, p.y, {
      s: 0.42,
      t: '#f0dc9a',
      a: 0.32 * k,
      add: 1,
      d: DEPTH_TOP + 10,
      z: 20,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + T * 1.4;
      gfx.I('px', p.x + Math.cos(a) * 17, p.y - 13 + Math.sin(a) * 17, {
        s: 0.5,
        r: a,
        t: i % 2 ? '#fff3c4' : '#e9c15a',
        a: k,
        add: 1,
        d: DEPTH_TOP + 11,
      });
    }
    gfx.ring(1, '#f0dc9a', p.x, p.y - 13, 17, 17, 1, 0.7 * k);
  }
}

// linh khí bám vũ khí
export function drawWeaponAura(p, h, z) {
  const el = rootAt(0);
  const c = ELEMENTS[el].c;
  const T = game.t;
  const s = h.fx ? -1 : 1;
  const b = h.i < 5 || (h.i > 9 && h.i < 12);
  const a = p.aim;
  let x;
  let y;
  if (b) {
    x = p.x - s * (h.r == 1 ? 7 : h.r == 0 ? 4 : -4);
    y = p.y - 17;
  } else {
    x = p.x + Math.cos(a) * 18;
    y = p.y - BODY_Y + Math.sin(a) * 13;
  }
  y -= z / UNIT;
  veHaoCuongHoa(x, y, 0, b ? (s < 0 ? Math.PI * 0.72 : Math.PI * 0.28) : a, 16, 1, false);
  gfx.glow(x, y, b ? 9 : 15, c, (b ? 0.28 : 0.5) + 0.06 * Math.sin(T * 6));
  if (!running) {
    return;
  }
  const q = Math.random();
  if (el == 'loi') {
    if (q < 0.12) {
      const z = rand(TAU);
      gfx.line(1, '#ffffff', x, y, x + Math.cos(z) * 9, y + Math.sin(z) * 9, 1, 0.9);
      gfx.line(1, c, x, y, x + Math.cos(z + 0.5) * 7, y + Math.sin(z + 0.5) * 7, 2, 0.7);
    }
  } else if (q < (b ? 0.09 : 0.4)) {
    game.particles.push({
      x: x + rand(-7, 7),
      y: y + rand(-7, 7),
      vx: el == 'phong' ? rand(-40, 40) : 0,
      vy: el == 'hoa' ? -34 : el == 'bang' || el == 'tho' ? 16 : el == 'moc' ? -12 : -6,
      c: q < 0.03 ? '#ffffff' : c,
      t: 0,
      l: 0.45,
      s: 2,
      g: 0,
      b: el == 'tho',
    });
  }
}
