// Bài kiểm luật cường hóa tới +15 (T82, docs/90): bảng 15 bậc, tỉ lệ đo 20.000 lần, +1..+5 an toàn, tụt bậc, vỡ mất đồ ở cả hai chỗ,
// bản mệnh rơi về +7, Hộ Khí Phù giữ đồ và chỉ mất khi xịt, mua bằng Duyên Ngọc, nguồn rơi, thiếu nguyên liệu, bản lưu 21 lên 22 và dữ liệu hỏng.
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { killFoe } from '../../../src/core/damage';
import { fixNow } from '../../../src/core/gio';
import { knRun, knZoneOf, luotAt } from '../../../src/core/ky-ngo-lich';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import {
  buyHoPhu,
  canBuyHoPhu,
  canEnhance,
  cuongHoa,
  enhance,
  enhanceCost,
  enhanceRate,
  enhanceRisk,
  salvageGain,
} from '../../../src/core/ren';
import { dropLoot } from '../../../src/core/roi';
import { build, game } from '../../../src/core/state';
import { clearNews, news } from '../../../src/core/tin';
import { gearMain, renTier } from '../../../src/core/trang-bi';
import { CONG_TICH, CT_BAC, CT_NGOC_TRAN } from '../../../src/data/cong-tich';
import { GIA_REN } from '../../../src/data/gia';
import { KN_NHIP } from '../../../src/data/ky-ngo';
import { HO_KHI_PHU, REN, REN_HAO } from '../../../src/data/trang-bi';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { open, release, run, seed } from '../san';

const plain = (b: string, g: number, r = 0, bm?: number): GearItem => ({
  b,
  g,
  r,
  af: [],
  ...(bm !== undefined ? { bm } : {}),
});

function vao(hat = 11) {
  setProgress(defaultProgress());
  clearNews();
  open({ reg: 'tuyet', wp: ['kiem', 'truong'], root: ['hoa', 'loi'], path: ['linh'] }, 'world', hat);
  enterZone('bt_thon', null);
  game.foes = [];
  game.packs = [];
}

afterEach(() => {
  fixNow(null);
  setProgress(defaultProgress());
  clearNews();
  release();
});

describe('bảng số cường hóa 15 bậc', () => {
  it('đủ 15 số ở cả bốn bảng, chỉ số và giá tăng dần, tỉ lệ giảm dần từ +6, biểu tượng Hộ Khí Phù có thật', () => {
    expect(REN.max).toBe(15);
    expect(REN.cong).toEqual([0.08, 0.16, 0.24, 0.32, 0.4, 0.47, 0.54, 0.61, 0.68, 0.75, 0.84, 0.93, 1.02, 1.11, 1.2]);
    expect(REN.tiLe).toEqual([100, 100, 100, 100, 100, 90, 80, 70, 60, 50, 40, 32, 25, 20, 15]);
    expect(REN.cot).toEqual([2, 3, 5, 8, 12, 15, 18, 22, 26, 30, 35, 40, 46, 52, 60]);
    expect(GIA_REN.cuong).toEqual([0.15, 0.3, 0.5, 0.8, 1.2, 1.6, 2.1, 2.7, 3.4, 4.2, 5.2, 6.4, 7.8, 9.4, 11.2]);
    for (let i = 1; i < REN.max; i++) {
      expect(REN.cong[i]).toBeGreaterThan(REN.cong[i - 1]);
      expect(REN.cot[i]).toBeGreaterThan(REN.cot[i - 1]);
      expect(GIA_REN.cuong[i]).toBeGreaterThan(GIA_REN.cuong[i - 1]);
      expect(REN.tiLe[i]).toBeLessThanOrEqual(REN.tiLe[i - 1]);
    }
    expect(ATLAS[HO_KHI_PHU.ic]).toBeTruthy();
    expect(REN_HAO.map((h) => h.min)).toEqual([7, 10, 13, 15]);
    expect([0, 6, 7, 9, 10, 12, 13, 14, 15].map(renTier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4]);
  });

  it('gearMain tính đúng theo bảng REN.cong từ +0 tới +15', () => {
    vao();
    const base = gearMain(plain('suong_hoa_kiem', 3, 0))[1];
    for (let r = 1; r <= REN.max; r++) {
      const val = gearMain(plain('suong_hoa_kiem', 3, r))[1];
      expect(val / base, `+${r}`).toBeCloseTo(1 + REN.cong[r - 1], 8);
    }
  });
});

