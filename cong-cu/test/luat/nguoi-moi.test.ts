// Đỡ người mới (T44, docs/49): đồ hơn món đang mặc, lời khuyên sau khi gục, tên gợi ý, bản lưu 16. Thua là thua (T54, docs/61).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hurtHero, killFoe, smiteHero } from '../../../src/core/damage';
import { betterGear } from '../../../src/core/do-hon';
import { spawnFoe } from '../../../src/core/foes';
import { hoiSinhVeThon, isBangHoiSinh } from '../../../src/core/hoi-sinh';
import { chonMeo, keHa, lanGuc, xongGuc } from '../../../src/core/loi-khuyen';
import { defaultProgress, expNeed, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { kiepHit, startKiep } from '../../../src/core/thien-kiep';
import { equipGear, gearScore } from '../../../src/core/trang-bi';
import { registerDanger, removeDanger, vuaDo } from '../../../src/core/vung-do';
import { questWay, wayToHunt } from '../../../src/core/chi-duong';
import { mainId } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { huntPacks } from '../../../src/core/san-o';
import { firstLine, walkToHunt, walkToQuest } from '../../../src/core/tu-di';
import { world } from '../../../src/core/world';
import { GUC_MO, GUC_MO_LAI, GUC_THE, MEO_CHUNG, MEO_KIEP } from '../../../src/data/loi-khuyen';
import { KIEP_HIT, KIEP_NHE_TOI } from '../../../src/data/thien-kiep';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { TEN_GOI_Y } from '../../../src/data/ten-goi-y';
import { GEAR } from '../../../src/data/trang-bi';
import { MIGRATORS, migrateSave } from '../../../src/save/migrate';
import { checkName, nameKey } from '../../../src/save/name';
import { createNewSave } from '../../../src/save/schema';
import type { Foe } from '../../../src/types';
import { open, release, run } from '../san';

const MU = Object.keys(GEAR).filter((id) => GEAR[id].k == 'mu');
const mu = (g: number): GearItem => ({ b: MU[0], g, r: 0, af: [] });
const doc = (touch = false) => lanGuc()!.meo.map((m) => m.chu(touch));

beforeEach(() => {
  setProgress(defaultProgress());
  open({ reg: 'tuyet' }, 'world');
});
afterEach(() => {
  release();
  xongGuc();
  setProgress(defaultProgress());
});

/** Ra ngoài thôn (gục xong lần nào cũng tỉnh lại ở thôn, mà trong thôn thì không ai đánh được) */
function raBai(): void {
  if (world.zone?.id != 'bt_nguyen') enterZone('bt_nguyen', null, 'thử');
  Object.assign(game.p, { x: 900, y: 900 });
  game.foes = [];
}
/** Đặt một con sát người, đang đuổi */
function canh(k: 'boss' | 'da', loai?: string): Foe {
  raBai();
  const e = spawnFoe(k, game.p.x + 40, game.p.y, loai);
  e.aggro = true;
  return e;
}
/** Bị nó đánh gục tại chỗ rồi chọn Về thôn trên bảng hồi sinh (T124) */
function guc(): void {
  game.p.invulnT = 0;
  game.p.shieldHp = 0;
  game.p.hp = 0.01;
  hurtHero(1e6);
  if (isBangHoiSinh()) hoiSinhVeThon();
}

describe('thua là thua (T54)', () => {
  it('gục trước chúa trùm bao nhiêu lần thì nó vẫn nguyên sinh lực và công', () => {
    const goc = canh('boss');
    const [mau, cong, thu] = [goc.max, goc.at, goc.df];
    for (let i = 1; i <= 12; i++) {
      canh('boss');
      guc();
      expect(lanGuc()!.ten).toBeTruthy();
      const e = canh('boss');
      expect([e.max, e.hp, e.at, e.df], `sau ${i} lần gục`).toEqual([mau, mau, cong, thu]);
    }
  });

  it('chúa trùm thật ngoài đài cũng vậy, và gục xong thì sổ tiến độ không ghi gì về nó', () => {
    enterZone('bt_nhai', null, 'thử');
    const truoc = game.foes.find((f) => f.loai == 'bach_ho')!;
    const [mau, cong] = [truoc.max, truoc.at];
    for (let i = 0; i < 5; i++) {
      canh('boss', 'bach_ho');
      guc();
    }
    enterZone('bt_nhai', null, 'thử');
    const sau = game.foes.find((f) => f.loai == 'bach_ho')!;
    expect([sau.max, sau.at]).toEqual([mau, cong]);
    expect(Object.keys(prog)).not.toContain('quen');
  });

  it('không lời nào hứa kẻ địch yếu đi', () => {
    for (const c of [...GUC_MO, ...GUC_MO_LAI, ...MEO_CHUNG, ...MEO_KIEP])
      expect(c, c).not.toMatch(/quen đòn|quen sét|yếu đi|nhẹ đi/i);
  });
});

describe('đồ hơn món đang mặc', () => {
  it('ô trống thì mời ngay, món kém hay bằng thì không mời', () => {
    expect(betterGear()).toBeNull();
    prog.gear.bag = [mu(1)];
    expect(betterGear()).toMatchObject({ idx: 0, slot: 'mu', trong: true });
    expect(equipGear(0, 'mu')).toBe(true);
    prog.gear.bag = [mu(0), mu(1)];
    expect(betterGear()).toBeNull();
  });

  it('nhiều món thì mời món tăng nhiều nhất; đã từ chối thì thôi', () => {
    const [a, b] = [mu(1), mu(3)];
    prog.gear.bag = [a, b];
    const hon = betterGear()!;
    expect(hon.item).toBe(b);
    expect(hon.them).toBe(gearScore(b));
    expect(betterGear(new WeakSet([b]))!.item).toBe(a);
    expect(betterGear(new WeakSet([a, b]))).toBeNull();
  });

  it('không mời thay vũ khí đã nhận chủ, không mời đổi loại vũ khí', () => {
    const kiem = Object.keys(GEAR).find((id) => GEAR[id].w == 'kiem' && !GEAR[id].dau)!;
    const cung = Object.keys(GEAR).find((id) => GEAR[id].w == 'cung' && !GEAR[id].dau)!;
    prog.gear.eq.wp = { b: 'kiem_dau', g: 0, r: 0, af: [] };
    prog.gear.bag = [{ b: cung, g: 5, r: 0, af: [] }];
    expect(betterGear()).toBeNull();
    prog.gear.bag = [{ b: kiem, g: 5, r: 0, af: [] }];
    expect(betterGear()?.slot).toBe('wp');
    prog.gear.eq.wp.bm = 10;
    expect(betterGear()).toBeNull();
  });
});

describe('Thiên Kiếp cũng không nương tay (T54), chỉ thân dày giáp cứng mới đỡ (T55)', () => {
  /** Lên đài, sét đang giáng */
  const lenDai = (exp = expNeed()) => {
    Object.assign(prog, { realm: 1, stage: 4, exp });
    prog.nv.done = [1, 2, 3, 4, 5, 6].map((i) => mainId(i, 'tuyet'));
    enterZone('vk_tuyet', 'ra');
    run(0.5);
    Object.assign(game, { talk: null, canhCho: [] });
    startKiep();
    run(0.2);
  };
  const setDanh = () => {
    Object.assign(game.p, { invulnT: 0, hp: 0.01 });
    smiteHero(kiepHit());
  };

  it('bị sét đánh bật bao nhiêu lần thì mỗi tia vẫn nặng như cũ, lời khuyên xoay vòng mẹo né', () => {
    lenDai(expNeed(1, 4));
    const goc = kiepHit();
    for (let i = 1; i <= 8; i++) {
      lenDai(expNeed(1, 4));
      setDanh();
      expect(kiepHit(), `sau ${i} lần`).toBe(goc);
      expect(lanGuc()!.ten).toBe('Thiên Kiếp');
      expect(doc()[0]).toBe(MEO_KIEP[(i - 1) % MEO_KIEP.length]);
      run(2);
    }
  });

  it('mặc giáp tốt thì mỗi tia mất phần sinh lực ít hơn, nhưng không bao giờ nhẹ quá trần', () => {
    Object.assign(prog, { realm: 1, stage: 4 });
    refreshHeroStats(true);
    const tran = kiepHit();
    for (const o of ['mu', 'ao', 'dai', 'giay'] as const) {
      const b = Object.keys(GEAR).find((id) => GEAR[id].k == o && GEAR[id].cap == 0)!;
      prog.gear.eq[o] = { b, g: 2, r: 5, af: [] };
    }
    refreshHeroStats(true);
    expect(kiepHit()).toBeLessThan(tran * 0.9);
    Object.assign(prog.mach, { linh: 0, the: 60, hon: 0 });
    expect(kiepHit()).toBeCloseTo(KIEP_HIT * KIEP_NHE_TOI, 6);
  });
});

describe('lời khuyên sau khi gục', () => {
  it('nói đúng kẻ đã hạ mình, gục nữa thì lời đổi', () => {
    canh('boss');
    expect(keHa()?.k).toBe('boss');
    guc();
    const ten = lanGuc()!.ten!;
    expect(lanGuc()!.mo).toBe(GUC_MO[0].replace('{ten}', ten));
    expect(lanGuc()!.meo).toHaveLength(GUC_THE.meo);
    canh('boss');
    guc();
    expect(lanGuc()!.mo).toBe(GUC_MO[1].replace('{ten}', ten));
    // từ lần thứ ba thì xoay vòng, không đọc mãi một câu
    const mo = [3, 4, 5, 6].map((n) => {
      canh('boss');
      guc();
      expect(lanGuc()!.mo).toContain(`Lần thứ ${n}`);
      return lanGuc()!.mo.replace(String(n), '');
    });
    expect(new Set(mo).size).toBe(GUC_MO_LAI.length);
    xongGuc();
    expect(lanGuc()).toBeNull();
  });

  it('gục liên tiếp thì mẹo đổi, không nói đi nói lại một câu', () => {
    game.p.potions = 2;
    canh('boss');
    registerDanger({ kind: 'circle', x: game.p.x, y: game.p.y, r: 60, createdAt: game.t, endAt: game.t + 9 });
    guc();
    const mot = lanGuc()!.meo.map((m) => m.id);
    canh('boss');
    registerDanger({ kind: 'circle', x: game.p.x, y: game.p.y, r: 60, createdAt: game.t, endAt: game.t + 9 });
    guc();
    const hai = lanGuc()!.meo.map((m) => m.id);
    expect(mot).toEqual(['binh', 'do']);
    expect(hai[0]).not.toBe('binh');
    expect(hai[0]).not.toBe('do');
  });

  it('không ai ở gần thì không đổ oan cho ai', () => {
    raBai();
    guc();
    expect(lanGuc()).toMatchObject({ ten: null });
  });

  it('có đồ hơn trong túi thì nói trước tiên, kèm nút mặc', () => {
    prog.gear.bag = [mu(2)];
    canh('boss');
    guc();
    expect(lanGuc()!.meo[0].nut).toBe('mac');
    expect(doc()[0]).toContain('đang để trống');
  });

  it('còn bình chưa uống thì nhắc, nói phím hay nói nút tùy máy', () => {
    game.p.potions = 3;
    const m = chonMeo(canh('boss'))[0];
    expect(m.chu(false)).toMatch(/Còn 3 bình.*nhấn /);
    expect(m.chu(true)).toMatch(/bấm nút bình/);
  });

  it('trúng đòn trong vùng đỏ thì nhắc lướt ra, kể cả khi vùng vừa được gỡ trước cú đánh', () => {
    game.p.potions = 0;
    canh('boss');
    const { x, y } = game.p;
    const z = registerDanger({ kind: 'circle', x, y, r: 60, createdAt: game.t, endAt: game.t + 1 });
    expect(vuaDo(game.p)).toBe(true);
    removeDanger(z.id);
    expect(vuaDo(game.p)).toBe(true);
    guc();
    expect(doc().join()).toContain('Vòng đỏ');
  });

  it('vùng đã tắt lâu, hay đứng ngoài vùng, thì không nhắc chuyện vùng đỏ', () => {
    game.p.potions = 0;
    const e = canh('boss');
    const xa = registerDanger({ kind: 'circle', x: game.p.x + 400, y: game.p.y, r: 60, createdAt: game.t, endAt: game.t + 1 });
    removeDanger(xa.id);
    expect(vuaDo(game.p)).toBe(false);
    const gan = registerDanger({ kind: 'circle', x: game.p.x, y: game.p.y, r: 60, createdAt: game.t, endAt: game.t + 1 });
    removeDanger(gan.id);
    e.dead = true;
    game.foes = [];
    run(0.7);
    expect(vuaDo(game.p)).toBe(false);
  });

  it('đứng yên chịu Bạch Hổ thật thì lời khuyên có nhắc vùng đỏ', () => {
    enterZone('bt_nhai', null, 'thử');
    const e = game.foes.find((f) => f.k == 'boss');
    expect(e, `Bạch Hổ ở ${world.zone?.id}`).toBeTruthy();
    prog.gear.bag = [];
    for (let i = 0; i < 60 * 90 && !lanGuc(); i++) {
      if (isBangHoiSinh()) {
        hoiSinhVeThon();
        break;
      }
      if (world.zone?.id == 'bt_nhai' && !e!.dead) {
        game.p.x = e!.x + 46;
        game.p.y = e!.y;
        game.p.potions = 0;
      }
      run(1 / 60);
    }
    expect(lanGuc()?.ten).toBe('Hàn Uyên Bạch Hổ');
    expect(doc().join(' | ')).toContain('Vòng đỏ');
  });

  it('câu nào cũng đọc được: có dấu chấm, không gạch dài, không quá 140 ký tự', () => {
    for (const c of [...GUC_MO, ...GUC_MO_LAI, ...MEO_CHUNG, ...MEO_KIEP]) {
      expect(c, c).toMatch(/[.!?…]$/);
      expect(c, c).not.toMatch(/[–—]/);
      expect(c.length, c).toBeLessThanOrEqual(140);
    }
  });
});

describe('việc đạt cảnh giới có chỗ để tới', () => {
  const XONG = [1, 2, 3, 4, 5, 6].map((n) => mainId(n, 'tuyet'));
  /** Vừa xong chương đầu, đang làm việc "Đạt Trúc Cơ Sơ kỳ" */
  const sauChuong = (stage: number, exp = 0) => {
    prog.realm = 1;
    prog.stage = stage;
    prog.exp = exp;
    prog.nv.done = [...XONG];
    prog.nv.active = { [mainId(7, 'tuyet')]: [0] };
    prog.nv.theo = [mainId(7, 'tuyet')];
  };

  it('chưa đầy tu vi: chỉ tới khu có yêu thú hợp sức, bấm G là đi', () => {
    sauChuong(4);
    enterZone('bt_thon', null, 'thử');
    const way = questWay(mainId(7, 'tuyet'))!;
    expect(ZONES[way.zone].packs.length).toBeGreaterThan(0);
    expect(huntPacks(ZONES[way.zone]).length).toBeGreaterThan(0);
    expect(huntPacks(ZONES[way.zone]).every((p) => p.k != 'boss' && !p.need)).toBe(true);
    expect(firstLine()?.way).toEqual(way);
    expect(walkToQuest(mainId(7, 'tuyet'))).toBe(true);
    // đã đứng ở khu hợp sức thì chỉ thẳng tới con gần nhất trong bãi vừa sức
    enterZone(way.zone, null, 'thử');
    run(0.2);
    const gan = questWay(mainId(7, 'tuyet'))!;
    expect(gan.zone).toBe(way.zone);
    expect(game.foes.some((e) => e.x == gan.x && e.y == gan.y && e.k != 'boss')).toBe(true);
  });

  it('đầy tu vi: chỉ tới trước cổng Vấn Kiếp Đài, vào trong thì chỉ tới giữa đài', () => {
    sauChuong(4);
    prog.exp = expNeed();
    enterZone('bt_nguyen', null, 'thử');
    expect(questWay(mainId(7, 'tuyet'))!.zone).toBe('bt_thon');
    enterZone('bt_thon', null, 'thử');
    const cong = ZONES.bt_thon.gates.find((g) => g.id == 'kiep')!;
    const way = questWay(mainId(7, 'tuyet'))!;
    expect(Math.hypot(way.x - cong.x, way.y - cong.y)).toBeLessThan(60);
    enterZone('vk_tuyet', null, 'thử');
    expect(questWay(mainId(7, 'tuyet'))).toMatchObject({ zone: 'vk_tuyet', x: 450, y: 330 });
  });

  it('bốn quê, kỳ nào của Luyện Khí và Trúc Cơ cũng có chỗ săn để chỉ', () => {
    for (const c of CONTINENTS.filter((q) => q.region != 'giua')) {
      build.reg = c.region;
      enterZone(c.home, null, 'thử');
      for (const realm of [1, 2])
        for (const stage of [1, 2, 3, 4]) {
          Object.assign(prog, { realm, stage, exp: 0 });
          const w = wayToHunt();
          expect(w, `${c.region} ${realm}.${stage}`).toBeTruthy();
          expect(walkToHunt(), `${c.region} ${realm}.${stage}`).toBe(true);
        }
    }
  }, 60000);
});

describe('nút làm ngay trên thẻ', () => {
  it('kẻ địch hơn mấy kỳ thì có nút đi săn, đủ đồ cường hóa thì có nút tới lò rèn', () => {
    game.p.potions = 0;
    prog.gear.eq.wp = { b: 'kiem_dau', g: 0, r: 0, af: [] };
    prog.coin = 1e6;
    prog.mat.yeuCot = 999;
    const e = canh('boss');
    Object.assign(e, { realm: 1, stage: 4 });
    prog.stage = 1;
    const m = chonMeo(e);
    expect(m.map((q) => q.nut)).toEqual(['san', 'ren']);
    expect(m[0].chu(false)).toMatch(/hơn ký chủ 3 kỳ\. Săn thêm ở Hàn Uyên Tuyết Nguyên/);
  });
});

describe('tên gợi ý', () => {
  it('đủ nhiều, không trùng nhau, tên nào cũng đặt được', () => {
    expect(TEN_GOI_Y.length).toBeGreaterThanOrEqual(100);
    expect(new Set(TEN_GOI_Y.map(nameKey)).size).toBe(TEN_GOI_Y.length);
    for (const n of TEN_GOI_Y) expect(checkName(n), n).toEqual({ ok: true, name: n });
  });
});

describe('bản lưu 16', () => {
  it('bản 15 lên 16 giữ nguyên mọi phần', () => {
    const cu = { version: 15, name: 'Tô Khê', progress: { coin: 7 } };
    expect(MIGRATORS[15](cu)).toEqual({ version: 16, name: 'Tô Khê', progress: { coin: 7 } });
  });

  it('bản lưu cũ còn sổ quen đòn thì vẫn mở được, sổ đó bị bỏ qua', () => {
    const luu = JSON.parse(JSON.stringify(createNewSave(1000)));
    luu.progress.quen = { boss: 5, thien_kiep: 3 };
    luu.progress.coin = 77;
    const r = migrateSave(luu);
    if (r.status != 'ok') throw new Error(JSON.stringify(r).slice(0, 200));
    expect(r.save.progress.coin).toBe(77);
    expect(Object.keys(r.save.progress)).not.toContain('quen');
  });
});
