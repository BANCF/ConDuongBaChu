// Bài kiểm T32 (docs/38): bộ quy chuẩn giá, linh thạch bốn phẩm, tạp vật và Đa Bảo Các, không có vòng mua bán nào sinh lời.
import { afterEach, describe, expect, it } from 'vitest';
import {
  buyBack,
  buyWare,
  junkValue,
  junkWares,
  matWares,
  plainGear,
  sellAllJunk,
  sellGear,
  sellWare,
  sold,
  stock,
} from '../../../src/core/da-bao';
import {
  banNguyenLieu,
  banTrangBi,
  chuLinhThach,
  ghiGia,
  giaCuong,
  giaHop,
  giaLuyen,
  giaSach,
  muaNguyenLieu,
  tachLinhThach,
  type NguyenLieu,
} from '../../../src/core/gia';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { salvageGain } from '../../../src/core/ren';
import { dropLoot } from '../../../src/core/roi';
import { game } from '../../../src/core/state';
import { addGear } from '../../../src/core/trang-bi';
import { GIA_NGUYEN_LIEU, LINH_THACH_RATE } from '../../../src/data/gia';
import { TAP_VAT } from '../../../src/data/tap-vat';
import { GEAR, GEAR_BAG_CAP, REN } from '../../../src/data/trang-bi';
import { open, run } from '../san';

const plain = (b: string, g: number, r = 0): GearItem => ({ b, g, r, af: [] });
function world(over = {}) {
  setProgress(defaultProgress());
  sold.length = 0;
  open({ wp: ['kiem'], path: ['linh', 'hon'], root: ['bang'], org: 'tien', ...over }, 'world', 7);
}
afterEach(() => setProgress(defaultProgress()));

describe('linh thạch bốn phẩm', () => {
  it('tách ra bốn phẩm rồi cộng lại vẫn đúng số viên', () => {
    expect(tachLinhThach(0)).toEqual([[0, 0]]);
    expect(tachLinhThach(12345)).toEqual([
      [12, 3],
      [3, 2],
      [4, 1],
      [5, 0],
    ]);
    for (const n of [1, 9, 10, 99, 100, 1001, 98765]) {
      expect(tachLinhThach(n).reduce((a, [k, p]) => a + k * LINH_THACH_RATE ** p, 0)).toBe(n);
    }
    expect(chuLinhThach(1203)).toBe('1 cực 2 thượng 3 hạ');
  });

  it('sách phẩm nào trả vừa bằng linh thạch phẩm đó', () => {
    for (const g of [0, 1, 2, 3]) expect(ghiGia(giaSach(g), g), `phẩm ${g}`).toHaveLength(1);
    expect([0, 1, 2, 3].map((g) => ghiGia(giaSach(g), g)[0])).toEqual([
      [80, 0],
      [45, 1],
      [24, 2],
      [12, 3],
    ]);
  });
});

describe('quy chuẩn giá không có vòng sinh lời', () => {
  const kinds = Object.keys(GIA_NGUYEN_LIEU) as NguyenLieu[];
  it('nguyên liệu mua vào luôn đắt hơn bán ra', () => {
    for (const k of kinds) expect(muaNguyenLieu(k), k).toBeGreaterThan(banNguyenLieu(k));
  });

  it('trong một cấp thì phẩm cao đắt hơn; cùng phẩm thì cấp cao đắt hơn', () => {
    for (let g = 1; g < 20; g++) if (g % 4) expect(giaSach(g), `${g}`).toBeGreaterThan(giaSach(g - 1));
    for (let g = 4; g < 20; g++) expect(giaSach(g)).toBeGreaterThan(giaSach(g - 4));
  });

  it('cường hóa, khai tương hợp, tinh luyện, phân giải rồi bán đều không lời', () => {
    const cot = banNguyenLieu('yeuCot');
    for (const b of ['han_ngoc_boi', 'suong_hoa_kiem', 'tuyet_an_non'])
      for (let g = 0; g < 4; g++) {
        const base = GEAR[b].cap * 4 + g;
        for (let r = 0; r < REN.max; r++) {
          const i = plain(b, base, r);
          expect(banTrangBi({ ...i, r: r + 1 }) - banTrangBi(i), `${b} ${g} +${r}`).toBeLessThan(giaCuong(i) + REN.cot[r] * cot);
        }
        expect(giaHop(plain(b, base))).toBeGreaterThan(0);
        // phân giải lấy yêu cốt đem bán thì kém bán thẳng
        for (const r of [0, REN.max])
          expect(salvageGain(plain(b, base, r)) * cot).toBeLessThan(banTrangBi(plain(b, base, r)) + r * 60);
        if (g < 3) {
          for (const r of [0, REN.anToan, REN.max]) {
            const five = banTrangBi(plain(b, base, r)) + 4 * banTrangBi(plain(b, base));
            const spent =
              r > REN.anToan ? Array.from({ length: r }, (_, k) => giaCuong(plain(b, base, k))).reduce((a, x) => a + x, 0) : 0;
            expect(banTrangBi(plain(b, base + 1, r)), `luyện ${b} ${g} +${r}`).toBeLessThanOrEqual(
              five + giaLuyen(plain(b, base)) + spent,
            );
          }
        }
      }
  });
});

