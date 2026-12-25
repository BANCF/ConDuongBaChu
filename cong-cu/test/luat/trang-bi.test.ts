// Bài kiểm T31 (docs/37): thang phẩm cấp, mặc và tháo, dòng phụ, tương hợp, nội tại, món rơi, thay chiêu trái đạo.
import { afterEach, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { activePassives, onCrit, onKillPassive, onUltPassive, passiveDmg, passiveSpeed } from '../../../src/core/noi-tai';
import { MAX_GRADE, capFit, capForRealm, capOf, gradeName, phamOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { chestLoot, dropLoot } from '../../../src/core/roi';
import { heroStats, linkPaths, skillsOf } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import {
  addGear,
  dropPool,
  equipGear,
  gearBonus,
  gearScore,
  grantStarterGear,
  makeGear,
  rollGear,
  sortGear,
  unequipGear,
} from '../../../src/core/trang-bi';
import { offPath, setLink, skillDmgMul, skillGrade, skillOpen } from '../../../src/core/vu-ky';
import { COIN_CHEST, COIN_DROP } from '../../../src/data/gia';
import { CAP, PHAM } from '../../../src/data/pham-cap';
import { GEAR, GEAR_BAG_CAP, GEAR_DROP, GRADE_RATE, GRADE_RATE_BOSS, REN, TRAI_DAO_MUL } from '../../../src/data/trang-bi';
import { damageDuring, dummies, open, run, seed } from '../san';
import { castNow } from '../../../src/skills';

/** Thế giới với nhân vật Linh Tu cầm kiếm, linh căn Băng, chưa mặc gì */
function world(over = {}) {
  setProgress(defaultProgress());
  open({ wp: ['kiem'], path: ['linh', 'hon'], root: ['bang', 'loi'], org: 'tien', ...over }, 'world', 5);
}
/** Món không dòng phụ, để tính tay được */
const plain = (b: string, g: number, el?: GearItem['el']): GearItem => ({ b, g, r: 0, af: [], ...(el ? { el } : {}) });
const wear = (i: GearItem) => {
  addGear(i);
  return equipGear(0);
};

afterEach(() => setProgress(defaultProgress()));

describe('thang phẩm cấp', () => {
  it('5 cấp, mỗi cấp 4 phẩm, đếm liền từ Hoàng cấp Hạ phẩm tới Linh cấp Cực phẩm', () => {
    expect(CAP.map((c) => c.n)).toEqual(['Hoàng cấp', 'Huyền cấp', 'Địa cấp', 'Thiên cấp', 'Linh cấp']);
    expect(PHAM.map((c) => c.n)).toEqual(['Hạ phẩm', 'Trung phẩm', 'Thượng phẩm', 'Cực phẩm']);
    expect(gradeName(0)).toBe('Hoàng cấp Hạ phẩm');
    expect(gradeName(6)).toBe('Huyền cấp Thượng phẩm');
    expect(gradeName(MAX_GRADE)).toBe('Linh cấp Cực phẩm');
    for (let g = 0; g <= MAX_GRADE; g++) expect(capOf(g) * 4 + phamOf(g)).toBe(g);
  });

  it('phẩm cao hơn thì phần chỉ số và số dòng phụ nhiều hơn; nội tại có từ Thượng phẩm', () => {
    PHAM.slice(1).forEach((p, i) => {
      expect(p.share).toBeGreaterThan(PHAM[i].share);
      expect(p.lines).toBeGreaterThan(PHAM[i].lines);
    });
    expect(PHAM.map((p) => p.passive)).toEqual([false, false, true, true]);
  });

  it('đồ thấp hơn cảnh giới một cấp còn một nửa tác dụng, vượt cấp phát huy theo công thức docs/63', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(capForRealm)).toEqual([0, 0, 1, 1, 2, 2, 3, 4]);
    expect(capFit(0, 2)).toBe(1);
    expect(capFit(0, 3)).toBe(0.5);
    expect(capFit(3, 5)).toBe(0.25);
    expect(capFit(4, 1)).toBeCloseTo((1 / 1.3) * 1.08, 6);
  });
});

