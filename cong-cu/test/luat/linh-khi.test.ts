// Linh khí từng nơi (T55): khu nào cũng có mức, đất hợp linh căn và linh tuyền thì hồi nhanh, tới bậc cao thì linh lực nhiều hơn.
import { afterAll, describe, expect, it } from 'vitest';
import { atLinhTuyen, khiDanh, khiHoi, khiKhu, khiKhuLine, khiLine, khiMul, khiTen } from '../../../src/core/linh-khi';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, linhLucMax, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { getZone } from '../../../src/core/world';
import { KHI_HOP_CAN, KHI_KHU } from '../../../src/data/linh-khi';
import { SECRET_ZONES, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { LINH_TUYEN_MUL } from '../../../src/data/tu-vi';
import type { ElementId } from '../../../src/types';
import { open, run } from '../san';

const vao = (id: string, root: ElementId = 'kim') => {
  setProgress({ ...defaultProgress(), realm: 3, stage: 2 });
  open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: [root], wp: ['kiem'] }, 'world', 5);
  enterZone(id, null);
  game.foes = [];
};
const hoi = (giay = 1) => {
  game.p.mp = 10;
  run(giay);
  return game.p.mp - 10;
};

describe('linh khí theo nơi', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('mã khu ghi trong bảng đều có thật, mức nào cũng nằm trong khoảng chơi được', () => {
    for (const id of Object.keys(KHI_KHU)) expect(getZone(id), id).toBeTruthy();
    for (const z of [...Object.values(ZONES), ...Object.values(SECRET_ZONES)]) {
      expect(khiKhu(z), z.id).toBeGreaterThanOrEqual(0.5);
      expect(khiKhu(z), z.id).toBeLessThanOrEqual(1.5);
      expect(khiKhuLine(z), z.id).toMatch(/hồi linh lực và thiền ×\d/);
    }
  });

  it('chỗ linh khí đậm hồi linh lực nhanh hơn chỗ cạn đúng theo bảng', () => {
    vao('bt_dinh');
    const dam = hoi();
    vao('bt_vuc');
    const can = hoi();
    expect(dam / can).toBeCloseTo(KHI_KHU.bt_dinh / KHI_KHU.bt_vuc, 1);
  });

  it('đang giao chiến thì chênh lệch chỉ còn một nửa', () => {
    vao('bt_dinh');
    expect(khiHoi()).toBe(khiMul());
    expect(khiDanh() - 1).toBeCloseTo((khiMul() - 1) / 2);
    expect(khiLine()).toBe('Linh khí cực đậm, hồi ×1,35');
  });

  it('linh căn hợp đất thì hấp thu thêm, sai đất thì không', () => {
    vao('bt_nguyen', 'bang');
    expect(khiMul()).toBeCloseTo(KHI_HOP_CAN);
    vao('bt_nguyen', 'hoa');
    expect(khiMul()).toBe(1);
  });

  it('đứng trong linh tuyền thì linh lực hồi nhanh gấp đôi', () => {
    vao('bt_thon');
    const s = getZone('bt_thon')!.spots.find((q) => q.id == 'linh_tuyen')!;
    game.p.x = s.x + s.r + 60;
    game.p.y = s.y;
    expect(atLinhTuyen()).toBe(false);
    const ngoai = khiHoi();
    game.p.x = s.x;
    expect(atLinhTuyen()).toBe(true);
    expect(khiHoi()).toBeCloseTo(ngoai * LINH_TUYEN_MUL);
  });

  it('linh lực tối đa lớn dần theo từng kỳ, từng cảnh giới', () => {
    let truoc = 0;
    for (let r = 1; r <= 8; r++) {
      for (let k = 1; k <= 4; k++) {
        expect(linhLucMax(r, k), `${r}/${k}`).toBeGreaterThan(truoc);
        truoc = linhLucMax(r, k);
      }
    }
    expect(linhLucMax(1, 1)).toBe(100);
  });

  it('tên mức linh khí', () => {
    expect([0.5, 0.75, 1, 1.2, 1.4].map(khiTen)).toEqual(['cạn', 'loãng', 'vừa', 'đậm', 'cực đậm']);
  });
});
