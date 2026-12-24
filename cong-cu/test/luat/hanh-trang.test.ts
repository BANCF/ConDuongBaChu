// Hành trang T09 phần A (docs/34): túi đọc đúng progress.items, xếp theo loại rồi hệ, tìm không dấu.
import { describe, expect, it } from 'vitest';
import { bagCount, bagEntries, fold, searchBag } from '../../../src/core/bag';
import { GEAR_BAG_CAP, GEAR_KIND_NAME, GEAR_SLOTS } from '../../../src/data/trang-bi';

const items = () => ({ yeuDan: 3, tinhHuyet: 0, yeuHon: { loi: 2, hoa: 5, kim: 0 } });

describe('túi đồ', () => {
  it('chỉ hiện món đang có, số khớp progress.items', () => {
    const list = bagEntries(items());
    expect(list.map((e) => [e.key, e.n])).toEqual([
      ['yeuDan', 3],
      ['yeuHon.hoa', 5],
      ['yeuHon.loi', 2],
    ]);
    expect(bagCount(list)).toBe(10);
    expect(bagEntries({ yeuDan: 0, tinhHuyet: 0, yeuHon: {} })).toEqual([]);
  });

  it('xếp theo loại (Yêu đan, Tinh huyết, Yêu hồn) rồi theo hệ', () => {
    const list = bagEntries({ yeuDan: 1, tinhHuyet: 1, yeuHon: { loi: 1, kim: 1, bang: 1 } });
    expect(list.map((e) => e.key)).toEqual(['yeuDan', 'tinhHuyet', 'yeuHon.kim', 'yeuHon.bang', 'yeuHon.loi']);
  });

  it('mỗi món ghi tên, công dụng và màu', () => {
    for (const e of bagEntries({ yeuDan: 1, tinhHuyet: 1, yeuHon: { thuy: 1 } })) {
      expect(e.name.length).toBeGreaterThan(3);
      expect(e.use).toMatch(/^Luyện tầng/);
      expect(e.color).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(bagEntries({ yeuDan: 0, tinhHuyet: 0, yeuHon: { thuy: 1 } })[0].name).toBe('Yêu hồn Thủy');
  });

  it('tìm theo tên, bỏ dấu khi so', () => {
    expect(fold('Yêu Hồn Thủy')).toBe('yeu hon thuy');
    expect(fold('Đan')).toBe('dan');
    const list = bagEntries(items());
    expect(searchBag(list, 'yeu dan').map((e) => e.key)).toEqual(['yeuDan']);
    expect(searchBag(list, 'HỒN').map((e) => e.key)).toEqual(['yeuHon.hoa', 'yeuHon.loi']);
    expect(searchBag(list, 'hoa').map((e) => e.key)).toEqual(['yeuHon.hoa']);
    expect(searchBag(list, '  ')).toHaveLength(3);
    expect(searchBag(list, 'kiếm')).toEqual([]);
  });
});

describe('ô trang bị (T31, docs/37)', () => {
  it('9 ô: hai vũ khí và bảy loại đồ, không trùng mã, loại nào cũng có ô; túi chứa 60 món', () => {
    const ids = GEAR_SLOTS.map((s) => s.id);
    expect(ids).toHaveLength(9);
    expect(new Set(ids).size).toBe(9);
    expect(new Set(GEAR_SLOTS.map((s) => s.kind))).toEqual(new Set(Object.keys(GEAR_KIND_NAME)));
    expect(GEAR_SLOTS.filter((s) => s.kind == 'vuKhi').map((s) => s.id)).toEqual(['wp', 'wp2']);
    expect(GEAR_BAG_CAP).toBe(60);
  });
});
