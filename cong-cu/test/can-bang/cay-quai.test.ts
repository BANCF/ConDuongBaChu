// Đo tốc độ cày quái của sáu vũ khí ở Tuyết Nguyên và linh thạch kiếm được mỗi phút (T32, docs/38).
// Bot luôn đủ sinh lực, đuổi con gần nhất, giữ đòn thường và ra chiêu ngay khi hồi, không né.
import { afterAll, describe, expect, it } from 'vitest';
import { junkValue } from '../../../src/core/da-bao';
import { banTrangBi } from '../../../src/core/gia';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { open, release, run, WEAPONS_ALL } from '../san';

/** CAY=kiem,dao để đo riêng vài vũ khí; PHUT và HAT để đo lâu hơn khi chỉnh số */
const ONLY = process.env.CAY?.split(',') ?? WEAPONS_ALL;
const MINUTES = Number(process.env.PHUT ?? 2);
const SEEDS = (process.env.HAT ?? '3,11').split(',').map(Number);
const FAR: Partial<Record<WeaponId, number>> = { cung: 110, truong: 100 };

function farm(w: WeaponId, n: number) {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', org: 'tien', path: ['linh', 'the'], root: ['bang', 'loi'], wp: [w] }, 'world', n);
  enterZone('bt_nguyen', 'tay');
  run(1);
  const seen = new Set<any>();
  const slots = skillSlots();
  run(MINUTES * 60, (i) => {
    const p = game.p;
    p.hp = p.max;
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
    if (!near) {
      return;
    }
    const far = (FAR[w] ?? 24) + near.r;
    const s = d > far ? 1 : d < far * 0.55 ? -1 : 0;
    const dx = s * (near.x - p.x);
    const dy = s * (near.y - p.y);
    if (dx > 5) keys.KeyD = 1;
    if (dx < -5) keys.KeyA = 1;
    if (dy > 5) keys.KeyS = 1;
    if (dy < -5) keys.KeyW = 1;
    if (d < far + 30) {
      keys.KeyJ = 1;
      if (i % 20 == 0) {
        for (let j = slots.length - 2; j >= 0; j--) {
          const was = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > was) break;
        }
      }
    }
  });
  release();
  // thu về mỗi phút: linh thạch nhặt được, cộng tiền bán hết tạp vật và trang bị ở Đa Bảo Các
  const all = prog.coin + junkValue() + prog.gear.bag.reduce((a, i) => a + banTrangBi(i), 0);
  return { kills: seen.size / MINUTES, coin: prog.coin / MINUTES, all: all / MINUTES };
}

describe('cày quái', () => {
  afterAll(() => setProgress(defaultProgress()));
  // Kiếm từng cày nhanh hơn trung bình năm món kia 48%; T32 hạ xuống còn khoảng 10%, giữ không cho vọt lại.
  it('kiếm cày quái không nhanh hơn trung bình năm vũ khí kia quá 20%', () => {
    const rows = WEAPONS_ALL.filter((w) => ONLY.includes(w)).map((w) => {
      const r = SEEDS.map((n) => farm(w, n));
      const avg = (f: (q: (typeof r)[0]) => number) => r.reduce((a, q) => a + f(q), 0) / r.length;
      return { w, kills: avg((q) => q.kills), coin: avg((q) => q.coin), all: avg((q) => q.all) };
    });
    const mean = rows.reduce((a, r) => a + r.kills, 0) / rows.length;
    console.table(
      rows.map((r) => ({
        vuKhi: r.w,
        quaiMoiPhut: +r.kills.toFixed(1),
        linhThach: Math.round(r.coin),
        thuVe: Math.round(r.all),
        soVoiTB: `${((r.kills / mean - 1) * 100).toFixed(0)}%`,
      })),
    );
    if (process.env.CAY) {
      return;
    }
    const kiem = rows.find((r) => r.w == 'kiem')!.kills;
    const rest = rows.filter((r) => r.w != 'kiem');
    expect(kiem / (rest.reduce((a, r) => a + r.kills, 0) / rest.length)).toBeLessThan(1.2);
  });
});
