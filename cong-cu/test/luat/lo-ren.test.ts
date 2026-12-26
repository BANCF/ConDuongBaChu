// Bài kiểm T31 (docs/37): lò rèn, Tàng Kinh Các, linh thạch, và phần hành trang trong bản lưu (bản 6, tạp vật ở bản 7). Giá theo quy chuẩn docs/38.
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { artShelf, bookShelf, buy } from '../../../src/core/cua-hang';
import { giaCuong, giaHop, giaLuyen, giaSach } from '../../../src/core/gia';
import { skillGrade } from '../../../src/core/vu-ky';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { canEnhance, enhance, enhanceCost, openHop, refineReady, refineUp, salvage, salvageGain } from '../../../src/core/ren';
import { addGear, gearMain } from '../../../src/core/trang-bi';
import { ARTS } from '../../../src/data/cong-phap';
import { GEAR, REN } from '../../../src/data/trang-bi';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, createNewSave, validateSave } from '../../../src/save/schema';
import { open } from '../san';

const plain = (b: string, g: number, r = 0): GearItem => ({ b, g, r, af: [] });
function world(over = {}) {
  setProgress(defaultProgress());
  open({ wp: ['kiem'], path: ['linh', 'hon'], root: ['bang'], org: 'tien', ...over }, 'world', 7);
}
afterEach(() => setProgress(defaultProgress()));

describe('lò rèn', () => {
  it('cường hóa +1 tới +5 luôn thành công, trừ đúng nguyên liệu, tối đa +15 theo bảng REN.cong', () => {
    world();
    prog.gear.eq.wp = plain('kiem_dau', 0);
    expect(enhance({ slot: 'wp' })).toBe(false);
    prog.coin = 1000;
    prog.mat.yeuCot = 100;
    const base = gearMain(prog.gear.eq.wp)[1];
    for (let k = 0; k < REN.anToan; k++) {
      const [c, y, cost] = [prog.coin, prog.mat.yeuCot, giaCuong(prog.gear.eq.wp)];
      expect(enhance({ slot: 'wp' })).toBe(true);
      expect([c - prog.coin, y - prog.mat.yeuCot]).toEqual([cost, REN.cot[k]]);
    }
    expect(gearMain(prog.gear.eq.wp)[1] / base).toBeCloseTo(1 + REN.cong[REN.anToan - 1], 6);
    prog.gear.eq.wp.r = REN.max;
    expect(gearMain(prog.gear.eq.wp)[1] / base).toBeCloseTo(1 + REN.cong[REN.max - 1], 6);
    expect(enhanceCost(prog.gear.eq.wp)).toBeNull();
    expect(canEnhance(prog.gear.eq.wp)).toBe(false);
    expect(enhance({ slot: 'wp' })).toBe(false);
  });

  it('khai tương hợp cần từ Trung phẩm và 3 tinh thạch cùng hệ; khai hệ khác thì đổi', () => {
    world();
    prog.coin = 160;
    prog.mat.tinhThach = { bang: 4, hoa: 3 };
    addGear(plain('suong_hoa_kiem', 0));
    expect(openHop({ bag: 0 }, 'bang')).toBe(false);
    prog.gear.bag[0].g = 1;
    expect(openHop({ bag: 0 }, 'kim'), 'thiếu tinh thạch').toBe(false);
    expect(openHop({ bag: 0 }, 'bang')).toBe(true);
    expect(prog.gear.bag[0].el).toBe('bang');
    expect(prog.mat.tinhThach).toEqual({ bang: 1, hoa: 3 });
    expect(prog.coin).toBe(160 - giaHop(prog.gear.bag[0]));
    expect(openHop({ bag: 0 }, 'hoa')).toBe(true);
    expect(prog.gear.bag[0].el).toBe('hoa');
    expect(prog.mat.tinhThach).toEqual({ bang: 1 });
  });

  it('tinh luyện 5 món cùng phẩm ra 1 món phẩm trên cùng loại, giữ bậc cường hóa cao nhất', () => {
    world();
    prog.coin = 100;
    const cost = giaLuyen(plain('tuyet_an_non', 0));
    addGear(plain('tuyet_an_non', 0));
    for (const r of [0, 2, 0, 1]) addGear(plain('han_ngoc_boi', 0, r));
    expect(refineReady([0, 1, 2, 3]).ok).toBe(false);
    expect(refineReady([0, 0, 1, 2, 3]).ok, 'chọn trùng một món').toBe(false);
    const made = refineUp([4, 0, 1, 2, 3])!;
    expect(GEAR[made.b].k).toBe('mu');
    expect([made.g, made.r, made.af.length]).toEqual([1, 2, 1]);
    expect(prog.gear.bag).toEqual([made]);
    expect(prog.coin).toBe(100 - cost);
  });

  it('không tinh luyện món khác phẩm, Cực phẩm, hay thiếu linh thạch', () => {
    world();
    for (const g of [0, 0, 0, 0, 1]) addGear(plain('han_ngoc_boi', g));
    prog.coin = 999;
    expect(refineUp([0, 1, 2, 3, 4])).toBeNull();
    prog.gear.bag.forEach((i) => (i.g = 3));
    expect(refineUp([0, 1, 2, 3, 4])).toBeNull();
    prog.gear.bag.forEach((i) => (i.g = 0));
    prog.coin = 0;
    expect(refineUp([0, 1, 2, 3, 4])).toBeNull();
    expect(prog.gear.bag).toHaveLength(5);
  });

  it('phân giải trả yêu cốt theo phẩm và nửa số đã cường hóa, không trả lời hai lần cho một món', () => {
    world();
    addGear(plain('han_ngoc_boi', 2, 2));
    addGear(plain('han_ngoc_boi', 0));
    expect(salvageGain(prog.gear.bag[1])).toBe(REN.phanGiai[2] + Math.floor((REN.cot[0] + REN.cot[1]) / 2));
    const want = salvageGain(prog.gear.bag[0]) + salvageGain(prog.gear.bag[1]);
    expect(salvage([0, 1, 1, 0])).toBe(want);
    expect(prog.mat.yeuCot).toBe(want);
    expect(prog.gear.bag).toEqual([]);
  });

  it('cường hóa rồi phân giải không bao giờ lời yêu cốt', () => {
    for (let g = 0; g < 4; g++)
      for (let r = 0; r <= REN.max; r++) {
        const spent = REN.cot.slice(0, r).reduce((a, b) => a + b, 0);
        expect(salvageGain(plain('han_ngoc_boi', g, r)) - REN.phanGiai[g]).toBeLessThanOrEqual(spent / 2);
      }
  });
});

