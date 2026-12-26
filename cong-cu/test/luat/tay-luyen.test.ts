// Bài kiểm luật Tẩy luyện dòng phụ (T83, docs/91): giá và nhân đôi khi khóa dòng, giữ cũ, lấy mới, đóng sách hủy nháp, độ tốt và Cực trị.
import { afterEach, describe, expect, it } from 'vitest';
import { giaTay } from '../../../src/core/gia';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import {
  affixMaxVal,
  affixQuality,
  canTay,
  chonTayLuyen,
  huyTayLuyen,
  tayCost,
  tayDraft,
  tayLuyen,
  totalTinhThach,
} from '../../../src/core/tay-luyen';
import { gearScore, makeGear } from '../../../src/core/trang-bi';
import { GIA_REN } from '../../../src/data/gia';
import { TAY_LUYEN } from '../../../src/data/ngoc-kham';
import { open, release, seed } from '../san';

function vao(hat = 17) {
  setProgress(defaultProgress());
  huyTayLuyen();
  open({ reg: 'tuyet', wp: ['kiem'], root: ['bang'], path: ['linh'] }, 'world', hat);
}

afterEach(() => {
  huyTayLuyen();
  setProgress(defaultProgress());
  release();
});

describe('giá tẩy luyện và luật khóa dòng', () => {
  it('Hạ phẩm không tẩy được; Trung, Thượng, Cực phẩm tẩy được và khóa tối đa số dòng trừ 1; bản mệnh vẫn tẩy được', () => {
    vao();
    expect(GIA_REN.tay).toBe(0.2);
    const ha: GearItem = { b: 'suong_hoa_kiem', g: 0, r: 0, af: [] };
    const trung: GearItem = { b: 'suong_hoa_kiem', g: 1, r: 0, af: [['crit', 0.006]] };
    const thuong: GearItem = {
      b: 'suong_hoa_kiem',
      g: 2,
      r: 0,
      af: [
        ['crit', 0.008],
        ['max', 0.02],
      ],
    };
    const cucBm: GearItem = {
      b: 'suong_hoa_kiem',
      g: 3,
      r: 5,
      bm: 200,
      af: [
        ['crit', 0.01],
        ['max', 0.025],
        ['df', 0.05],
      ],
    };

    expect(tayCost(ha, [])).toBeNull();
    expect(tayCost(trung, [0])).toBeNull();
    expect(tayCost(thuong, [0, 1])).toBeNull();
    expect(tayCost(cucBm, [0, 1, 2])).toBeNull();

    // Giá gốc 0 khóa, nhân đôi với mỗi dòng khóa
    const c0 = tayCost(cucBm, [])!;
    const c1 = tayCost(cucBm, [0])!;
    const c2 = tayCost(cucBm, [0, 2])!;
    expect(c0).toEqual({ coin: giaTay(cucBm, 0), yeuCot: TAY_LUYEN.yeuCot, tinhThach: TAY_LUYEN.tinhThach });
    expect(c1).toEqual({ coin: c0.coin * 2, yeuCot: c0.yeuCot * 2, tinhThach: c0.tinhThach * 2 });
    expect(c2).toEqual({ coin: c0.coin * 4, yeuCot: c0.yeuCot * 4, tinhThach: c0.tinhThach * 4 });

    // Món bản mệnh vẫn tẩy được bình thường
    prog.gear.eq.wp = cucBm;
    prog.coin = c1.coin;
    prog.mat.yeuCot = c1.yeuCot;
    prog.mat.tinhThach = { hoa: c1.tinhThach };
    expect(canTay(cucBm, [0])).toBe(true);
    const res = tayLuyen({ slot: 'wp' }, [0]);
    expect(res.ok).toBe(true);
    expect(chonTayLuyen(true, { slot: 'wp' })).toBe(true);
    expect(prog.gear.eq.wp.af[0]).toEqual(['crit', 0.01]);
  });

  it('thiếu linh thạch, yêu cốt hoặc tinh thạch thì không tẩy được và không mất gì', () => {
    vao();
    const mon = makeGear('suong_hoa_kiem', 2);
    prog.gear.bag = [mon];
    const c = tayCost(mon, [0])!;

    prog.coin = c.coin - 1;
    prog.mat.yeuCot = c.yeuCot;
    prog.mat.tinhThach = { hoa: c.tinhThach };
    expect(canTay(mon, [0])).toBe(false);
    expect(tayLuyen({ bag: 0 }, [0]).ok).toBe(false);
    expect([prog.coin, prog.mat.yeuCot, totalTinhThach()]).toEqual([c.coin - 1, c.yeuCot, c.tinhThach]);

    prog.coin = c.coin;
    prog.mat.yeuCot = c.yeuCot - 1;
    expect(canTay(mon, [0])).toBe(false);

    prog.mat.yeuCot = c.yeuCot;
    prog.mat.tinhThach = { hoa: c.tinhThach - 1 };
    expect(canTay(mon, [0])).toBe(false);
  });
});

