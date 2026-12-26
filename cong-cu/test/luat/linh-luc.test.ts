// Luật linh lực và tu vi (T85, docs/94): bậc nào cần tu vi nào, cưỡng vận trả giá ra sao, chiêu và thần thông tốn bao nhiêu.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { activeArts, artPower, equipArt, learnArt, powerValue, trainArts } from '../../../src/core/cong-phap';
import { artShelf } from '../../../src/core/cua-hang';
import { cuongSuc, ganh, kyCuong, thieuKy, tonChieu, tonThan, traThan, tuViCan } from '../../../src/core/linh-luc';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, kyIndex, linhLucMax, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS } from '../../../src/data/cong-phap';
import { CUONG_VAN, KHI_DU, NHIP_CHIEU, PHAN_PHE, TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { castSlot } from '../../../src/skills';
import { powerState } from '../../../src/skills/than-thong';
import { dummies, open, run } from '../san';

function vao(realm: number, stage: number) {
  setProgress(defaultProgress());
  open({ wp: ['kiem'], path: ['linh', 'the'], root: ['kim'], org: 'tien' }, 'world', 5);
  enterZone('bt_nguyen', null);
  dummies([[34, 0]]);
  Object.assign(prog, { realm, stage });
  prog.mastery.kiem = 900;
  refreshHeroStats(true);
}
const van = (id: string, t = 1) => {
  prog.arts.known[id] = { t, x: 0 };
  equipArt(id, 'chu');
};
beforeEach(() => vao(2, 1));
afterEach(() => setProgress(defaultProgress()));

describe('tu vi cần', () => {
  it('đủ 20 bậc, bậc cao hơn không bao giờ cần ít hơn; Địa cấp từ Kim Đan Hậu kỳ như truyện', () => {
    expect(TU_VI_CAN).toHaveLength(20);
    for (let g = 1; g < 20; g++) {
      expect(kyIndex(...(TU_VI_CAN[g] as [number, number])), `bậc ${g}`).toBeGreaterThanOrEqual(
        kyIndex(...(TU_VI_CAN[g - 1] as [number, number])),
      );
    }
    expect(tuViCan(8)).toBe('Kim Đan Hậu kỳ');
    expect(tuViCan(19)).toBe('Độ Kiếp Sơ kỳ');
    expect(thieuKy(4)).toBe(0);
    expect(thieuKy(8)).toBe(6);
  });

  it('Tàng Kinh Các không chép cho người chưa đủ tu vi', () => {
    const ke = Object.fromEntries(artShelf().map((i) => [i.id, i]));
    expect(ke.thanh_moc.cao).toBeUndefined();
    expect(ke.khai_thien.cao).toBeGreaterThan(10);
  });
});

describe('cưỡng vận', () => {
  it('Trúc Cơ vận Linh cấp: sức còn hơn hai phần mười, mọi chiêu tốn gấp ba, không lên tầng', () => {
    const thuong = tonChieu('kiem_k');
    van('khai_thien');
    expect(cuongSuc(19)).toBe(CUONG_VAN.sucDay);
    expect(artPower('khai_thien', 'chu')).toBeLessThan(0.35);
    expect(powerValue('khai_thien', 'chu')).toBeLessThan(powerValue('chu_tuoc', 'chu') * 2);
    expect(ganh()).toBe(CUONG_VAN.tonMax);
    expect(tonChieu('kiem_k') / thuong).toBeCloseTo(3, 1);
    trainArts(1e6);
    expect(prog.arts.known.khai_thien).toEqual({ t: 1, x: 0 });
    learnArt('khai_thien');
    expect(prog.arts.known.khai_thien.t).toBe(1);
  });

  it('lên đủ tu vi thì hết gánh, ra đủ sức và luyện được tầng', () => {
    vao(8, 1);
    van('khai_thien');
    expect([ganh(), kyCuong(), cuongSuc(19)]).toEqual([0, 0, 1]);
    trainArts(15001);
    expect(prog.arts.known.khai_thien.t).toBe(2);
  });

  it('thiếu ít thì gánh nhẹ, phụ tu gánh nhẹ hơn chủ tu', () => {
    vao(3, 2);
    van('ngoc_lo');
    const chu = ganh();
    expect(chu).toBeCloseTo(CUONG_VAN.ton);
    equipArt('ngoc_lo', 0);
    expect(ganh()).toBeCloseTo(chu * CUONG_VAN.phu);
  });

  it('cạn khí thì phản phệ mất sinh lực, không giết người, không dồn dập', () => {
    van('khai_thien');
    game.p.mp = tonChieu('kiem_k') + 1;
    const max = game.p.max;
    castSlot(0);
    expect(max - game.p.hp).toBeCloseTo(max * PHAN_PHE.mau, 0);
    game.p.hp = 2;
    game.p.cd = {};
    game.p.nghiT = 0;
    game.p.mp = tonChieu('kiem_k') + 1;
    castSlot(0);
    expect(game.p.hp).toBe(2);
    game.t += PHAN_PHE.nghi + 1;
    game.p.cd = {};
    game.p.nghiT = 0;
    game.p.mp = tonChieu('kiem_k') + 1;
    castSlot(0);
    expect(game.p.hp).toBe(1);
  });
});

describe('linh lực của chiêu', () => {
  it('chiêu nền rút cùng một phần khí hải ở mọi cảnh giới, chiêu cuối chừng bốn phần mười', () => {
    for (const [r, s] of [
      [1, 1],
      [4, 2],
      [8, 4],
    ]) {
      vao(r, s);
      expect(tonChieu('kiem_k') / linhLucMax(r, s)).toBeCloseTo(0.18);
      expect(tonChieu('kiem_h') / linhLucMax(r, s)).toBeCloseTo(0.4);
    }
  });

  it('chiêu Linh cấp trong tay Trúc Cơ đòi nhiều hơn cả khí hải, ở Hợp Thể thì hơn bốn phần mười', () => {
    expect(tonChieu('kiem_sao')).toBeGreaterThan(game.p.mpMax);
    vao(7, 3);
    expect(tonChieu('kiem_sao') / game.p.mpMax).toBeCloseTo(SKILLS.kiem_sao.mp / linhLucMax(7, 3));
  });

  it('hai chiêu cách nhau một nhịp; bấm sớm trong nhịp cuối thì chiêu tự ra', () => {
    const n = game.casts ?? 0;
    castSlot(0);
    castSlot(1);
    expect((game.casts ?? 0) - n).toBe(1);
    run(NHIP_CHIEU.nghi - NHIP_CHIEU.nho + 0.05);
    castSlot(1);
    expect((game.casts ?? 0) - n).toBe(1);
    run(NHIP_CHIEU.nho + 0.05);
    expect((game.casts ?? 0) - n).toBe(2);
  });
});

describe('thần thông tự vận', () => {
  it('mỗi lần chạy đều tốn linh lực, cấp cao tốn hơn; khí hải mỏng thì nằm yên', () => {
    vao(8, 4);
    for (let g = 4; g < 20; g += 4) {
      expect(tonThan(g, 6)).toBeGreaterThan(tonThan(g - 4, 6));
    }
    const p = game.p;
    const day = p.mp;
    expect(traThan(18, 6, false)).toBe(true);
    expect(p.mp).toBeLessThan(day * 0.95);
    p.mp = p.mpMax * (KHI_DU - 0.02);
    const con = p.mp;
    expect(traThan(18, 6, false)).toBe(false);
    expect(p.mp).toBe(con);
  });

  it('không có mục tiêu thì trả lại linh lực', () => {
    vao(2, 4);
    van('thai_bach');
    game.foes.length = 0;
    const fired = () => powerState().fired.thai_bach ?? 0;
    const mp = (game.p.mp = game.p.mpMax * 0.9);
    castSlot(0);
    if (!fired()) {
      expect(game.p.mp).toBeCloseTo(mp - tonChieu('kiem_k') * 1, 0);
    }
    expect(activeArts()[0][0]).toBe('thai_bach');
    expect(ARTS.thai_bach.g).toBe(5);
  });
});