describe('Tàng Kinh Các', () => {
  it('công pháp của trùm và rương không bán; mua trừ đúng giá và vào kệ, không mua được lần hai', () => {
    world();
    const list = artShelf();
    for (const i of list) {
      if (ARTS[i.id].boss || ARTS[i.id].chest) expect(i.price, i.id).toBeNull();
    }
    const it1 = list.find((i) => i.price == giaSach(0))!;
    expect(buy(it1)).toBe(false);
    prog.coin = 200;
    expect(buy(it1)).toBe(true);
    expect(prog.arts.known[it1.id]).toBeTruthy();
    expect(prog.coin).toBe(200 - it1.price!);
    prog.coin = 999;
    expect(buy(it1)).toBe(false);
  });

  it('chỉ bày sách của vũ khí đang có và loại dùng chung; giá tự đặt từ ngoài vào không có tác dụng', () => {
    world();
    // T33: kệ có thêm vũ kỹ của Tàng Kinh Các, chiêu trái đại đạo xếp cuối; T36: sau cùng là sách chỉ bán ở đại lục khác
    const near = () => bookShelf().filter((i) => !i.xa);
    const ids = near().map((i) => i.id);
    expect(ids.filter((k) => !k.startsWith('kiem_') && !k.startsWith('chung_'))).toEqual([]);
    expect(ids.at(-1)).toBe('kiem_the');
    const price = giaSach(skillGrade('kiem_the'));
    prog.coin = price - 1;
    expect(buy({ id: 'kiem_the', type: 'book', price: 0, owned: false })).toBe(false);
    prog.coin = price;
    expect(buy({ id: 'dao_the', type: 'book', price: 0, owned: false })).toBe(false);
    expect(buy(near().at(-1)!)).toBe(true);
    expect([prog.coin, prog.books]).toEqual([0, ['kiem_the']]);
  });
});

