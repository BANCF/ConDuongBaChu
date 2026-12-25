// Quy chuẩn dữ liệu trang bị, phẩm cấp và cuốn sách (T31): docs/37, docs/02, docs/03.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { ARTS, ART_STAT_NAME } from '../../../src/data/cong-phap';
import { CAP } from '../../../src/data/pham-cap';
import { LINH_THACH } from '../../../src/data/gia';
import { SKILLS } from '../../../src/data/skills';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import {
  AFFIX,
  GEAR,
  GEAR_KIND_NAME,
  GEAR_SLOTS,
  PASSIVES,
  PHAP_BAO_NHOM,
  TINH_THACH,
  YEU_COT,
} from '../../../src/data/trang-bi';
import { ELEMENTS_ALL, ROOT, WEAPONS_ALL } from '../san';
import { WEAPONS } from '../../../src/data/weapons';

const gear = Object.entries(GEAR);

describe('dữ liệu trang bị', () => {
  it('mỗi món có hình trong atlas, nội tại có thật, hệ có thật, chỉ số chính dưới 25% (Địa cấp trở lên nhân theo sức của cấp, T56), có mã bộ hình để mặc sau này', () => {
    const stats = new Set(Object.keys(ART_STAT_NAME).filter((s) => s != 'el'));
    for (const a of AFFIX) expect(stats.has(a.s), a.s).toBe(true);
    for (const [k, d] of gear) {
      expect(ATLAS[d.ic], `${k}: ${d.ic}`).toBeTruthy();
      expect(PASSIVES[d.p], k).toBeTruthy();
      expect(ELEMENTS_ALL).toContain(d.el);
      expect(stats.has(d.main[0]), k).toBe(true);
      expect(d.main[1]).toBeGreaterThan(0);
      expect(d.main[1], k).toBeLessThanOrEqual((0.25 * Math.max(CAP[d.cap].suc, CAP[1].suc)) / CAP[1].suc + 1e-9);
      expect(d.look, k).toMatch(/^[a-z0-9_]+$/);
      expect(!!d.nhom, k).toBe(d.k == 'phapBao');
      expect(!!d.w, k).toBe(d.k == 'vuKhi');
    }
    for (const s of [...GEAR_SLOTS, YEU_COT, TINH_THACH, ...LINH_THACH.pham]) expect(ATLAS[s.ic], s.n).toBeTruthy();
  });

  it('sáu vũ khí đều có món đầu tiên trùng tên với data/weapons.ts và ít nhất một món rơi', () => {
    for (const w of WEAPONS_ALL) {
      expect(GEAR[w + '_dau']).toMatchObject({ n: WEAPONS[w].n, w, dau: true });
      expect(gear.filter(([, d]) => d.w == w && !d.dau).length, w).toBeGreaterThanOrEqual(1);
    }
    for (const k of Object.keys(GEAR_KIND_NAME))
      expect(gear.filter(([, d]) => d.k == k && !d.dau).length, k).toBeGreaterThanOrEqual(2);
    expect(new Set(gear.map(([, d]) => d.nhom).filter(Boolean)).size).toBeLessThanOrEqual(Object.keys(PHAP_BAO_NHOM).length);
  });

  it('tên 2 đến 5 chữ, không trùng; mô tả là câu trọn, tối đa 110 ký tự, không gạch ngang dài, không tên game khác', () => {
    const names = [...gear.map(([, d]) => d.n), ...Object.values(PASSIVES).map((p) => p.n)];
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) {
      expect(n.split(/\s+/).length, n).toBeGreaterThanOrEqual(2);
      expect(n.split(/\s+/).length, n).toBeLessThanOrEqual(5);
    }
    for (const d of [...gear.map(([, q]) => q.d), ...Object.values(PASSIVES).map((p) => p.d)]) {
      expect(d.length, d).toBeLessThanOrEqual(110);
      expect(d.trim().endsWith('.'), d).toBe(true);
      expect(d).not.toMatch(/[–—]/);
    }
    expect(JSON.stringify([GEAR, PASSIVES, NPCS])).not.toMatch(/bát hoang|võ lâm|soul knight|quỷ cốc|genshin|hades/i);
  });

  it('mọi công pháp và chiêu có bìa sách, trúc giản đúng phẩm trong atlas', () => {
    for (const [k, a] of Object.entries(ARTS)) {
      const g = a.g < 8 ? a.g : 4 + (a.g % 4);
      expect(ATLAS[`bk/${a.el ?? 'khong'}/${g}`], k).toBeTruthy();
    }
    for (const k of Object.keys(SKILLS)) {
      const w = k.split('_')[0];
      for (const g of [0, 1, 2, 3])
        expect(ATLAS[`tg/${(WEAPONS_ALL as string[]).includes(w) ? w : 'khac'}/${g}`], k).toBeTruthy();
    }
  });
});

describe('cuốn sách', () => {
  const css = readFileSync(join(ROOT, 'src/styles/sach.css'), 'utf8');
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  it('chữ nhỏ nhất 13px', () => {
    for (const m of css.matchAll(/font(?:-size)?:[^;}]*?(\d+)px/g)) expect(+m[1], m[0]).toBeGreaterThanOrEqual(13);
  });

  it('chữ mực, chữ son trên giấy cũ đủ tương phản 4,5:1', () => {
    // màu giấy đậm nhất và nhạt nhất trong sach-ve.ts
    const tok = (n: string) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`))![1];
    for (const bg of ['#dcc79c', '#d1b98b']) {
      for (const fg of ['muc', 'muc2', 'son-dam']) expect(contrast(tok(fg), bg), `${fg} trên ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast('#1d4a19', bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
