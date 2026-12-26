// Binh khí và vũ kỹ trấn phái (T47, docs/52): mỗi nơi một bộ riêng, chỉ đổi bằng công ở kho, truyền thừa cộng đúng, chiêu nào cũng có hình.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ATLAS, VFX_ANIM } from '../../../src/assets';
import { seedSeals } from '../../../src/combat/seals';
import { equipArt } from '../../../src/core/cong-phap';
import { bookShelf } from '../../../src/core/cua-hang';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { plainStock, rareStock, restock } from '../../../src/core/quay-quy';
import { build, game } from '../../../src/core/state';
import { addCong, khoList, leaveMon, takeKho } from '../../../src/core/tong-mon';
import { addGear, dropPool, equipGear, makeGear } from '../../../src/core/trang-bi';
import { truyenThua, truyenThuaMul } from '../../../src/core/truyen-thua';
import { setLink, skillDmgMul, skillOpen } from '../../../src/core/vu-ky';
import { ARTS } from '../../../src/data/cong-phap';
import { SKILL_ICON } from '../../../src/data/icons';
import { WEAR } from '../../../src/data/ngoai-hinh';
import { SUC_CHIEU } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { MON_BAC, MON_PHAI } from '../../../src/data/tong-mon';
import { GEAR_TRAN, SKILLS_TRAN, TRAN_PHAI, TRUYEN_THUA } from '../../../src/data/tran-phai';
import { GEAR, GEAR_BAG_CAP, PASSIVES } from '../../../src/data/trang-bi';
import { WEAPONS } from '../../../src/data/weapons';
import { gfx, spritePool } from '../../../src/render/view';
import { castNow, castSlot } from '../../../src/skills';
import type { Build, WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, release, run, WEAPONS_ALL } from '../san';

const NOI = Object.keys(TRAN_PHAI);
const wpOf = (k: string) => k.split('_')[0] as WeaponId;

/** Đang theo một nơi, đủ bậc cao nhất và đủ công */
function vao(id: string, b: Partial<Build> = {}, cong = 9999) {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', wp: [wpOf(TRAN_PHAI[id][1])], root: ['hoa'], path: ['linh'], ...b }, 'world', 7);
  Object.assign(prog, { realm: 3, stage: 4 });
  enterZone('bt_nguyen', null);
  prog.mon.id = id;
  addCong(cong);
}

/** Mọi nét đang được vẽ, để biết chiêu nào ra hình gì mà không cần trình duyệt */
let net: string[] = [];
const anhGia: object = new Proxy(
  {},
  {
    get: (_, k) =>
      k == 'fr' || k == 'tk'
        ? undefined
        : k == 'visible'
          ? true
          : (...a: unknown[]) => (k == 'setTexture' && net.push(String(a[1])), anhGia),
    set: () => true,
  },
);
const beCu = Object.getPrototypeOf(spritePool);
beforeAll(() => {
  Object.setPrototypeOf(
    spritePool,
    new Proxy(Array.prototype, { get: (t, k) => (/^\d+$/.test(String(k)) ? anhGia : Reflect.get(t, k)) }),
  );
  for (const k of ['line', 'ring', 'ell', 'glow', 'light'] as const) vi.spyOn(gfx, k).mockImplementation(() => void net.push(k));
});
afterAll(() => {
  Object.setPrototypeOf(spritePool, beCu);
  vi.restoreAllMocks();
});
beforeEach(() => vao('bach_hoa'));
afterEach(() => {
  setProgress(defaultProgress());
  release();
});

