// Nhân vật thử của thầy (T61, docs/68): bản lưu dựng ra phải qua đúng cửa kiểm của bản lưu thật, không món nào bị bỏ, và không lẫn vào ô lưu thật.
import { describe, expect, it } from 'vitest';
import { machCap, setProgress } from '../../../src/core/progress';
import { gearDef } from '../../../src/core/trang-bi';
import { ARTS } from '../../../src/data/cong-phap';
import { WEAPONS } from '../../../src/data/weapons';
import { mayNha } from '../../../src/dev/may-nha';
import { CHON_DAU, MUC_THU, docChon, nhanVatThu, type ChonThu, type MucThu } from '../../../src/dev/nhan-vat-thu';
import { cloneSave, utf8ByteLength, validateSave, MAX_IMPORT_BYTES } from '../../../src/save/schema';
import { ACTIVE_KEY, createSaveStore, slotKey } from '../../../src/save/store';
import type { WeaponId } from '../../../src/types';
import { khoRieng } from '../../../src/dev/kho-thu';

const kiem = (c: ChonThu) => {
  const s = nhanVatThu(c, 1);
  const r = validateSave(JSON.parse(JSON.stringify(s)));
  if (!r.ok) throw new Error(`${JSON.stringify(c)}: ${(r as { error: string }).error}`);
  // qua cửa kiểm mà không rơi mất món nào
  expect(r.value).toEqual(cloneSave(s));
  return s;
};

describe('nhân vật thử (T61)', () => {
  it('đủ 32 mốc cảnh giới, ba mức đồ: bản lưu hợp lệ, không món nào bị bỏ', () => {
    for (let realm = 1; realm <= 8; realm++)
      for (let stage = 1; stage <= 4; stage++)
        for (const muc of Object.keys(MUC_THU) as MucThu[]) kiem({ ...CHON_DAU, realm, stage, muc });
  });

  it('mọi cặp vũ khí và xuất thân: ô vũ khí khớp loại đã chọn, đủ chín ô', () => {
    const wps = Object.keys(WEAPONS) as WeaponId[];
    for (const org of ['tien', 'ma', 'yeu'] as const)
      for (const a of wps)
        for (const b of wps.filter((w) => w != a)) {
          const s = kiem({ ...CHON_DAU, org, wp: [a, b] });
          const eq = s.progress.gear.eq;
          expect(Object.keys(eq)).toHaveLength(9);
          expect([gearDef(eq.wp!).w, gearDef(eq.wp2!).w]).toEqual([a, b]);
          expect(s.build.beast).toBe(org == 'yeu' ? 'ho_ly' : undefined);
        }
  });

  it('mức mở hết: đủ công pháp, mạch tới trần, túi còn chỗ, bản lưu không quá cỡ', () => {
    const s = kiem(CHON_DAU);
    setProgress(s.progress);
    expect(s.progress.mach.linh).toBe(machCap());
    expect(Object.keys(s.progress.arts.known)).toHaveLength(Object.keys(ARTS).length);
    expect(s.progress.gear.bag.length).toBeLessThanOrEqual(48);
    expect(utf8ByteLength(JSON.stringify(s))).toBeLessThan(MAX_IMPORT_BYTES);
  });

  it('mức vừa lên cảnh giới yếu hơn hẳn mức mở hết', () => {
    const it = kiem({ ...CHON_DAU, muc: 'moi' }).progress;
    expect(it.mach).toEqual({ linh: 0, the: 0, hon: 0 });
    expect(Object.values(it.gear.eq).every((i) => i!.r == 0 && i!.af.length == 0)).toBe(true);
    expect(ARTS[it.arts.chu!].g).toBe(0);
  });

  it('lựa chọn cất hỏng thì lấy mặc định, không làm sập', () => {
    expect(docChon(null)).toEqual(CHON_DAU);
    expect(docChon({ realm: 99, muc: 'x', wp: ['kiem', 'kiem'], root: [], path: ['la'] })).toEqual(CHON_DAU);
    expect(docChon({ realm: 2, stage: 3, muc: 'vua', root: ['tho'] })).toEqual({
      ...CHON_DAU,
      realm: 2,
      stage: 3,
      muc: 'vua',
      root: ['tho'],
    });
  });

  it('kho riêng: ghi nhân vật thử không chạm ô lưu thật', () => {
    const m = new Map<string, string>();
    const base = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
    const that = createSaveStore(base);
    that.writeSlot(1, { ...nhanVatThu({ ...CHON_DAU, realm: 1, stage: 1 }, 5), name: 'Vân Hạc' });
    that.setActiveSlot(2);
    const truoc = [m.get(slotKey(1)), m.get(ACTIVE_KEY)];
    const thu = createSaveStore(khoRieng(base));
    thu.writeSlot(1, nhanVatThu(CHON_DAU, 9));
    thu.setActiveSlot(1);
    thu.deleteSlot(1);
    expect([m.get(slotKey(1)), m.get(ACTIVE_KEY)]).toEqual(truoc);
  });

  it('chỉ hiện trên chính máy này', () => {
    expect(mayNha('localhost', false, '')).toBe(true);
    expect(mayNha('127.0.0.1', false, '')).toBe(true);
    expect(mayNha('bancf.github.io', false, '?nhanvat')).toBe(false);
    expect(mayNha('localhost.vidu.com', false, '')).toBe(false);
    expect(mayNha('localhost', true, '?thu')).toBe(false);
    expect(mayNha('localhost', true, '?thu&nhanvat')).toBe(true);
  });
});
