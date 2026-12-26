// Hai trùm bí cảnh của Băng Thiên: Băng Tinh Thủ Vệ đập sàn, Kiếm Hồn cổ phóng kiếm theo hàng (T28, T24).
import {
  GUARD_SLAM_EVERY,
  GUARD_SLAM_R,
  GUARD_SLAM_WARN,
  GUARD_SPIKE,
  LORD_VOLLEY_EVERY,
  LORD_VOLLEY_HALF_W,
  LORD_VOLLEY_LEN,
  LORD_VOLLEY_SPREAD,
  LORD_VOLLEY_WARN,
} from '../data/bi-canh';
import { ringFx, spikeFx } from '../combat/fx';
import { GROUND_D, playVfx, vfxTime } from '../combat/vfx';
import { veDuong, veVung } from '../render/bao-don';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { DangerZone, Foe } from '../types';
import { playSound } from './audio';
import { hold, low, pose } from './bi-canh-goi';
import { addFx, addSparks, later, shakeScreen } from './effects';
import { angleTo, dist } from './math';
import { game } from './state';
import { danTrum, isPointInDangerZone, registerDanger, removeDanger, warnStrike } from './vung-do';

/** Màu vòng cảnh báo đòn dậm */
const SLAM_TONE = '#ff5a42';

/** Người đứng ngoài tầm đập: băng trồi lên dưới chân, mỗi nhịp một chỗ vừa đứng (T78) */
function guardSpikes(e: Foe) {
  const g = GUARD_SPIKE;
  pose(e, 2, g.warn);
  for (let i = 0; i < g.so[low(e) ? 1 : 0]; i++) {
    later(i * g.cach, () => {
      if (e.dead) {
        return;
      }
      const { x, y } = game.p;
      warnStrike(e, { kind: 'circle', x, y, r: g.r }, g.warn, g.dmg, () => {
        spikeFx(x, y, 'bang', 1.15);
        spikeFx(x - 15, y + 5, 'bang', 0.75);
        spikeFx(x + 15, y + 4, 'bang', 0.75);
        playSound('punch', 0.7, 0.4);
      });
    });
  }
}

/** Thủ Vệ đập sàn: vòng báo quanh nó, hết giờ báo thì ai đứng trong vòng mất máu */
export function stepGuard(e: Foe, dt: number) {
  e.slamT = (e.slamT ?? GUARD_SLAM_EVERY) - dt;
  if (e.slamT > 0 || dist(e, game.p) > 230) {
    return;
  }
  e.slamT = GUARD_SLAM_EVERY * (low(e) ? 0.7 : 1);
  const r = GUARD_SLAM_R * (low(e) ? 1.25 : 1);
  if (dist(e, game.p) > r) {
    guardSpikes(e);
    return;
  }
  const cx = e.x;
  const cy = e.y;
  hold(e, GUARD_SLAM_WARN + 0.25);
  const vung = registerDanger({ kind: 'circle', x: cx, y: cy, r, createdAt: game.t, endAt: game.t + GUARD_SLAM_WARN });
  // vòng cảnh báo PVFX chạy đúng bằng thời gian báo (T23)
  playVfx('canh_bao', cx, cy, {
    tone: SLAM_TONE,
    rad: r,
    v: vfxTime('canh_bao') / GUARD_SLAM_WARN,
    d: GROUND_D + 1,
  });
  addFx({
    l: GUARD_SLAM_WARN,
    lay: 0,
    draw() {
      const k = this.t / GUARD_SLAM_WARN;
      veVung(cx, cy, r, k, 0.62);
    },
    end() {
      removeDanger(vung.id);
      if (e.dead) {
        return;
      }
      e.strikeT = 0.35;
      playVfx('vong_bang', cx, cy, { el: 'bang', rad: r * 0.85, v: 1.3, d: GROUND_D + 2, light: r * 1.5 });
      ringFx(cx, cy, r, '#b2eef6', 0.7, 0);
      ringFx(cx, cy, r * 0.6, '#ffffff', 0.5, 0);
      addSparks(cx, cy - 6, '#b2eef6', 26, 200);
      shakeScreen(9);
      playSound('hit_heavy', 0.9, 0.6);
      const p = game.p;
      const dx = (p.x - cx) / r;
      const dy = (p.y - cy) / (r * 0.62);
      if (dx * dx + dy * dy <= 1) {
        danTrum(e, e.at * 2.8);
      }
    },
  });
}

