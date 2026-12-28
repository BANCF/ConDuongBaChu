// Bài kiểm T33 (docs/39): công pháp nào lắp vào cũng ra thần thông nhìn thấy được, vũ kỹ nào mua cũng ra chiêu.
import { afterEach, describe, expect, it } from 'vitest';
import { meCua } from '../../../src/core/bo-binh';
import { seedSeals } from '../../../src/combat/seals';
import { activeArts, equipArt, powerValue, unequipArt } from '../../../src/core/cong-phap';
import { pickPoolArt } from '../../../src/core/bi-kip';
import { artShelf, bookShelf, buy } from '../../../src/core/cua-hang';
import { giaSach } from '../../../src/core/gia';
import { capOf } from '../../../src/core/pham-cap';
import { SUC_CHIEU, TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS_BO } from '../../../src/data/bo';
import { GEAR, SACH_REALM } from '../../../src/data/trang-bi';
import { hurtHero } from '../../../src/core/damage';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { guideText } from '../../../src/core/chi-dan';
import { keys } from '../../../src/core/input';
import { defaultProgress, linhLucMax, prog, setProgress } from '../../../src/core/progress';
import { isCommon, linkPaths, linkSkill, refreshHeroStats, skillSlots, skillsOf } from '../../../src/core/rules';
import { spawnFoe } from '../../../src/core/foes';
import { game } from '../../../src/core/state';
import { needsBook, setLink, skillDmgMul, skillOpen } from '../../../src/core/vu-ky';
import { ARTS } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';
import { POWERS, POWER_SIDE, type PowerWhen } from '../../../src/data/than-thong';
import { validateTrove } from '../../../src/save/hanh-trang';
import { castNow, castSlot } from '../../../src/skills';
import { enterZone } from '../../../src/core/packs';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import type { WeaponId } from '../../../src/types';
import { ELEMENTS_ALL, WEAPONS_ALL, damageDuring, dummies, open, release, run } from '../san';

const RING: [number, number][] = [
  [34, 0],
  [44, 14],
  [44, -14],
  [-34, 6],
];
const BOOKS = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined);
/** Sách bán ở Tàng Kinh Các: vũ kỹ trấn phái chỉ đổi ở kho tông môn (T47) */
const BAN = BOOKS.filter((k) => !SKILLS[k].mon);

