// Quy chuẩn tên gọi, chữ và số liệu: docs/02-chuan-my-thuat.md, docs/04-he-chieu-thuc.md, docs/05-can-bang.md
import { capOf } from '../../../src/core/pham-cap';
import { LINH_LUC } from '../../../src/data/canh-gioi';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ATLAS, SOUND_IDS } from '../../../src/assets';
import { ORIGINS, PATHS } from '../../../src/data/builds';
import { COMBOS } from '../../../src/data/combos';
import { ELEMENT_TITLE, ELEMENTS, REACTIONS } from '../../../src/data/elements';
import { FOES, WAVES } from '../../../src/data/foes';
import { HEAVY_ICON, SKILL_ICON, WEAPON_ICON } from '../../../src/data/icons';
import { BEASTS, BODIES } from '../../../src/data/ngoai-hinh';
import { REGIONS } from '../../../src/data/regions';
import { SKILLS } from '../../../src/data/skills';
import { CHOT_DUOI, YEU_TAM } from '../../../src/data/yeu-tam';
import { FINISHER_TEXT, HEAVY_TEXT, SEAL_INFO, WEAPON_TITLE, WEAPONS } from '../../../src/data/weapons';
import { ELEMENTS_ALL, ROOT, WEAPONS_ALL } from '../san';

const skill = Object.entries(SKILLS);
const words = (s: string) => s.trim().split(/\s+/).length;

describe('đủ bộ', () => {
  it('mỗi vũ khí có khởi, 3 chiêu nối, hợp, khí ấn, chuỗi đòn', () => {
    for (const w of WEAPONS_ALL) {
      for (const s of ['k', 'linh', 'the', 'hon', 'h']) expect(SKILLS[`${w}_${s}`], `${w}_${s}`).toBeTruthy();
      for (const t of [WEAPONS, SEAL_INFO, HEAVY_TEXT, WEAPON_TITLE, WEAPON_ICON, HEAVY_ICON] as any[])
        expect(t[w], w).toBeTruthy();
      expect(COMBOS[w].length, w).toBeGreaterThanOrEqual(3);
    }
  });

  it('đủ 48 ô mô tả vũ khí và linh căn, không ô nào trùng nhau', () => {
    const all = ELEMENTS_ALL.flatMap((e) => WEAPONS_ALL.map((w) => (FINISHER_TEXT as any)[e][w]));
    expect(all.filter(Boolean).length).toBe(48);
    expect(new Set(all).size).toBe(48);
  });

  it('phản ứng viết đúng thứ tự khóa và dùng linh căn có thật', () => {
    for (const k of Object.keys(REACTIONS)) {
      expect(k.split('+').sort().join('+')).toBe(k);
      for (const e of k.split('+')) expect(ELEMENTS_ALL).toContain(e);
    }
  });
});

describe('tên và chữ', () => {
  it('tên chiêu 3 đến 5 chữ, viết hoa từng chữ, không trùng', () => {
    const names = skill.map(([, s]) => s.n);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) {
      expect(words(n), n).toBeGreaterThanOrEqual(3);
      expect(words(n), n).toBeLessThanOrEqual(5);
      for (const c of n.split(' ')) expect(c[0], n).toBe(c[0].toUpperCase());
    }
  });

  it('mô tả là câu trọn, tối đa 110 ký tự, không có gạch ngang dài', () => {
    for (const [k, s] of skill) {
      expect(s.d.length, k).toBeLessThanOrEqual(110);
      expect(s.d, k).toMatch(/\.$/);
      expect(s.d, k).not.toMatch(/[—–]/);
    }
  });

  it('không mượn tên game khác', () => {
    const all = JSON.stringify([
      ELEMENTS,
      ELEMENT_TITLE,
      REACTIONS,
      FOES,
      REGIONS,
      SKILLS,
      WEAPONS,
      HEAVY_TEXT,
      SEAL_INFO,
      ORIGINS,
      PATHS,
    ]);
    expect(all).not.toMatch(/bát hoang|soul knight|quỷ cốc|genshin|hades/i);
  });
});

