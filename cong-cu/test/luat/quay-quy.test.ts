// Bài kiểm T34 (docs/38 mục 10): Đa Bảo Các bán vũ khí, trang bị, hàng quý, đan dược, Bí cảnh lệnh; ô vũ khí phụ; bản lưu 9.
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { buyWare, danWares, sellGear, sellWare, sold } from '../../../src/core/da-bao';
import { danOn, eatDan } from '../../../src/core/dan-duoc';
import { banNguyenLieu, banTrangBi, giaDan, giaLuyen, muaNguyenLieu, muaTrangBi } from '../../../src/core/gia';
import { drinkPotion } from '../../../src/core/hero-actions';
import { on } from '../../../src/core/events';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import {
  buyLenh,
  buyPlain,
  buyRare,
  countForStock,
  lenhOnSale,
  plainStock,
  rarePrice,
  rareStock,
} from '../../../src/core/quay-quy';
import { salvageGain } from '../../../src/core/ren';
import { build, game } from '../../../src/core/state';
import { equipGear, slotsFor, wp2Open } from '../../../src/core/trang-bi';
import { DAN } from '../../../src/data/dan-duoc';
import { GIA_DAN, QUAY } from '../../../src/data/gia';
import { PHAM } from '../../../src/data/pham-cap';
import { GEAR, GEAR_BAG_CAP, WP2_STAGE } from '../../../src/data/trang-bi';
import { WEAPONS } from '../../../src/data/weapons';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, createNewSave, validateSave } from '../../../src/save/schema';
import { open, run } from '../san';

function world(over = {}) {
  setProgress(defaultProgress());
  sold.length = 0;
  open({ wp: ['kiem'], path: ['linh', 'hon'], root: ['bang'], org: 'tien', ...over }, 'world', 7);
}
afterEach(() => setProgress(defaultProgress()));

describe('quầy vũ khí và trang bị', () => {
  it('đủ sáu loại vũ khí Hạ phẩm, không bán món thợ rèn tặng, không dòng phụ', () => {
    const wp = plainStock(true);
    expect(new Set(wp.map((i) => GEAR[i.b].w))).toEqual(new Set(Object.keys(WEAPONS)));
    for (const i of [...wp, ...plainStock(false)]) {
      expect(GEAR[i.b].dau, i.b).toBeFalsy();
      expect([i.g % 4, i.r, i.af], i.b).toEqual([0, 0, []]);
    }
  });

  it('mua đúng giá gốc, thiếu tiền hay túi đầy thì không mất gì', () => {
    world();
    const price = muaTrangBi(plainStock(true)[0]);
    prog.coin = price - 1;
    expect(buyPlain('han_nha_dao')).toBe(false);
    prog.coin = price;
    expect(buyPlain('han_nha_dao')).toBe(true);
    expect([prog.coin, prog.gear.bag.length, prog.gear.bag[0].b]).toEqual([0, 1, 'han_nha_dao']);
    expect(buyPlain('kiem_dau'), 'món tặng không bán').toBe(false);
    prog.coin = 99999;
    while (prog.gear.bag.length < GEAR_BAG_CAP) buyPlain('han_nha_dao');
    const left = prog.coin;
    expect(buyPlain('han_nha_dao')).toBe(false);
    expect([prog.coin, prog.gear.bag.length, prog.mat.yeuCot]).toEqual([left, GEAR_BAG_CAP, 0]);
  });

  it('không có vòng sinh lời: mua rồi bán, phân giải, tinh luyện đều lỗ', () => {
    for (const i of [...plainStock(true), ...plainStock(false)])
      for (let g = 0; g < 3; g++) {
        const q = { ...i, g: i.g + g };
        const up = { ...i, g: i.g + g + 1 };
        expect(banTrangBi(q), `${i.b} ${g}`).toBeLessThan(muaTrangBi(q));
        expect(salvageGain(q) * banNguyenLieu('yeuCot'), `phân giải ${i.b} ${g}`).toBeLessThan(muaTrangBi(q));
        // không thành đường mua yêu cốt rẻ hơn quầy nguyên liệu
        expect(muaTrangBi(q) / salvageGain(q), `cốt ${i.b} ${g}`).toBeGreaterThan(muaNguyenLieu('yeuCot'));
        expect(muaTrangBi(q) * 5 + giaLuyen(q), `luyện ${i.b} ${g}`).toBeGreaterThan(banTrangBi(up));
      }
  });
});