describe('hành trang trong bản lưu', () => {
  const build = {
    reg: 'tuyet',
    org: 'tien',
    path: ['linh', 'hon'],
    root: ['bang'],
    wp: ['kiem'],
    look: { ...DEFAULT_LOOK },
  } as any;

  it('nhân vật mới trắng tay: không linh thạch, không món nào', () => {
    const s = createNewSave(1000, { ...build, wp: [] });
    expect(s.progress).toMatchObject({
      coin: 0,
      gear: { bag: [], eq: {} },
      mat: { yeuCot: 0, tinhThach: {} },
      books: [],
      sets: {},
      junk: {},
    });
  });

  it('ghi rồi đọc lại giữ nguyên đồ, nguyên liệu, sách và bộ chiêu', () => {
    const s = createNewSave(1000, build);
    Object.assign(s.progress, {
      coin: 321,
      gear: {
        bag: [{ b: 'han_ngoc_boi', g: 1, r: 2, af: [['crit', 0.0123]], el: 'bang' }],
        eq: {
          wp: {
            b: 'suong_hoa_kiem',
            g: 2,
            r: 5,
            af: [
              ['max', 0.02],
              ['df', 0.03],
            ],
          },
        },
      },
      mat: { yeuCot: 9, tinhThach: { bang: 2 }, hoPhu: 0 },
      books: ['kiem_the'],
      sets: { kiem: ['the', 'hon'] },
      junk: { 'nanh.0': 4, 'tan_hon.3': 1 },
    });
    const r = validateSave(JSON.parse(JSON.stringify(s)));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual(s);
  });

  it('mã món lạ thì bỏ món đó; số hỏng thì từ chối cả bản lưu', () => {
    const make = (gear: unknown, more = {}) => {
      const s = createNewSave(1000, build) as any;
      Object.assign(s.progress, { gear }, more);
      return validateSave(s);
    };
    const ok = make({ bag: [{ b: 'khong_co', g: 0, r: 0, af: [] }], eq: {} });
    expect(ok.ok && ok.value.progress.gear.bag).toEqual([]);
    for (const i of [
      { b: 'han_ngoc_boi', g: -1, r: 0, af: [] },
      { b: 'han_ngoc_boi', g: 99, r: 0, af: [] },
      { b: 'han_ngoc_boi', g: 0, r: REN.max + 1, af: [] },
      { b: 'han_ngoc_boi', g: 0, r: 0, af: [['atk', 50]] },
      { b: 'han_ngoc_boi', g: 0, r: 0 },
    ])
      expect(make({ bag: [i], eq: {} }).ok, JSON.stringify(i)).toBe(false);
    expect(make({ bag: [], eq: {} }, { coin: -5 }).ok).toBe(false);
    expect(make({ bag: [], eq: {} }, { coin: 1.5 }).ok).toBe(false);
    // tạp vật: mã lạ, phẩm lạ thì bỏ; số hỏng thì từ chối
    const junk = make({ bag: [], eq: {} }, { junk: { 'nanh.0': 2, 'nanh.9': 1, 'la_lam.0': 5, 'da.1': 0 } });
    expect(junk.ok && junk.value.progress.junk).toEqual({ 'nanh.0': 2 });
    expect(make({ bag: [], eq: {} }, { junk: { 'nanh.0': -1 } }).ok).toBe(false);
    // món nằm sai ô thì không mặc
    const wrong = make({ bag: [], eq: { mu: { b: 'han_ngoc_boi', g: 0, r: 0, af: [] } } });
    expect(wrong.ok && wrong.value.progress.gear.eq).toEqual({});
  });

  it('bản 5 nâng lên bản hiện tại: vũ khí đang có thành món Hạ phẩm đang mặc, tiến trình khác giữ nguyên', () => {
    const { progress, ...rest } = createNewSave(1000, { ...build, wp: ['kiem', 'cung'] });
    const { coin, gear, mat, books, sets, junk, ...old } = progress;
    void [coin, gear, mat, books, sets, junk];
    const res = migrateSave({ ...rest, version: 5, progress: { ...old, exp: 77 } });
    expect(res.status).toBe('ok');
    if (res.status != 'ok') return;
    expect(res.save.version).toBe(SAVE_VERSION);
    expect(res.save.progress.exp).toBe(77);
    expect(res.save.progress.gear.eq).toEqual({ wp: plain('kiem_dau', 0), wp2: plain('cung_dau', 0) });
    expect(res.save.progress.coin).toBe(0);
  });

  it('bản 6 nâng lên bản 7: linh thạch và đồ giữ nguyên, túi tạp vật trống', () => {
    const { progress, ...rest } = createNewSave(1000, build);
    const { junk, ...old } = progress;
    void junk;
    const res = migrateSave({ ...rest, version: 6, progress: { ...old, coin: 1234 } });
    expect(res.status).toBe('ok');
    if (res.status != 'ok') return;
    expect(res.save.progress).toEqual({ ...progress, coin: 1234, junk: {} });
  });
});