describe('mặc và tháo', () => {
  it('Hạ phẩm cộng 40% chỉ số chính, Cực phẩm cộng đủ; tháo ra thì về như cũ', () => {
    world();
    const bare = heroStats().atk;
    expect(wear(plain('suong_hoa_kiem', 0))).toBe(true);
    expect(gearBonus().stat.atk).toBeCloseTo(GEAR.suong_hoa_kiem.main[1] * 0.4, 6);
    const low = heroStats().atk;
    expect(low).toBeGreaterThan(bare);
    expect(wear(plain('suong_hoa_kiem', 3))).toBe(true);
    expect(heroStats().atk).toBeGreaterThan(low);
    expect(game.p.atk).toBeCloseTo(heroStats().atk, 6);
    // món cũ về đúng chỗ trong túi
    expect(prog.gear.bag).toHaveLength(1);
    expect(prog.gear.bag[0].g).toBe(0);
    expect(unequipGear('wp')).toBe(true);
    expect(heroStats().atk).toBeCloseTo(bare, 6);
    expect(prog.gear.bag).toHaveLength(2);
  });

  it('không mặc được vũ khí khác loại hoặc vào sai ô', () => {
    world();
    addGear(plain('dao_dau', 0));
    expect(equipGear(0)).toBe(false);
    addGear(plain('han_ngoc_boi', 0));
    expect(equipGear(0, 'mu')).toBe(false);
    expect(equipGear(0, 'ngoc')).toBe(true);
    expect(prog.gear.eq.ngoc?.b).toBe('han_ngoc_boi');
  });

  it('hai vũ khí: chỉ món đang cầm có tác dụng', () => {
    world({ wp: ['kiem', 'dao'] });
    grantStarterGear();
    expect([prog.gear.eq.wp?.b, prog.gear.eq.wp2?.b]).toEqual(['kiem_dau', 'dao_dau']);
    prog.gear.eq.wp2!.g = 3;
    const a = gearBonus().stat.atk;
    game.p.weaponIdx = 1;
    expect(gearBonus().stat.atk).toBeCloseTo((a / 0.4) * 1, 6);
  });

  it('túi đầy thì món mới thành yêu cốt, không mất trắng', () => {
    world();
    for (let i = 0; i < GEAR_BAG_CAP; i++) addGear(plain('han_ngoc_boi', 0));
    expect(addGear(plain('han_ngoc_boi', 2))).toBe(false);
    expect(prog.gear.bag).toHaveLength(GEAR_BAG_CAP);
    expect(prog.mat.yeuCot).toBe(REN.phanGiai[2]);
  });

  it('sắp xếp: phẩm cao lên trước; lực chiến tăng theo phẩm và cường hóa', () => {
    world();
    for (const g of [0, 3, 1, 2]) addGear(plain('han_ngoc_boi', g));
    sortGear();
    expect(prog.gear.bag.map((i) => i.g)).toEqual([3, 2, 1, 0]);
    expect(gearScore({ ...plain('han_ngoc_boi', 1), r: 3 })).toBeGreaterThan(gearScore(plain('han_ngoc_boi', 1)));
  });
});

describe('món mới', () => {
  it('số dòng phụ theo phẩm, không trùng nhau, không trùng chỉ số chính', () => {
    world();
    for (const b of Object.keys(GEAR))
      for (let g = 0; g < 4; g++) {
        const i = makeGear(b, g);
        const s = i.af.map((a) => a[0]);
        expect(s, b).toHaveLength(PHAM[g].lines);
        expect(new Set([...s, GEAR[b].main[0]]).size).toBe(PHAM[g].lines + 1);
        for (const [, v] of i.af) expect(v).toBeGreaterThan(0);
      }
  });

  it('chỉ rơi vũ khí đúng loại đang có, không rơi món thợ rèn tặng', () => {
    world();
    for (const b of dropPool()) {
      expect(GEAR[b].dau, b).toBeFalsy();
      expect(GEAR[b].w ?? 'kiem').toBe('kiem');
    }
  });

  it('tỉ lệ phẩm cộng lại bằng 1 và gieo ra đúng khoảng', () => {
    for (const r of [GRADE_RATE, GRADE_RATE_BOSS]) expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    world();
    const n = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) n[phamOf(rollGear(GRADE_RATE).g)]++;
    n.forEach((v, i) => expect(Math.abs(v / 4000 - GRADE_RATE[i])).toBeLessThan(0.03));
  });

  it('trùm chắc chắn rơi trang bị và linh thạch, nhặt được khi lại gần; quái xám không rơi gì', () => {
    world();
    game.foes = [];
    dropLoot(game.p.x + 6, game.p.y, 'trum', 1, 1);
    run(3);
    expect(prog.gear.bag.length).toBeGreaterThanOrEqual(GEAR_DROP.trum[0]);
    expect(prog.gear.bag.length).toBeLessThanOrEqual(GEAR_DROP.trum[1]);
    expect(prog.coin).toBeGreaterThanOrEqual(COIN_DROP.trum[0]);
    expect(prog.mat.yeuCot).toBeGreaterThan(0);
    expect(Object.values(prog.mat.tinhThach).reduce((a, b) => a + b!, 0)).toBe(1);
    const before = JSON.stringify([prog.gear, prog.coin, prog.mat]);
    dropLoot(game.p.x, game.p.y, 'trum', 1, 0);
    run(3);
    expect(JSON.stringify([prog.gear, prog.coin, prog.mat])).toBe(before);
  });

  it('rương bí cảnh có trang bị, linh thạch và tinh thạch', () => {
    world();
    game.foes = [];
    chestLoot(game.p.x, game.p.y - 8);
    run(4);
    expect(prog.gear.bag.length).toBeGreaterThanOrEqual(1);
    expect(prog.coin).toBeGreaterThanOrEqual(COIN_CHEST[0]);
    expect(Object.keys(prog.mat.tinhThach)).toHaveLength(1);
  });
});

