// Bài kiểm luật T56 đợt 1 (docs/63): 96 trang bị Địa/Thiên/Linh cấp, 96 nội tại theo 17 khuôn, capFit vượt cấp và quầy quý có món trấn quầy.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { muaTrangBi } from '../../../src/core/gia';
import {
  activePassives,
  onCastPassive,
  onCrit,
  onDodgePassive,
  onHurtPassive,
  onKillPassive,
  onUltPassive,
  passiveDmg,
  passiveSpeed,
} from '../../../src/core/noi-tai';
import { capFit, capForRealm, capOf, phamOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { buyPlain, buyRare, isTranQuay, plainStock, rarePrice, rareStock } from '../../../src/core/quay-quy';
import { build, game } from '../../../src/core/state';
import { addGear, equipGear, gearCapAt, makeGear, passivePower } from '../../../src/core/trang-bi';
import { CAP, CAP_OVER } from '../../../src/data/pham-cap';
import { QUAY } from '../../../src/data/gia';
import { GEAR, GEAR_KIND_NAME, PASSIVES, type PassiveCapDef } from '../../../src/data/trang-bi';
import { GEAR_DIA, PASSIVES_DIA } from '../../../src/data/trang-bi-dia';
import { GEAR_LINH, PASSIVES_LINH } from '../../../src/data/trang-bi-linh';
import { GEAR_THIEN, PASSIVES_THIEN } from '../../../src/data/trang-bi-thien';
import { gfx, spritePool } from '../../../src/render/view';
import type { Foe } from '../../../src/types';
import { damageDuring, open, run, WEAPONS_ALL } from '../san';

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
afterEach(() => setProgress(defaultProgress()));

const ALL_CAP_GEAR = { ...GEAR_DIA, ...GEAR_THIEN, ...GEAR_LINH };
const ALL_CAP_PASSIVES: Record<string, PassiveCapDef> = { ...PASSIVES_DIA, ...PASSIVES_THIEN, ...PASSIVES_LINH };

function macMon(b: string): GearItem {
  const d = GEAR[b];
  const realm = CAP[d.cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 1 });
  open({ reg: 'tuyet', wp: [d.w ?? 'kiem'] as typeof build.wp, path: ['linh', 'the'], root: ['kim'], org: 'tien' }, 'world', 7);
  Object.assign(prog, { realm, stage: 1 });
  Object.assign(game.p, { x: 1130, y: 520, aim: 0, crit: 0 });
  game.foes = [];
  const i: GearItem = { b, g: d.cap * 4 + 3, r: 0, af: [] };
  addGear(i);
  expect(equipGear(0), b).toBe(true);
  return i;
}

function quai(...at: [number, number][]): Foe[] {
  return at.map(([x, y]) => {
    const e = spawnFoe('coc', game.p.x + x, game.p.y + y);
    e.hp = e.max = 1e9;
    return e;
  });
}

function ve(): string[] {
  net = [];
  for (const o of game.fx) {
    if (o.t >= 0) o.draw?.();
  }
  return net;
}

function kich(when: PassiveCapDef['when'], e: Foe): void {
  if (when === 'bao') onCrit(e);
  else if (when === 'ha') onKillPassive(e);
  else if (when === 'biDanh') onHurtPassive();
  else if (when === 'luot') onDodgePassive();
  else if (when === 'chieu') onCastPassive();
  else if (when === 'hop') onUltPassive();
}

describe('dữ liệu 96 trang bị Địa, Thiên, Linh cấp', () => {
  it('đủ 32 món mỗi cấp, mỗi loại vũ khí 2 món, mỗi món mạnh hơn món cấp dưới cùng ô cùng chỉ số chính', () => {
    const sets: [number, Record<string, (typeof GEAR)[string]>][] = [
      [2, GEAR_DIA],
      [3, GEAR_THIEN],
      [4, GEAR_LINH],
    ];
    for (const [cap, map] of sets) {
      const ids = Object.keys(map);
      expect(ids, `cấp ${cap}`).toHaveLength(32);
      expect(ids.filter((b) => GEAR[b].k === 'vuKhi')).toHaveLength(12);
      expect(ids.filter((b) => GEAR[b].k === 'phapBao')).toHaveLength(8);
      for (const w of WEAPONS_ALL) {
        expect(
          ids.filter((b) => GEAR[b].w === w),
          `cấp ${cap} ${w}`,
        ).toHaveLength(2);
      }
      for (const k of Object.keys(GEAR_KIND_NAME)) {
        for (const b of ids.filter((id) => GEAR[id].k === k)) {
          expect(GEAR[b].cap, b).toBe(cap);
          expect(ATLAS[GEAR[b].ic], `thiếu hình ${GEAR[b].ic}`).toBeTruthy();
          for (const duoi of Object.values(GEAR).filter((d) => d.k === k && d.cap === cap - 1 && d.main[0] === GEAR[b].main[0])) {
            expect(GEAR[b].main[1], `${b} phải mạnh hơn cấp dưới`).toBeGreaterThan(duoi.main[1]);
          }
        }
      }
    }
  });
});