/** Đứng ở Tuyết Nguyên, ngoài vùng an toàn, quanh mình là cọc gỗ */
function field(ids: string[] = [], wp: WeaponId[] = ['kiem', 'dao'], n = 5) {
  setProgress(defaultProgress());
  const bo = ids.map((id) => ARTS[id]?.bo).find(Boolean);
  const wps: WeaponId[] = bo ? [meCua(bo), meCua(bo) == 'dao' ? 'kiem' : 'dao'] : wp;
  open({ wp: wps, path: ['linh', 'the', 'hon'], root: ['hoa'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  game.shots = [];
  dummies(RING);
  prog.realm = 1;
  prog.stage = 4;
  if (bo) {
    const mon = Object.keys(GEAR).find((b) => GEAR[b].dang == bo && GEAR[b].cap == 0)!;
    prog.gear.eq.wp = { b: mon, g: 0, r: 0, af: [] } as never;
    prog.mastery[bo] = 900;
    prog.mastery[meCua(bo)] = 900;
    seedSeals(bo, 3);
  }
  // vận đúng tu vi (T85): quyển cao cấp thì người vận cũng đủ cảnh giới, khí hải đầy
  const cao = Math.max(0, ...ids.map((id) => ARTS[id].g));
  if (cao > 3) {
    [prog.realm, prog.stage] = TU_VI_CAN[cao];
    refreshHeroStats(true);
  }
  for (const id of ids) prog.arts.known[id] = { t: 1, x: 0 };
  ids.forEach((id, i) => equipArt(id, i ? ((i - 1) as 0 | 1) : 'chu'));
}

/** Bỏ qua lần chạy lúc mới vào khu để đếm từ đầu */
function rest() {
  run(0.1);
  Object.assign(powerState(), { ready: {}, fired: {}, n: {} });
}

/** Hiệu ứng và đạn đã từng hiện ra, mỗi cái đếm một lần */
let seen = new Set<unknown>();
const tick = (sec: number) => run(sec, () => [...game.fx, ...game.shots].forEach((o) => seen.add(o)));

/** Làm đúng việc khiến thần thông chạy, bằng đường thật của người chơi */
const DO: Record<PowerWhen, () => void> = {
  danh: () => {
    keys.KeyJ = 1;
    tick(6);
    release();
  },
  ket: () => {
    keys.KeyJ = 1;
    tick(3.5);
    release();
  },
  bao: () => {
    game.p.crit = 1;
    keys.KeyJ = 1;
    tick(0.6);
    release();
    tick(0.6);
  },
  ha: () => {
    const e = spawnFoe('da', game.p.x + 30, game.p.y, undefined, [1, 4]);
    e.born = 0;
    e.hp = 1;
    keys.KeyJ = 1;
    tick(1);
    release();
    tick(1.4);
  },
  biDanh: () => {
    game.p.invulnT = 0;
    hurtHero(40);
    tick(0.8);
  },
  luot: () => {
    dodgeRoll();
    tick(1);
  },
  chieu: () => {
    game.p.mp = game.p.mpMax;
    castSlot(0);
    tick(3);
  },
  nhip: () => {
    game.p.hp = game.p.max * 0.4;
    tick(1.5);
  },
};

afterEach(() => setProgress(defaultProgress()));

describe('thần thông của công pháp', () => {
  it('công pháp nào cũng có đúng một thần thông, tên không trùng', () => {
    expect(Object.keys(POWERS).sort()).toEqual(Object.keys(ARTS).sort());
    const names = Object.values(POWERS).map((p) => p.n);
    expect(new Set(names).size).toBe(names.length);
    for (const [id, p] of Object.entries(POWERS)) {
      expect(p.d, id).toMatch(/\{v\}.*\.$/);
      expect(p.d.length, id).toBeLessThanOrEqual(120);
      expect(p.n.split(' ').length, id).toBeGreaterThanOrEqual(3);
      expect(!!p.every, id).toBe(p.when == 'danh');
    }
  });

  for (const id of Object.keys(POWERS))
    it(`${ARTS[id].n}: lắp vào thì ${POWERS[id].n} chạy và vẽ ra hình`, () => {
      const bo = ARTS[id].bo;
      const wpTest: WeaponId[] = bo ? [meCua(bo), meCua(bo) == 'dao' ? 'kiem' : 'dao'] : ['kiem', 'dao'];
      field([id], wpTest);
      rest();
      seen = new Set();
      DO[POWERS[id].when]();
      const drawn = seen.size;
      expect(powerState().fired[id] ?? 0, 'số lần chạy').toBeGreaterThan(0);
      // làm y hệt mà không vận công pháp thì ít hình hơn
      field([], wpTest);
      if (bo) {
        const mon = Object.keys(GEAR).find((b) => GEAR[b].dang == bo && GEAR[b].cap == 0)!;
        prog.gear.eq.wp = { b: mon, g: 0, r: 0, af: [] } as never;
        prog.mastery[bo] = 900;
        seedSeals(bo, 3);
      }
      rest();
      seen = new Set();
      DO[POWERS[id].when]();
      expect(drawn).toBeGreaterThan(seen.size);
    });

  it('tháo ra thì không chạy nữa; ngoài thế giới thì không tính', () => {
    field(['canh_kim']);
    unequipArt('chu');
    DO.danh();
    expect(powerState().fired.canh_kim ?? 0).toBe(0);
    field(['canh_kim']);
    game.mode = 'train';
    firePowers('danh');
    expect(powerState().n.canh_kim ?? 0).toBe(0);
  });

  // chia bốn phần cho mỗi bài ngắn lại, vẫn đủ mọi thần thông
  it.each([0, 1, 2, 3])('mỗi thần thông gây sát thương đúng như câu mô tả, phần %i', (phan) => {
    const harmless = ['dan_khi', 'thiet_cot', 'thanh_moc'];
    const ds = Object.keys(POWERS).filter((id, i) => i % 4 == phan && !harmless.includes(id));
    expect(ds.length).toBeGreaterThan(30);
    for (const id of ds) {
      field([id]);
      rest();
      const when = POWERS[id].when;
      const e = when == 'ha' ? undefined : game.foes[0];
      const d = damageDuring(() => {
        for (let i = 0; i < (POWERS[id].every ?? 1); i++)
          firePowers(when, e ? { e, x: e.x, y: e.y, a: 0 } : { x: 374, y: 330, a: 0 });
        run(2.6);
      });
      expect(d, id).toBeGreaterThan(3);
    }
  });

  it('thần thông không gây sát thương thì hồi linh lực hoặc cho khiên đúng như câu mô tả', () => {
    field(['dan_khi']);
    game.p.mp = 10;
    firePowers('ha', { x: game.p.x + 60, y: game.p.y });
    const mp = game.p.mp;
    run(1);
    field([]);
    game.p.mp = 10;
    run(1);
    const plain = game.p.mp;
    field(['dan_khi']);
    game.p.mp = 10;
    firePowers('ha', { x: game.p.x + 60, y: game.p.y });
    run(1);
    expect(game.p.mp - plain).toBeGreaterThan(5);
    expect(mp).toBe(10);
    field(['thiet_cot']);
    firePowers('biDanh');
    expect(game.p.shieldHp).toBeCloseTo(game.p.max * powerValue('thiet_cot', 'chu'), 5);
  });

  it('có giờ hồi: bị đánh liên tục cũng chỉ ra một lần trong khoảng hồi', () => {
    field(['tuyet_tam']);
    for (let i = 0; i < 10; i++) firePowers('biDanh');
    expect(powerState().fired.tuyet_tam).toBe(1);
    run(POWERS.tuyet_tam.cd + 0.1);
    firePowers('biDanh');
    expect(powerState().fired.tuyet_tam).toBe(2);
  });

  it('phụ tu vẫn ra thần thông, còn một nửa lực; hợp linh căn và lên tầng thì mạnh hơn', () => {
    field(['canh_kim', 'xich_diem']);
    expect(activeArts().map(([id]) => id)).toEqual(['canh_kim', 'xich_diem']);
    DO.ket();
    expect(powerState().fired.xich_diem).toBeGreaterThan(0);
    expect(powerValue('canh_kim', 0) / powerValue('canh_kim', 'chu')).toBeCloseTo(POWER_SIDE, 5);
    expect(powerValue('xich_diem', 'chu')).toBeGreaterThan(POWERS.xich_diem.v);
    prog.arts.known.canh_kim.t = 5;
    expect(powerValue('canh_kim', 'chu')).toBeGreaterThan(POWERS.canh_kim.v);
  });

  it('lắp quyển mới thì múa vận công; vào game lại thì không', () => {
    field(['canh_kim']);
    run(0.1);
    expect(game.texts.some((t) => String(t.s).startsWith('Vận '))).toBe(false);
    prog.arts.known.loi_am = { t: 1, x: 0 };
    equipArt('loi_am', 'chu');
    run(0.4);
    expect(game.texts.some((t) => t.s == `Vận ${ARTS.loi_am.n}`)).toBe(true);
  });

  it('ba quyển mạnh nhất cùng chạy không tự kích nhau mãi, không quá tải hiệu ứng', () => {
    field(['hon_nguyen', 'u_minh', 'loi_am']);
    game.p.crit = 1;
    let most = 0;
    keys.KeyJ = 1;
    run(20, () => {
      game.p.hp = game.p.max;
      most = Math.max(most, game.fx.length + game.shots.length);
    });
    release();
    expect(powerState().fired.loi_am).toBeLessThanOrEqual(21);
    expect(powerState().fired.hon_nguyen).toBeLessThanOrEqual(20);
    expect(most).toBeLessThan(220);
  });
});

describe('vũ kỹ học từ sách', () => {
  it('mỗi vũ khí có ba quyển Hoàng, bốn quyển Huyền, bốn quyển Địa, ba quyển Thiên, ba quyển Linh, thêm loại dùng chung (T56, T91)', () => {
    for (const w of WEAPONS_ALL)
      expect(
        BAN.filter((k) => k.startsWith(w + '_'))
          .map((k) => capOf(SKILLS[k].g!))
          .sort(),
        w,
      ).toEqual([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4]);
    // loại dùng chung có đủ Hoàng, Thiên, Linh cấp
    const chung = BOOKS.filter(isCommon).map((k) => capOf(SKILLS[k].g!));
    expect(chung.filter((c) => !c).length).toBeGreaterThanOrEqual(4);
    expect(chung).toEqual(expect.arrayContaining([3, 4]));
  });

  for (const w of WEAPONS_ALL)
    it(`${w}: vũ kỹ mới chạy với cả 8 linh căn, có hình và gây sát thương`, () => {
      for (const k of BOOKS.filter((q) => q.startsWith(w + '_') || isCommon(q)))
        for (const el of ELEMENTS_ALL) {
          open({ wp: [w, w == 'kiem' ? 'dao' : 'kiem'], root: [el], path: ['linh', 'the', 'hon'] });
          dummies(RING);
          seedSeals(w, 2);
          let fx = 0;
          const d = damageDuring(() => {
            castNow(k, game.foes[0]);
            run(4, () => (fx = Math.max(fx, game.fx.length)));
          });
          expect(d, `${k} ${el}`).toBeGreaterThan(20);
          expect(fx, `${k} ${el}`).toBeGreaterThan(2);
        }
    });

  it('chưa có quái cũng ra chiêu được, không lỗi', () => {
    for (const k of BOOKS) {
      const w = (isCommon(k) ? 'cung' : k.split('_')[0]) as WeaponId;
      open({ wp: [w], root: ['hoa'] });
      game.foes = [];
      castNow(k, { x: game.p.x + 70, y: game.p.y, r: 0, none: 1 } as any);
      run(3);
    }
  });

  it('mua sách, đặt vào ô nối, bấm phím là ra chiêu đó đủ lực', () => {
    field();
    expect(bookShelf().map((i) => i.id)).toEqual(expect.arrayContaining(['kiem_vu', 'kiem_tran', 'dao_nguyet', 'chung_an']));
    expect(bookShelf().some((i) => i.id.startsWith('cung_'))).toBe(false);
    expect(setLink('kiem', 0, 'vu'), 'chưa học').toBe(false);
    prog.coin = 100000;
    for (const k of ['kiem_vu', 'chung_an']) expect(buy(bookShelf().find((i) => i.id == k)!)).toBe(true);
    expect(guideText(false)).toContain(SKILLS.kiem_vu.n);
    expect(setLink('kiem', 0, 'vu')).toBe(true);
    expect(setLink('kiem', 1, 'chung_an')).toBe(true);
    expect(linkPaths('kiem')).toEqual(['vu', 'chung_an', 'hon']);
    expect(skillsOf('kiem').slice(1, 4)).toEqual(['kiem_vu', 'chung_an', 'kiem_hon']);
    expect(skillSlots()[1]).toBe('kiem_vu');
    expect(needsBook('kiem_vu') && skillDmgMul('kiem_vu')).toBe(SUC_CHIEU);
    game.p.mp = game.p.mpMax;
    dummies(RING);
    const d = damageDuring(() => {
      castSlot(1);
      run(2);
    });
    expect(game.p.cd.kiem_vu).toBeGreaterThan(0);
    expect(d).toBeGreaterThan(20);
    expect(prog.skillXp.kiem_vu).toBe(1);
  });

  it('chưa đủ thuần thục thì có sách cũng chưa dùng được', () => {
    field();
    prog.books = ['kiem_tran', 'chung_dan'];
    prog.mastery = { kiem: 0 };
    expect(skillOpen('kiem_tran', 'kiem')).toBe(false);
    expect(skillOpen('chung_dan', 'kiem')).toBe(true);
  });

  it('bản lưu giữ bộ chiêu có vũ kỹ mới, bỏ mã lạ hoặc của vũ khí khác', () => {
    const v = (sets: unknown) => {
      const r = validateTrove({ sets, books: ['kiem_vu', 'chung_an', 'khong_co'] });
      return r.ok ? r.value : null;
    };
    expect(v({ kiem: ['vu', 'chung_an', 'hon'] })!.sets).toEqual({ kiem: ['vu', 'chung_an', 'hon'] });
    expect(v({ kiem: ['nguyet', 'the'] })!.sets).toEqual({});
    expect(v({ kiem: ['k', 'the'] })!.sets).toEqual({});
    expect(v({})!.books).toEqual(['kiem_vu', 'chung_an']);
    expect(linkSkill('dao', 'chung_bo')).toBe('chung_bo');
  });
});

describe('sách Huyền cấp (T36)', () => {
  const HUYEN_ARTS = Object.keys(ARTS).filter((id) => capOf(ARTS[id].g) == 1);
  const HUYEN_BOOKS = BAN.filter((k) => capOf(SKILLS[k].g!) == 1);

  it('mỗi đại lục giữ riêng ba công pháp, sáu tới bảy vũ kỹ; vũ khí nào cũng có bốn quyển (T91)', () => {
    for (const [v, n] of Object.entries({ tuyet: 7, truc: 6, viem: 6, dao: 6 })) {
      const them = Object.keys(SKILLS_BO).filter((k) => capOf(SKILLS_BO[k].g!) == 1 && SKILLS_BO[k].vung == v).length;
      expect(HUYEN_ARTS.filter((id) => ARTS[id].vung == v).length, v).toBe(3);
      expect(HUYEN_BOOKS.filter((k) => SKILLS[k].vung == v).length, v).toBe(n + them);
    }
    for (const w of WEAPONS_ALL) expect(HUYEN_BOOKS.filter((k) => k.startsWith(w + '_')).length, w).toBe(4);
  });

  it('Luyện Khí chưa chép được, Trúc Cơ thì được; sách đại lục khác chỉ bày cho biết', () => {
    field();
    prog.coin = 1e6;
    const art = (id: string) => artShelf().find((i) => i.id == id)!;
    expect(art('cuu_han').xa).toBeUndefined();
    expect(art('cuu_han').cao).toBe(1);
    expect(buy(art('cuu_han'))).toBe(false);
    prog.realm = 2;
    prog.stage = 1;
    expect(art('viem_long').xa).toBe('viem');
    expect(buy(art('viem_long'))).toBe(false);
    expect(buy(art('cuu_han'))).toBe(true);
    expect(prog.arts.known.cuu_han).toBeTruthy();
    // sang Hoàng Sa thì đổi lại
    enterZone('hs_tran', null);
    expect(art('viem_long').xa).toBeUndefined();
    expect(buy(art('viem_long'))).toBe(true);
    // sách của đại lục đang đứng xếp trước sách nơi khác
    const far = artShelf().map((i) => !!i.xa);
    expect(far.lastIndexOf(false)).toBeLessThan(far.indexOf(true));
  });

  it('quyển kém nhất của Huyền cấp vẫn đắt hơn Thượng phẩm Hoàng cấp', () => {
    expect(giaSach(4)).toBeGreaterThan(giaSach(2));
    for (let g = 4; g < 7; g++) expect(giaSach(g + 1)).toBeGreaterThan(giaSach(g));
  });

  it('cấp càng cao càng tốn linh lực, càng đắt, càng cần cảnh giới cao (T56)', () => {
    const cap = (c: number) => Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined && capOf(SKILLS[k].g!) == c);
    for (let c = 1; c < 5; c++) {
      const duoi = Math.max(...cap(c - 1).map((k) => SKILLS[k].mp));
      expect(Math.min(...cap(c).map((k) => SKILLS[k].mp)), `cấp ${c}`).toBeGreaterThan(duoi);
      expect(giaSach(c * 4)).toBeGreaterThan(giaSach(c * 4 - 3));
      expect(SACH_REALM[c]).toBeGreaterThan(SACH_REALM[c - 1]);
      // người vừa đủ tu vi (TU_VI_CAN, T85) thì khí hải đầy chỉ đủ hai tới bốn chiêu cấp đó, như truyện
      for (const k of cap(c)) {
        const lan = linhLucMax(...TU_VI_CAN[SKILLS[k].g!]) / SKILLS[k].mp;
        expect(lan, k).toBeGreaterThanOrEqual(1.8);
        expect(lan, k).toBeLessThan(4.8);
      }
    }
  });

  it('mỗi đại lục bán riêng sáu tới bảy vũ kỹ Địa cấp; Thiên, Linh cấp bán khắp nơi (T56)', () => {
    const dia = BAN.filter((k) => capOf(SKILLS[k].g!) == 2);
    for (const [v, n] of Object.entries({ tuyet: 7, truc: 7, viem: 6, dao: 6 })) {
      const them = Object.keys(SKILLS_BO).filter((k) => capOf(SKILLS_BO[k].g!) == 2 && SKILLS_BO[k].vung == v).length;
      expect(dia.filter((k) => SKILLS[k].vung == v).length, v).toBe(n + them);
    }
    for (const k of BAN.filter((q) => capOf(SKILLS[q].g!) > 2)) expect(SKILLS[k].vung, k).toBeUndefined();
  });

  it('không rơi ngẫu nhiên từ tinh anh và rương', () => {
    const got = new Set(Array.from({ length: 400 }, () => pickPoolArt()));
    expect(HUYEN_ARTS.filter((id) => got.has(id))).toEqual([]);
  });
});
