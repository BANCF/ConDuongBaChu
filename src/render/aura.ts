// Khí tức bốc quanh nhân vật và hư ảnh rồng bay vòng theo linh căn khi giao chiến.
// Chỉ đọc trạng thái game, đồng hồ riêng nằm trong file này.
import type { ElementId, Hero } from '../types';
import { reducedMotion } from '../core/env';
import { TAU, clamp } from '../core/math';
import { build, game } from '../core/state';
import { opts } from '../core/tuy-chon';
import { AURA_STYLE, DRAGON_COUNT } from '../data/aura';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, UNIT, drawSprite, gfx, net, toPxY } from './view';

/** Số đốt của mỗi con khi có 1, 2, 3 rồng: đông thì ngắn lại để không chồng lên nhau */
const JOINTS = [0, 24, 23, 15];
/** Khoảng cách hai đốt, điểm ảnh */
const GAP = 5;

/** Đồng hồ của khí tức: heat 0 tới 1 là đang giao chiến tới đâu, surge bùng lên khi ra chiêu */
const aura = { of: null as unknown, t: 0, heat: 0, surge: 0, casts: 0, turn: 0, hop: 0 };
/** Bản gọn: ra chiêu hợp thì rồng hiện bấy nhiêu giây rồi tan (T37) */
const HOP_T = 1.6;

function fighting(): boolean {
  if (game.over) return false;
  if (game.mode == 'menu') return true;
  const last = game.dmgLog[game.dmgLog.length - 1];
  return (
    (!!last && game.t - last[0] < 2.5) ||
    (game.mode == 'fight' && game.foes.some((e) => !e.dead)) ||
    (game.mode == 'world' && game.foes.some((e) => !e.dead && e.aggro))
  );
}

function tick() {
  if (aura.of !== game) Object.assign(aura, { of: game, t: game.t, heat: 0, surge: 0, casts: game.casts || 0, hop: 0 });
  const dt = clamp(game.t - aura.t, 0, 0.05);
  aura.t = game.t;
  aura.heat += ((fighting() ? 1 : 0) - aura.heat) * Math.min(1, dt * (fighting() ? 3 : 1.6));
  if ((game.casts || 0) > aura.casts) {
    aura.casts = game.casts;
    const hop = !!game.p.lastSkill?.endsWith('_h');
    aura.surge = hop ? 1.5 : 0.8;
    if (hop) {
      aura.hop = HOP_T;
    }
  }
  aura.surge = Math.max(0, aura.surge - dt * 1.1);
  aura.hop = Math.max(0, aura.hop - dt);
  aura.turn += dt * (1.5 + 2.4 * Math.min(1, aura.surge));
}

interface Spot {
  x: number;
  y: number;
  /** đang ở phía trước nhân vật */
  front: boolean;
}

/** Điểm trên đường bay của con rồng thứ i. Vòng nghiêng: phía trước thấp ngang chân, phía sau cao quá đầu */
function orbit(p: Hero, i: number, n: number, z: number): Spot {
  const surge = Math.min(1, aura.surge);
  const r = 40 + 13 * surge + 2.5 * Math.sin(z * 3 + i * 2 + aura.turn);
  const tilt = (i - (n - 1) / 2) * 9 * Math.cos(z);
  const wave = 3 * Math.sin(z * 4 - aura.turn * 2 + i);
  return {
    x: p.x + Math.cos(z) * r,
    y: p.y - 14 + Math.sin(z) * r * 0.6 + tilt + wave - 5 * surge,
    front: Math.sin(z) > 0,
  };
}

