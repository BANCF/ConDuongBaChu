// Bài kiểm luật cho 60 vũ kỹ mới (T91, docs/97): chỉ tiêu cấp/vũ khí/bậc g, không trùng mã/tên, ra chiêu trúng đòn tự hết, thưởng chơi khéo đúng điều kiện.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { capOf } from '../../../src/core/pham-cap';
import { isCommon } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ICON_MUON } from '../../../src/data/icon-muon';
import { SKILL_ICON } from '../../../src/data/icons';
import { SKILLS } from '../../../src/data/skills';
import { SKILLS_TAN } from '../../../src/data/skills-tan';
import { castNow } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { WEAPONS_ALL, damageDuring, dummies, open, run } from '../san';

const IDS = Object.keys(SKILLS_TAN);
const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];

const weaponOf = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

describe('dữ liệu và chỉ tiêu vũ kỹ mới (T91)', () => {
  it('mã, tên, mô tả, icon mượn, mp và cd hợp lệ; không trùng mã hay tên cũ', () => {
    const oldNames = new Set(
      Object.entries(SKILLS)
        .filter(([k]) => !(k in SKILLS_TAN))
        .map(([, s]) => s.n),
    );
    const seenNames = new Set<string>();
    const mpRange: Record<number, [number, number]> = {
      0: [30, 40],
      1: [54, 80],
      2: [95, 130],
      3: [165, 215],
      4: [245, 305],
    };
    const cdRange: Record<number, [number, number]> = {
      0: [8, 10],
      1: [9.5, 12],
      2: [10, 12.5],
      3: [13.5, 16.5],
      4: [17.5, 21.5],
    };

    for (const k of IDS) {
      const s = SKILLS_TAN[k];
      expect(k, k).toMatch(/^(kiem|dao|thuong|quyen|cung|truong|chung)_[a-z0-9_]+$/);
      expect(oldNames.has(s.n), `${s.n} trùng tên cũ`).toBe(false);
      expect(seenNames.has(s.n), `${s.n} trùng tên mới`).toBe(false);
      seenNames.add(s.n);
      expect(s.d.length, k).toBeLessThanOrEqual(110);
      expect(s.d.endsWith('.'), k).toBe(true);
      expect(s.d, k).not.toMatch(/[—–]/);
      expect(s.d, k).not.toMatch(/Luyện Khí|Trúc Cơ|Kim Đan|Nguyên Anh|Luyện Hư|Hợp Thể|Độ Kiếp/i);
      const g = s.g!;
      expect(g, k).toBeGreaterThanOrEqual(0);
      expect(g, k).toBeLessThanOrEqual(19);
      const cap = capOf(g);
      const [mLo, mHi] = mpRange[cap];
      const [cLo, cHi] = cdRange[cap];
      expect(s.mp, `${k} mp`).toBeGreaterThanOrEqual(mLo);
      expect(s.mp, `${k} mp`).toBeLessThanOrEqual(mHi);
      expect(s.cd, `${k} cd`).toBeGreaterThanOrEqual(cLo);
      expect(s.cd, `${k} cd`).toBeLessThanOrEqual(cHi);
      const goc = ICON_MUON[k];
      expect(goc, `${k} thiếu ICON_MUON`).toBeTruthy();
      expect(SKILL_ICON[goc], `${k} mượn ${goc} không có trong SKILL_ICON`).toBeTruthy();
      if (cap >= 3) {
        expect(s.vung, `${k} Thiên/Linh bán mọi nơi`).toBeUndefined();
      }
    }
  });

  it('mọi chiêu hiện có trong SKILLS_TAN đều ra được, trúng được và tự hết hiệu ứng', () => {
    for (const k of IDS) {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 7);
      dummies(RING);
      seedSeals(w, 3);
      game.fx = [];
      let peakFx = 0;
      const dmg = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(7, () => {
          peakFx = Math.max(peakFx, game.fx.length + game.shots.length);
        });
      });
      expect(dmg, `${k} phải gây sát thương`).toBeGreaterThan(20);
      expect(peakFx, `${k} phải có hiệu ứng`).toBeGreaterThan(0);
      expect(game.fx.filter((o) => o.ctx == k).length, `${k} hiệu ứng phải tự hết`).toBe(0);
      expect(game.shots.filter((o) => o.ctx == k).length, `${k} đạn phải tự hết`).toBe(0);
    }
  });

  it('thưởng chơi khéo mẻ Hoàng cấp: đúng điều kiện mạnh hơn rõ so với thiếu điều kiện', () => {
    const doSkill = (k: string, setup: () => void) => {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 3);
      game.p.crit = 0;
      setup();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(1.5);
      });
    };

    // kiem_nhanh: sau lướt né +40%
    const k0 = doSkill('kiem_nhanh', () => {
      dummies([[50, 0]]);
      game.p.after = 0;
      game.neLan = -99;
    });
    const k1 = doSkill('kiem_nhanh', () => {
      dummies([[50, 0]]);
      game.p.after = 0.6;
    });
    expect(k1).toBeGreaterThan(k0 * 1.28);

    // dao_ngang: quái mang trạng thái +40%
    const d0 = doSkill('dao_ngang', () => dummies([[50, 0]]));
    const d1 = doSkill('dao_ngang', () => {
      dummies([[50, 0]]);
      game.foes[0].burn = 3;
    });
    expect(d1).toBeGreaterThan(d0 * 1.28);

    // thuong_diem: nửa xa (>=68) +45%
    const t0 = doSkill('thuong_diem', () => dummies([[36, 0]]));
    const t1 = doSkill('thuong_diem', () => dummies([[95, 0]]));
    expect(t1).toBeGreaterThan(t0 * 1.3);

    // quyen_thau: áp sát (<=52) +40%
    const q0 = doSkill('quyen_thau', () => dummies([[78, 0]]));
    const q1 = doSkill('quyen_thau', () => dummies([[36, 0]]));
    expect(q1).toBeGreaterThan(q0 * 1.25);

    // cung_xuyen: đứng yên bắn xa (>=75) +45%
    const c0 = doSkill('cung_xuyen', () => {
      dummies([[45, 0]]);
      game.p.moving = false;
    });
    const c1 = doSkill('cung_xuyen', () => {
      dummies([[110, 0]]);
      game.p.moving = false;
    });
    expect(c1).toBeGreaterThan(c0 * 1.3);

    // truong_chan: dồn >=3 quái +40% (so 2 cọc chưa đạt điều kiện với 3 cọc đạt điều kiện)
    const tr0 = doSkill('truong_chan', () =>
      dummies([
        [50, 0],
        [56, 14],
      ]),
    );
    const tr1 = doSkill('truong_chan', () =>
      dummies([
        [50, 0],
        [56, 14],
        [56, -14],
      ]),
    );
    expect(tr1 / 3).toBeGreaterThan((tr0 / 2) * 1.25);
  });

  it('mẻ 1 và 2 đủ chỉ tiêu Hoàng cấp (6) và Huyền cấp (13, chia đều 4 đại lục)', () => {
    const hoang = IDS.filter((k) => capOf(SKILLS_TAN[k].g!) == 0);
    expect(hoang).toHaveLength(6);
    for (const w of WEAPONS_ALL) {
      expect(
        hoang.filter((k) => k.startsWith(w + '_') && SKILLS_TAN[k].g == 3),
        w,
      ).toHaveLength(1);
    }
    const huyen = IDS.filter((k) => capOf(SKILLS_TAN[k].g!) == 1);
    expect(huyen).toHaveLength(13);
    for (const w of WEAPONS_ALL) {
      expect(
        huyen
          .filter((k) => k.startsWith(w + '_'))
          .map((k) => SKILLS_TAN[k].g)
          .sort((a, b) => a! - b!),
        w,
      ).toEqual([6, 7]);
    }
    expect(huyen.filter((k) => isCommon(k) && SKILLS_TAN[k].g == 6)).toHaveLength(1);
    for (const v of ['tuyet', 'truc', 'viem', 'dao']) {
      const cnt = huyen.filter((k) => SKILLS_TAN[k].vung == v).length;
      expect(cnt, `Huyền vung ${v}`).toBeGreaterThanOrEqual(3);
      expect(cnt, `Huyền vung ${v}`).toBeLessThanOrEqual(4);
    }
  });

  it('thưởng chơi khéo mẻ Huyền cấp: đúng điều kiện mạnh hơn rõ so với thiếu điều kiện', () => {
    const doSkill = (k: string, setup: () => void) => {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 5);
      game.p.crit = 0;
      setup();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(1.8);
      });
    };

    // kiem_phan: từ sau lưng +45% và bạo kích
    const kp0 = doSkill('kiem_phan', () => {
      dummies([[50, 0]]);
      game.foes[0].a = Math.PI;
    });
    const kp1 = doSkill('kiem_phan', () => {
      dummies([[50, 0]]);
      game.foes[0].a = 0;
    });
    expect(kp1).toBeGreaterThan(kp0 * 1.35);

    // kiem_tuong: >=2 ấn kiếm +40%
    const kt0 = doSkill('kiem_tuong', () => {
      dummies([[50, 0]]);
      game.seals = [];
    });
    const kt1 = doSkill('kiem_tuong', () => {
      dummies([[50, 0]]);
      seedSeals('kiem', 3);
    });
    expect(kt1).toBeGreaterThan(kt0 * 1.25);

    // dao_sat: quái có trạng thái +45%
    const ds0 = doSkill('dao_sat', () => dummies([[48, 0]]));
    const ds1 = doSkill('dao_sat', () => {
      dummies([[48, 0]]);
      game.foes[0].slow = 3;
    });
    expect(ds1).toBeGreaterThan(ds0 * 1.28);

    // truong_goi: nối chiêu (link >= 1) +40%
    const tg0 = doSkill('truong_goi', () => {
      dummies([[50, 0]]);
      game.p.link = 0;
    });
    const tg1 = doSkill('truong_goi', () => {
      dummies([[50, 0]]);
      game.p.link = 1;
    });
    expect(tg1).toBeGreaterThan(tg0 * 1.25);

    // quyen_phach: quái đang chậm +45%
    const qp0 = doSkill('quyen_phach', () => dummies([[50, 0]]));
    const qp1 = doSkill('quyen_phach', () => {
      dummies([[50, 0]]);
      game.foes[0].slow = 3;
    });
    expect(qp1).toBeGreaterThan(qp0 * 1.28);

    // cung_giang: >=2 quái thẳng hàng +40%
    const cg0 = doSkill('cung_giang', () => dummies([[60, 0]]));
    const cg1 = doSkill('cung_giang', () =>
      dummies([
        [60, 0],
        [105, 0],
      ]),
    );
    expect(cg1 / 2).toBeGreaterThan(cg0 * 1.2);
  });

  it('mẻ 3 đủ 14 vũ kỹ Địa cấp, mỗi vũ khí đủ cả bốn phẩm 8..11 khi gộp SKILLS cũ và mới', () => {
    const diaTan = IDS.filter((k) => capOf(SKILLS_TAN[k].g!) == 2);
    expect(diaTan).toHaveLength(14);
    expect(
      diaTan
        .filter(isCommon)
        .map((k) => SKILLS_TAN[k].g)
        .sort((a, b) => a! - b!),
    ).toEqual([9, 11]);
    for (const w of WEAPONS_ALL) {
      expect(
        diaTan.filter((k) => k.startsWith(w + '_')),
        w,
      ).toHaveLength(2);
      const allDia = Object.keys(SKILLS)
        .filter((k) => k.startsWith(w + '_') && SKILLS[k].g !== undefined && !SKILLS[k].mon && capOf(SKILLS[k].g!) == 2)
        .map((k) => SKILLS[k].g!)
        .sort((a, b) => a - b);
      expect(allDia, `${w} đủ bốn phẩm Địa cấp`).toEqual([8, 9, 10, 11]);
    }
    for (const v of ['tuyet', 'truc', 'viem', 'dao']) {
      const cnt = diaTan.filter((k) => SKILLS_TAN[k].vung == v).length;
      expect(cnt, `Địa vung ${v}`).toBeGreaterThanOrEqual(3);
      expect(cnt, `Địa vung ${v}`).toBeLessThanOrEqual(4);
    }
  });

  it('thưởng chơi khéo mẻ Địa cấp: đúng điều kiện mạnh hơn rõ so với thiếu điều kiện', () => {
    const doSkill = (k: string, setup: () => void) => {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 9);
      game.p.crit = 0;
      setup();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.2);
      });
    };

    // kiem_mac: nối chiêu +40%
    const km0 = doSkill('kiem_mac', () => {
      dummies([[50, 0]]);
      game.p.link = 0;
    });
    const km1 = doSkill('kiem_mac', () => {
      dummies([[50, 0]]);
      game.p.link = 2;
    });
    expect(km1).toBeGreaterThan(km0 * 1.25);

    // kiem_tuyet: chậm/ấn +45%
    const ky0 = doSkill('kiem_tuyet', () => dummies([[50, 0]]));
    const ky1 = doSkill('kiem_tuyet', () => {
      dummies([[50, 0]]);
      game.foes[0].slow = 3;
    });
    expect(ky1).toBeGreaterThan(ky0 * 1.25);

    // quyen_quy: còn khiên +40%
    const qq0 = doSkill('quyen_quy', () => {
      dummies([[50, 0]]);
      game.p.shieldHp = 0;
      game.p.hp = game.p.max;
    });
    const qq1 = doSkill('quyen_quy', () => {
      dummies([[50, 0]]);
      game.p.shieldHp = 50;
      game.p.hp = game.p.max;
    });
    expect(qq1).toBeGreaterThan(qq0 * 1.25);

    // cung_truc: đứng yên bắn xa >=75 +45%
    const ct0 = doSkill('cung_truc', () => {
      dummies([[40, 0]]);
      game.p.moving = false;
    });
    const ct1 = doSkill('cung_truc', () => {
      dummies([[95, 0]]);
      game.p.moving = false;
    });
    expect(ct1).toBeGreaterThan(ct0 * 1.28);

    // chung_long: sau lướt né +40%
    const cl0 = doSkill('chung_long', () => {
      dummies([[50, 0]]);
      game.p.after = 0;
      game.neLan = -99;
    });
    const cl1 = doSkill('chung_long', () => {
      dummies([[50, 0]]);
      game.p.after = 0.6;
    });
    expect(cl1).toBeGreaterThan(cl0 * 1.25);
  });

  it('mẻ 4 đủ 14 vũ kỹ Thiên cấp (mỗi vũ khí 2 bậc g mới không trùng cũ + 2 chung g 13, 14)', () => {
    const thienTan = IDS.filter((k) => capOf(SKILLS_TAN[k].g!) == 3);
    expect(thienTan).toHaveLength(14);
    expect(
      thienTan
        .filter(isCommon)
        .map((k) => SKILLS_TAN[k].g)
        .sort((a, b) => a! - b!),
    ).toEqual([13, 14]);
    for (const w of WEAPONS_ALL) {
      const own = thienTan.filter((k) => k.startsWith(w + '_'));
      expect(own, w).toHaveLength(2);
      const allG = Object.keys(SKILLS)
        .filter((k) => k.startsWith(w + '_') && SKILLS[k].g !== undefined && !SKILLS[k].mon && capOf(SKILLS[k].g!) == 3)
        .map((k) => SKILLS[k].g!);
      expect(new Set(allG).size, `${w} Thiên cấp không trùng bậc g`).toBe(allG.length);
    }
  });

  it('thưởng chơi khéo mẻ Thiên cấp: đúng điều kiện mạnh hơn rõ so với thiếu điều kiện', () => {
    const doSkill = (k: string, setup: () => void) => {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 11);
      game.p.crit = 0;
      setup();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(4);
      });
    };

    // kiem_thuy: >=3 ấn kiếm +45%
    const kt0 = doSkill('kiem_thuy', () => {
      dummies([[50, 0]]);
      game.seals = [];
    });
    const kt1 = doSkill('kiem_thuy', () => {
      dummies([[50, 0]]);
      seedSeals('kiem', 4);
    });
    expect(kt1).toBeGreaterThan(kt0 * 1.28);

    // dao_tu: dưới 70% máu +45%
    const dt0 = doSkill('dao_tu', () => {
      dummies([[50, 0]]);
      game.p.hp = game.p.max;
      game.p.shieldHp = 0;
    });
    const dt1 = doSkill('dao_tu', () => {
      dummies([[50, 0]]);
      game.p.hp = game.p.max * 0.5;
      game.p.shieldHp = 0;
    });
    expect(dt1).toBeGreaterThan(dt0 * 1.28);

    // quyen_bao: sau lướt né +45%
    const qb0 = doSkill('quyen_bao', () => {
      dummies([[50, 0]]);
      game.p.after = 0;
      game.neLan = -99;
    });
    const qb1 = doSkill('quyen_bao', () => {
      dummies([[50, 0]]);
      game.p.after = 0.6;
    });
    expect(qb1).toBeGreaterThan(qb0 * 1.28);

    // chung_kimho: quái có trạng thái +45%
    const ch0 = doSkill('chung_kimho', () => dummies([[50, 0]]));
    const ch1 = doSkill('chung_kimho', () => {
      dummies([[50, 0]]);
      game.foes[0].burn = 3;
    });
    expect(ch1).toBeGreaterThan(ch0 * 1.28);
  });

  it('mẻ 5 đủ 13 vũ kỹ Linh cấp và tổng đúng 60 vũ kỹ mới theo bảng chỉ tiêu', () => {
    expect(IDS).toHaveLength(60);
    const linhTan = IDS.filter((k) => capOf(SKILLS_TAN[k].g!) == 4);
    expect(linhTan).toHaveLength(13);
    expect(linhTan.filter((k) => isCommon(k) && SKILLS_TAN[k].g == 18)).toHaveLength(1);
    for (const w of WEAPONS_ALL) {
      const own = linhTan.filter((k) => k.startsWith(w + '_'));
      expect(own, w).toHaveLength(2);
      const allG = Object.keys(SKILLS)
        .filter((k) => k.startsWith(w + '_') && SKILLS[k].g !== undefined && !SKILLS[k].mon && capOf(SKILLS[k].g!) == 4)
        .map((k) => SKILLS[k].g!);
      expect(new Set(allG).size, `${w} Linh cấp không trùng bậc g`).toBe(allG.length);
    }
  });

  it('thưởng chơi khéo mẻ Linh cấp: đúng điều kiện mạnh hơn rõ so với thiếu điều kiện', () => {
    const doSkill = (k: string, setup: () => void) => {
      const w = weaponOf(k);
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', 13);
      game.p.crit = 0;
      setup();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.2);
      });
    };

    // kiem_khai: nối chiêu +45%
    const kk0 = doSkill('kiem_khai', () => {
      dummies([[50, 0]]);
      game.p.link = 0;
    });
    const kk1 = doSkill('kiem_khai', () => {
      dummies([[50, 0]]);
      game.p.link = 2;
    });
    expect(kk1).toBeGreaterThan(kk0 * 1.28);

    // dao_hoang: quái có trạng thái +45%
    const dh0 = doSkill('dao_hoang', () => dummies([[50, 0]]));
    const dh1 = doSkill('dao_hoang', () => {
      dummies([[50, 0]]);
      game.foes[0].burn = 3;
    });
    expect(dh1).toBeGreaterThan(dh0 * 1.28);

    // thuong_khung: sau lướt né +45%
    const tk0 = doSkill('thuong_khung', () => {
      dummies([[50, 0]]);
      game.p.after = 0;
      game.neLan = -99;
    });
    const tk1 = doSkill('thuong_khung', () => {
      dummies([[50, 0]]);
      game.p.after = 0.6;
    });
    expect(tk1).toBeGreaterThan(tk0 * 1.28);

    // cung_suong: quái đang chậm +45%
    const cs0 = doSkill('cung_suong', () => dummies([[50, 0]]));
    const cs1 = doSkill('cung_suong', () => {
      dummies([[50, 0]]);
      game.foes[0].slow = 3;
    });
    expect(cs1).toBeGreaterThan(cs0 * 1.25);

    // chung_thien: quái có trạng thái +45%
    const ct0 = doSkill('chung_thien', () => dummies([[50, 0]]));
    const ct1 = doSkill('chung_thien', () => {
      dummies([[50, 0]]);
      game.foes[0].burn = 3;
    });
    expect(ct1).toBeGreaterThan(ct0 * 1.28);
  });
});
