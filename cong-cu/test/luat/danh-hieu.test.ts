// Danh hiệu có sức (T108, docs/115): đủ bảng, đeo và cất cộng đúng, tự trao đúng mốc, ẩn thì sức vẫn còn.
import { beforeEach, describe, expect, it } from 'vitest';
import { ctLamMoi } from '../../../src/core/cong-tich';
import { stepHieu, xetHieu } from '../../../src/core/danh-hieu';
import { hasNt, heroTitle, hideSlot, hieuLuc, hieuStat, ownNt, wearNt } from '../../../src/core/ngoai-trang';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { HIEU_CAT, HIEU_KHUNG, HIEU_LUC, HIEU_MOC, HIEU_MOI } from '../../../src/data/danh-hieu';
import { NGOAI_TRANG, NT_PHAM } from '../../../src/data/ngoai-trang';
import { open } from '../san';

const HIEU = Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o === 'hieu');
/** Quy mọi chỉ số về cùng thước với công để so độ mạnh */
const QUY: Record<string, number> = {
  atk: 1,
  skill: 1,
  combo: 1,
  pen: 1.2,
  crit: 1.8,
  max: 0.65,
  df: 0.5,
  spd: 1.4,
  mp: 0.4,
  thien: 0.35,
  ls: 6,
};
const suc = (id: string) => Object.entries(HIEU_LUC[id]).reduce((s, [k, v]) => s + v * QUY[k], 0);

describe('danh hiệu có sức', () => {
  beforeEach(() => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', 7);
  });

  it('mọi danh hiệu có sức, có khung; bảng sức không có mã lạ; tên không trùng', () => {
    expect(Object.keys(HIEU_LUC).sort()).toEqual([...HIEU].sort());
    expect(HIEU_KHUNG).toHaveLength(NT_PHAM.length);
    expect(new Set(HIEU.map((id) => NGOAI_TRANG[id].n)).size).toBe(HIEU.length);
    expect(HIEU_MOC.map(([id]) => id).sort()).toEqual(Object.keys(HIEU_MOI).sort());
  });

  it('độ quý cao thì mạnh hơn hẳn, cái mạnh nhất cũng dưới 10%', () => {
    const tb = NT_PHAM.map((_, ph) => {
      const l = HIEU.filter((id) => NGOAI_TRANG[id].ph === ph).map(suc);
      return l.reduce((a, b) => a + b, 0) / l.length;
    });
    for (let i = 1; i < tb.length; i++) {
      expect(tb[i], `bậc ${i}`).toBeGreaterThan(tb[i - 1] * 1.2);
    }
    for (const id of HIEU) {
      expect(suc(id), id).toBeLessThan(0.1);
      expect(suc(id), id).toBeGreaterThan(0.008);
    }
  });

  it('đeo thì đủ sức, cất thì một phần mười, có nhiều thì cộng dồn', () => {
    const goc = heroStats().atk;
    ownNt('hieu_tieu_danh');
    ownNt('hieu_thanh_danh');
    // cái nhận trước tự đeo vì ô đang trống
    expect(prog.nt.mac.hieu).toBe('hieu_tieu_danh');
    expect(hieuStat().atk).toBeCloseTo(0.012 + 0.02 * HIEU_CAT, 6);
    wearNt('hieu_thanh_danh');
    expect(hieuStat().atk).toBeCloseTo(0.02 + 0.012 * HIEU_CAT, 6);
    expect(heroStats().atk).toBeGreaterThan(goc);
    expect(game.p.atk).toBeCloseTo(heroStats().atk, 6);
    expect(hieuLuc('hieu_thanh_danh', false)[0][1]).toBeCloseTo(0.002, 6);
  });

  it('ẩn danh hiệu trên đầu thì chữ mất, sức vẫn còn', () => {
    ownNt('hieu_tu_hai');
    const co = heroStats().atk;
    hideSlot('hieu');
    expect(heroTitle()).toBeNull();
    expect(heroStats().atk).toBe(co);
  });

  it('chưa có danh hiệu nào thì chỉ số không đổi; có đủ cả tủ thì vẫn vừa phải', () => {
    expect(hieuStat()).toEqual({});
    const goc = heroStats();
    for (const id of HIEU) {
      ownNt(id);
    }
    prog.nt.mac.hieu = 'hieu_luu_danh';
    const s = heroStats();
    expect(s.atk / goc.atk).toBeLessThan(1.1);
    expect(s.max / goc.max).toBeLessThan(1.12);
    expect(s.skillMul / goc.skillMul).toBeLessThan(1.06);
  });

  it('tự trao khi chạm mốc, chưa chạm thì không', () => {
    expect(xetHieu()).toBe(0);
    prog.realm = 2;
    prog.stage = 1;
    expect(xetHieu()).toBe(1);
    expect(hasNt('hieu_truc_co')).toBe(true);
    expect(xetHieu()).toBe(0);
    prog.realm = 4;
    prog.coin = 500000;
    expect(xetHieu()).toBe(3);
    for (const id of ['hieu_kim_dan', 'hieu_nguyen_anh', 'hieu_phu_ong']) {
      expect(hasNt(id), id).toBe(true);
    }
  });

  it('trong nhịp chơi: một giây xét một lần, có số mới mới xét', () => {
    stepHieu();
    prog.realm = 2;
    prog.stage = 1;
    ctLamMoi();
    stepHieu();
    expect(hasNt('hieu_truc_co')).toBe(false);
    game.t += 1.1;
    stepHieu();
    expect(hasNt('hieu_truc_co')).toBe(true);
  });
});