function drawDragon(p: Hero, el: ElementId, i: number, n: number, a0: number) {
  const joints = JOINTS[n];
  const depth = 100 + toPxY(p.y);
  const spots: Spot[] = [];
  // đi lùi từ đầu về đuôi, bước góc co giãn để các đốt cách đều nhau
  // sửa góc theo hình bầu dục để các con cách đều nhau trên đường bay
  const u0 = aura.turn + (i * TAU) / n;
  let z = u0 + 0.12 * Math.sin(2 * u0);
  for (let j = 0; j <= joints; j++) {
    const s = orbit(p, i, n, z);
    spots.push(s);
    const q = orbit(p, i, n, z - 0.05);
    const step = Math.max(0.6, Math.hypot(q.x - s.x, q.y - s.y) * UNIT);
    z -= (0.05 * GAP) / step;
  }
  const put = (f: string, j: number, a: number, shift = 0) => {
    const s = spots[j];
    const next = spots[Math.max(0, j - 1)];
    const back = spots[Math.min(joints, j + 1)];
    const r = Math.atan2(next.y - back.y, next.x - back.x);
    const left = Math.cos(r) < 0;
    // phía trước nhạt hơn để không che nhân vật
    drawSprite(f, s.x, s.y, {
      r: left ? r + Math.PI : r,
      fx: left,
      a: a0 * a * (s.front ? 0.72 : 0.9),
      d: depth + (s.front ? 1.5 : -1.5) + shift,
    });
  };
  const c = ELEMENTS[el].c;
  for (let j = 2; j < joints; j += 5) gfx.glow(spots[j].x, spots[j].y, 13, c, 0.3 * a0);
  put(`ro/${el}/duoi`, joints, 0.9, -0.2);
  for (let j = joints - 1; j > 0; j--) {
    const u = j / joints;
    const size = u > 0.84 ? 3 : u > 0.62 ? 2 : u > 0.34 || j < 3 ? 1 : 0;
    const s = spots[j];
    const steep = Math.abs(s.x - spots[j - 1].x) < Math.abs(s.y - spots[j - 1].y) * 0.75;
    put(`ro/${el}/${steep ? 'lung' : 'than'}${size}`, j, 1);
    if (j == Math.round(joints * 0.26) || j == Math.round(joints * 0.6)) put(`ro/${el}/chan`, j, 1, 0.1);
  }
  put(`ro/${el}/dau${aura.surge > 0.25 || Math.sin(aura.turn * 2 + i * 2) > 0.75 ? 1 : 0}`, 0, 1.1, 0.3);
  gfx.light(spots[0].x, spots[0].y, 40 + 24 * aura.surge, c, 0.7 * a0);
  drawBits(el, spots, a0);
}

/** Vụn khí theo tính của linh căn. Tính thẳng từ đồng hồ nên không cần nhớ từng hạt */
function drawBits(el: ElementId, spots: Spot[], a0: number) {
  const { bit, rise, drift } = AURA_STYLE[el];
  const c = ELEMENTS[el].c;
  const T = game.t;
  if (bit == 'bolt') {
    // tia sét nhảy giữa hai đốt gần nhau, đổi chỗ 9 lần mỗi giây
    const k = Math.floor(T * 9);
    for (let m = 0; m < 2; m++) {
      const j = (k * 7 + m * 11) % (spots.length - 6);
      const a = spots[j];
      const b = spots[j + 4];
      if (net.bat()) {
        net.set(a.x, a.y, b.x, b.y, 0.2, { el: 'loi', alpha: 0.72 * a0, day: 0.65 });
        continue;
      }
      const mx = (a.x + b.x) / 2 + ((k * 13) % 11) - 5;
      const my = (a.y + b.y) / 2 - 7 - (k % 4);
      gfx.line(1, c, a.x, a.y, mx, my, 2, 0.6 * a0);
      gfx.line(1, '#ffffff', mx, my, b.x, b.y, 1, 0.8 * a0);
    }
    return;
  }
  const n = reducedMotion ? 3 : 8;
  for (let m = 0; m < n; m++) {
    const life = (T * 1.1 + m / n) % 1;
    const born = Math.floor(T * 1.1 + m / n);
    const s = spots[(m * 3 + born * 5) % spots.length];
    const x = s.x + Math.sin(life * 5 + m * 2) * drift * 0.4 + (m % 2 ? 1 : -1) * drift * life * 0.4;
    const y = s.y - rise * life * 0.7;
    const wide = bit == 'streak' ? 3 : bit == 'leaf' ? 0.9 : bit == 'rock' ? 0.8 : 0.5;
    drawSprite('px', x, y, {
      sx: wide,
      sy: bit == 'streak' ? 0.25 : bit == 'drop' ? 0.9 : bit == 'leaf' ? 0.45 : wide,
      r: bit == 'leaf' ? life * 6 + m : bit == 'spark' || bit == 'flake' ? 0.785 : 0,
      t: m % 3 ? c : '#ffffff',
      a: a0 * Math.sin(life * Math.PI),
      add: bit == 'rock' || bit == 'leaf' ? 0 : 1,
      d: DEPTH_TOP + 90,
    });
  }
}