describe('luật đập cường hóa, tụt bậc, vỡ đồ, bản mệnh và Hộ Khí Phù', () => {
  it('+1 tới +5 không bao giờ xịt; tới +15 là trần không đập thêm được', () => {
    vao(17);
    for (let thu = 0; thu < 40; thu++) {
      prog.coin = 1_000_000;
      prog.mat.yeuCot = 10_000;
      prog.gear.eq.wp = plain('suong_hoa_kiem', 2, 0);
      for (let r = 0; r < 5; r++) {
        expect(enhanceRisk(prog.gear.eq.wp)).toBe('anToan');
        expect(enhanceRate(prog.gear.eq.wp)).toBe(100);
        const kq = cuongHoa({ slot: 'wp' }, false);
        expect(kq.status).toBe('len');
        expect(prog.gear.eq.wp.r).toBe(r + 1);
      }
    }
    prog.gear.eq.wp = plain('suong_hoa_kiem', 2, 15);
    expect(enhanceCost(prog.gear.eq.wp)).toBeNull();
    expect(canEnhance(prog.gear.eq.wp)).toBe(false);
    expect(cuongHoa({ slot: 'wp' }).status).toBe('khong');
  });

  it('đo 20.000 lần cho mỗi bậc có xác suất (+6 tới +15): tỉ lệ thực tế lệch dưới 1,5 điểm phần trăm', () => {
    vao(2026);
    const N = 20_000;
    for (let from = 5; from < REN.max; from++) {
      seed(100 + from * 37);
      let thang = 0;
      for (let i = 0; i < N; i++) {
        prog.coin = 1_000_000;
        prog.mat.yeuCot = 1000;
        prog.mat.hoPhu = 1;
        prog.gear.eq.wp = plain('suong_hoa_kiem', 0, from);
        const kq = cuongHoa({ slot: 'wp' }, true);
        if (kq.status === 'len') {
          thang++;
        }
      }
      const thucTe = (thang / N) * 100;
      const kyVong = REN.tiLe[from];
      expect(Math.abs(thucTe - kyVong), `+${from}->+${from + 1} thực ${thucTe.toFixed(2)}% vs ${kyVong}%`).toBeLessThan(1.5);
    }
  });

  it('lên +6 và +7 khi xịt thì tụt một bậc và luôn mất yêu cốt, linh thạch', () => {
    vao(3);
    for (const from of [5, 6]) {
      let daXit = false;
      for (let i = 0; i < 200; i++) {
        prog.coin = 100_000;
        prog.mat.yeuCot = 500;
        const item = plain('suong_hoa_kiem', 1, from);
        prog.gear.eq.wp = item;
        const cost = enhanceCost(item)!;
        const kq = cuongHoa({ slot: 'wp' }, false);
        expect(100_000 - prog.coin).toBe(cost.coin);
        expect(500 - prog.mat.yeuCot).toBe(cost.yeuCot);
        if (kq.status === 'tut') {
          daXit = true;
          expect(kq.to).toBe(from - 1);
          expect(prog.gear.eq.wp?.r).toBe(from - 1);
          break;
        }
      }
      expect(daXit, `xịt ở +${from}->+${from + 1}`).toBe(true);
    }
  });

  it('lên +8 trở đi khi xịt thì món đồ vỡ tan, mất hẳn ở cả ô đang mặc lẫn trong túi', () => {
    vao(9);
    // 1. Món đang mặc ở ô wp
    let voMac = false;
    for (let i = 0; i < 200; i++) {
      prog.coin = 500_000;
      prog.mat.yeuCot = 500;
      prog.gear.eq.wp = plain('suong_hoa_kiem', 2, 10);
      clearNews();
      const kq = cuongHoa({ slot: 'wp' }, false);
      if (kq.status === 'vo') {
        voMac = true;
        expect(prog.gear.eq.wp).toBeUndefined();
        expect(news.some((n) => n.s.includes('vỡ'))).toBe(true);
        break;
      }
    }
    expect(voMac).toBe(true);

    // 2. Món nằm trong túi
    let voTui = false;
    for (let i = 0; i < 200; i++) {
      prog.coin = 500_000;
      prog.mat.yeuCot = 500;
      prog.gear.bag = [plain('han_ngoc_boi', 1, 0), plain('loi_van_kiem', 2, 11), plain('tuyet_an_non', 0, 0)];
      const kq = cuongHoa({ bag: 1 }, false);
      if (kq.status === 'vo') {
        voTui = true;
        expect(prog.gear.bag.map((g) => g.b)).toEqual(['han_ngoc_boi', 'tuyet_an_non']);
        break;
      }
    }
    expect(voTui).toBe(true);
  });

  it('vũ khí bản mệnh không bao giờ vỡ, xịt từ +8 trở đi thì rơi về +7', () => {
    vao(13);
    let daRoi = false;
    for (let i = 0; i < 200; i++) {
      prog.coin = 500_000;
      prog.mat.yeuCot = 500;
      prog.gear.eq.wp = plain('suong_hoa_kiem', 3, 12, 100);
      expect(enhanceRisk(prog.gear.eq.wp)).toBe('bm7');
      const kq = cuongHoa({ slot: 'wp' }, false);
      expect(kq.status).not.toBe('vo');
      expect(prog.gear.eq.wp).toBeDefined();
      if (kq.status === 'bm7') {
        daRoi = true;
        expect(kq.to).toBe(7);
        expect(prog.gear.eq.wp.r).toBe(7);
        expect(prog.gear.eq.wp.bm).toBe(100);
        break;
      }
    }
    expect(daRoi).toBe(true);
  });

  it('Hộ Khí Phù giữ nguyên đồ và nguyên bậc khi xịt, và chỉ mất lá phù khi xịt (lên bậc không mất phù)', () => {
    vao(21);
    let thayLen = false;
    let thayGiu = false;
    for (let i = 0; i < 200 && (!thayLen || !thayGiu); i++) {
      prog.coin = 500_000;
      prog.mat.yeuCot = 500;
      prog.mat.hoPhu = 5;
      prog.gear.eq.wp = plain('suong_hoa_kiem', 2, 10);
      const kq = cuongHoa({ slot: 'wp' }, true);
      if (kq.status === 'len') {
        thayLen = true;
        expect(kq.usedPhu).toBe(false);
        expect(prog.mat.hoPhu).toBe(5);
        expect(prog.gear.eq.wp.r).toBe(11);
      } else if (kq.status === 'giu') {
        thayGiu = true;
        expect(kq.usedPhu).toBe(true);
        expect(prog.mat.hoPhu).toBe(4);
        expect(prog.gear.eq.wp).toBeDefined();
        expect(prog.gear.eq.wp.r).toBe(10);
      }
    }
    expect([thayLen, thayGiu]).toEqual([true, true]);

    // Ở +1..+5 an toàn, truyền dungPhu=true cũng không tiêu phù
    prog.coin = 100_000;
    prog.mat.yeuCot = 500;
    prog.mat.hoPhu = 2;
    prog.gear.eq.wp = plain('suong_hoa_kiem', 1, 2);
    expect(cuongHoa({ slot: 'wp' }, true).status).toBe('len');
    expect(prog.mat.hoPhu).toBe(2);
  });

  it('thiếu yêu cốt, thiếu linh thạch hoặc bật phù khi hết phù thì không đập được và không mất gì', () => {
    vao(5);
    prog.gear.eq.wp = plain('suong_hoa_kiem', 2, 8);
    const cost = enhanceCost(prog.gear.eq.wp)!;

    // Thiếu yêu cốt
    prog.coin = cost.coin;
    prog.mat.yeuCot = cost.yeuCot! - 1;
    expect(canEnhance(prog.gear.eq.wp)).toBe(false);
    expect(cuongHoa({ slot: 'wp' }).status).toBe('khong');
    expect([prog.coin, prog.mat.yeuCot, prog.gear.eq.wp.r]).toEqual([cost.coin, cost.yeuCot! - 1, 8]);

    // Thiếu linh thạch
    prog.coin = cost.coin - 1;
    prog.mat.yeuCot = cost.yeuCot!;
    expect(canEnhance(prog.gear.eq.wp)).toBe(false);
    expect(enhance({ slot: 'wp' })).toBe(false);
    expect([prog.coin, prog.mat.yeuCot, prog.gear.eq.wp.r]).toEqual([cost.coin - 1, cost.yeuCot!, 8]);

    // Đủ nguyên liệu nhưng bật phù mà không có lá phù nào -> chặn, tránh vô tình vỡ đồ
    prog.coin = cost.coin;
    prog.mat.yeuCot = cost.yeuCot!;
    prog.mat.hoPhu = 0;
    expect(canEnhance(prog.gear.eq.wp, true)).toBe(false);
    expect(cuongHoa({ slot: 'wp' }, true).status).toBe('khong');
    expect([prog.coin, prog.mat.yeuCot, prog.gear.eq.wp.r]).toEqual([cost.coin, cost.yeuCot!, 8]);
  });

  it('bảng tin có dòng riêng khi lên +10, +13, +15 và phân giải trả yêu cốt theo bảng 15 bậc', () => {
    vao(19);
    for (const target of [10, 13, 15]) {
      let dat = false;
      for (let i = 0; i < 400; i++) {
        prog.coin = 5_000_000;
        prog.mat.yeuCot = 1000;
        prog.mat.hoPhu = 1;
        prog.gear.eq.wp = plain('suong_hoa_kiem', 2, target - 1);
        clearNews();
        if (cuongHoa({ slot: 'wp' }, true).status === 'len') {
          dat = true;
          expect(news.some((n) => n.s.includes(`+${target}`))).toBe(true);
          break;
        }
      }
      expect(dat, `+${target}`).toBe(true);
    }
    const spent15 = REN.cot.reduce((a, b) => a + b, 0);
    expect(salvageGain(plain('suong_hoa_kiem', 3, 15))).toBe(REN.phanGiai[3] + Math.floor(spent15 / 2));
  });
});

