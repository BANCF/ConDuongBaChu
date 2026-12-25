// Đo yêu thân của Yêu tu (T19, T48): năm bản thể phải ngang tầm nhau, hóa hình phải đáng, và không vượt quá hai xuất thân kia.
import { describe, expect, it } from 'vitest';
import { keys } from '../../../src/core/input';
import { castSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { castSlot } from '../../../src/skills';
import type { BeastId, OriginId, WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, release, run } from '../san';

const BEAST_IDS: BeastId[] = ['ho_ly', 'ho', 'xa', 'ung', 'quy'];
const NAME: Record<string, string> = { ho_ly: 'Hồ tộc', ho: 'Hổ tộc', xa: 'Xà tộc', ung: 'Ưng tộc', quy: 'Quy tộc' };
const ROOTS: any[] = [['hoa'], ['bang', 'loi'], ['kim', 'moc', 'tho']];
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
/** một con, bốn con đứng cụm, sáu con tản ra */
const PLACES: Record<string, [number, number][]> = {
  '1 con': [[30, 0]],
  '4 con cụm': [
    [30, 0],
    [44, -20],
    [44, 20],
    [64, 0],
  ],
  '6 con tản': [
    [34, 0],
    [-30, 26],
    [10, -44],
    [70, 30],
    [80, -36],
    [-54, -20],
  ],
};

function spin(
  origin: OriginId,
  beast: BeastId | undefined,
  wp: WeaponId,
  root: any,
  at: [number, number][],
  s: number,
  hold: 'luon' | 'khong' | 'hoi',
) {
  open({ org: origin, beast, wp: [wp, wp == 'kiem' ? 'dao' : 'kiem'], root, path: ['linh'] }, 'fight', 17);
  game.wave = 9;
  dummies(at);
  const p = game.p;
  keys.KeyJ = 1;
  const d =
    damageDuring(() =>
      run(s, (i) => {
        p.x += (340 - p.x) * 0.2;
        p.y += (330 - p.y) * 0.2;
        p.hp = p.max;
        if (hold == 'luon') {
          p.form = 5;
        }
        if (i % 20) return;
        const n = castSlots().length;
        // ở hình người: ô cuối là chiêu xuất thân
        const last = p.form > 0 || hold != 'khong' ? n - 1 : n - 2;
        for (let j = last; j >= 0; j--) {
          const before = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > before) break;
        }
      }),
    ) / s;
  release();
  return d;
}

describe('yêu thân', () => {
  it('năm bản thể ngang tầm: sát thương khi hóa hình lệch không quá 20% so với trung bình', () => {
    const table: Record<string, any> = {};
    const all: Record<string, number> = {};
    for (const b of BEAST_IDS) {
      const row = Object.entries(PLACES).map(
        ([n, at]) => [n, avg(ROOTS.map((r) => spin('yeu', b, 'kiem', r, at, 24, 'luon')))] as [string, number],
      );
      table[NAME[b]] = Object.fromEntries(row.map(([n, v]) => [n, Math.round(v)]));
      // đánh lẻ quan trọng ngang đánh bầy
      all[b] = row[0][1] / 1 + (row[1][1] / 4 + row[2][1] / 6) * 1.5;
    }
    console.log('Sát thương mỗi giây khi ở yêu hình');
    console.table(table);
    const m = avg(Object.values(all));
    for (const b of BEAST_IDS)
      expect(Math.abs(all[b] / m - 1), `${NAME[b]} ${Math.round(all[b])} / ${Math.round(m)}`).toBeLessThan(0.2);
  });

  it('cả vòng 60 giây: hóa hình hơn không hóa hình, và ba xuất thân lệch không quá 25%', () => {
    const table: Record<string, any> = {};
    const wps: WeaponId[] = ['kiem', 'quyen', 'truong'];
    const val = (o: OriginId, b: BeastId | undefined, hold: 'khong' | 'hoi') =>
      avg(
        wps.map((w) =>
          avg(
            [PLACES['1 con'], PLACES['4 con cụm']].map((at, i) => spin(o, b, w, ['hoa', 'bang'], at, 60, hold) / (i ? 2.4 : 1)),
          ),
        ),
      );
    const bare = val('yeu', 'ho_ly', 'khong');
    const beasts = BEAST_IDS.map((b) => val('yeu', b, 'hoi'));
    const tien = val('tien', undefined, 'hoi');
    const ma = val('ma', undefined, 'hoi');
    BEAST_IDS.forEach(
      (b, i) => (table[NAME[b]] = { 'mỗi giây': Math.round(beasts[i]), 'so không hóa hình': (beasts[i] / bare).toFixed(2) }),
    );
    table['Không hóa hình'] = { 'mỗi giây': Math.round(bare) };
    table['Tiên tu'] = { 'mỗi giây': Math.round(tien) };
    table['Ma tu'] = { 'mỗi giây': Math.round(ma) };
    console.log('Vòng chiêu 60 giây, trung bình kiếm, quyền, trượng');
    console.table(table);
    for (const [i, v] of beasts.entries()) expect(v / bare, NAME[BEAST_IDS[i]]).toBeGreaterThan(1.02);
    const three = [avg(beasts), tien, ma];
    for (const v of three) expect(Math.abs(v / avg(three) - 1)).toBeLessThan(0.25);
  });
});
