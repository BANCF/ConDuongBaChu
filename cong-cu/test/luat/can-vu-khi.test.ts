// Cân sáu vũ khí (T45, docs/50): hộ thể theo món đang cầm, tinh ấn của cung, khiên của quyền. Độ lệch thắng thua đo ở can-bang/sau-vu-khi.
import { TRUM } from '../../../src/data/canh-gioi';
import { describe, expect, it } from 'vitest';
import { addSeal } from '../../../src/combat/seals';
import { takenText } from '../../../src/core/char-sheet';
import { hitFoe, hurtHero } from '../../../src/core/damage';
import { game } from '../../../src/core/state';
import { capBossRawAt } from '../../../src/core/vung-do';
import { HO_THE, KHIEN_KINH, SEAL_INFO, TINH_AN } from '../../../src/data/weapons';
import type { WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, WEAPONS_ALL } from '../san';

/** Sinh lực mất sau một đòn 60 khi đang cầm món này */
function lostWith(w: WeaponId): number {
  open({ wp: [w] }, 'fight');
  const p = game.p;
  p.shieldHp = 0;
  p.invulnT = 0;
  hurtHero(60);
  return p.max - p.hp;
}

describe('hộ thể theo vũ khí', () => {
  it('đòn phải chịu đúng bằng mức của món đang cầm', () => {
    const goc = lostWith('kiem') / HO_THE.kiem;
    expect(goc).toBeGreaterThan(0);
    for (const w of WEAPONS_ALL) expect(lostWith(w), w).toBeCloseTo(goc * HO_THE[w], 6);
  });

  it('đòn trùm nặng tới đâu cũng không lấy quá 42% sinh lực (T78, trước là 35%), dù cầm món chịu đòn nặng hơn', () => {
    for (const w of WEAPONS_ALL) {
      open({ wp: [w] }, 'fight');
      const p = game.p;
      p.shieldHp = 0;
      p.invulnT = 0;
      hurtHero(capBossRawAt(1e6));
      const mat = (p.max - p.hp) / p.max;
      expect(mat, w).toBeLessThanOrEqual(TRUM.tran + 1e-6);
      // món chịu nhẹ hơn thì vẫn được nhẹ hơn mức trần
      expect(mat, w).toBeCloseTo(TRUM.tran * Math.min(1, HO_THE[w]), 4);
    }
  });

  it('tính chung sáu món thì không ai được lợi: trung bình vẫn quanh 1', () => {
    const tb = WEAPONS_ALL.reduce((a, w) => a + HO_THE[w], 0) / WEAPONS_ALL.length;
    expect(tb).toBeGreaterThan(0.9);
    expect(tb).toBeLessThan(1.1);
    for (const w of WEAPONS_ALL) {
      expect(HO_THE[w], w).toBeGreaterThanOrEqual(0.7);
      expect(HO_THE[w], w).toBeLessThanOrEqual(1.25);
    }
    // tay không là lúc mới tỉnh dậy, chưa có món nào thì chịu đủ
    expect(HO_THE.tay).toBe(1);
  });

  it('nói cho người chơi đúng mức đang dùng', () => {
    for (const w of WEAPONS_ALL) {
      const v = Math.round((HO_THE[w] - 1) * 100);
      expect(takenText(w), w).toContain(v < 0 ? `nhẹ đi ${-v}%` : v > 0 ? `nặng thêm ${v}%` : 'giữ nguyên');
    }
  });
});

describe('tinh ấn của cung', () => {
  /** Sát thương lên con cọc đang mang n dấu, so với không có dấu */
  const withMarks = (n: number) => {
    open({ wp: ['cung'], root: ['tho'] });
    dummies([[80, 0]]);
    game.p.crit = 0;
    const e = game.foes[0];
    const goc = damageDuring(() => hitFoe(e, 1, null));
    for (let i = 0; i < n; i++) addSeal('cung', e.x, e.y, { e });
    return damageDuring(() => hitFoe(e, 1, null)) / goc;
  };

  it('dấu đầu nặng nhất, chồng thêm trên cùng một con thì mỗi dấu thêm một chút, không nhân dồn', () => {
    expect(withMarks(1)).toBeCloseTo(1 + TINH_AN.dau, 6);
    expect(withMarks(6)).toBeCloseTo(1 + TINH_AN.dau + 5 * TINH_AN.chong, 6);
    expect(TINH_AN.chong).toBeLessThan(TINH_AN.dau);
  });

  it('lời mô tả ghi đúng hai số', () => {
    expect(SEAL_INFO.cung.d).toContain(`${Math.round(TINH_AN.dau * 100)}%`);
    expect(SEAL_INFO.cung.d).toContain(`${Math.round(TINH_AN.chong * 100)}%`);
  });
});

it('khiên của quyền nhỏ hơn 5% sinh lực mỗi lần phát kình', () => {
  expect(KHIEN_KINH.phan).toBeGreaterThan(0);
  expect(KHIEN_KINH.phan).toBeLessThan(0.05);
});
