// Bot đánh ba linh thú T24, dùng chung cho bài đo sức (T24), bài đo người né vụng (T54) và bài đo sáu vũ khí (T45). Lối đi đứng ở bot-ne.ts.

import { join } from 'node:path';
import { WATER_MASK } from '../../src/assets';
import { spareHeal } from '../../src/core/dan-duoc';
import { drinkPotion } from '../../src/core/hero-actions';
import { isBangHoiSinh } from '../../src/core/hoi-sinh';
import { beastArena } from '../../src/core/linh-thu';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { game } from '../../src/core/state';
import { world } from '../../src/core/world';
import { BEASTS } from '../../src/data/linh-thu';
import { ZONES } from '../../src/data/the-gioi/dai-luc';
import type { ElementId, OriginId, PathId, WeaponId, Zone } from '../../src/types';
import { bamPhim, dongHo, type KetQua, type LoiDanh } from './bot-ne';
import { ROOT, open, release, run } from './san';
import { docNuoc } from './doc-nuoc';

/** Khu có đài của linh thú này, nạp sẵn mặt nước */
export function beastZone(id: string): Zone {
  const zone = Object.values(ZONES).find((z) => z.packs.some((p) => p.loai === id))!;
  WATER_MASK[zone.id] ??= docNuoc(join(ROOT, `public/assets/nen/${zone.id}.nuoc`));
  return zone;
}

const beastSpot = (z: Zone) => z.spots.find((s) => s.id === 'vong_tram')!;

const MAX_FIGHT_SEC = 360;

export function fightBeast(
  zone: Zone,
  org: OriginId,
  path: PathId[],
  root: ElementId[],
  wp: WeaponId[],
  seed: number,
  dodge: boolean,
  loi: LoiDanh = {},
): KetQua {
  const { ky = 4, sam } = loi;
  // linh thú ở bãi Luyện Khí Viên mãn, người chơi tới đây cũng ở Viên mãn (chưa tính tầng mạch, trang bị)
  setProgress({ ...defaultProgress(), stage: ky });
  sam?.();
  open({ reg: zone.region, org, path, root, wp }, 'world', seed);
  enterZone(zone.id, null, '', { x: beastSpot(zone).x, y: beastSpot(zone).y + 55 });
  const p = game.p;
  const do_ = dongHo();

  for (let i = 0; i < 60 * MAX_FIGHT_SEC; i++) {
    do_.nguoi();
    // Thắng khi hạ được linh thú
    if (game.bossKills > 0) {
      release();
      return do_.ket(true, Math.round(i / 60));
    }
    // Thua khi gục (hiện bảng hồi sinh hoặc đã rời khu)
    if (world.zone?.id !== zone.id || isBangHoiSinh()) {
      release();
      return do_.ket(false, Math.round(i / 60));
    }
    release();
    // Uống bình khi sinh lực xuống thấp (luật game thật, giới hạn đúng số bình và Hồi Xuân Đan đang có)
    if (p.hp < p.max * 0.52 && p.potions + spareHeal() > 0 && p.potionT <= 0) drinkPotion();
    const boss = game.foes.find((e) => !e.dead && e.loai && BEASTS[e.loai]);
    const wolf = game.foes.find((e) => !e.dead && e.summonedByBoss && e.born <= 0);
    const san = beastArena();
    bamPhim(wolf ?? boss, wp[p.weaponIdx], { x: san.x, y: san.y, r: san.r - 27 }, i, seed, dodge, loi);
    run(1 / 60);
    do_.trum(boss);
  }
  release();
  return do_.ket(false, MAX_FIGHT_SEC);
}
