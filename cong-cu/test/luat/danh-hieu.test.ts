// Danh hiệu (T108, docs/115): đủ bảng, tự trao đúng mốc, không thêm sức.
import { beforeEach, describe, expect, it } from 'vitest';
import { ctLamMoi } from '../../../src/core/cong-tich';
import { stepHieu, xetHieu } from '../../../src/core/danh-hieu';
import { hasNt, heroTitle, ownNt } from '../../../src/core/ngoai-trang';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { HIEU_KHUNG, HIEU_MOC, HIEU_MOI } from '../../../src/data/danh-hieu';
import { NGOAI_TRANG, NT_PHAM } from '../../../src/data/ngoai-trang';
import { open } from '../san';

const HIEU = Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o === 'hieu');
describe('danh hiệu', () => {
  beforeEach(() => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', 7);
  });

  it('đủ mười bốn danh hiệu mới, mỗi cái một mốc; đủ khung cho mọi độ quý; tên không trùng', () => {
    expect(Object.keys(HIEU_MOI)).toHaveLength(14);
    expect(HIEU_MOC.map(([id]) => id).sort()).toEqual(Object.keys(HIEU_MOI).sort());
    expect(HIEU_KHUNG).toHaveLength(NT_PHAM.length);
    expect(new Set(HIEU.map((id) => NGOAI_TRANG[id].n)).size).toBe(HIEU.length);
  });

  it('có đủ cả tủ danh hiệu cũng không thêm chút sức nào', () => {
    const goc = JSON.stringify(heroStats());
    for (const id of HIEU) {
      ownNt(id);
    }
    expect(heroTitle()?.ph).toBe(NGOAI_TRANG[HIEU[0]].ph);
    expect(JSON.stringify(heroStats())).toBe(goc);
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