let lordDangerId = -1;

/** Kiếm Hồn cổ: dừng lại, vạch đỏ theo hàng tới người chơi, hết giờ báo thì một loạt kiếm phóng dọc vạch.
 * Dưới nửa máu phóng ba hàng tỏa và nghỉ ngắn hơn. Vạch nằm trong game.dangerZones như vùng đỏ của Bạch Hổ. */
export function stepLord(e: Foe, dt: number) {
  e.slamT = (e.slamT ?? LORD_VOLLEY_EVERY) - dt;
  if (e.slamT > 0 || dist(e, game.p) > 420) {
    return;
  }
  e.slamT = LORD_VOLLEY_EVERY * (low(e) ? 0.75 : 1);
  const base = angleTo(e, game.p);
  const angs = low(e) ? [base - LORD_VOLLEY_SPREAD, base, base + LORD_VOLLEY_SPREAD] : [base];
  const cx = e.x;
  const cy = e.y;
  hold(e, LORD_VOLLEY_WARN + 0.35);
  e.t = Math.max(e.t, LORD_VOLLEY_WARN + 0.5);
  const zones: DangerZone[] = angs.map((a) => ({
    id: lordDangerId--,
    kind: 'line',
    x: cx,
    y: cy,
    createdAt: game.t,
    endAt: game.t + LORD_VOLLEY_WARN,
    r: LORD_VOLLEY_HALF_W,
    a,
    len: LORD_VOLLEY_LEN,
    halfW: LORD_VOLLEY_HALF_W,
  }));
  (game.dangerZones ??= []).push(...zones);
  playSound('portal', 0.7, 0.45);
  addFx({
    l: LORD_VOLLEY_WARN,
    lay: 0,
    draw() {
      const k = this.t / LORD_VOLLEY_WARN;
      for (const z of zones) {
        veDuong(cx, cy, z.a!, LORD_VOLLEY_LEN, LORD_VOLLEY_HALF_W, k, 16);
      }
    },
    end() {
      game.dangerZones = (game.dangerZones ?? []).filter((d) => !zones.includes(d));
      if (e.dead) {
        return;
      }
      e.strikeT = 0.35;
      shakeScreen(8);
      playSound('slash', 0.6, 0.7);
      let hit = false;
      for (const z of zones) {
        if (!hit && isPointInDangerZone(game.p, z)) {
          hit = true;
          danTrum(e, e.at * 2.5);
        }
        fireVolley(cx, cy, z.a!);
      }
    },
  });
}

/** Hình một loạt năm thanh kiếm bay dọc vạch trong 0,4 giây */
function fireVolley(x: number, y: number, a: number) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  addFx({
    l: 0.55,
    draw() {
      for (let j = 0; j < 5; j++) {
        const u = Math.min(1, (this.t - j * 0.035) / 0.4);
        if (u <= 0 || u >= 1) {
          continue;
        }
        const d = 20 + u * (LORD_VOLLEY_LEN - 20);
        const off = (j - 2) * 7;
        const X = x + ca * d - sa * off;
        const Y = y + sa * d + ca * off;
        drawSprite('fly', X, Y - 14, { r: a, s: 1.5, d: DEPTH_TOP + 8 });
        drawSprite('fly', X - ca * 10, Y - 14 - sa * 10, { r: a, s: 1.6, a: 0.35, fill: '#b8d0f0', add: 1, d: DEPTH_TOP + 7 });
      }
    },
    end() {
      addSparks(x + ca * LORD_VOLLEY_LEN * 0.5, y + sa * LORD_VOLLEY_LEN * 0.5, '#c8d8f0', 12, 120);
    },
  });
}