describe('tạp vật', () => {
  it('trùm luôn để lại bốn món, tinh anh một món, nhặt vào túi; quái xám không để lại gì', () => {
    world();
    game.foes = [];
    const count = () => Object.values(prog.junk).reduce((a, b) => a + b, 0);
    dropLoot(game.p.x + 6, game.p.y, 'trum', 1, 1, ['bach_ho']);
    run(3);
    expect(count()).toBe(4);
    for (const k of Object.keys(prog.junk)) expect(['nanh', 'da']).toContain(k.split('.')[0]);
    dropLoot(game.p.x + 6, game.p.y, 'tinhAnh', 1, 1, ['', 'tuyet.den']);
    run(3);
    expect(count()).toBe(5);
    dropLoot(game.p.x + 6, game.p.y, 'tinhAnh', 1, 0, ['bach_ho']);
    dropLoot(game.p.x + 6, game.p.y, 'tinhAnh', 1, 1, ['khong_co']);
    run(3);
    expect(count()).toBe(5);
  });
});

describe('Đa Bảo Các', () => {
  it('bán lẻ, bán nhiều hơn số đang có thì chỉ bán hết số đang có', () => {
    world();
    prog.junk = { 'nanh.0': 5, 'da.2': 1 };
    expect(sellWare('tv:nanh.0', 2)).toBe(6);
    expect(sellWare('tv:nanh.0', 99)).toBe(9);
    expect(sellWare('tv:nanh.0', 1)).toBe(0);
    expect(sellWare('tv:da.2', -3)).toBe(0);
    expect(sellWare('tv:khong_co.0', 1)).toBe(0);
    expect([prog.coin, prog.junk]).toEqual([15, { 'da.2': 1 }]);
  });

  it('bán hết tạp vật được đúng tổng giá đã báo, trang bị và nguyên liệu không mất', () => {
    world();
    for (const id of Object.keys(TAP_VAT)) for (const ph of [0, 1, 2, 3]) prog.junk[`${id}.${ph}`] = ph + 1;
    prog.mat.yeuCot = 3;
    addGear(plain('han_ngoc_boi', 0));
    const want = junkValue();
    expect(junkWares()).toHaveLength(Object.keys(TAP_VAT).length * 4);
    expect(sellAllJunk()).toBe(want);
    expect([prog.coin, prog.junk, prog.mat.yeuCot, prog.gear.bag.length]).toEqual([want, {}, 3, 1]);
    expect(sellAllJunk()).toBe(0);
  });

  it('nguyên liệu và yêu hồn từng hệ bán được, hết thì không còn trong danh sách', () => {
    world();
    prog.mat.tinhThach = { bang: 2 };
    prog.items.yeuHon = { loi: 1 };
    prog.items.yeuDan = 1;
    expect(matWares().map((w) => w.key)).toEqual(['nl:yeuDan', 'nl:yeuHon.loi', 'nl:tinhThach.bang']);
    for (const w of matWares()) expect(sellWare(w.key, w.have)).toBe(w.sell * w.have);
    expect(matWares()).toEqual([]);
    expect([prog.mat.tinhThach, prog.items.yeuHon, prog.items.yeuDan]).toEqual([{}, {}, 0]);
  });

  it('bán gộp Hạ phẩm chừa món đã cường hóa, đã khai tương hợp và món đang mặc; mua lại đúng giá đã bán', () => {
    world();
    prog.gear.eq.wp = plain('kiem_dau', 0);
    for (const i of [plain('han_ngoc_boi', 0), plain('han_ngoc_boi', 0, 1), { ...plain('han_ngoc_boi', 0), el: 'bang' as const }])
      addGear(i);
    addGear(plain('han_ngoc_boi', 1));
    expect(plainGear()).toEqual([3]);
    const got = sellGear([3, 3]);
    expect(got).toBe(banTrangBi(plain('han_ngoc_boi', 0)));
    expect([prog.gear.bag.length, sold.length, prog.gear.eq.wp?.b]).toEqual([3, 1, 'kiem_dau']);
    prog.coin = got - 1;
    expect(buyBack(0)).toBe(false);
    prog.coin = got;
    expect(buyBack(0)).toBe(true);
    expect([prog.coin, prog.gear.bag.length, sold.length]).toEqual([0, 4, 0]);
  });

  it('túi trang bị đầy thì không mua lại được, không mất linh thạch hay món', () => {
    world();
    addGear(plain('han_ngoc_boi', 2));
    sellGear([0]);
    for (let i = 0; i < GEAR_BAG_CAP; i++) addGear(plain('han_ngoc_boi', 0));
    const [c, y] = [prog.coin, prog.mat.yeuCot];
    expect(buyBack(0)).toBe(false);
    expect([prog.coin, prog.mat.yeuCot, sold.length]).toEqual([c, y, 1]);
  });

  it('chỉ mua được hàng đang bày, đủ linh thạch mới mua', () => {
    world();
    const cot = stock().find((w) => w.key == 'nl:yeuCot')!;
    prog.coin = cot.buy * 5 - 1;
    expect(buyWare('nl:yeuCot', 5)).toBe(false);
    prog.coin++;
    expect(buyWare('nl:yeuCot', 5)).toBe(true);
    expect([prog.coin, prog.mat.yeuCot]).toEqual([0, 5]);
    prog.coin = 9999;
    expect(buyWare('tv:nanh.3', 1)).toBe(false);
    expect(buyWare('nl:tinhHuyet', 1), 'không tu Thể thì không bày tinh huyết').toBe(false);
    expect(buyWare('nl:yeuCot', 0)).toBe(false);
    expect(prog.coin).toBe(9999);
  });
});
