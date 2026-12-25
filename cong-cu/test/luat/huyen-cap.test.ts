// Bộ trang bị Huyền cấp cho Kim Đan, Nguyên Anh (T46, docs/51): rơi và bán đúng cảnh giới, nội tại nào cũng đánh thật và thấy được.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { hitFoe, hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { muaTrangBi } from '../../../src/core/gia';
import { dodgeRoll } from '../../../src/core/hero-actions';
import {
  activePassives,
  onCastPassive,
  onCrit,
  onDodgePassive,
  onHurtPassive,
  onKillPassive,
  onUltPassive,
  passiveDmg,
} from '../../../src/core/noi-tai';
import { HON } from '../../../src/core/noi-tai-bao';
import { XA } from '../../../src/core/noi-tai-huyen';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { plainStock, rareStock } from '../../../src/core/quay-quy';
import { refineUp } from '../../../src/core/ren';
import { chestLoot } from '../../../src/core/roi';
import { build, game } from '../../../src/core/state';
import { addGear, dropPool, equipGear, gearCapAt, makeGear, passivePower, rollGear } from '../../../src/core/trang-bi';
import { GEAR, GEAR_KIND_NAME, GRADE_RATE } from '../../../src/data/trang-bi';
import { GEAR_HUYEN, PASSIVES_HUYEN } from '../../../src/data/trang-bi-huyen';
import { gfx, spritePool } from '../../../src/render/view';
import type { Foe } from '../../../src/types';
import { damageDuring, open, run, WEAPONS_ALL } from '../san';

/** Mọi nét đang được vẽ: tên khung hình, hoặc tên lệnh vẽ đường, vòng, quầng */
let net: string[] = [];
// Node không có Phaser: ảnh nào lấy từ bể cũng là ảnh giả này, chỉ ghi lại tên khung được gọi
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

type Id = keyof typeof PASSIVES_HUYEN;
const HUYEN = Object.keys(GEAR_HUYEN);
const CUC = 7;

/** Kim Đan sơ kỳ đứng ngoài bãi, trống trải, mặc đúng một món Huyền cấp Cực phẩm có nội tại p */
function mac(p: Id, wp = 'kiem'): GearItem {
  const b = HUYEN.find((k) => GEAR[k].p == p)!;
  setProgress(defaultProgress());
  Object.assign(prog, { realm: 3, stage: 1 });
  open({ reg: 'tuyet', wp: [GEAR[b].w ?? wp] as typeof build.wp, path: ['linh', 'the'], root: ['kim'], org: 'tien' }, 'world', 7);
  Object.assign(prog, { realm: 3, stage: 1 });
  // ngoài vùng an toàn của thôn
  Object.assign(game.p, { x: 1130, y: 520, aim: 0 });
  game.foes = [];
  const i: GearItem = { b, g: CUC, r: 0, af: [] };
  addGear(i);
  expect(equipGear(0), b).toBe(true);
  game.p.crit = 0;
  return i;
}
/** Quái trâu máu đứng yên quanh người, cách x, y */
function quai(...at: [number, number][]): Foe[] {
  return at.map(([x, y]) => {
    const e = spawnFoe('coc', game.p.x + x, game.p.y + y);
    e.hp = e.max = 1e9;
    return e;
  });
}
/** Vẽ mọi hiệu ứng đang chạy một lượt, trả các nét đã vẽ */
function ve(): string[] {
  net = [];
  for (const o of game.fx) if (o.t >= 0) o.draw?.();
  return net;
}

afterEach(() => setProgress(defaultProgress()));

describe('món Huyền cấp', () => {
  it('mỗi loại vũ khí và mỗi ô mặc đều có ít nhất hai món, món nào cũng mạnh hơn món Hoàng cấp cùng ô', () => {
    for (const w of WEAPONS_ALL) expect(HUYEN.filter((b) => GEAR[b].w == w).length, w).toBeGreaterThanOrEqual(2);
    for (const k of Object.keys(GEAR_KIND_NAME)) {
      const moi = HUYEN.filter((b) => GEAR[b].k == k);
      expect(moi.length, k).toBeGreaterThanOrEqual(2);
      for (const b of moi)
        for (const cu of Object.values(GEAR).filter((d) => d.k == k && d.cap == 0 && d.main[0] == GEAR[b].main[0]))
          expect(GEAR[b].main[1], b).toBeGreaterThan(cu.main[1]);
    }
    for (const b of HUYEN) expect(GEAR[b].cap, b).toBe(1);
  });

  it('nội tại nào cũng có món mang, món nào cũng có hình ô đồ riêng', () => {
    for (const p of Object.keys(PASSIVES_HUYEN))
      expect(
        HUYEN.some((b) => GEAR[b].p == p),
        p,
      ).toBe(true);
    const hinh = Object.values(GEAR).map((d) => ATLAS[d.ic].join());
    expect(new Set(hinh).size).toBe(hinh.length);
  });
});