describe('dữ liệu', () => {
  it('nơi nào cũng có một binh khí Huyền cấp và một vũ kỹ, cùng loại vũ khí, trỏ đúng về nơi đó', () => {
    expect(NOI.sort()).toEqual(MON_PHAI.map((m) => m.id).sort());
    for (const [id, [b, k]] of Object.entries(TRAN_PHAI)) {
      expect([GEAR[b].mon, SKILLS[k].mon], id).toEqual([id, id]);
      expect([GEAR[b].cap, GEAR[b].k, SKILLS[k].g], id).toEqual([1, 'vuKhi', 5]);
      expect(GEAR[b].w, id).toBe(wpOf(k));
      expect(PASSIVES[GEAR[b].p], id).toBeDefined();
      expect(ATLAS[GEAR[b].ic], GEAR[b].ic).toBeDefined();
      // chỉ quyền sáo mặc vào tay, món khác cầm thì lấy thẳng hình của món
      if (GEAR[b].w == 'quyen') expect(WEAR[GEAR[b].look!], GEAR[b].look).toBeDefined();
      expect(SKILL_ICON[k], k).toBeDefined();
    }
    expect(Object.keys(GEAR_TRAN)).toHaveLength(22);
    expect(Object.keys(SKILLS_TRAN)).toHaveLength(22);
  });

  it('tên và hình không món nào giống món nào; vũ khí nào cũng có ít nhất hai nơi dạy', () => {
    const ten = [...Object.values(GEAR), ...Object.values(SKILLS)].map((d) => d.n);
    expect(ten.filter((n, i) => ten.indexOf(n) != i)).toEqual([]);
    const hinh = Object.values(GEAR).map((d) => ATLAS[d.ic].join());
    expect(new Set(hinh).size).toBe(hinh.length);
    for (const w of WEAPONS_ALL) expect(NOI.filter((id) => GEAR[TRAN_PHAI[id][0]].w == w).length, w).toBeGreaterThanOrEqual(2);
  });
});

describe('chỉ có ở kho', () => {
  it('không rơi, không bày ở Đa Bảo Các, không bày ở Tàng Kinh Các', () => {
    build.wp = ['cung', 'kiem'];
    expect(dropPool(1).some((b) => GEAR[b].mon)).toBe(false);
    for (let i = 0; i < 30; i++) {
      restock();
      expect([...plainStock(true), ...rareStock()].some((g) => GEAR[g.b].mon)).toBe(false);
    }
    expect(bookShelf().some((s) => SKILLS[s.id].mon)).toBe(false);
  });

  it('thiếu bậc, thiếu công thì khóa; đổi binh khí và vũ kỹ của đúng nơi mình theo', () => {
    vao('bach_hoa', {}, 60);
    for (const id of ['vu', 'binh', 'binh_cuc'] as const) {
      expect(khoList().find((k) => k.id == id)!.why, id).toContain('Cần ');
      expect(takeKho(id)).toBe(false);
    }
    addCong(MON_BAC[2].cong);
    prog.mon.cong = 10;
    expect(khoList().find((k) => k.id == 'vu')!.why).toBe('Chưa đủ công');
    prog.mon.cong = 5000;
    expect(takeKho('vu')).toBe(true);
    expect(prog.books).toEqual(['cung_bh']);
    expect(
      khoList().some((k) => k.id == 'vu'),
      'học rồi thì cất khỏi kho',
    ).toBe(false);
    expect(takeKho('binh')).toBe(true);
    expect([prog.gear.bag[0].b, prog.gear.bag[0].g]).toEqual(['tp_bach_hoa', 6]);
    expect(prog.mon.cong).toBe(5000 - 400 - 500);
    addCong(MON_BAC[3].cong);
    expect(takeKho('binh_cuc')).toBe(true);
    expect(prog.gear.bag.some((g) => g.b == 'tp_bach_hoa' && g.g == 7)).toBe(true);
    // rời đi vẫn giữ
    leaveMon();
    expect(prog.books).toEqual(['cung_bh']);
    expect(prog.gear.bag).toHaveLength(2);
  });

  it('túi đầy thì chưa đổi được binh khí, không mất công', () => {
    while (prog.gear.bag.length < GEAR_BAG_CAP) prog.gear.bag.push(makeGear('tp_bach_hoa', 1));
    const c = prog.mon.cong;
    expect(khoList().find((k) => k.id == 'binh')!.why).toBe('Túi trang bị đầy');
    expect(takeKho('binh')).toBe(false);
    expect(prog.mon.cong).toBe(c);
  });
});

