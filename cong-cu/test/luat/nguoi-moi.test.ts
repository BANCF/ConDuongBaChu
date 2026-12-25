// Đỡ người mới (T44, docs/49): quen đòn, đồ hơn món đang mặc, lời khuyên sau khi gục, tên gợi ý, bản lưu 16.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hurtHero, killFoe, smiteHero } from '../../../src/core/damage';
import { betterGear } from '../../../src/core/do-hon';
import { spawnFoe } from '../../../src/core/foes';
import { chonMeo, keHa, lanGuc, xongGuc } from '../../../src/core/loi-khuyen';
import { cloneProgress, defaultProgress, expNeed, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { quenKey, quenPhan, themQuen, xoaQuen } from '../../../src/core/quen-don';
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
import { GUC_MO, GUC_MO_LAI, GUC_THE, MEO_CHUNG, MEO_KIEP, QUEN, QUEN_KIEP } from '../../../src/data/loi-khuyen';
import { QUAI } from '../../../src/data/quai';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { TEN_GOI_Y } from '../../../src/data/ten-goi-y';
import { KIEP_HIT, KIEP_QUEN } from '../../../src/data/thien-kiep';
import { GEAR } from '../../../src/data/trang-bi';
import { MIGRATORS } from '../../../src/save/migrate';
import { checkName, nameKey } from '../../../src/save/name';
import { validateQuen } from '../../../src/save/quen';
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
/** Bị nó đánh gục tại chỗ */
function guc(): void {
  game.p.invulnT = 0;
  game.p.shieldHp = 0;
  game.p.hp = 0.01;
  hurtHero(1e6);
}

describe('quen đòn', () => {
  it('gục trước chúa trùm thì lần tới nó yếu đi, tối đa bảy lần, hạ được thì đủ sức lại', () => {
    const goc = canh('boss');
    const [mau, cong] = [goc.max, goc.at];
    for (let i = 1; i <= QUEN.toi + 2; i++) {
      canh('boss');
      guc();
      const muc = Math.min(i, QUEN.toi);
      expect(prog.quen.boss).toBe(muc);
      expect(lanGuc()!.quen).toBeCloseTo(muc * QUEN.moi, 6);
      const e = canh('boss');
      expect(e.max).toBe(Math.round(mau * (1 - muc * QUEN.moi)));
      expect(e.hp).toBe(e.max);
      expect(e.at).toBe(Math.round(cong * (1 - muc * QUEN.moi)));
    }
    killFoe(canh('boss'));
    expect(prog.quen).toEqual({});
    expect(canh('boss').max).toBe(mau);
  });

  it('yếu đi có mức: trùm luôn còn ít nhất ba phần mười sức', () => {
    expect(QUEN.moi * QUEN.toi).toBeLessThanOrEqual(0.7 + 1e-9);
  });

  it('quái thường và bóng trong tháp không tính, mỗi chúa trùm một sổ', () => {
    const loai = Object.keys(QUAI).find((id) => QUAI[id].base == 'boss')!;
    expect(quenKey(canh('da'))).toBeNull();
    expect(quenKey({ k: 'boss', loai, bong: 1 } as unknown as Foe)).toBeNull();
    themQuen(loai);
    expect(quenPhan(loai)).toBeCloseTo(QUEN.moi, 6);
    expect(quenPhan('boss')).toBe(0);
    xoaQuen(quenKey({ k: 'boss', loai: undefined } as Foe));
    expect(prog.quen[loai]).toBe(1);
    canh('da');
    guc();
    expect(prog.quen).toEqual({ [loai]: 1 });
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

describe('quen sét', () => {
  /** Lên đài, sét đang giáng */
  const lenDai = () => {
    setProgress({ ...defaultProgress(), stage: 4, quen: prog.quen });
    prog.exp = expNeed();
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

  it('bị sét đánh bật thì lần sau mỗi tia nhẹ đi, có trần, và lời Hệ Thống nói chuyện sét', () => {
    lenDai();
    expect(kiepHit()).toBe(KIEP_HIT);
    for (let i = 1; i <= QUEN.toi + 1; i++) {
      lenDai();
      setDanh();
      const nhe = Math.min(KIEP_QUEN[1], i * KIEP_QUEN[0]);
      expect(prog.quen).toEqual({ [QUEN_KIEP]: Math.min(i, QUEN.toi) });
      expect(kiepHit()).toBeCloseTo(KIEP_HIT * (1 - nhe), 6);
      expect(lanGuc()!.ten).toBe('Thiên Kiếp');
      expect(lanGuc()!.quen).toBeCloseTo(nhe, 6);
      expect(doc()[0]).toBe(MEO_KIEP[(i - 1) % MEO_KIEP.length]);
      run(2);
    }
  });

  it('qua kiếp rồi thì hết quen, kiếp sau lại đủ sức; ngưng tụ trượt thì không tính', () => {
    prog.quen = { [QUEN_KIEP]: 3, boss: 1 };
    lenDai();
    const r = game.kiep!;
    for (let i = 0; i < 60 * 80 && r.phase != 'qua'; i++) {
      game.p.hp = game.p.max;
      run(1 / 60);
    }
    expect(r.phase).toBe('qua');
    expect(prog.quen).toEqual({ boss: 1 });
    expect(kiepHit()).toBe(KIEP_HIT);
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
    expect(lanGuc()).toMatchObject({ ten: null, quen: 0 });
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
      if (world.zone?.id == 'bt_nhai' && !e!.dead) {
        game.p.x = e!.x + 46;
        game.p.y = e!.y;
        game.p.potions = 0;
      }
      run(1 / 60);
    }
    expect(lanGuc()?.quen).toBeCloseTo(QUEN.moi, 6);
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
  it('bản 15 lên 16 có sổ quen đòn trống, phần khác giữ nguyên', () => {
    const cu = { version: 15, name: 'Tô Khê', progress: { coin: 7 } };
    expect(MIGRATORS[15](cu)).toEqual({ version: 16, name: 'Tô Khê', progress: { coin: 7, quen: {} } });
  });

  it('loài lạ thì bỏ, quá trần thì hạ về trần, số sai thì báo lỗi', () => {
    const loai = Object.keys(QUAI)[0];
    expect(validateQuen(undefined)).toEqual({ ok: true, value: {} });
    expect(validateQuen({ boss: 99, [loai]: 2, [QUEN_KIEP]: 3, la_hoac: 3, toString: 1 })).toEqual({
      ok: true,
      value: { boss: QUEN.toi, [loai]: 2, [QUEN_KIEP]: 3 },
    });
    for (const xau of [5, null, { boss: -1 }, { boss: 1.5 }, { boss: '2' }]) {
      expect(validateQuen(xau).ok, JSON.stringify(xau)).toBe(false);
    }
  });

  it('chép tiến độ thì sổ quen đòn không dính nhau', () => {
    prog.quen = { boss: 2 };
    const b = cloneProgress(prog);
    b.quen.boss = 5;
    expect(prog.quen.boss).toBe(2);
  });
});