describe('nguồn Hộ Khí Phù và công tích', () => {
  it('mua 40 Duyên Ngọc một lá tại lò rèn, thiếu ngọc thì không mua được', () => {
    vao();
    prog.pl.ngoc = HO_KHI_PHU.giaNgoc - 1;
    expect(canBuyHoPhu(1)).toBe(false);
    expect(buyHoPhu(1)).toBe(false);
    expect([prog.pl.ngoc, prog.mat.hoPhu]).toEqual([39, 0]);
    prog.pl.ngoc = 100;
    expect(buyHoPhu(2)).toBe(true);
    expect([prog.pl.ngoc, prog.mat.hoPhu]).toEqual([20, 2]);
  });

  it('trùm thường rơi Hộ Khí Phù khoảng 8%; Thú Vương chắc chắn cho một lá', () => {
    vao(77);
    const truoc = prog.mat.hoPhu;
    const N = 400;
    for (let i = 0; i < N; i++) {
      game.fx = [];
      prog.gear.bag = [];
      dropLoot(game.p.x + 2, game.p.y, 'trum', 1, 1);
      run(0.7);
    }
    const roi = prog.mat.hoPhu - truoc;
    expect(roi / N).toBeGreaterThan(0.03);
    expect(roi / N).toBeLessThan(0.15);

    // Thú Vương trong kỳ ngộ chắc chắn tặng 1 lá Hộ Khí Phù
    const baseTime = new Date(2026, 10, 15, 10, 10).getTime();
    let l = luotAt(baseTime);
    while (l.id !== 'vuong') {
      l = luotAt(l.tu + KN_NHIP);
    }
    fixNow(l.tu + 5000);
    vao(7);
    prog.realm = 1;
    prog.stage = 2;
    const z = knZoneOf(l.luot)!;
    enterZone(z, null);
    game.p.max = game.p.hp = 1e7;
    run(0.3);
    const r = knRun()!;
    run(1);
    const phuTruoc = prog.mat.hoPhu;
    r.vua!.hp = 0;
    killFoe(r.vua!);
    run(0.2);
    expect(prog.mat.hoPhu).toBe(phuTruoc + 1);
  });

  it('sổ công tích kéo mốc cường hóa tới +15 và giữ tổng Duyên Ngọc trong trần 900', () => {
    const ct = CONG_TICH.find((d) => d.id === 'tt_cuong_hoa')!;
    expect(ct.moc.at(-1)!.can).toBe(15);
    const tong =
      CONG_TICH.reduce((a, d) => a + d.moc.reduce((b, m) => b + m.ngoc, 0), 0) + CT_BAC.reduce((a, b) => a + b.ngoc, 0);
    expect(tong).toBeLessThanOrEqual(CT_NGOC_TRAN);
  });
});

