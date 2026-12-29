// Bot đánh Hàn Uyên Bạch Hổ, dùng chung cho bài đo cân bằng (T20), bài đo người né vụng (T54) và bài đo sáu vũ khí (T45). Lối đi đứng ở bot-ne.ts.

import { join } from 'node:path';
import { WATER_MASK } from '../../src/assets';
import { BACH_HO_ARENA_CX, BACH_HO_ARENA_CY } from '../../src/core/bach-ho';
import { spareHeal } from '../../src/core/dan-duoc';
import { drinkPotion } from '../../src/core/hero-actions';
import { isBangHoiSinh } from '../../src/core/hoi-sinh';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { game } from '../../src/core/state';
import { world } from '../../src/core/world';
import type { ElementId, OriginId, PathId, WeaponId } from '../../src/types';
import { bamPhim, dongHo, type KetQua, type LoiDanh } from './bot-ne';
import { ROOT, open, release, run } from './san';
import { docNuoc } from './doc-nuoc';

const MAX_FIGHT_SEC = 360;
const SAN = { x: BACH_HO_ARENA_CX, y: BACH_HO_ARENA_CY, r: 188 };

function ensureNhaiMask() {
  if (!WATER_MASK.bt_nhai) {
    WATER_MASK.bt_nhai = docNuoc(join(ROOT, 'public/assets/nen/bt_nhai.nuoc'));
  }
}

export function runBachHoTrial(
  org: OriginId,
  path: PathId[],
  root: ElementId[],
  wp: WeaponId[],
  seed: number,
  dodge: boolean,
  loi: LoiDanh = {},
): KetQua & { con: number } {
  const { ky = 4, sam } = loi;
  let con = 1;
  ensureNhaiMask();
  // T02: Bạch Hổ ở bãi Luyện Khí Viên mãn, người chơi tới đây cũng ở Viên mãn (chưa tính tầng mạch)
  setProgress({ ...defaultProgress(), stage: ky });
  sam?.();
  open({ reg: 'tuyet', org, path, root, wp }, 'world', seed);
  enterZone('bt_nhai', null, '', { x: 550, y: 470 });
  const p = game.p;
  const do_ = dongHo();

  for (let i = 0; i < 60 * MAX_FIGHT_SEC; i++) {
    do_.nguoi();
    // Thắng khi hạ được Hàn Uyên Bạch Hổ
    if (game.bossKills > 0) {
      release();
      return { ...do_.ket(true, Math.round(i / 60)), con: 0 };
    }
    // Thua khi gục (hiện bảng hồi sinh hoặc đã rời nhai)
    if (world.zone?.id !== 'bt_nhai' || isBangHoiSinh()) {
      release();
      return { ...do_.ket(false, Math.round(i / 60)), con };
    }
    release();
    // Uống bình khi sinh lực xuống thấp (luật game thật, giới hạn đúng số bình và Hồi Xuân Đan đang có)
    if (p.hp < p.max * 0.52 && p.potions + spareHeal() > 0 && p.potionT <= 0) drinkPotion();
    const boss = game.foes.find((e) => !e.dead && e.loai === 'bach_ho');
    if (boss) con = boss.hp / boss.max;
    const wolf = game.foes.find((e) => !e.dead && e.summonedByBoss && e.born <= 0);
    bamPhim(wolf ?? boss, wp[p.weaponIdx], SAN, i, seed, dodge, loi);
    run(1 / 60);
    do_.trum(boss);
  }
  release();
  return { ...do_.ket(false, MAX_FIGHT_SEC), con };
}
