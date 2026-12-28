// Gục giữa trận thì nằm lại chờ đồng đội cứu (O07B, docs/58). Đi một mình, hoặc không có đồng đội cùng khu, thì tỉnh lại ở thôn như cũ.
// Máy của người cứu tự đếm giờ đứng cạnh rồi báo đi; máy của người gục nghe đủ thì dậy.
import { burstFx, ringFx } from '../combat/fx';
import { TO_CUU, TO_MAU } from '../data/to-doi';
import { playSound } from './audio';
import { addSparks, floatText } from './effects';
import { emit, on } from './events';
import { dist } from './math';
import { respawnAtVillage } from './packs';
import { game } from './state';
import { dangGuc, doiCungKhu } from './to-doi';
import { world } from './world';

/** Tin cứu cũ hơn chừng này thì coi như người cứu đã bỏ đi */
const CUU_CU = 1.2;

/** Mình đang cứu ai, được mấy giây */
let cuu: { id: string; t: number } | null = null;
/** Ai đang cứu mình, tới đâu */
const duoc = new Map<string, { k: number; luc: number }>();
let trungLuc = -9;
on('hurt', () => {
  trungLuc = game.t;
});

const conNguoi = (): boolean => doiCungKhu().some((o) => !dangGuc(o));

/** Hết sinh lực mà còn đồng đội đứng được trong khu: nằm lại chờ. Trả về false thì về thôn như cũ. */
export function gucXuong(): boolean {
  if (game.mode != 'world' || world.zone?.instance || !conNguoi()) {
    return false;
  }
  const p = game.p;
  const thu = p.form > 0;
  Object.assign(p, { hp: 0, dead: 1, form: 0, shieldHp: 0, shieldT: 0, vx: 0, vy: 0, buf: 0 });
  p.swing = null;
  p.dash = null;
  p.charging = null;
  game.guc = { t: 0, k: 0 };
  duoc.clear();
  cuu = null;
  playSound('hit_heavy', 0.6, 0.6);
  addSparks(p.x, p.y - 8, '#ff8b78', 14, 90);
  emit('gucCho');
  if (thu) {
    emit('loadout');
  }
  return true;
}

/** Không chờ nữa: tỉnh lại ở thôn */
export function veThon(): void {
  if (game.guc) {
    game.guc = null;
    emit('guc');
    respawnAtVillage();
  }
}

function day(): void {
  const p = game.p;
  game.guc = null;
  p.dead = 0;
  p.hp = p.max * TO_CUU.mau;
  p.invulnT = TO_CUU.tru;
  ringFx(p.x, p.y, 60, TO_MAU, 0.7, 0);
  burstFx(p.x, p.y - 12, 34, 'moc');
  addSparks(p.x, p.y - 14, TO_MAU, 26, 130, { up: 70 });
  floatText(p.x, p.y - 44, 'Đứng dậy', TO_MAU, 1.2);
  playSound('level_up', 1.3, 0.45);
  emit('cuuDay');
}

/** Đồng đội báo họ đang cứu ai, tới đâu */
export function datCuu(tu: string, tin: [string, number] | null, minh: string): void {
  if (tin && tin[0] === minh && game.guc) {
    duoc.set(tu, { k: tin[1], luc: game.t });
  } else {
    duoc.delete(tu);
  }
}

/** Mình đang cứu ai, tới đâu (0 tới 1) */
export const dangCuu = (): [string, number] | null => (cuu ? [cuu.id, Math.min(1, cuu.t / TO_CUU.can)] : null);

export function stepCuu(dt: number): void {
  const p = game.p;
  const g = game.guc;
  if (g) {
    cuu = null;
    g.t += dt;
    g.k = 0;
    for (const q of duoc.values()) {
      if (game.t - q.luc < CUU_CU) {
        g.k = Math.max(g.k, q.k);
      }
    }
    if (g.k >= 1) {
      day();
    } else if (g.t >= TO_CUU.nam || !conNguoi()) {
      veThon();
    }
    return;
  }
  const o = game.talk || p.hp <= 0 ? undefined : doiCungKhu().find((q) => dangGuc(q) && dist(q.van.game.p, p) < TO_CUU.xa);
  if (!o) {
    cuu = null;
    return;
  }
  if (cuu?.id !== o.id) {
    cuu = { id: o.id, t: 0 };
  }
  // trúng đòn thì phải đứng lại từ đầu
  cuu.t = game.t - trungLuc < 0.2 ? 0 : cuu.t + dt;
}