describe('tương hợp', () => {
  it('chỉ chạy khi đúng linh căn; nội tại mạnh thêm 30%', () => {
    world();
    wear(plain('suong_hoa_kiem', 3, 'bang'));
    expect(gearBonus().el.bang).toBeCloseTo(0.06, 6);
    const v = activePassives().get('suong_ngan')!;
    prog.gear.eq.wp!.el = 'hoa';
    expect(gearBonus().el).toEqual({});
    expect(v / activePassives().get('suong_ngan')!).toBeCloseTo(1.3, 6);
  });
});

describe('nội tại', () => {
  const gearOf = (p: string) => Object.keys(GEAR).find((b) => GEAR[b].p == p && (!GEAR[b].w || GEAR[b].w == 'kiem'))!;
  /** Mặc một món có nội tại p; món kiếm thì vào ô vũ khí */
  const wearPassive = (p: string, g = 3) => wear(plain(gearOf(p), g));

  it('Hạ phẩm, Trung phẩm chưa thức tỉnh; ngoài thế giới không chạy', () => {
    world();
    wearPassive('khai_phong', 1);
    expect(activePassives().size).toBe(0);
    world();
    wearPassive('khai_phong', 2);
    const e = spawnFoe('coc', 340, 330);
    expect(passiveDmg(e)).toBeGreaterThan(1);
    game.mode = 'train';
    expect(passiveDmg(e)).toBe(1);
  });

  it('Khai Phong mạnh với quái đầy máu, Truy Mệnh mạnh với quái sắp chết', () => {
    world();
    wearPassive('khai_phong');
    wearPassive('truy_menh');
    const e = spawnFoe('coc', 340, 330);
    const at = (r: number) => ((e.hp = e.max * r), passiveDmg(e));
    const [hi, mid, low] = [at(1), at(0.5), at(0.1)];
    expect(mid).toBe(1);
    expect(hi).toBeGreaterThan(1);
    expect(low).toBeGreaterThan(1);
  });

  it('Sát Ý chồng tối đa 3 lần rồi hết hạn', () => {
    world();
    game.foes = [];
    wearPassive('sat_y');
    const e = spawnFoe('coc', game.p.x + 400, game.p.y);
    e.hp = e.max * 0.5;
    for (let i = 0; i < 5; i++) onKillPassive();
    expect(passiveDmg(e)).toBeCloseTo(1 + 3 * activePassives().get('sat_y')!, 6);
    game.t += 6;
    expect(passiveDmg(e)).toBe(1);
  });

  it('Hấp Huyết hồi máu, Tụ Khí hồi linh lực khi hạ quái; Hồi Nguyên và Trấn Hồn chạy khi tung chiêu hợp', () => {
    world();
    /** Mặc đúng một món, gọi f, trả phần tăng của sinh lực, linh lực, khiên */
    const gain = (p: string, f: () => void) => {
      world();
      wearPassive(p);
      Object.assign(game.p, { hp: 10, mp: 20, shieldHp: 0 });
      f();
      return [game.p.hp - 10, game.p.mp - 20, game.p.shieldHp].map((v) => v > 0);
    };
    expect(gain('hap_huyet', onKillPassive)).toEqual([true, false, false]);
    expect(gain('tu_khi', onKillPassive)).toEqual([false, true, false]);
    expect(gain('hoi_nguyen', onUltPassive)).toEqual([false, true, false]);
    expect(gain('tran_hon', onUltPassive)).toEqual([false, false, true]);
  });

  it('Hộ Thể cho khiên khi bị đánh, nghỉ đủ 8 giây mới chạy lại', () => {
    world();
    game.foes = [];
    // ra khỏi vùng an toàn của thôn thì mới bị đánh được
    game.p.x = 1130;
    game.p.y = 520;
    wearPassive('ho_the');
    const hit = () => {
      game.p.invulnT = 0;
      hurtHero(1);
    };
    hit();
    expect(game.p.shieldHp).toBeGreaterThan(0);
    game.p.shieldHp = 0;
    hit();
    expect(game.p.shieldHp).toBe(0);
    game.t += 8.1;
    hit();
    expect(game.p.shieldHp).toBeGreaterThan(0);
  });

  it('Phong Hành chạy nhanh hơn sau khi lướt', () => {
    world();
    wearPassive('phong_hanh');
    expect(passiveSpeed()).toBe(1);
    dodgeRoll();
    expect(passiveSpeed()).toBeGreaterThan(1);
    game.t += 2.1;
    expect(passiveSpeed()).toBe(1);
  });

  it('Sương Ngân và Dẫn Lôi gây sát thương lan khi bạo kích, có giây nghỉ, không tự gọi lại chính mình', () => {
    for (const p of ['suong_ngan', 'dan_loi']) {
      world();
      wearPassive(p);
      dummies([
        [30, 0],
        [55, 0],
      ]);
      game.p.crit = 1;
      const e = game.foes[0];
      const first = damageDuring(() => onCrit(e));
      expect(first, p).toBeGreaterThan(0);
      expect(damageDuring(() => onCrit(e))).toBe(0);
      game.t += 1.1;
      expect(damageDuring(() => onCrit(e))).toBeGreaterThan(0);
    }
  });
});