describe('công thức capFit vượt cấp và dòng phụ', () => {
  it('capFit vượt cấp đúng công thức docs/63 và không bao giờ yếu hơn đồ đúng cấp', () => {
    for (let realm = 1; realm <= 8; realm++) {
      const me = capForRealm(realm);
      for (let cap = 0; cap < CAP.length; cap++) {
        const fit = capFit(cap * 4 + 3, realm);
        if (cap === me) {
          expect(fit).toBe(1);
        } else if (cap < me) {
          expect(fit).toBeCloseTo(0.5 ** (me - cap), 6);
        } else {
          const expected = Math.min(1, (CAP[me].suc / CAP[cap].suc) * (1 + CAP_OVER * (cap - me)));
          expect(fit).toBeCloseTo(expected, 6);
          expect(CAP[cap].suc * fit, `realm ${realm} cap ${cap}`).toBeGreaterThan(CAP[me].suc);
        }
      }
    }
  });

  it('dòng phụ từ Địa cấp trở lên nhân suc[cấp] / suc[Huyền] so với đồ Huyền cấp', () => {
    open({ wp: ['kiem'] }, 'world', 5);
    const avg = (b: string) => {
      let s = 0;
      const N = 80;
      for (let i = 0; i < N; i++) {
        const m = makeGear(b, 3);
        s += m.af.reduce((a, [, v]) => a + v, 0);
      }
      return s / N;
    };
    const huyen = avg('tinh_lac_kiem');
    const linh = avg('van_tam_kiem');
    expect(linh).toBeGreaterThan(huyen * 1.35);
  });
});