describe('rơi và bán theo cảnh giới', () => {
  it('Luyện Khí, Trúc Cơ gặp đồ Hoàng cấp; Kim Đan, Nguyên Anh gặp Huyền cấp; Hóa Thần, Luyện Hư gặp Địa cấp; Đại Thừa gặp Linh cấp', () => {
    expect([1, 2, 3, 4, 5, 8].map(gearCapAt)).toEqual([0, 0, 1, 1, 2, 4]);
    open({ wp: ['kiem'] }, 'world', 3);
    for (const realm of [1, 2, 3, 4, 6]) {
      const cap = gearCapAt(realm);
      for (const b of dropPool(cap)) expect([GEAR[b].cap, GEAR[b].w ?? 'kiem'], b).toEqual([cap, 'kiem']);
      for (let i = 0; i < 60; i++) expect(capOf(rollGear(GRADE_RATE, realm).g)).toBe(cap);
    }
  });

  it('rương theo cảnh giới của trùm giữ rương, không theo người mở', () => {
    open({ wp: ['kiem'] }, 'world', 3);
    game.foes = [];
    chestLoot(game.p.x, game.p.y - 8, 3);
    run(4);
    expect(prog.gear.bag.length).toBeGreaterThan(0);
    for (const i of prog.gear.bag) expect(capOf(i.g)).toBe(1);
  });

  it('Đa Bảo Các bày đúng cấp của người mua, lên Kim Đan thì quầy quý tự thay hàng, giá gấp bốn', () => {
    open({ wp: ['kiem'] }, 'world', 3);
    expect(plainStock(true).every((i) => GEAR[i.b].cap == 0)).toBe(true);
    const gia = muaTrangBi(plainStock(true)[0]);
    const cu = rareStock();
    // Quầy quý gồm hàng đúng cấp và thêm một món trấn quầy cao hơn một cấp (docs/63 mục 3)
    expect(cu.filter((i) => capOf(i.g) == 0).length).toBeGreaterThan(0);
    expect(cu.filter((i) => capOf(i.g) == 1)).toHaveLength(1);
    expect(rareStock(), 'chưa lên thì hàng để nguyên').toBe(cu);
    Object.assign(prog, { realm: 3, stage: 1 });
    expect(new Set(plainStock(true).map((i) => GEAR[i.b].w))).toEqual(new Set(WEAPONS_ALL));
    expect([...plainStock(true), ...plainStock(false)].every((i) => capOf(i.g) == 1)).toBe(true);
    const moi = rareStock();
    expect(moi.filter((i) => capOf(i.g) == 1).length).toBeGreaterThan(0);
    expect(moi.filter((i) => capOf(i.g) == 2)).toHaveLength(1);
    expect(muaTrangBi(plainStock(true)[0])).toBe(gia * 4);
  });

  it('tinh luyện năm món Huyền cấp ra món Huyền cấp phẩm trên', () => {
    open({ wp: ['kiem'] }, 'world', 3);
    prog.coin = 1e6;
    for (let i = 0; i < 5; i++) addGear(makeGear('van_cam_bao', 0));
    const m = refineUp([0, 1, 2, 3, 4])!;
    expect([GEAR[m.b].k, m.g]).toEqual(['ao', 5]);
  });
});

/** Cách kích từng nội tại; con quái đứng ở đâu */
const goi: Record<Exclude<Id, 'nhat_dieu' | 'toa_yeu' | 'kinh_an' | 'kim_giap' | 'dap_van' | 'lien_duong'>, (e: Foe) => void> = {
  van_tinh: onCrit,
  thach_thu: onCrit,
  phong_loi: onCrit,
  loi_xich: onCastPassive,
  du_hoa: onCastPassive,
  tinh_tran: onCastPassive,
  giao_xung: onUltPassive,
  ngoc_lau: onUltPassive,
  huyen_am: onUltPassive,
  nguyet_ngan: onDodgePassive,
  ky_lan: onDodgePassive,
  tan_tuong: onDodgePassive,
  phi_lan: onHurtPassive,
  loan_linh: () => onKillPassive(),
  hon_trieu: () => {
    for (let i = 0; i < HON; i++) onKillPassive();
  },
};

