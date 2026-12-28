// Thủ lĩnh biến dị (T96, docs/102): con đầu bầy to hơn, có khí màu và một tính nết riêng.
import { boomFx, ringFx } from '../combat/fx';
import { BIEN, BIEN_DI, BIEN_ID, TRIEU_TU, type BienId } from '../data/linh-trieu';
import type { Foe, Pack } from '../types';
import { hurtHero } from './damage';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { clamp, rand } from './math';
import { game } from './state';
import { drawCircleDanger, isPointInDangerZone, registerDanger, removeDanger } from './vung-do';
import { world } from './world';

/** Vừa thả một con của bầy: có thể thành thủ lĩnh biến dị */
export function thuBien(e: Foe, p: Pack, dau: boolean, hoiLai: boolean): void {
  if (p.realm < TRIEU_TU || p.need || p.k == 'boss' || p.n < BIEN.bay || (!dau && !hoiLai)) {
    return;
  }
  if (rand() < (hoiLai ? BIEN.hoiLai : BIEN.dau)) {
    hoaBien(e, BIEN_ID[Math.floor(rand(BIEN_ID.length))]);
  }
}

export function hoaBien(e: Foe, id: BienId): void {
  const b = BIEN_DI[id];
  e.max = e.hp = Math.round(e.max * b.hp);
  e.at *= b.at;
  e.df *= b.df;
  e.sp *= b.sp;
  e.nhip = (e.nhip ?? 1) * b.nhip;
  e.to = BIEN.to;
  e.r *= 1.15;
  e.bien = { id, hp: e.hp, t: 0 };
}

/** Cùng tổ (O07B): người giữ báo con này biến dị kiểu gì (0 là không) thì máy mình đổi theo, phần sinh lực còn lại giữ nguyên */
export function doiBien(e: Foe, so: number): void {
  const cu = e.bien;
  if (so === soBien(e)) {
    return;
  }
  const con = e.hp / e.max;
  if (cu) {
    const b = BIEN_DI[cu.id];
    const no = cu.no ? BIEN.cuong : null;
    e.max = Math.round(e.max / b.hp);
    e.at /= b.at * (no?.at ?? 1);
    e.df /= b.df;
    e.sp /= b.sp * (no?.sp ?? 1);
    e.nhip = (e.nhip ?? 1) / (b.nhip * (no?.nhip ?? 1));
    e.to = undefined;
    e.r /= 1.15;
    e.bien = undefined;
  }
  if (so) {
    hoaBien(e, BIEN_ID[so - 1]);
  }
  e.hp = e.max * con;
}

/** Mã gửi đi của kiểu biến dị, 0 là con thường */
export const soBien = (e: Foe): number => (e.bien ? BIEN_ID.indexOf(e.bien.id) + 1 : 0);

/** Mỗi nhịp của thủ lĩnh: cuồng lên khi yếu, lành lại khi được ngơi */
export function stepBien(e: Foe, dt: number): void {
  const b = e.bien!;
  if (b.id == 'cuong' && !b.no && e.hp < e.max * BIEN.cuong.duoi) {
    b.no = true;
    e.at *= BIEN.cuong.at;
    e.sp *= BIEN.cuong.sp;
    e.nhip = (e.nhip ?? 1) * BIEN.cuong.nhip;
    ringFx(e.x, e.y, e.r + 40, BIEN_DI.cuong.c, 0.5);
    floatText(e.x, e.y - 52, 'Nổi cuồng', BIEN_DI.cuong.c, 1);
  }
  if (b.id == 'hoi') {
    b.t = e.hp < b.hp ? 0 : b.t + dt;
    if (b.t > BIEN.hoi.yen && e.hp < e.max) {
      e.hp = Math.min(e.max, e.hp + e.max * BIEN.hoi.moiGiay * dt);
      if (rand() < 0.2) addSparks(e.x + rand(-10, 10), e.y - rand(6, 26), BIEN_DI.hoi.c, 1, 14, { up: 46 });
    }
    b.hp = e.hp;
  }
}

/** Thủ lĩnh Bạo Liệt gục: vòng báo dưới đất rồi mới nổ */
export function chetBien(e: Foe): void {
  if (e.bien?.id != 'no') {
    return;
  }
  const { cho, r, at } = BIEN.no;
  const [x, y, don, khu] = [e.x, e.y, e.at * at, world.zone];
  const z = registerDanger({ kind: 'circle', x, y, r, createdAt: game.t, endAt: game.t + cho });
  addFx({
    lay: 0,
    l: cho,
    draw() {
      drawCircleDanger(x, y, r, clamp(this.t / cho, 0, 1));
    },
  });
  later(cho, () => {
    removeDanger(z.id);
    // đã sang khu khác thì thôi
    if (world.zone !== khu) return;
    boomFx(x, y, r, 'loi');
    shakeScreen(4);
    if (isPointInDangerZone(game.p, z)) hurtHero(don);
  });
}