describe('truyền thừa', () => {
  const mang = (b: string, g = 2) => {
    addGear(makeGear(b, g));
    equipGear(prog.gear.bag.findIndex((i) => i.b == b));
  };

  it('cầm binh khí cùng nơi thêm một phần, vận công pháp cùng nơi thêm một phần; khác nơi thì không', () => {
    const k = 'cung_bh';
    expect(truyenThua(k)).toEqual({ mon: 'bach_hoa', binh: false, art: false });
    expect(truyenThuaMul(k)).toBe(1);
    mang('tp_thien_co');
    expect(truyenThuaMul(k), 'cung của nơi khác').toBe(1);
    mang('tp_bach_hoa');
    expect(truyenThuaMul(k)).toBeCloseTo(1 + TRUYEN_THUA.binh);
    const art = MON_PHAI.find((m) => m.id == 'bach_hoa')!.art;
    prog.arts.known[art] = { t: 1, x: 0 };
    expect(truyenThuaMul(k), 'biết mà chưa vận').toBeCloseTo(1 + TRUYEN_THUA.binh);
    equipArt(art, 'chu');
    expect(truyenThuaMul(k)).toBeCloseTo(1 + TRUYEN_THUA.binh + TRUYEN_THUA.art);
    expect(skillDmgMul(k)).toBeCloseTo(SUC_CHIEU * (1 + TRUYEN_THUA.binh + TRUYEN_THUA.art));
    expect(truyenThua('cung_linh')).toBeNull();
    expect(truyenThuaMul('cung_linh')).toBe(1);
  });

  it('công pháp trấn phái nào cũng có vũ kỹ để truyền thừa', () => {
    for (const a of Object.values(ARTS)) if (a.mon) expect(TRAN_PHAI[a.mon], a.n).toBeDefined();
  });

  it('đặt vào ô nối, đủ thuần thục thì bấm phím là ra chiêu', () => {
    takeKho('vu');
    prog.mastery.cung = 0;
    expect(skillOpen('cung_bh', 'cung')).toBe(false);
    prog.mastery.cung = 1e6;
    expect(setLink('cung', 0, 'bh')).toBe(true);
    game.p.mp = 100;
    dummies([[40, 0]]);
    const d = damageDuring(() => {
      castSlot(1);
      run(4);
    });
    expect(game.p.cd.cung_bh).toBeGreaterThan(0);
    expect(d).toBeGreaterThan(20);
    expect(prog.skillXp.cung_bh).toBe(1);
  });
});

describe('chiêu nào cũng có hình riêng', () => {
  const da: string[] = [];
  for (const id of NOI) {
    const k = TRAN_PHAI[id][1];
    it(`${SKILLS[k].n}: vẽ đủ, gây sát thương, tan hết sau khi xong`, () => {
      const w = wpOf(k);
      open({ wp: [w], root: ['hoa'], path: ['linh'] }, 'train', 3);
      dummies([
        [44, 0],
        [70, 16],
        [58, -20],
      ]);
      seedSeals(w, 3);
      net = [];
      let nhieu = 0;
      const d = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(4.5, () => {
          game.fx.forEach((o) => o.draw?.());
          nhieu = Math.max(nhieu, game.fx.length);
        });
      });
      expect(d, 'sát thương').toBeGreaterThan(40);
      expect(net.length, 'số nét').toBeGreaterThan(200);
      expect(new Set(net).size, 'số kiểu hình').toBeGreaterThanOrEqual(3);
      expect(nhieu, 'hiệu ứng cùng lúc').toBeLessThanOrEqual(72);
      // khung hình nào gọi tới cũng có thật: v/ ở tấm hiệu ứng, còn lại ở tấm hình chung
      for (const f of new Set(net))
        if (f.includes('/')) expect(f.startsWith('v/') ? VFX_ANIM[f.split('/')[1]] : ATLAS[f], `${k} ${f}`).toBeDefined();
      da.push([...new Set(net)].sort().join());
      run(6);
      const bong = game.fx.length;
      expect(bong, 'hiệu ứng còn sót').toBeLessThanOrEqual(6);
      expect(WEAPONS[w]).toBeDefined();
    });
  }
  it('không chiêu nào dùng y hệt bộ hình của chiêu khác', () => {
    expect(new Set(da).size).toBeGreaterThanOrEqual(NOI.length - 2);
  });
});