describe('nội tại đánh thật', () => {
  for (const [p, f] of Object.entries(goi) as [keyof typeof goi, (e: Foe) => void][])
    it(`${PASSIVES_HUYEN[p].n}: quái mất máu, có hình trên màn, đủ giây nghỉ mới chạy lại`, () => {
      const i = mac(p);
      const [e] = quai([34, 0]);
      const thay = new Set<string>();
      let nhieu = 0;
      const danh = () =>
        damageDuring(() => {
          f(e);
          run(3.4, () => {
            game.p.invulnT = 1;
            Object.assign(e, { x: 1164, y: 520 });
            const n = ve();
            nhieu = Math.max(nhieu, n.length);
            n.forEach((q) => thay.add(q));
          });
        });
      const mot = danh();
      expect(mot, p).toBeGreaterThan(0);
      expect(nhieu, p).toBeGreaterThan(5);
      for (const q of thay) if (/^(i|nt|ro)\//.test(q)) expect(ATLAS[q], q).toBeTruthy();
      // một lần chạy không quá tám lần công lên một con, để chiêu vẫn là phần chính
      expect(mot, p).toBeLessThan(game.p.atk * 8);
      expect(passivePower(i)).toBeGreaterThanOrEqual(PASSIVES_HUYEN[p].v);
      const { cd } = PASSIVES_HUYEN[p];
      if (cd > 3.4) {
        expect(danh(), 'đang nghỉ').toBe(0);
        game.t += cd;
        expect(danh(), 'nghỉ xong').toBeGreaterThan(0);
      }
    });

  it('không có quái gần thì Lôi Xích, Loan Linh không chạy và không tính giây nghỉ', () => {
    mac('loi_xich');
    onCastPassive();
    quai([40, 0]);
    expect(
      damageDuring(() => {
        onCastPassive();
        run(0.5);
      }),
    ).toBeGreaterThan(0);
    mac('loan_linh');
    const so = game.fx.length;
    onKillPassive();
    expect(game.fx.length).toBe(so);
  });

  it('Kim Giáp Hộ: bị đánh thì ba giây sau đó đòn nhẹ đi đúng số ghi trong câu mô tả', () => {
    mac('kim_giap');
    const p = game.p;
    const don = () => {
      Object.assign(p, { hp: p.max, invulnT: 0, shieldHp: 0 });
      hurtHero(40);
      return p.max - p.hp;
    };
    const dau = don();
    const v = activePassives().get('kim_giap')!;
    expect(don() / dau).toBeCloseTo(1 - v, 6);
    game.t += 3.1;
    expect(don() / dau).toBeCloseTo(1, 6);
  });

  it('Đạp Vân cho khiên, Liên Dưỡng hồi máu khi đứng trong sen, bước ra thì thôi', () => {
    mac('dap_van');
    dodgeRoll();
    expect(game.p.shieldHp).toBeCloseTo(game.p.max * activePassives().get('dap_van')!, 3);
    const hoi = (ra: boolean) => {
      mac('lien_duong');
      const p = game.p;
      p.hp = p.max * 0.4;
      const truoc = p.hp;
      onCastPassive();
      run(3, () => {
        if (ra) p.x = 1230;
      });
      return (p.hp - truoc) / p.max;
    };
    const roi = hoi(true);
    expect(hoi(false) - roi).toBeCloseTo(activePassives().get('lien_duong')!, 2);
  });

  it('Nhật Diệu chỉ tính khi bắn xa, Tỏa Yếu chỉ tính với tinh anh và trùm, Kính Ấn để dấu bốn giây', () => {
    mac('nhat_dieu');
    let [e] = quai([XA + 20, 0]);
    const them = activePassives().get('nhat_dieu')!;
    expect(passiveDmg(e)).toBeCloseTo(1 + them, 6);
    e.x = game.p.x + XA - 20;
    expect(passiveDmg(e)).toBe(1);

    mac('toa_yeu');
    const thuong = spawnFoe('da', game.p.x + 40, game.p.y);
    const lon = spawnFoe('da', game.p.x + 40, game.p.y, 'soi_dau_dan');
    const trum = spawnFoe('boss', game.p.x + 60, game.p.y);
    expect([thuong, lon, trum].map((q) => passiveDmg(q) > 1)).toEqual([false, true, true]);

    mac('kinh_an');
    [e] = quai([30, 0]);
    onCrit(e);
    const co = passiveDmg(e);
    expect(co).toBeCloseTo(1 + activePassives().get('kinh_an')!, 6);
    onCrit(e);
    expect(passiveDmg(e), 'không cộng dồn').toBe(co);
    game.t += 4.1;
    expect(passiveDmg(e)).toBe(1);
  });

  it('đòn của nội tại bạo kích thì không tự gọi lại chính mình tới vô tận', () => {
    mac('van_tinh');
    game.p.crit = 1;
    const [e] = quai([30, 0], [50, 10], [20, -14]);
    hitFoe(e, 1, null);
    run(6);
    expect(game.fx.length).toBeLessThan(200);
  });
});
