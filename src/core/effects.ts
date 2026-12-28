// Thêm chữ nổi, hạt, rung, đạn và hiệu ứng có thời hạn.
import { opts } from './tuy-chon';
import type { Effect, Foe, Shot } from '../types';
import { reducedMotion } from './env';
import { TAU, rand } from './math';
import { game } from './state';

export const floatText = (x: number, y: number, s: string | number, c = '#fff', z = 1) =>
  game.texts.push({
    x: x + rand(-6, 6),
    y,
    s,
    c,
    z,
    t: 0,
  });

/** Chiêu đang sinh ra hiệu ứng và đạn (T29): đòn trúng về sau vẫn biết thuộc chiêu nào để tính cảnh giới vũ kỹ */
export let skillCtx: string | null = null;
export const setSkillCtx = (k: string | null) => {
  const old = skillCtx;
  skillCtx = k;
  return old;
};

export const addFx = (o: Effect & ThisType<any>) => (
  game.fx.push({
    t: 0,
    lay: 1,
    ctx: skillCtx,
    ...o,
  }),
  o
);

/** Màn đã dày vật (hiệu ứng và đạn) chưa. Đánh trúng cả bầy thì đốm trúng đòn, phản ứng linh căn cộng dồn tới hơn 70 vật:
 * quá ngưỡng này thì hình trang trí thôi nở thêm, còn vật gây sát thương vẫn thêm như thường. */
export const manDay = (nguong: number): boolean => game.fx.length + game.shots.length >= nguong;
export const DAY_NHO = 36;
export const DAY_LON = 46;

export const addSparks = (x: number, y: number, c: string, n = 6, v = 90, o: any = {}) => {
  for (let i = 0; i < n && game.particles.length < 360; i++) {
    const a = o.a !== undefined ? o.a + rand(-0.5, 0.5) : rand(TAU);
    const k = rand(0.3, 1) * v;
    game.particles.push({
      x,
      y,
      vx: Math.cos(a) * k,
      vy: Math.sin(a) * k - (o.up || 0),
      c,
      t: 0,
      l: rand(0.2, 0.55) * (o.l || 1),
      s: rand() < 0.3 ? 3 : 2,
      g: o.g || 0,
      b: o.b,
    });
  }
};

/** Bỏ qua khi máy bật giảm chuyển động */
export const shakeScreen = (v: number) => {
  if (!reducedMotion) {
    game.shake = Math.max(game.shake, v * opts.rung);
  }
};

export const addShot = (o: Partial<Shot>) =>
  game.shots.push({
    t: 0,
    l: 1.4,
    r: 6,
    co: 1,
    pierce: 0,
    seen: new Set<Foe>(),
    ctx: skillCtx,
    ...o,
  } as Shot);

/** Chạy f sau d giây trong game (dừng theo khi tạm dừng) */
export const later = (d: number, f: () => void) =>
  addFx({
    l: d,
    end: f,
  });
