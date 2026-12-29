// Đan dược (T34): uống đan, đếm giờ ngấm, cộng chỉ số lúc còn ngấm. Đan hồi máu do phím H lo (hero-actions).
import { DAN, DAN_HOI } from '../data/dan-duoc';
import type { GearStat } from '../data/trang-bi';
import { playSound } from './audio';
import { ringFx } from '../combat/fx';
import { addSparks } from './effects';
import { emit } from './events';
import { isHoiSinhChan } from './hoi-sinh';
import { prog } from './progress';
import { refreshHeroStats } from './rules';
import { game } from './state';
import { pushNews } from './tin';
import { noteDay } from './nhat-khoa';
import { noteCt } from './cong-tich';

export const danCount = (id: string) => prog.dan[id] ?? 0;

export function addDan(id: string, n = 1) {
  if (!DAN[id]) {
    return;
  }
  const left = danCount(id) + n;
  if (left > 0) {
    prog.dan[id] = left;
  } else {
    delete prog.dan[id];
  }
  emit('progress');
}

/** Đan đang ngấm: [mã, số giây còn lại] */
export const danOn = (): [string, number][] => Object.entries(prog.danT).filter(([id, t]) => DAN[id] && t > 0);

/** Tổng chỉ số của các viên đang ngấm */
export function danBonus(): Partial<Record<GearStat, number>> {
  const out: Partial<Record<GearStat, number>> = {};
  for (const [id] of danOn()) {
    for (const [s, v] of DAN[id].stat ?? []) {
      out[s] = (out[s] ?? 0) + v;
    }
  }
  return out;
}

/** Uống một viên đan ngấm lâu. Đang ngấm loại đó thì chỉ đặt lại giờ, không cộng dồn. */
export function eatDan(id: string): boolean {
  const d = DAN[id];
  if (!d?.sec || danCount(id) < 1 || !game || game.over || game.guc || isHoiSinhChan()) {
    return false;
  }
  addDan(id, -1);
  prog.danT[id] = d.sec;
  refreshHeroStats();
  const p = game.p;
  ringFx(p.x, p.y, 26, d.c, 0.5);
  addSparks(p.x, p.y - 8, d.c, 14, 50, { up: 50 });
  playSound('unlock', 1.1, 0.4);
  pushNews(`Uống ${d.n}`, d.c);
  noteDay('dan');
  noteCt('dan');
  return true;
}

/** Còn viên hồi máu để uống khi bình cạn không */
export const spareHeal = () => danCount(DAN_HOI);

export function stepDan(dt: number) {
  let done = false;
  for (const [id, t] of danOn()) {
    prog.danT[id] = t - dt;
    if (prog.danT[id] <= 0) {
      delete prog.danT[id];
      pushNews(`${DAN[id].n} hết tác dụng`, DAN[id].c);
      done = true;
    }
  }
  if (done) {
    refreshHeroStats();
    emit('progress');
  }
}
