// Bài kiểm luật Thưởng đủ bộ trang bị (T83, docs/91): 15 bộ chia 5 cấp, 5 ô khác nhau không trùng món, thưởng 3 món, nội tại 5 món, capFit và tháo ra thì hết.
import { afterEach, describe, expect, it } from 'vitest';
import { activeSets, boCuaMon, setBonuses, setPassives } from '../../../src/core/do-bo';
import { spawnFoe } from '../../../src/core/foes';
import {
  activePassives,
  onCastPassive,
  onCrit,
  onDodgePassive,
  onHurtPassive,
  onKillPassive,
  onUltPassive,
  passiveDmg,
} from '../../../src/core/noi-tai';
import { capFit } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { addGear, equipGear, gearBonus, unequipGear } from '../../../src/core/trang-bi';
import { DO_BO, PASSIVES_BO } from '../../../src/data/do-bo';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR, PASSIVES, type GearKind } from '../../../src/data/trang-bi';
import { open, release, run } from '../san';

const ALLOWED_KINDS = new Set<GearKind>(['mu', 'ao', 'dai', 'giay', 'gang', 'ngoc', 'phapBao']);

function vao(realm = 1, hat = 7) {
  setProgress(defaultProgress());
  prog.realm = realm;
  open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', hat);
  prog.realm = realm;
  game.foes = [];
}

const mac = (b: string, pham = 0) => {
  const item: GearItem = { b, g: GEAR[b].cap * 4 + pham, r: 0, af: [] };
  addGear(item);
  expect(equipGear(0), b).toBe(true);
};

afterEach(() => {
  setProgress(defaultProgress());
  release();
});

describe('dữ liệu bộ trang bị', () => {
  it('mỗi cấp có 5 tới 6 bộ (T92 thêm 3 bộ mỗi cấp), mỗi bộ đúng 5 món ở 5 ô khác nhau không vũ khí, không trùng món và không trùng tên', () => {
    const usedGear = new Set<string>();
    const names = new Set<string>();
    const ids = new Set<string>();

    for (let cap = 0; cap < CAP.length; cap++) {
      const ofCap = DO_BO.filter((b) => b.cap == cap);
      expect(ofCap.length, `cấp ${cap}`).toBeGreaterThanOrEqual(5);
      expect(ofCap.length, `cấp ${cap}`).toBeLessThanOrEqual(6);
    }

    for (const bo of DO_BO) {
      expect(ids.has(bo.id), bo.id).toBe(false);
      ids.add(bo.id);
      expect(names.has(bo.n), bo.n).toBe(false);
      names.add(bo.n);
      expect(bo.mon).toHaveLength(5);
      const kinds = new Set<GearKind>();
      for (const m of bo.mon) {
        const d = GEAR[m];
        expect(d, m).toBeTruthy();
        expect(d.cap, m).toBe(bo.cap);
        expect(ALLOWED_KINDS.has(d.k), m).toBe(true);
        expect(kinds.has(d.k), `trùng ô ${d.k} trong ${bo.id}`).toBe(false);
        kinds.add(d.k);
        expect(usedGear.has(m), `món ${m} xuất hiện ở hai bộ`).toBe(false);
        usedGear.add(m);
        expect(boCuaMon(m)?.id).toBe(bo.id);
      }
      expect(PASSIVES_BO[bo.nam as keyof typeof PASSIVES_BO], bo.nam).toBeTruthy();
      expect(PASSIVES[bo.nam], bo.nam).toBeTruthy();
      expect(PASSIVES[bo.nam].khuon, bo.nam).toBeTruthy();
    }
  });
});

