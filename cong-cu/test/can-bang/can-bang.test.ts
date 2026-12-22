// Đo cân bằng: npm run can-bang. Khung cho phép ghi ở docs/05-can-bang.md
import { describe, expect, it } from 'vitest';
import { keys } from '../../../src/core/input';
import { skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { castSlot } from '../../../src/skills';
import type { ElementId, PathId, WeaponId } from '../../../src/types';
import { damageDuring, dummies, ELEMENTS_ALL, open, release, run, WEAPONS_ALL } from '../san';

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const pair = (w: WeaponId): any => [w, w == 'kiem' ? 'dao' : 'kiem'];
const place = (w: WeaponId, n: number) => {
  const d = w == 'cung' || w == 'truong' ? 80 : 30;
  dummies(
    n > 1
      ? [
          [d, 0],
          [d + 14, -20],
          [d + 14, 20],
          [d + 34, 0],
        ]
      : [[d, 0]],
  );
};
const stay = () => {
  game.p.x += (340 - game.p.x) * 0.2;
  game.p.y += (330 - game.p.y) * 0.2;
};

function comboDps(w: WeaponId, el: ElementId, n: number) {
  open({ wp: pair(w), root: [el] }, 'train', 11);
  place(w, n);
  keys.KeyJ = 1;
  const d = damageDuring(() => run(40, stay)) / 40;
  release();
  return d;
}

function rotationDps(w: WeaponId, path: PathId[], n: number) {
  open({ wp: pair(w), root: ['kim', 'bang', 'loi'], path }, 'fight', 11);
  game.wave = 9;
  place(w, n);
  const slots = skillSlots();
  keys.KeyJ = 1;
  const d =
    damageDuring(() =>
      run(60, (i) => {
        stay();
        game.p.hp = game.p.max;
        if (i % 30) return;
        for (let j = slots.length - 2; j >= 0; j--) {
          const before = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > before) break;
        }
      }),
    ) / 60;
  release();
  return d;
}

/** Bot đứng đúng tầm, đánh và ra chiêu, KHÔNG né */
function fight(reg: any, org: any, path: PathId[], root: ElementId[], wp: any, n: number) {
  open({ reg, org, path, root, wp }, 'fight', n);
  const p = game.p;
  let low = 1;
  let i = 0;
  for (; i < 60 * 240 && !game.over; i++) {
    release();
    let near: any = null;
    let d = 1e9;
    for (const e of game.foes) {
      const q = Math.hypot(e.x - p.x, e.y - p.y);
      if (q < d) ((d = q), (near = e));
    }
    if (near) {
      const far = ({ cung: 120, truong: 110 } as any)[wp[p.weaponIdx]] ?? 26;
      const s = d > far + near.r ? 1 : d < far * 0.6 ? -1 : 0;
      const dx = s * (near.x - p.x);
      const dy = s * (near.y - p.y);
      if (dx > 6) keys.KeyD = 1;
      if (dx < -6) keys.KeyA = 1;
      if (dy > 6) keys.KeyS = 1;
      if (dy < -6) keys.KeyW = 1;
    }
    keys.KeyJ = 1;
    if (i % 30 == 0) {
      const last = skillSlots().length - 1;
      for (let j = last; j >= 0; j--) {
        const before = game.casts ?? 0;
        if (j == last && p.hp > p.max * 0.7) continue;
        castSlot(j);
        if ((game.casts ?? 0) > before) break;
      }
    }
    run(1 / 60);
    low = Math.min(low, p.hp / p.max);
  }
  release();
  return { win: !!game.over?.win, giay: Math.round(i / 60), mauThapNhat: Math.round(low * 100) };
}

describe('cân bằng', () => {
  it.each([1, 4])('chuỗi đòn, %i mục tiêu: linh căn lệch không quá 40% so với trung bình của vũ khí đó', (n) => {
    const table: Record<string, any> = {};
    const means: number[] = [];
    for (const w of WEAPONS_ALL) {
      const row = ELEMENTS_ALL.map((e) => comboDps(w, e, n));
      const mean = avg(row);
      means.push(mean);
      table[w] = { ...Object.fromEntries(ELEMENTS_ALL.map((e, i) => [e, Math.round(row[i])])), tb: Math.round(mean) };
      row.forEach((v, i) => expect(Math.abs(v / mean - 1), `${w} ${ELEMENTS_ALL[i]}`).toBeLessThan(0.4));
    }
    console.log(`Sát thương mỗi giây của chuỗi đòn, ${n} mục tiêu`);
    console.table(table);
    if (n == 1) for (const [i, m] of means.entries()) expect(Math.abs(m / avg(means) - 1), WEAPONS_ALL[i]).toBeLessThan(0.25);
  });

  it('vòng khởi, nối, hợp: vũ khí lệch không quá 35% khi đánh một mục tiêu', () => {
    const table: Record<string, any> = {};
    const ones: number[] = [];
    const sets: [string, PathId[]][] = [
      ['linh', ['linh']],
      ['the', ['the']],
      ['hon', ['hon']],
      ['ca 3', ['linh', 'the', 'hon']],
    ];
    for (const w of WEAPONS_ALL) {
      const one = sets.map(([, p]) => rotationDps(w, p, 1));
      const four = sets.map(([, p]) => rotationDps(w, p, 4));
      ones.push(avg(one));
      table[w] = Object.fromEntries(sets.map(([n], i) => [n, `${Math.round(one[i])} / ${Math.round(four[i])}`]));
    }
    console.log('Sát thương mỗi giây cả bộ chiêu: 1 mục tiêu / 4 mục tiêu');
    console.table(table);
    for (const [i, m] of ones.entries()) expect(Math.abs(m / avg(ones) - 1), WEAPONS_ALL[i]).toBeLessThan(0.35);
  });

  it('bot không né vẫn thắng từ 60% đến 98% số trận', () => {
    const regs = ['truc', 'tuyet', 'viem', 'dao'];
    const orgs = ['tien', 'ma', 'yeu'];
    const roots: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['kim', 'phong', 'tho'], ['moc']];
    const rows: any[] = [];
    let k = 0;
    for (const w of WEAPONS_ALL)
      for (const path of [['linh'], ['the', 'hon'], ['linh', 'the', 'hon']] as PathId[][])
        for (const n of [1, 2]) {
          const wp = [w, WEAPONS_ALL[(WEAPONS_ALL.indexOf(w) + 3) % 6]];
          const r = fight(regs[k % 4], orgs[k % 3], path, roots[(k >> 1) % 4], wp, k + 1);
          rows.push({
            vu_khi: w,
            dai_dao: path.join('+'),
            xuat_than: orgs[k % 3],
            linh_can: roots[(k >> 1) % 4].join('+'),
            lan: n,
            ...r,
          });
          k++;
        }
    console.table(rows);
    const rate = rows.filter((r) => r.win).length / rows.length;
    console.log(`Tỷ lệ thắng ${Math.round(rate * 100)}%`);
    expect(rate).toBeGreaterThanOrEqual(0.6);
    expect(rate).toBeLessThanOrEqual(0.98);
  });
});