/** Các lưỡi khí bốc lên quanh chân, màu xen kẽ theo linh căn */
function drawQi(p: Hero, a0: number) {
  const n = 11;
  const T = reducedMotion ? 0 : aura.t;
  const surge = Math.min(1, aura.surge);
  for (let i = 0; i < n; i++) {
    const z = (i * TAU) / n + 0.3;
    const front = Math.sin(z) > 0.15;
    const el = build.root[i % build.root.length];
    const frame = Math.floor(T * 11 + i * 2.6) % 6;
    drawSprite(`kh/${el}/${frame}`, p.x + Math.cos(z) * (13 + 4 * surge), p.y + 1 + Math.sin(z) * 6, {
      sy: (front ? 0.5 : 1) * (1 + 0.35 * surge) * (0.85 + 0.15 * Math.sin(i * 5)),
      fx: i % 2,
      a: a0 * (front ? 0.34 : 0.6),
      d: 100 + toPxY(p.y) + (front ? 1 : -1),
    });
  }
}

export function drawAura(p: Hero) {
  if (opts.khi === 'tat') {
    return;
  }
  tick();
  const k = aura.heat;
  if (k < 0.02 || p.dead) {
    return;
  }
  const c = ELEMENTS[build.root[0]].c;
  const pulse = 0.5 + 0.5 * Math.sin(aura.t * 5);
  // bản gọn: chỉ một vòng sáng mỏng dưới chân lúc đánh nhau, rồng bay lên một thoáng khi ra chiêu hợp
  const slim = opts.khi === 'gon';
  if (slim) {
    const up = Math.min(1, aura.hop / 0.5) * Math.min(1, (HOP_T - aura.hop) / 0.2 + 0.2);
    gfx.ring(0, c, p.x, p.y, 17 + pulse + 14 * aura.surge, 9 + 0.5 * pulse + 8 * aura.surge, 1, (0.28 + 0.4 * up) * k);
    if (aura.hop > 0) {
      const m = DRAGON_COUNT[build.root.length];
      for (let i = 0; i < m; i++) {
        drawDragon(p, build.root[i % build.root.length], i, m, (p.form > 0 ? 0.35 : 0.75) * up);
      }
    }
    return;
  }
  drawSprite('glow', p.x, p.y, {
    s: 0.85 + 0.35 * aura.surge,
    sy: 0.45 + 0.2 * aura.surge,
    sx: 0.85 + 0.35 * aura.surge,
    t: c,
    a: (0.3 + 0.08 * pulse) * k,
    add: 1,
    d: 22,
  });
  gfx.ring(0, c, p.x, p.y, 21 + 2 * pulse + 18 * aura.surge, 13 + pulse + 11 * aura.surge, 1.2, 0.55 * k);
  gfx.light(p.x, p.y - 8, 62 + 30 * aura.surge, c, (0.5 + 0.5 * aura.surge) * k);
  drawQi(p, k);
  const n = DRAGON_COUNT[build.root.length];
  // yêu hình đã là một linh thể lớn nên rồng mờ đi
  const show = k * (p.form > 0 ? 0.35 : 0.7) * (1 + 0.4 * Math.min(1, aura.surge));
  for (let i = 0; i < n; i++) {
    drawDragon(p, build.root[i % build.root.length], i, n, Math.min(1, show));
  }
}
