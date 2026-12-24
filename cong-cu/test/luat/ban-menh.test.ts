// Bài kiểm T10 (docs/43): nhận chủ, linh tính chín trọng, thăng phẩm, độ kiếp cùng chủ, khí linh ra đòn và hộ chủ, bản lưu.
import { afterEach, describe, expect, it } from 'vitest';
import {
  bindCost,
  bindDeny,
  bindWeapon,
  bmHeld,
  bmItem,
  bmStep,
  growWeapon,
  stepWeaponSpirit,
  weaponAscend,
} from '../../../src/core/ban-menh';
import { plainGear, sellGear } from '../../../src/core/da-bao';
import { banNguyenLieu, banTrangBi } from '../../../src/core/gia';
import { capOf, phamOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { refineReady, salvage } from '../../../src/core/ren';
import { game } from '../../../src/core/state';
import { addGear, bmAtk, bmLevel, gearBonus, gearScore, unequipGear } from '../../../src/core/trang-bi';
import { BM, HO_CHU, KHI_LINH, MOC, THANG_PHAM, TRONG } from '../../../src/data/ban-menh';
import { validateSave, createNewSave } from '../../../src/save/schema';
import { damageDuring, dummies, open, run } from '../san';

const plain = (b: string, g: number, r = 0): GearItem => ({ b, g, r, af: [] });
/** Trúc Cơ, cầm kiếm Trung phẩm, túi có tiền và yêu cốt */
function world(realm = 2, bm?: number) {
  setProgress(defaultProgress());
  prog.realm = realm;
  open({ wp: ['kiem'], path: ['the'], root: ['bang'], org: 'tien' }, 'world', 3);
  prog.gear.eq.wp = { ...plain('suong_hoa_kiem', 1), ...(bm === undefined ? {} : { bm }) };
  prog.coin = 9999;
  prog.mat.yeuCot = 99;
  game.p.weaponIdx = 0;
}
afterEach(() => setProgress(defaultProgress()));

describe('nhỏ máu nhận chủ', () => {
  it('Luyện Khí chưa nhận được; Trúc Cơ thì được, trừ đúng giá; chỉ vũ khí mới nhận được', () => {
    world(1);
    expect(bindDeny(prog.gear.eq.wp)).toMatch(/Trúc Cơ/);
    expect(bindWeapon({ slot: 'wp' })).toBe(false);
    world();
    addGear(plain('han_ngoc_boi', 2));
    expect(bindWeapon({ bag: 0 }), 'ngọc bội').toBe(false);
    const c = bindCost(prog.gear.eq.wp!);
    expect(bindWeapon({ slot: 'wp' })).toBe(true);
    expect([9999 - prog.coin, 99 - prog.mat.yeuCot]).toEqual([c.coin, c.yeuCot]);
    expect(bmItem()).toBe(prog.gear.eq.wp);
    expect(bmLevel(bmItem()!)).toBe(1);
    expect(bindWeapon({ slot: 'wp' }), 'nhận hai lần').toBe(false);
  });

  it('thiếu linh thạch hay yêu cốt thì không nhận và không mất gì', () => {
    world();
    prog.coin = 0;
    expect(bindWeapon({ slot: 'wp' })).toBe(false);
    prog.coin = 9999;
    prog.mat.yeuCot = BM.yeuCot - 1;
    expect(bindWeapon({ slot: 'wp' })).toBe(false);
    expect([prog.coin, prog.mat.yeuCot, bmItem()]).toEqual([9999, BM.yeuCot - 1, undefined]);
  });

  it('mỗi người một món: đổi thì món cũ thành món thường, món mới nhận lại nửa tu vi', () => {
    world(2, 900);
    addGear(plain('suong_hoa_kiem', 0));
    expect(bindWeapon({ bag: 0 })).toBe(true);
    expect(prog.gear.eq.wp!.bm).toBeUndefined();
    expect(prog.gear.bag[0].bm).toBe(900 * BM.doi);
    expect([prog.gear.eq.wp, ...prog.gear.bag].filter((i) => i!.bm !== undefined)).toHaveLength(1);
  });

  it('bản mệnh không bán, không phân giải, không luyện được dù lỡ chọn trúng', () => {
    world();
    for (let k = 0; k < 5; k++) addGear(plain('suong_hoa_kiem', 0));
    prog.gear.bag[0].bm = 0;
    expect(plainGear()).not.toContain(0);
    expect(refineReady([0, 1, 2, 3, 4]).ok).toBe(false);
    const coin = prog.coin;
    expect(sellGear([0])).toBe(0);
    expect(salvage([0])).toBe(0);
    expect(prog.coin).toBe(coin);
    expect(prog.gear.bag).toHaveLength(5);
  });

  it('nhận chủ, nuôi cho thăng phẩm, đổi món khác rồi bán món cũ cũng không lời, ở mọi phẩm và mọi cảnh giới', () => {
    for (const realm of [2, 3, 5, 7]) {
      for (let g = 0; g < 4; g++) {
        world(realm);
        const c = bindCost(plain('suong_hoa_kiem', g));
        const cost = c.coin + c.yeuCot! * banNguyenLieu('yeuCot');
        const gain = banTrangBi(plain('suong_hoa_kiem', Math.min(3, g + 1))) - banTrangBi(plain('suong_hoa_kiem', g));
        expect(gain, `${realm}/${g}`).toBeLessThan(cost);
      }
    }
  });
});

describe('linh tính lớn lên cùng chủ', () => {
  it('hạ yêu thú thì vũ khí nhận đúng phần của nó, qua mốc thì lên trọng, tới Cửu trọng thì dừng', () => {
    world(2, 0);
    const i = prog.gear.eq.wp!;
    growWeapon(100);
    expect(i.bm).toBeCloseTo(100 * BM.share, 6);
    expect(bmStep(i)![1]).toBe(BM.need[1]);
    BM.need.forEach((n, k) => {
      i.bm = n;
      expect(bmLevel(i)).toBe(k + 1);
    });
    growWeapon(1e9);
    expect(i.bm).toBe(BM.need.at(-1));
    expect(bmStep(i)).toBeNull();
    expect(TRONG).toHaveLength(BM.need.length);
  });

  it('mỗi trọng thêm lực công khi đang mặc, và tính vào lực chiến; cất trong túi thì không lớn', () => {
    world(2, 0);
    const i = prog.gear.eq.wp!;
    const [a, s] = [gearBonus().stat.atk, gearScore(i)];
    i.bm = BM.need[3];
    unequipGear('wp');
    expect(prog.gear.bag).toContain(i);
    growWeapon(500);
    expect(i.bm).toBe(BM.need[3]);
    prog.gear.bag = [];
    prog.gear.eq.wp = i;
    world(2, BM.need[3]);
    expect(bmAtk(prog.gear.eq.wp!)).toBeCloseTo(4 * BM.atk, 6);
    expect(gearBonus().stat.atk - a).toBeCloseTo(3 * BM.atk, 6);
    expect(gearScore(prog.gear.eq.wp!)).toBeGreaterThan(s);
  });

  it('tới Ngũ trọng và Cửu trọng thì lên một phẩm, đủ dòng phụ, không vượt Cực phẩm, không nhận hai lần', () => {
    world(2, BM.need[3]);
    const i = prog.gear.eq.wp!;
    growWeapon((BM.need[4] - BM.need[3]) / BM.share);
    expect([phamOf(i.g), i.af.length, i.bmP]).toEqual([2, 2, 1]);
    growWeapon(10);
    expect(phamOf(i.g)).toBe(2);
    growWeapon(1e9);
    expect([phamOf(i.g), i.af.length, i.bmP]).toEqual([3, 3, 2]);
    world(2, BM.need[3]);
    prog.gear.eq.wp!.g = 3;
    growWeapon(1e9);
    expect([phamOf(prog.gear.eq.wp!.g), capOf(prog.gear.eq.wp!.g)]).toEqual([3, 0]);
    expect(THANG_PHAM.every((n) => MOC.some(([m]) => m == n))).toBe(true);
  });

  it('chủ độ kiếp thì vũ khí lên cấp hợp với cảnh giới, giữ nguyên phẩm', () => {
    world(2, 50);
    weaponAscend();
    expect(prog.gear.eq.wp!.g, 'Trúc Cơ vẫn dùng Hoàng cấp').toBe(1);
    prog.realm = 3;
    weaponAscend();
    expect([capOf(prog.gear.eq.wp!.g), phamOf(prog.gear.eq.wp!.g)]).toEqual([1, 1]);
  });
});

describe('khí linh', () => {
  /** đánh nhau bên cọc gỗ mà chủ không ra tay: chỉ có khí linh gây sát thương */
  const alone = (bm: number, s: number, n = 1) => {
    world(2, bm);
    dummies(Array.from({ length: n }, (_, k) => [60, k * 30] as [number, number]));
    return damageDuring(() =>
      run(s, () => {
        game.lastCombatT = game.t;
      }),
    );
  };

  it('dưới Tam trọng chưa có; từ Tam trọng cứ năm giây một đòn; không đánh khi chủ đang yên', () => {
    expect(alone(BM.need[1], 11)).toBe(0);
    const three = alone(BM.need[2], KHI_LINH.every * 2 - 1);
    expect(three).toBeGreaterThan(0);
    world(2, BM.need[2]);
    dummies([[60, 0]]);
    game.lastCombatT = -99;
    expect(damageDuring(() => run(8))).toBe(0);
  });

  it('Cửu trọng đánh hai quái một lượt', () => {
    world(2, BM.need[8]);
    dummies([
      [60, 0],
      [60, 30],
      [60, 60],
    ]);
    const hit = new Set<unknown>();
    run(1.5, () => {
      game.lastCombatT = game.t;
      game.foes.filter((e) => e.flash > 0).forEach((e) => hit.add(e));
    });
    expect(hit.size).toBe(2);
  });

  it('cất vũ khí bản mệnh đi, cầm món khác thì khí linh không theo', () => {
    world(2, BM.need[8]);
    const i = prog.gear.eq.wp!;
    prog.gear.eq.wp = plain('kiem_dau', 0);
    prog.gear.bag = [i];
    expect(bmHeld()).toBeUndefined();
    dummies([[60, 0]]);
    expect(
      damageDuring(() =>
        run(6, () => {
          game.lastCombatT = game.t;
        }),
      ),
    ).toBe(0);
  });

  it('từ Thất trọng, sinh lực tụt dưới 30% thì khoác khiên một lần rồi nghỉ', () => {
    world(2, BM.need[HO_CHU.trong - 1]);
    const p = game.p;
    p.hp = p.max * 0.5;
    stepWeaponSpirit();
    expect(p.shieldHp).toBe(0);
    p.hp = p.max * 0.2;
    stepWeaponSpirit();
    expect(p.shieldHp).toBeCloseTo(p.max * HO_CHU.v, 0);
    p.shieldHp = 0;
    stepWeaponSpirit();
    expect(p.shieldHp).toBe(0);
  });
});

describe('bản lưu', () => {
  const save = (gear: unknown) => {
    const s = createNewSave() as unknown as Record<string, Record<string, unknown>>;
    s.progress.gear = gear;
    const r = validateSave(s);
    if (!r.ok) {
      throw new Error(JSON.stringify(r));
    }
    return r.value.progress.gear;
  };
  it('giữ tu vi và số lần thăng phẩm; bản lưu cũ không có thì vẫn đọc được', () => {
    const i = { ...plain('suong_hoa_kiem', 1), bm: 321, bmP: 0 };
    const got = save({ eq: { wp: i }, bag: [plain('suong_hoa_kiem', 0)] });
    expect(got.eq.wp).toMatchObject({ bm: 321 });
    expect(got.bag[0].bm).toBeUndefined();
  });

  it('hai món cùng nhận chủ thì chỉ giữ món đang mặc; món không phải vũ khí thì bỏ dấu', () => {
    const w = { ...plain('suong_hoa_kiem', 1), bm: 5 };
    const got = save({
      eq: { wp: w },
      bag: [
        { ...w, bm: 900 },
        { ...plain('han_ngoc_boi', 0), bm: 9 },
      ],
    });
    expect(got.eq.wp?.bm).toBe(5);
    expect(got.bag.map((i) => i.bm)).toEqual([undefined, undefined]);
  });
});
