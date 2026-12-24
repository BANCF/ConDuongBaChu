// Quy chuẩn dữ liệu giá và tạp vật (T32, docs/38): mọi giá nằm ở data/gia.ts, tạp vật có hình, có quái để lại.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { BAN_LAI, GIA_GOC, GIA_REN, LINH_THACH } from '../../../src/data/gia';
import { QUAI } from '../../../src/data/quai';
import { REGIONS } from '../../../src/data/regions';
import { TAP_VAT, TAP_VAT_CUA, TAP_VAT_PHAM } from '../../../src/data/tap-vat';
import { REN } from '../../../src/data/trang-bi';
import { ROOT } from '../san';

describe('quy chuẩn giá', () => {
  it('mỗi bảng đủ bốn phẩm và tăng dần; bốn linh thạch có hình riêng', () => {
    for (const [k, l] of Object.entries(GIA_GOC)) {
      expect(l, k).toHaveLength(4);
      for (let i = 1; i < 4; i++) expect(l[i], k).toBeGreaterThan(l[i - 1]);
    }
    expect(GIA_REN.cuong).toHaveLength(REN.max);
    for (const v of Object.values(BAN_LAI)) expect(v).toBeLessThanOrEqual(1);
    expect(new Set(LINH_THACH.pham.map((p) => p.ic)).size).toBe(4);
    for (const p of LINH_THACH.pham) expect(ATLAS[p.ic], p.ic).toBeTruthy();
  });

  it('không tệp nào ngoài data/gia.ts tự khai giá riêng', () => {
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
    for (const f of walk(join(ROOT, 'src')).filter((q) => q.endsWith('.ts') && !/data[\\/]gia\.ts$/.test(q)))
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/\b(?:GIA_[A-Z_]+|COIN_[A-Z_]+)\s*(?::[^=]+)?=\s*[[{\d]/);
  });
});

describe('tạp vật', () => {
  it('tên 2 đến 5 chữ, có hình, mô tả là câu trọn dưới 110 ký tự', () => {
    expect(TAP_VAT_PHAM).toHaveLength(4);
    for (const [k, d] of Object.entries(TAP_VAT)) {
      expect(ATLAS[d.ic], k).toBeTruthy();
      expect(d.n.split(' ').length, d.n).toBeGreaterThanOrEqual(2);
      expect(d.n.split(' ').length, d.n).toBeLessThanOrEqual(5);
      expect(d.d.length, d.n).toBeLessThanOrEqual(110);
      expect(d.d.endsWith('.'), d.n).toBe(true);
      expect(d.d).not.toMatch(/[–—]/);
    }
  });

  it('bảng quái để lại món gì trỏ đúng quái, đúng vùng, đúng món; vùng nào cũng có đủ ba loại quái', () => {
    for (const [k, l] of Object.entries(TAP_VAT_CUA)) {
      const [r, e] = k.split('.');
      expect(e ? !!REGIONS[r as 'tuyet'] && ['truc', 'den', 'da'].includes(e) : !!QUAI[k], k).toBe(true);
      expect(l.length, k).toBeGreaterThan(0);
      for (const id of l) expect(TAP_VAT[id], `${k}: ${id}`).toBeTruthy();
    }
    // Hiểm Địa Tứ Lục con nào cũng có mã riêng, không dùng bảng theo vùng
    for (const r of Object.keys(REGIONS).filter((q) => !REGIONS[q as 'tuyet'].hoang))
      for (const e of ['truc', 'den', 'da']) expect(TAP_VAT_CUA[`${r}.${e}`], `${r}.${e}`).toBeTruthy();
    const used = new Set(Object.values(TAP_VAT_CUA).flat());
    expect([...used].sort()).toEqual(Object.keys(TAP_VAT).sort());
  });
});