describe('thay chiêu và chiêu trái đại đạo', () => {
  it('chưa có sách thì không đặt được; có sách và tới Tiểu thành thì đặt được, còn 80% lực', () => {
    world();
    expect(offPath('kiem_the')).toBe(true);
    expect(offPath('kiem_linh')).toBe(false);
    prog.mastery.kiem = 200;
    expect(skillOpen('kiem_the', 'kiem')).toBe(false);
    expect(setLink('kiem', 0, 'the')).toBe(false);
    prog.books.push('kiem_the');
    prog.mastery.kiem = 30;
    expect(setLink('kiem', 0, 'the'), 'mới Nhập môn').toBe(false);
    prog.mastery.kiem = 200;
    expect(setLink('kiem', 0, 'the')).toBe(true);
    expect(linkPaths('kiem')).toEqual(['the', 'hon']);
    expect(skillsOf('kiem').slice(1, 3)).toEqual(['kiem_the', 'kiem_hon']);
    expect(skillDmgMul('kiem_the') / skillDmgMul('kiem_hon')).toBeCloseTo(TRAI_DAO_MUL, 6);
  });

  it('kéo chiêu đang ở ô khác thì hai ô đổi chỗ; về đúng đại đạo thì xóa bộ riêng', () => {
    world();
    prog.mastery.kiem = 200;
    expect(setLink('kiem', 0, 'hon')).toBe(true);
    expect(linkPaths('kiem')).toEqual(['hon', 'linh']);
    expect(setLink('kiem', 0, 'linh')).toBe(true);
    expect(linkPaths('kiem')).toEqual(build.path);
    expect(prog.sets.kiem).toBeUndefined();
  });

  it('chiêu trái đạo đánh ra yếu hơn đúng phần đã ghi so với người đúng đạo', () => {
    const cast = (path: ('linh' | 'the' | 'hon')[]) => {
      world({ path, root: ['bang'] });
      prog.mastery.kiem = 200;
      prog.books.push('kiem_the');
      setLink('kiem', 0, 'the');
      dummies([[60, 0]]);
      Object.assign(game.p, { atk: 30, crit: 0, mp: 100, elMul: {}, skillMul: 1 });
      seed(9);
      return damageDuring(() => {
        castNow('kiem_the', game.foes[0]);
        run(2);
      });
    };
    const off = cast(['linh']);
    const on = cast(['the']);
    expect(on).toBeGreaterThan(0);
    expect(off / on).toBeGreaterThan(0.7);
    expect(off / on).toBeLessThan(0.9);
  });

  it('phẩm của vũ kỹ: khởi Hạ phẩm, nối và xuất thân Trung phẩm, hợp Thượng phẩm', () => {
    expect(['kiem_k', 'kiem_linh', 'kiem_h', 'truong_hon'].map(skillGrade)).toEqual([0, 1, 2, 1]);
  });
});