describe('số liệu trong khung cho phép', () => {
  // T56 đợt 2 (docs/77): linh lực tối đa lớn dần theo cảnh giới nên trần cũng theo đó, thầy dặn chiêu càng về sau càng tốn
  it('khởi 4 đến 7 giây, nối 5 đến 10, hợp 12 đến 20; linh lực không quá 50, sách cấp cao không quá 55% thanh linh lực lúc chép được', () => {
    const range: Record<string, [number, number]> = { k: [4, 7], h: [12, 20], linh: [5, 10], the: [5, 10], hon: [5, 10] };
    for (const [k, s] of skill) {
      const r = range[k.split('_')[1]];
      if (r) expect(s.cd >= r[0] && s.cd <= r[1], k).toBe(true);
      const cap = capOf(s.g ?? 0);
      const [bac, ky] = TU_VI_CAN[s.g ?? 0];
      const day = LINH_LUC.goc + LINH_LUC.dai * (bac - 1) + LINH_LUC.ky * (ky - 1);
      expect(s.mp, k).toBeLessThanOrEqual(cap ? day * 0.55 : 50);
    }
  });

  it('chuỗi đòn: nhịp cuối mạnh nhất tính theo cả đòn, tổng hệ số mỗi giây từ 1,5 đến 2,6', () => {
    const hits: any = { thuong: [1, 2, 1, 1], cung: [1, 1, 3], truong: [1, 2, 1] };
    for (const w of WEAPONS_ALL) {
      const c = COMBOS[w].map((s, i) => s.coef * (hits[w]?.[i] ?? 1));
      expect(Math.max(...c), w).toBe(c[c.length - 1]);
      const rate = c.reduce((a, b) => a + b, 0) / COMBOS[w].reduce((a, s) => a + s.duration, 0);
      expect(rate, w).toBeGreaterThan(1.5);
      expect(rate, w).toBeLessThan(2.6);
    }
  });

  it('đợt quái chỉ dùng loại có thật', () => {
    for (const w of WAVES) for (let i = 0; i < w.length; i += 2) expect((FOES as any)[w[i]], String(w[i])).toBeTruthy();
  });
});

describe('hình và âm thanh', () => {
  it('mọi biểu tượng có trong atlas cho cả 8 linh căn', () => {
    const icons = [...Object.values(SKILL_ICON), ...Object.values(HEAVY_ICON)]
      .map((i) => i[0])
      .concat(Object.values(WEAPON_ICON) as string[]);
    for (const i of icons) for (const e of ELEMENTS_ALL) expect(ATLAS[i.replace('E', e)], i).toBeTruthy();
  });

  it('mọi cảnh vật, quái, boss của vùng có trong atlas', () => {
    for (const r of Object.values(REGIONS)) {
      for (const p of [...r.tree, ...r.deco, ...r.land]) expect(ATLAS['p/' + p], p).toBeTruthy();
      for (const f of Object.values(r.foe)) for (let i = 0; i < 6; i++) expect(ATLAS[`m/${f[0]}/${i}`], f[0]).toBeTruthy();
      for (let i = 0; i < 5; i++) expect(ATLAS[`b/${r.boss[0]}/${i}`], r.boss[0]).toBeTruthy();
    }
  });

  it('mọi dáng nhân vật có cách cầm đủ 6 vũ khí, 3 hướng, 14 khung (T13)', () => {
    const sheet = JSON.parse(readFileSync(`${ROOT}public/assets/hinh/than/than.json`, 'utf8'));
    for (const b of Object.keys(BODIES))
      for (const w of WEAPONS_ALL) for (let d = 0; d < 3; d++) expect(sheet.dang[b].tay[w][d], `${b}/${w}/${d}`).toHaveLength(14);
  });

  it('mỗi yêu hình có tấm riêng, khung chân dung để dùng tạm và hư ảnh trong atlas (T51)', () => {
    for (const b of Object.values(BEASTS)) {
      expect(b.tam.length, b.n).toBeGreaterThan(0);
      for (const t of b.tam) expect(YEU_TAM[t], `${b.n} ${t}`).toHaveLength(4);
      for (const f of [`${b.art}/0/0`, b.hu]) expect(ATLAS[f], `${b.n} ${f}`).toBeTruthy();
    }
    expect(CHOT_DUOI.map((q) => q.length)).toEqual([9, 9, 9, 9]);
  });

  it('danh sách âm thanh không trùng', () => expect(new Set(SOUND_IDS).size).toBe(SOUND_IDS.length));
});