describe('bản lưu 21 lên 22', () => {
  it('bản 21 nâng lên bản hiện tại thêm mat.hoPhu = 0, giữ nguyên đồ cũ; lưu đồ +15 và Hộ Khí Phù đọc lại nguyên vẹn', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(22);
    const s = createNewSave(1700000000000, build, 'Tô Diệp');
    s.progress.coin = 888;
    s.progress.mat.yeuCot = 45;
    s.progress.gear.eq.wp = plain('suong_hoa_kiem', 2, 5);
    const old21 = JSON.parse(JSON.stringify(s));
    old21.version = 21;
    delete old21.progress.mat.hoPhu;
    delete old21.progress.ngoc;

    const mig = migrateSave(old21);
    expect(mig.status).toBe('ok');
    if (mig.status === 'ok') {
      expect(mig.save.version).toBe(SAVE_VERSION);
      expect(mig.save.progress.coin).toBe(888);
      expect(mig.save.progress.mat).toEqual({ yeuCot: 45, tinhThach: {}, hoPhu: 0 });
      expect(mig.save.progress.gear.eq.wp?.r).toBe(5);
    }

    s.progress.mat.hoPhu = 12;
    s.progress.gear.eq.wp = plain('suong_hoa_kiem', 3, 15);
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok).toBe(true);
    if (back.ok) {
      expect(back.value.progress.mat.hoPhu).toBe(12);
      expect(back.value.progress.gear.eq.wp?.r).toBe(15);
    }

    const cloned = cloneProgressSave(s.progress);
    cloned.mat.hoPhu = 99;
    expect(s.progress.mat.hoPhu).toBe(12);
  });

  it('bản lưu hỏng (r > 15 hoặc hoPhu âm/thực/sai kiểu) bị từ chối', () => {
    const s = createNewSave(1700000000000, build, 'Tô Diệp');
    const kiem = (patch: (x: any) => void) => {
      const c = JSON.parse(JSON.stringify(s));
      patch(c);
      return validateSave(c).ok;
    };
    expect(kiem((c) => (c.progress.gear.eq.wp = plain('suong_hoa_kiem', 2, 16)))).toBe(false);
    expect(kiem((c) => (c.progress.gear.bag = [plain('han_ngoc_boi', 1, -1)]))).toBe(false);
    for (const bad of [-1, 1.5, '3', null, {}]) {
      expect(
        kiem((c) => (c.progress.mat.hoPhu = bad)),
        JSON.stringify(bad),
      ).toBe(false);
    }
  });
});