describe('luồng tẩy luyện: chưa chọn không đổi, giữ cũ, lấy mới, hủy và tẩy tiếp', () => {
  it('tẩy xong kết quả CHƯA vào món; giữ cũ thì món giữ nguyên mà nguyên liệu vẫn mất', () => {
    vao(23);
    const mon: GearItem = {
      b: 'loi_van_kiem',
      g: 3,
      r: 0,
      af: [
        ['crit', 0.008],
        ['max', 0.02],
        ['df', 0.04],
      ],
    };
    const oldAf = mon.af.map(([s, v]) => [s, v]);
    prog.gear.eq.wp = mon;
    prog.coin = 100_000;
    prog.mat.yeuCot = 200;
    prog.mat.tinhThach = { hoa: 10, bang: 10 };
    const c = tayCost(mon, [1])!;

    const res = tayLuyen({ slot: 'wp' }, [1]);
    expect(res.ok).toBe(true);
    // Nguyên liệu đã trừ ngay (ưu tiên hệ không phải linh căn trước)
    expect(100_000 - prog.coin).toBe(c.coin);
    expect(200 - prog.mat.yeuCot).toBe(c.yeuCot);
    expect(20 - totalTinhThach()).toBe(c.tinhThach);
    expect(prog.mat.tinhThach.bang).toBe(10);
    // Món chưa bị đổi cho tới khi người chơi bấm chọn
    expect(prog.gear.eq.wp.af).toEqual(oldAf);
    expect(tayDraft(mon)).not.toBeNull();
    expect(tayDraft(mon)!.af[1]).toEqual(oldAf[1]);

    // Chọn giữ cũ -> món vẫn như cũ, nguyên liệu không hoàn
    expect(chonTayLuyen(false, { slot: 'wp' })).toBe(true);
    expect(prog.gear.eq.wp.af).toEqual(oldAf);
    expect(tayDraft(mon)).toBeNull();
    expect(100_000 - prog.coin).toBe(c.coin);
  });

  it('lấy mới thì ghi bản mới vào món, dòng khóa giữ nguyên; tẩy tiếp khi chưa chọn thì bỏ bản mới trước; đóng sách hủy nháp', () => {
    vao(31);
    const mon: GearItem = {
      b: 'loi_van_kiem',
      g: 3,
      r: 0,
      af: [
        ['crit', 0.008],
        ['max', 0.02],
        ['df', 0.04],
      ],
    };
    prog.gear.eq.wp = mon;
    prog.coin = 200_000;
    prog.mat.yeuCot = 500;
    prog.mat.tinhThach = { hoa: 30 };

    // Tẩy lần 1 chưa chọn -> tẩy lần 2 bỏ bản 1
    const r1 = tayLuyen({ slot: 'wp' }, [0]);
    const r2 = tayLuyen({ slot: 'wp' }, [0]);
    expect([r1.ok, r2.ok]).toEqual([true, true]);
    expect(tayDraft(mon)!.af).toEqual(r2.af);
    expect(tayDraft(mon)!.af[0]).toEqual(['crit', 0.008]);

    // Hủy như khi đóng sách -> món vẫn chưa đổi
    huyTayLuyen();
    expect(mon.af).toEqual([
      ['crit', 0.008],
      ['max', 0.02],
      ['df', 0.04],
    ]);

    // Tẩy lần 3 rồi bấm Lấy dòng mới -> ghi đè vào món và cập nhật lực chiến
    const r3 = tayLuyen({ slot: 'wp' }, [2]);
    expect(r3.ok).toBe(true);
    expect(chonTayLuyen(true, { slot: 'wp' })).toBe(true);
    expect(mon.af).toEqual(r3.af);
    expect(mon.af[2]).toEqual(['df', 0.04]);
    expect(gearScore(mon)).toBeGreaterThan(0);
  });
});

describe('thang độ tốt dòng phụ so với mức cao nhất', () => {
  it('dưới 80% xám, 80 tới 90 lam, 90 tới 97 tím, từ 97 vàng kim Cực trị', () => {
    vao(9);
    const maxV = affixMaxVal('suong_hoa_kiem', 3, 'atk');
    expect(affixQuality('suong_hoa_kiem', 3, 'atk', maxV * 0.75)).toMatchObject({ muc: 'xam', cuc: false });
    expect(affixQuality('suong_hoa_kiem', 3, 'atk', maxV * 0.85)).toMatchObject({ muc: 'lam', cuc: false });
    expect(affixQuality('suong_hoa_kiem', 3, 'atk', maxV * 0.93)).toMatchObject({ muc: 'tim', cuc: false });
    expect(affixQuality('suong_hoa_kiem', 3, 'atk', maxV * 0.98)).toMatchObject({ muc: 'cuc', cuc: true });

    // Gieo nhiều lần sẽ gặp dòng Cực trị và báo hasCuc = true
    seed(42);
    const mon = makeGear('suong_hoa_kiem', 3);
    prog.gear.eq.wp = mon;
    prog.coin = 5_000_000;
    prog.mat.yeuCot = 50_000;
    prog.mat.tinhThach = { hoa: 5000 };
    let gapCuc = false;
    for (let i = 0; i < 80; i++) {
      const r = tayLuyen({ slot: 'wp' }, []);
      if (r.hasCuc) {
        gapCuc = true;
        break;
      }
    }
    expect(gapCuc).toBe(true);
  });
});
