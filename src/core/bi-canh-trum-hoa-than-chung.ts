// Phần chung của bốn trùm bí cảnh Tinh Không (T100): hẹn giờ, báo nửa máu, đếm nhịp đòn, dọn khi rời khu.
import { burstFx, ringFx } from '../combat/fx';
import type { ElementId, Foe, Point } from '../types';
import { playSound } from './audio';
import { low, secretRun, type SecretRun } from './bi-canh-goi';
import { addSparks, floatText, later, shakeScreen } from './effects';
import { on } from './events';
import { clamp } from './math';
import { world } from './world';

/** Giữ tập trùm đang hoạt động để hủy sạch đòn hẹn giờ khi rời khu hoặc gục */
const ACTIVE_HT_BOSSES = new Set<Foe>();

/** Dọn sạch mọi nhịp hẹn giờ của bốn trùm Hóa Thần khi đổi khu, đổi chế độ hay gục */
export function donTrumHoaThan(): void {
  for (const e of ACTIVE_HT_BOSSES) {
    e.fightGen = (e.fightGen ?? 0) + 1;
  }
  ACTIVE_HT_BOSSES.clear();
}

on('zone', donTrumHoaThan);
on('mode', donTrumHoaThan);
on('guc', donTrumHoaThan);

export function keepInArena(x: number, y: number): Point {
  const w = world.w || 960;
  const h = world.h || 640;
  return { x: clamp(x, 115, w - 115), y: clamp(y, 130, h - 95) };
}

export function soon(e: Foe, r: SecretRun, delay: number, fn: () => void): void {
  const gen = e.fightGen ?? 0;
  const runIfAlive = () => {
    if (!e.dead && secretRun() === r && (e.fightGen ?? 0) === gen) {
      fn();
    }
  };
  if (delay <= 0) {
    runIfAlive();
  } else {
    later(delay, runIfAlive);
  }
}

/** Kiểm tra và báo hiệu bước vào nửa máu sau (chỉ kích hoạt một lần mỗi trùm) */
export function checkRage(e: Foe, text: string, col: string, el: ElementId): boolean {
  const rage = low(e);
  if (rage && !e.rg) {
    e.rg = 1;
    ringFx(e.x, e.y, 115, col, 0.75, 0);
    burstFx(e.x, e.y - 22, 52, el);
    addSparks(e.x, e.y - 14, col, 18, 170, { up: 55 });
    floatText(e.x, e.y - 84, text, col, 1.35);
    shakeScreen(9);
    playSound('boss_roar', 0.9, 0.6);
  }
  return rage;
}

/** 0 hoặc 1, đổi mỗi vòng bốn đòn: để một đòn lần này ra bên trái thì lần sau ra bên phải */
export const luotDon = (e: Foe): number => (((e.n ?? 1) - 1) >> 2) % 2;

/** Khóa đòn cơ bản không vùng đỏ của stepFoe và đếm nhịp chiêu cho bốn trùm mới */
export function beginBossTick(e: Foe, dt: number, every: readonly [number, number], rage: boolean): number | null {
  ACTIVE_HT_BOSSES.add(e);
  e.t = 9;
  e.st = 'go';
  if (e.born > 0) {
    return null;
  }
  e.slamT = (e.slamT ?? every[0]) - dt;
  if (e.slamT > 0) {
    return null;
  }
  const idx = (e.n ?? 0) % 4;
  e.n = (e.n ?? 0) + 1;
  e.slamT = every[rage ? 1 : 0];
  return idx;
}