describe('quầy quý', () => {
  it('bày đủ món Trung và Thượng phẩm kèm một món trấn quầy, không có Cực phẩm; mua món nào hết món đó', () => {
    world();
    const list = rareStock();
    expect(list).toHaveLength(QUAY.mon + 1);
    for (let k = 0; k < 20; k++) {
      prog.quay.left = 0;
      for (const i of rareStock()) {
        expect([1, 2]).toContain(i.g % 4);
        expect(i.af).toHaveLength(PHAM[i.g % 4].lines);
      }
    }
    prog.coin = 100000;
    const first = structuredClone(prog.quay.hang[0]);
    const gia = rarePrice(first);
    expect(buyRare(0)).toBe(true);
    expect(prog.gear.bag[0]).toEqual(first);
    expect([prog.quay.hang.length, prog.coin]).toEqual([QUAY.mon, 100000 - gia]);
    expect(buyRare(99)).toBe(false);
  });

  it('ghé nhiều lần không đổi hàng; hạ đủ số yêu thú mới đổi', () => {
    world();
    const a = structuredClone(rareStock());
    expect(rareStock()).toEqual(a);
    for (let i = 0; i < QUAY.moi - 1; i++) countForStock();
    expect(rareStock()).toEqual(a);
    countForStock();
    expect(rareStock()).not.toEqual(a);
    expect(prog.quay.left).toBe(QUAY.moi);
  });

  it('Bí cảnh lệnh: mỗi lượt hàng một tấm, trả đủ giá', () => {
    world();
    rareStock();
    prog.coin = QUAY.giaLenh * 2;
    expect(lenhOnSale()?.reg).toBe('tuyet');
    expect(buyLenh()).toBe(true);
    expect([prog.coin, prog.lenh.tuyet]).toEqual([QUAY.giaLenh, 1]);
    expect(lenhOnSale()).toBeNull();
    expect(buyLenh()).toBe(false);
  });
});

describe('đan dược', () => {
  it('viên nào cũng có giá, mô tả, và tác dụng nhìn thấy được', () => {
    expect(Object.keys(GIA_DAN).sort()).toEqual(Object.keys(DAN).sort());
    for (const [id, d] of Object.entries(DAN)) {
      expect(d.d.endsWith('.') && d.d.length <= 110, id).toBe(true);
      expect(!!d.sec, id).toBe(!!d.stat?.length);
    }
  });

  it('mua, bán lại lỗ; uống thì tăng đúng chỉ số, hết giờ thì về như cũ', () => {
    world();
    prog.coin = 10000;
    for (const w of danWares(false)) {
      expect(w.sell, w.key).toBeLessThan(w.buy);
      expect(buyWare(w.key, 2)).toBe(true);
    }
    expect(sellWare('dn:tu_linh', 1)).toBe(danWares(false).find((w) => w.key == 'dn:tu_linh')!.sell);
    const p = game.p;
    const was = [p.atk, p.df, p.max, p.spdMul, p.mpMul, p.expMul];
    for (const id of Object.keys(DAN).filter((k) => DAN[k].sec)) expect(eatDan(id), id).toBe(true);
    const now = [p.atk, p.df, p.max, p.spdMul, p.mpMul, p.expMul];
    now.forEach((v, i) => expect(v, `chỉ số ${i}`).toBeGreaterThan(was[i]));
    // uống thêm một viên cùng loại không cộng dồn
    expect(eatDan('bao_linh')).toBe(true);
    expect(p.atk).toBe(now[0]);
    for (const [id] of danOn()) prog.danT[id] = 0.05;
    run(0.2);
    expect(danOn()).toEqual([]);
    [p.atk, p.df, p.max, p.spdMul, p.mpMul, p.expMul].forEach((v, i) => expect(v).toBeCloseTo(was[i], 6));
    expect(eatDan('hoi_xuan'), 'đan hồi máu uống bằng phím H').toBe(false);
  });

  it('bình cạn thì phím H uống Hồi Xuân Đan; còn bình thì không đụng tới đan', () => {
    world();
    prog.dan = { hoi_xuan: 1 };
    const p = game.p;
    p.hp = 10;
    drinkPotion();
    expect(prog.dan.hoi_xuan).toBe(1);
    p.potions = 0;
    p.potionT = 0;
    p.hp = 10;
    drinkPotion();
    expect(prog.dan).toEqual({});
    expect(p.hp).toBeGreaterThan(10);
    p.potionT = 0;
    p.hp = 10;
    drinkPotion();
    expect(p.hp).toBe(10);
  });

  it('giá đan trong bảng giá là số nguyên dương', () => {
    for (const id of Object.keys(DAN)) expect(Number.isInteger(giaDan(id)) && giaDan(id) > 0, id).toBe(true);
  });
});

