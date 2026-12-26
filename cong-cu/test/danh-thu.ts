// Người máy đánh thử một khu, dùng chung cho các bài đo cân bằng khu Trúc Cơ (T35): đuổi con gần nhất, ra chiêu khi hồi, không né,
// máu đầy lại mỗi nhịp; đo số con hạ mỗi phút và sinh lực mất.
import { readFileSync } from 'node:fs';
import { WATER_MASK } from '../../src/assets';
import { keys } from '../../src/core/input';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { skillSlots } from '../../src/core/rules';
import { game } from '../../src/core/state';
import { LORDS } from '../../src/data/chua-vung';
import { ZONES } from '../../src/data/the-gioi/dai-luc';
import { castSlot } from '../../src/skills';
import type { RegionId, WeaponId } from '../../src/types';
import { ROOT, open, release, run } from './san';

const FAR: Partial<Record<WeaponId, number>> = { cung: 110, truong: 100 };

/** Đánh trong khu này một lúc; `lord` thì chỉ nhắm chúa vùng và dừng khi nó gục; `still` thì đứng yên chịu đòn;
 *  `free`: đi thẳng mà kẹt sau vách quá một giây rưỡi thì đặt lại cạnh con gần nhất, như người chơi đi vòng */
export function fight(
  reg: RegionId,
  zone: string,
  realm: number,
  stage: number,
  w: WeaponId,
  sec: number,
  lord = false,
  still = false,
  free = false,
) {
  WATER_MASK[zone] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${ZONES[zone].bg ?? zone}.nuoc.bin`));
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg, org: 'tien', path: ['linh', 'the'], root: ['hoa', 'loi'], wp: [w] }, 'world', 7);
  enterZone(zone, ZONES[zone].gates[0].id);
  const boss = lord ? game.foes.find((e) => e.loai && LORDS[e.loai]) : null;
  if (boss) {
    game.foes = [boss];
    game.p.x = boss.x;
    game.p.y = boss.y + 70;
  }
  run(0.6);
  const seen = new Set<any>();
  const slots = skillSlots();
  let lost = 0;
  let t = 0;
  let last = game.p.hp;
  let keo = false;
  const mark = { x: game.p.x, y: game.p.y };
  run(sec, (i) => {
    const p = game.p;
    if (boss && (boss.dead || boss.hp <= 0)) return;
    t = i / 60;
    lost += Math.max(0, last - p.hp);
    p.hp = p.max;
    last = p.hp;
    release();
    let near: any = null;
    let d = 1e9;
    for (const e of game.foes) {
      if (e.dead || e.hp <= 0) {
        seen.add(e);
        continue;
      }
      const q = Math.hypot(e.x - p.x, e.y - p.y);
      if (q < d) {
        d = q;
        near = e;
      }
    }
    if (!near || still) return;
    const far = (FAR[w] ?? 24) + near.r;
    if (free && i % 90 == 89) {
      if (d > far + 30 && Math.hypot(p.x - mark.x, p.y - mark.y) < 30) {
        p.x = near.x + ((p.x - near.x) / d) * 60;
        p.y = near.y + ((p.y - near.y) / d) * 60;
      }
      mark.x = p.x;
      mark.y = p.y;
    }
    // chúa vùng ra khỏi hang quá xa thì bỏ về và hồi đầy máu. Như người chơi biết giữ bãi: thấy nó (hay mình) xa hang thì lùi về phía hang
    // cho nó đuổi theo, vừa lùi vừa đánh, về gần rồi mới đứng lại đánh tiếp
    const nha = boss?.home;
    const xa = nha ? Math.max(Math.hypot(p.x - nha.x, p.y - nha.y), Math.hypot(boss!.x - nha.x, boss!.y - nha.y)) : 0;
    if (xa > 170) keo = true;
    else if (xa < 100) keo = false;
    const s = d > far ? 1 : d < far * 0.55 && xa < 150 ? -1 : 0;
    const dx = keo ? boss.home!.x - p.x : s * (near.x - p.x);
    const dy = keo ? boss.home!.y - p.y : s * (near.y - p.y);
    if (dx > 5) keys.KeyD = 1;
    if (dx < -5) keys.KeyA = 1;
    if (dy > 5) keys.KeyS = 1;
    if (dy < -5) keys.KeyW = 1;
    if (d < far + 30) {
      keys.KeyJ = 1;
      if (i % 20 == 0)
        for (let j = slots.length - 2; j >= 0; j--) {
          const was = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > was) break;
        }
    }
  });
  release();
  return { kills: (seen.size / sec) * 60, lost: lost / game.p.max / Math.max(1, seen.size), t, total: lost / game.p.max };
}
