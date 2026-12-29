// Bot đấu chúa vùng (T78): người cùng cảnh giới với nó, biết chờ, để ý được loi.y phần vùng đỏ. Lối đi đứng ở bot-ne.ts.

import { WATER_MASK } from '../../src/assets';
import { hoaHinh } from '../../src/core/di-vat';
import { spareHeal } from '../../src/core/dan-duoc';
import { drinkPotion } from '../../src/core/hero-actions';
import { isBangHoiSinh } from '../../src/core/hoi-sinh';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { game } from '../../src/core/state';
import { world } from '../../src/core/world';
import { DI_VAT, type DiId } from '../../src/data/di-vat';
import { ZONES } from '../../src/data/the-gioi/dai-luc';
import type { ElementId, OriginId, PathId, WeaponId } from '../../src/types';
import { bamPhim, dongHo, type KetQua, type LoiDanh } from './bot-ne';
import { ROOT, open, release, run, seed as gieo } from './san';
import { docNuoc } from './doc-nuoc';

const MAX_SEC = 330;

export function dauChuaVung(
  id: string,
  org: OriginId,
  path: PathId[],
  root: ElementId[],
  w: WeaponId,
  seed: number,
  ne: boolean,
  loi: LoiDanh = {},
): KetQua {
  // hình hóa của dị vật (T58) không nằm trong bãi nào: nó hiện ở chỗ có dị tượng, cảnh giới lấy của khu
  const di = Object.hasOwn(DI_VAT, id) ? DI_VAT[id as DiId] : null;
  const zone = di ? ZONES[di.zone] : Object.values(ZONES).find((z) => z.packs.some((p) => p.loai === id))!;
  const pack = di ? { realm: di.rs[0], stage: di.rs[1] } : zone.packs.find((p) => p.loai === id)!;
  WATER_MASK[zone.id] ??= docNuoc(`${ROOT}public/assets/nen/${zone.bg ?? zone.id}.nuoc`);
  setProgress({ ...defaultProgress(), realm: pack.realm, stage: pack.stage });
  gieo(seed);
  loi.sam?.();
  open({ reg: zone.region, org, path, root, wp: [w] }, 'world', seed);
  enterZone(zone.id, zone.gates[0].id);
  const cho = di?.cho[seed % di.cho.length];
  const boss = cho ? hoaHinh({ id: id as DiId, x: cho[0], y: cho[1], t: 1, vua: null }) : game.foes.find((e) => e.loai === id)!;
  const p = game.p;
  game.foes = [boss];
  p.x = boss.x;
  p.y = boss.y + 70;
  const nha = boss.home ?? { x: boss.x, y: boss.y };
  const do_ = dongHo();
  for (let i = 0; i < 60 * MAX_SEC; i++) {
    do_.nguoi();
    release();
    if (boss.dead || boss.hp <= 0) return do_.ket(true, Math.round(i / 60));
    if (world.zone?.id !== zone.id || isBangHoiSinh()) return do_.ket(false, Math.round(i / 60));
    if (p.hp < p.max * 0.52 && p.potions + spareHeal() > 0 && p.potionT <= 0) drinkPotion();
    bamPhim(boss, w, { x: nha.x, y: nha.y, r: 190 }, i, seed, ne, loi);
    run(1 / 60);
    do_.trum(boss);
  }
  release();
  return do_.ket(false, MAX_SEC);
}