describe('ô vũ khí phụ', () => {
  const spear = { b: 'tuyet_linh_thuong', g: 0, r: 0, af: [] };
  it('chưa tới Hậu kỳ thì chưa lắp được; tới rồi thì lắp loại khác và đổi qua lại được', () => {
    world();
    let told = 0;
    on('build', () => told++);
    prog.gear.bag = [{ ...spear }];
    prog.stage = WP2_STAGE - 1;
    expect([wp2Open(), slotsFor(spear), equipGear(0)]).toEqual([false, [], false]);
    prog.stage = WP2_STAGE;
    expect(slotsFor(spear)).toEqual(['wp2']);
    expect(equipGear(0)).toBe(true);
    expect([build.wp, prog.gear.eq.wp2?.b, told]).toEqual([['kiem', 'thuong'], spear.b, 1]);
    // loại thứ ba thay chỗ loại thứ hai, món cũ về túi; món cùng loại vũ khí chính chỉ vào ô chính
    prog.gear.bag.unshift({ b: 'han_nha_dao', g: 1, r: 0, af: [] });
    expect(equipGear(0)).toBe(true);
    expect([build.wp, prog.gear.bag[0].b, told]).toEqual([['kiem', 'dao'], spear.b, 2]);
    expect(slotsFor({ b: 'loi_van_kiem', g: 0, r: 0, af: [] })).toEqual(['wp']);
  });

  it('tay không thì chưa lắp được vũ khí nào', () => {
    world({ wp: [] });
    prog.stage = 4;
    expect(slotsFor(spear)).toEqual([]);
  });
});

describe('bản lưu 9', () => {
  const save = () =>
    createNewSave(
      1000,
      { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'], look: DEFAULT_LOOK },
      'Vân Hạc',
    );
  it('bản 8 nâng lên có quầy trống và túi đan trống, thứ khác giữ nguyên', () => {
    const { dan, danT, quay, ...old } = save().progress;
    void [dan, danT, quay];
    const res = migrateSave({ ...save(), version: 8, progress: { ...old, coin: 321 } });
    expect(res.status).toBe('ok');
    if (res.status != 'ok') return;
    expect([res.save.version, res.save.progress.coin, res.save.progress.dan]).toEqual([SAVE_VERSION, 321, {}]);
    expect(res.save.progress.quay).toEqual({ left: 0, hang: [], lenh: 0 });
  });

  it('đan lạ, món lạ thì bỏ; số hỏng thì từ chối', () => {
    const make = (over: object) => {
      const s = save();
      return validateSave({ ...s, progress: { ...s.progress, ...over } });
    };
    const ok = make({
      dan: { tu_linh: 2, la: 5 },
      danT: { tu_linh: 9999, hoi_xuan: 5 },
      quay: { left: 3, hang: [{ b: 'la', g: 0, r: 0, af: [] }], lenh: 1 },
    });
    expect(ok.ok && [ok.value.progress.dan, ok.value.progress.danT, ok.value.progress.quay]).toEqual([
      { tu_linh: 2 },
      { tu_linh: 600 },
      { left: 3, hang: [], lenh: 1 },
    ]);
    for (const bad of [
      { dan: { tu_linh: -1 } },
      { danT: { tu_linh: 'x' } },
      { quay: { left: 999, hang: [], lenh: 0 } },
      { quay: { left: 1, hang: [], lenh: 7 } },
      { quay: 5 },
    ])
      expect(make(bad).ok, JSON.stringify(bad)).toBe(false);
  });

  it('bán món vừa mua thì chỉ được một phần tư', () => {
    world();
    prog.coin = 40;
    buyPlain('han_ngoc_boi');
    expect(sellGear([0])).toBe(10);
  });
});
