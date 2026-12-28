// Bài kiểm luật T111: bộ riêng của các dạng binh khí. Chạy cho mọi dạng có tên trong BO_RIENG.
import { describe, expect, it } from 'vitest';
import { addSeal, ensureSeals, sealCount, sealsOf } from '../../../src/combat/seals';
import { anCua, boCam, boCua, boPre, meCua } from '../../../src/core/bo-binh';
import { bookShelf } from '../../../src/core/cua-hang';
import { swapWeapon } from '../../../src/core/hero-actions';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { equipGear, unequipGear, addGear } from '../../../src/core/trang-bi';
import { gainMastery, masteryPts, masteryTier, skillOpen } from '../../../src/core/vu-ky';
import { BO_PRE, BO_RIENG } from '../../../src/data/bo-binh';
import { ARTS } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';
import { POWERS } from '../../../src/data/than-thong';
import { GEAR } from '../../../src/data/trang-bi';
import { YC_CHIEU } from '../../../src/data/y-canh';
import { SKILL_CAST } from '../../../src/skills';
import { POWER_RUN } from '../../../src/skills/than-thong-hinh';
import type { DangId, WeaponId } from '../../../src/types';
import { dummies, open } from '../san';

const BO = Object.keys(BO_RIENG) as DangId[];
const SACH_G = [6, 10, 14, 18];
const PHAP_G = [10, 17];
const mon = (d: DangId) => Object.keys(GEAR).find((b) => GEAR[b].dang == d && GEAR[b].cap == 0)!;

/** Vào thế giới, cầm món Hoàng cấp của dạng d */
function cam(d: DangId, wp2?: WeaponId) {
  setProgress(defaultProgress());
  open({ wp: wp2 ? [meCua(d), wp2] : [meCua(d)], root: ['hoa'], path: ['linh', 'the', 'hon'] }, 'world');
  prog.gear.eq.wp = { b: mon(d), g: 0, r: 0, af: [] } as never;
}

describe('tiền tố mã chiêu', () => {
  it('không trùng nhau, không trùng vũ khí gốc, không có gạch dưới', () => {
    const l = Object.values(BO_PRE);
    expect(new Set([...l, 'kiem', 'dao', 'thuong', 'quyen', 'cung', 'truong', 'chung', 'yt']).size).toBe(l.length + 8);
    expect(l.filter((p) => !/^[a-z]+$/.test(p))).toEqual([]);
  });
});

describe('dạng chưa có bộ riêng', () => {
  it('vẫn dùng chiêu và khí ấn của loại gốc', () => {
    const d = (Object.keys(BO_PRE) as DangId[]).find((k) => !BO_RIENG[k]);
    if (!d) {
      return;
    }
    cam(d);
    expect(boCam()).toBe(meCua(d));
    expect(skillSlots()[0]).toBe(meCua(d) + '_k');
  });
});

describe.each(BO)('bộ %s', (d) => {
  const pre = BO_PRE[d];
  const cua = Object.keys(SKILLS).filter((k) => k.startsWith(pre + '_'));

  it('đủ năm chiêu lĩnh ngộ, bốn quyển vũ kỹ, chiêu nào cũng chạy được và có ý cảnh', () => {
    for (const q of ['k', 'linh', 'the', 'hon', 'h']) {
      expect(SKILLS[`${pre}_${q}`], `${pre}_${q}`).toBeTruthy();
      expect(SKILLS[`${pre}_${q}`].g).toBeUndefined();
    }
    const sach = cua.filter((k) => SKILLS[k].g !== undefined);
    expect(sach.map((k) => SKILLS[k].g).sort((a, b) => a! - b!)).toEqual(SACH_G);
    expect(cua).toHaveLength(9);
    expect(cua.filter((k) => !SKILL_CAST[k])).toEqual([]);
    expect(sach.filter((k) => !YC_CHIEU[k])).toEqual([]);
    expect(cua.filter((k) => boCua(k) != d)).toEqual([]);
  });

  it('hai công pháp chỉ vận khi cầm đúng dạng', () => {
    const phap = Object.keys(ARTS).filter((id) => ARTS[id].bo == d);
    expect(phap.map((id) => ARTS[id].g).sort((a, b) => a - b)).toEqual(PHAP_G);
    expect(phap.filter((id) => !POWERS[id] || !POWER_RUN[id])).toEqual([]);
  });

  it('cầm vào thì ô chiêu, khí ấn, thuần thục là của bộ; tháo ra thì về bộ gốc', () => {
    cam(d);
    const me = meCua(d);
    expect(boCam()).toBe(d);
    expect(skillSlots().slice(0, 5)).toEqual(['k', 'linh', 'the', 'hon', 'h'].map((q) => `${pre}_${q}`));
    expect(anCua(d).n).not.toBe(anCua(me).n);
    prog.mastery[me] = 500;
    expect(masteryPts(d)).toBe(500);
    gainMastery(d, 1);
    prog.mastery[me] = 0;
    expect(masteryPts(d)).toBe(501);
    expect(masteryTier(d)).toBeGreaterThan(masteryTier(me));
    expect(skillOpen(`${pre}_k`, d)).toBe(true);
    addGear({ b: me + '_dau', g: 0, r: 0, af: [] } as never);
    equipGear(
      prog.gear.bag.findIndex((i) => i.b == me + '_dau'),
      'wp',
    );
    expect(boCam()).toBe(me);
    expect(skillSlots()[0]).toBe(me + '_k');
    void unequipGear;
  });

  it('ra đủ chín chiêu không lỗi, có đặt khí ấn, đổi vũ khí thì ấn chuyển đúng bộ', () => {
    const khac = meCua(d) == 'kiem' ? 'dao' : 'kiem';
    cam(d, khac);
    dummies([
      [40, 0],
      [52, 16],
      [-36, 6],
    ]);
    const T = game.foes[0];
    ensureSeals(d, 3, T);
    expect(sealCount(d)).toBe(3);
    for (const k of cua) {
      expect(() => SKILL_CAST[k]('hoa', '#ff8040', 0, T as never), k).not.toThrow();
    }
    addSeal(d, T.x, T.y, { e: T });
    swapWeapon();
    expect(sealsOf(d)).toHaveLength(0);
    expect(boCam()).toBe(khac);
  });

  it('Tàng Kinh Các bày sách của bộ đang mang, không bày sách của bộ gốc', () => {
    cam(d);
    const ke = bookShelf().map((i) => i.id);
    expect(ke.filter((k) => boCua(k) == d).length).toBeGreaterThanOrEqual(4);
    expect(ke.filter((k) => boCua(k) == meCua(d))).toEqual([]);
    expect(boPre(d)).toBe(pre);
  });
});