describe('cả 96 nội tại kích được đúng khuôn, có hình và đủ giây nghỉ mới chạy lại', () => {
  const entries = Object.entries(ALL_CAP_PASSIVES);
  expect(entries).toHaveLength(96);

  for (const [id, def] of entries) {
    const b = Object.keys(ALL_CAP_GEAR).find((k) => GEAR[k].p === id)!;
    it(`${def.n} (${def.khuon.k}): kích đúng tác dụng, có nét vẽ và giữ giây nghỉ`, () => {
      const item = macMon(b);
      const k = def.khuon;
      expect(PASSIVES[id].khuon).toEqual(k);
      expect(passivePower(item)).toBeGreaterThanOrEqual(def.v);

      const [e, e2] = quai([32, 0], [64, 16]);
      const p = game.p;
      const thay = new Set<string>();
      const quetVe = () => {
        for (const q of ve()) thay.add(q);
      };

      if (k.k === 'neu') {
        if (k.neu === 'xa') e.x = p.x + 130;
        else if (k.neu === 'gan') e.x = p.x + 24;
        else if (k.neu === 'dayMau') e.hp = e.max;
        else if (k.neu === 'yeuMau') e.hp = e.max * 0.2;
        else if (k.neu === 'minhYeu') p.hp = p.max * 0.25;
        else if (k.neu === 'trum') e.k = 'boss';
        else if (k.neu === 'dot') e.burn = 3;
        const mul = passiveDmg(e);
        expect(mul, id).toBeGreaterThan(1);
        run(0.2, quetVe);
        expect(thay.size, `${id} phải có nét vẽ`).toBeGreaterThan(0);
        return;
      }

      if (k.k === 'khien') {
        p.shieldHp = 0;
        kich(def.when, e);
        expect(p.shieldHp, id).toBeGreaterThan(0);
        run(0.3, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'giam') {
        Object.assign(p, { hp: p.max, invulnT: 0, shieldHp: 0 });
        hurtHero(50);
        const raw = p.max - p.hp;
        kich(def.when, e);
        Object.assign(p, { hp: p.max, invulnT: 0, shieldHp: 0 });
        hurtHero(50);
        const reduced = p.max - p.hp;
        expect(reduced, id).toBeLessThan(raw);
        run(0.3, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'hoi') {
        p.hp = p.max * 0.4;
        const truoc = p.hp;
        kich(def.when, e);
        run(Math.min(1.5, k.l ?? 2), quetVe);
        expect(p.hp, id).toBeGreaterThan(truoc);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'linh') {
        p.mp = 0;
        kich(def.when, e);
        expect(p.mp, id).toBeGreaterThan(0);
        run(0.2, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'tang') {
        expect(passiveDmg(e)).toBe(1);
        kich(def.when, e);
        expect(passiveDmg(e), id).toBeGreaterThan(1);
        run(0.25, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'nhanh') {
        expect(passiveSpeed()).toBe(1);
        kich(def.when, e);
        expect(passiveSpeed(), id).toBeGreaterThan(1);
        run(0.25, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else if (k.k === 'an') {
        expect(passiveDmg(e)).toBe(1);
        kich(def.when, e);
        expect(passiveDmg(e), id).toBeGreaterThan(1);
        run(0.3, quetVe);
        expect(thay.size, id).toBeGreaterThan(0);
      } else {
        // Các khuôn gây sát thương trực tiếp (roi, xich, vung, song, lao, bay, quay, no, hut)
        const dmg = damageDuring(() => {
          kich(def.when, e);
          run(Math.min(2.6, (k.cho ?? 0) + (k.l ?? 1.2) + 0.6), () => {
            p.invulnT = 1;
            e.x = p.x + 32;
            e.y = p.y;
            e2.x = p.x + 64;
            e2.y = p.y + 16;
            quetVe();
          });
        });
        expect(dmg, id).toBeGreaterThan(0);
        expect(thay.size, `${id} phải có nét vẽ`).toBeGreaterThan(0);
      }

      // Kiểm giây nghỉ khi cd lớn hơn thời gian vừa chạy (dọn fx và trạng thái đốt của lượt cũ trước khi thử lại)
      if (def.cd > 3.5 && !['khien', 'giam', 'hoi', 'linh', 'tang', 'nhanh', 'an'].includes(k.k)) {
        game.fx = [];
        e.burn = 0;
        e2.burn = 0;
        const again = damageDuring(() => {
          kich(def.when, e);
          run(0.9);
        });
        expect(again, `${id} đang trong giây nghỉ`).toBe(0);
        game.t += def.cd + 0.1;
        const sau = damageDuring(() => {
          kich(def.when, e);
          run(1.6);
        });
        expect(sau, `${id} hết nghỉ phải chạy lại`).toBeGreaterThan(0);
      }
    });
  }

  it('chưa có mục tiêu thì xich và bay trả false và không tính giây nghỉ', () => {
    macMon('loi_dinh_kich'); // xich, cd 2
    onCrit(undefined as unknown as Foe);
    const [e] = quai([40, 0]);
    const dmg = damageDuring(() => {
      onCrit(e);
      run(0.5);
    });
    expect(dmg).toBeGreaterThan(0);

    macMon('phe_hon_dao'); // bay, ha
    const before = game.fx.length;
    onKillPassive();
    expect(game.fx.length).toBe(before);
  });

  it('khuôn hút không kéo trùm nhưng vẫn gây nổ sát thương lên trùm', () => {
    const b = Object.keys(ALL_CAP_GEAR).find((k) => PASSIVES[GEAR[k].p].khuon?.k === 'hut')!;
    const def = ALL_CAP_PASSIVES[GEAR[b].p];
    macMon(b);
    const boss = spawnFoe('boss', game.p.x + 48, game.p.y);
    boss.hp = boss.max = 1e9;
    boss.born = 0;
    const x0 = boss.x;
    const dmg = damageDuring(() => {
      kich(def.when, boss);
      run(1.2, () => {
        boss.vx = 0;
        boss.vy = 0;
      });
    });
    expect(boss.x).toBeCloseTo(x0, 1);
    expect(dmg).toBeGreaterThan(0);
  });
});

describe('Đa Bảo Các và món trấn quầy', () => {
  it('xem và mua được món Hạ phẩm ở mọi cấp; món trấn quầy giá gấp rưỡi và cấp cao nhất không có món trấn quầy', () => {
    open({ wp: ['kiem'] }, 'world', 3);
    prog.coin = 1e9;
    for (let cap = 0; cap < CAP.length; cap++) {
      const wps = plainStock(true, cap);
      expect(wps.length, `vũ khí cấp ${cap}`).toBeGreaterThanOrEqual(6);
      expect(wps.every((i) => capOf(i.g) === cap && phamOf(i.g) === 0)).toBe(true);
      const target = wps[0];
      const before = prog.coin;
      expect(buyPlain(target.b)).toBe(true);
      expect(before - prog.coin).toBe(muaTrangBi(target));
    }

    // Ở Luyện Khí (cap 0): quầy quý có QUAY.mon món cấp 0 + 1 món trấn quầy cấp 1 Thượng phẩm giá gấp rưỡi
    prog.gear.bag = [];
    prog.quay.left = 0;
    const hang0 = rareStock();
    expect(hang0).toHaveLength(QUAY.mon + 1);
    const tran = hang0.find(isTranQuay)!;
    expect(tran).toBeTruthy();
    expect(capOf(tran.g)).toBe(1);
    expect(phamOf(tran.g)).toBe(2);
    expect(rarePrice(tran)).toBe(Math.round(muaTrangBi(tran) * 1.5));

    const idx = hang0.indexOf(tran);
    const coin0 = prog.coin;
    expect(buyRare(idx)).toBe(true);
    expect(coin0 - prog.coin).toBe(Math.round(muaTrangBi(tran) * 1.5));

    // Lên cấp cao nhất (Đại Thừa = Linh cấp, cap 4): tự đổi hàng và KHÔNG có món trấn quầy
    Object.assign(prog, { realm: 8, stage: 1 });
    expect(gearCapAt(8)).toBe(4);
    const hangMax = rareStock();
    expect(hangMax).toHaveLength(QUAY.mon);
    expect(hangMax.some(isTranQuay)).toBe(false);
    expect(hangMax.every((i) => capOf(i.g) === 4)).toBe(true);
  });
});