describe('thưởng 3 món, nội tại 5 món, tháo ra thì hết và capFit khi lệch cấp', () => {
  it('mặc 2 món chưa chạy, mặc 3 món cộng đúng chỉ số, mặc 5 món bật nội tại bộ, tháo ra thì hết', () => {
    vao(1);
    const bo = DO_BO[2]; // Huyền Giáp Trấn Yêu: 3 món max +0.04, 5 món Thạch Bích Hộ Thân (khien khi chieu)
    const bareMax = heroStats().max;

    // Mặc 2 món -> chưa đạt nấc nào
    mac(bo.mon[0]);
    mac(bo.mon[1]);
    expect(activeSets()[0]).toMatchObject({ count: 2, on3: false, on5: false });
    expect(setBonuses()).toEqual({});
    expect(setPassives().size).toBe(0);

    // Mặc món thứ 3 -> bật thưởng 3 món
    const maxTruoc3 = gearBonus().stat.max;
    mac(bo.mon[2]);
    const mainM3 = GEAR[bo.mon[2]].main;
    const expectedMain3 = mainM3[0] == 'max' ? mainM3[1] * 0.4 : 0;
    expect(activeSets()[0]).toMatchObject({ count: 3, on3: true, on5: false });
    expect(setBonuses().max).toBeCloseTo(bo.ba[1], 8);
    expect(gearBonus().stat.max - maxTruoc3).toBeCloseTo(expectedMain3 + bo.ba[1], 8);
    expect(heroStats().max).toBeGreaterThan(bareMax);
    expect(activePassives().has(bo.nam)).toBe(false);

    // Mặc đủ 5 món (dù chỉ Hạ phẩm chưa mở nội tại món!) -> vẫn bật nội tại bộ 5 món
    mac(bo.mon[3]);
    mac(bo.mon[4]);
    expect(activeSets()[0]).toMatchObject({ count: 5, on3: true, on5: true });
    expect(activePassives().get(bo.nam)).toBeCloseTo(PASSIVES[bo.nam].v, 8);

    // Nội tại bộ 5 món chạy thật qua bộ máy noi-tai.ts
    game.p.shieldHp = 0;
    onCastPassive();
    expect(game.p.shieldHp).toBeGreaterThan(0);

    // Tháo 1 món (còn 4 món) -> mất nội tại 5 món, vẫn còn thưởng 3 món
    expect(unequipGear(GEAR[bo.mon[4]].k as any)).toBe(true);
    expect(activeSets()[0]).toMatchObject({ count: 4, on3: true, on5: false });
    expect(activePassives().has(bo.nam)).toBe(false);
    expect(setBonuses().max).toBeCloseTo(bo.ba[1], 8);

    // Tháo thêm 2 món (còn 2 món) -> hết sạch thưởng bộ
    expect(unequipGear(GEAR[bo.mon[3]].k as any)).toBe(true);
    expect(unequipGear(GEAR[bo.mon[2]].k as any)).toBe(true);
    expect(setBonuses()).toEqual({});
    expect(activePassives().has(bo.nam)).toBe(false);
  });

  it('bộ thấp cấp hơn cảnh giới vẫn nhân CAP_BEHIND qua capFit ở cả 3 món và 5 món', () => {
    vao(3); // Kim Đan (cap 1): bộ Hoàng cấp (cap 0) bị nhân 0.5
    const bo = DO_BO[0]; // Hoàng cấp
    for (const m of bo.mon) {
      mac(m);
    }
    const fit = capFit(0, 3);
    expect(fit).toBe(0.5);
    expect(setBonuses(3)[bo.ba[0]]).toBeCloseTo(bo.ba[1] * 0.5, 8);
    expect(activePassives().get(bo.nam)).toBeCloseTo(PASSIVES[bo.nam].v * 0.5, 8);
  });

  it('cả 15 nội tại bộ đều kích hoạt được trong trận không lỗi', () => {
    for (const bo of DO_BO) {
      const realm = CAP[bo.cap].realm[0];
      vao(realm);
      for (const m of bo.mon) {
        mac(m);
      }
      const p = PASSIVES[bo.nam];
      expect(activePassives().get(bo.nam)).toBeCloseTo(p.v, 8);
      const e = spawnFoe('coc', game.p.x + 36, game.p.y);
      e.hp = e.max = 1e6;
      if (p.when == 'bao') onCrit(e);
      else if (p.when == 'ha') onKillPassive(e);
      else if (p.when == 'biDanh') onHurtPassive();
      else if (p.when == 'luot') onDodgePassive();
      else if (p.when == 'chieu') onCastPassive();
      else if (p.when == 'hop') onUltPassive();
      else passiveDmg(e);
      run(0.4);
    }
  });
});
