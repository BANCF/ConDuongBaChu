// Bài kiểm luật kỳ trân (T56 đợt 3, docs/85): 12 món đi thành đôi, chỉ có ở Vòng quay, nội tại hai nhịp, đủ đôi thì cộng hưởng.
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { doiKy } from '../../../src/core/ky-tran';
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
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { buyPlain, plainStock, rareStock } from '../../../src/core/quay-quy';
import { refreshHeroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { dropPool, makeGear } from '../../../src/core/trang-bi';
import { refineUp } from '../../../src/core/ren';
import { HINH_NET } from '../../../src/data/hinh-net';
import { CONG_HUONG, GEAR_KY, KY_DOI, PASSIVES_KY, type KyDoi } from '../../../src/data/ky-tran';
import { CAP } from '../../../src/data/pham-cap';
import { SKILLS_CAO } from '../../../src/data/skills-cao';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { VQ_KY } from '../../../src/data/vong-quay';
import type { Foe } from '../../../src/types';
import { damageDuring, open, run, WEAPONS_ALL } from '../san';

const IDS = Object.keys(GEAR_KY);
const mon = (b: string, g = 3): GearItem => ({ b, g: GEAR[b].cap * 4 + g, r: 0, af: [] });

function mang(...ds: string[]) {
  const vk = ds.find((b) => GEAR[b].k == 'vuKhi');
  const realm = CAP[GEAR[ds[0]].cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 1 });
  const w = vk ? GEAR[vk].w! : 'kiem';
  open({ reg: 'tuyet', wp: [w] as typeof build.wp, path: ['linh', 'the'], root: ['kim'], org: 'tien' }, 'world', 7);
  Object.assign(prog, { realm, stage: 1 });
  prog.gear.eq = Object.fromEntries(ds.map((b) => [GEAR[b].k == 'vuKhi' ? 'wp' : 'phapBao', mon(b)]));
  refreshHeroStats(true);
  Object.assign(game.p, { x: 1130, y: 520, aim: 0, crit: 0 });
  game.foes = [];
}
function quai(x: number, y = 0): Foe {
  const e = spawnFoe('coc', game.p.x + x, game.p.y + y);
  e.hp = e.max = 1e9;
  return e;
}
const KICH = {
  bao: (e: Foe) => onCrit(e),
  ha: (e: Foe) => onKillPassive(e),
  biDanh: () => onHurtPassive(),
  luot: () => onDodgePassive(),
  chieu: () => onCastPassive(),
  hop: () => onUltPassive(),
  satThuong: () => {},
};

afterEach(() => setProgress(defaultProgress()));

describe('dữ liệu', () => {
  it('sáu đôi, mỗi đôi một vũ khí và một pháp bảo cùng cấp, đủ sáu loại vũ khí, cùng lên Vòng quay một kỳ', () => {
    expect(IDS).toHaveLength(12);
    expect(
      IDS.map((b) => GEAR[b].w)
        .filter(Boolean)
        .sort(),
    ).toEqual([...WEAPONS_ALL].sort());
    const doi = Object.keys(KY_DOI) as KyDoi[];
    expect(VQ_KY.map((k) => k.ten)).toEqual(doi.map((d) => KY_DOI[d]));
    doi.forEach((d, i) => {
      const [vk, pb] = VQ_KY[i].hiem.map((m) => GEAR[m.id]);
      expect([vk.ky, pb.ky, vk.k, pb.k], d).toEqual([d, d, 'vuKhi', 'phapBao']);
      expect(vk.cap, d).toBe(pb.cap);
      expect(vk.cap, d).toBeGreaterThanOrEqual(2);
    });
  });

  it('món nào cũng có tranh riêng và nội tại hai nhịp; 27 vũ kỹ cấp cao có biểu tượng riêng', () => {
    for (const b of IDS) {
      expect(HINH_NET, b).toContain(GEAR[b].ic);
      expect(ATLAS[GEAR[b].ic], b).toBeTruthy();
      const p = PASSIVES[GEAR[b].p];
      expect(p.phu, b).toBeTruthy();
      expect(p.d, b).toMatch(/\{v\}.*\{w\}/);
    }
    for (const k of Object.keys(SKILLS_CAO)) expect(HINH_NET, k).toContain('k/' + k);
  });
});

describe('chỉ có ở Vòng quay', () => {
  it('không rơi, không bày bán, không mua thẳng được, tinh luyện không ra', () => {
    open({ wp: ['kiem', 'dao'] }, 'world', 3);
    prog.coin = 1e9;
    for (const cap of [2, 3, 4]) {
      expect(dropPool(cap).filter((b) => GEAR[b].ky)).toEqual([]);
      for (const vk of [true, false]) expect(plainStock(vk, cap).filter((i) => GEAR[i.b].ky)).toEqual([]);
    }
    for (const realm of [4, 6, 8]) {
      Object.assign(prog, { realm, stage: 1 });
      prog.quay.left = 0;
      expect(rareStock().filter((i) => GEAR[i.b].ky)).toEqual([]);
    }
    for (const b of IDS) expect(buyPlain(b), b).toBe(false);
    // năm món thường cùng loại không bao giờ luyện ra kỳ trân
    for (let i = 0; i < 40; i++) {
      prog.gear.bag = Array.from({ length: 5 }, () => makeGear('giao_uyen_kiem', 0));
      const ra = refineUp([0, 1, 2, 3, 4]);
      if (ra) expect(GEAR[ra.b].ky).toBeUndefined();
    }
  });
});

describe('nội tại hai nhịp', () => {
  for (const b of IDS) {
    const id = GEAR[b].p as keyof typeof PASSIVES_KY;
    const def = PASSIVES_KY[id];
    it(`${def.n}: nhịp đầu (${def.khuon.k}) và nhịp sau (${def.phu.khuon.k}) đều có tác dụng`, () => {
      const thu = (phu: number) => {
        mang(b);
        const p = game.p;
        const w0 = def.phu.v;
        const e = quai(34);
        const s = { dmg: 0, hp: 0, mp: 0, khien: 0, tang: 0, toc: 0, giam: 0 };
        // tắt nhịp sau bằng cách cho độ lớn gần như bằng không
        PASSIVES[id].phu!.v = w0 * phu;
        try {
          // nội tại đánh ra cần khí hải còn dày mới chạy (T85)
          const mp0 = p.mpMax * 0.6;
          Object.assign(p, { hp: p.max * 0.4, mp: mp0, shieldHp: 0 });
          s.dmg = damageDuring(() => {
            KICH[def.when](e);
            s.khien = p.shieldHp;
            s.mp = p.mp - mp0;
            run(0.5, () => void Object.assign(p, { invulnT: 1 }));
            const daHoi = p.hp - p.max * 0.4;
            s.tang = passiveDmg(e) - 1;
            s.toc = passiveSpeed() - 1;
            Object.assign(p, { hp: p.max, invulnT: 0, shieldHp: 0 });
            hurtHero(p.df + p.max * 0.3);
            s.giam = p.hp / p.max;
            p.hp = p.max * 0.4 + daHoi;
            run(3, () => {
              Object.assign(p, { invulnT: 1 });
              e.x = p.x + 34;
              e.y = p.y;
            });
          });
          s.hp = p.hp / p.max - 0.4;
        } finally {
          PASSIVES[id].phu!.v = w0;
        }
        return s;
      };
      const het = thu(1);
      const DO: Record<string, keyof typeof het> = {
        an: 'tang',
        tang: 'tang',
        hoi: 'hp',
        linh: 'mp',
        khien: 'khien',
        nhanh: 'toc',
        giam: 'giam',
      };
      const [o1, o2] = [def.khuon.k, def.phu.khuon.k].map((k) => DO[k] ?? 'dmg');
      expect(het[o1], 'nhịp đầu').toBeGreaterThan(0);
      expect(het[o2], 'nhịp sau').toBeGreaterThan(thu(1e-6)[o2] * 1.01 + 1e-9);
    });
  }
});

describe('cộng hưởng', () => {
  it('đủ đôi thì sát thương tăng, thiếu một món hay lẫn đôi thì không', () => {
    mang('da_vu_kiem', 'thinh_vu_tan');
    expect(passiveDmg(quai(200))).toBeCloseTo(1 + CONG_HUONG, 6);
    expect(doiKy('da_vu').every((m) => m.co)).toBe(true);
    expect(activePassives().size).toBe(2);
    mang('da_vu_kiem');
    expect(passiveDmg(quai(200))).toBe(1);
    expect(
      doiKy('da_vu')
        .map((m) => m.co)
        .sort(),
    ).toEqual([false, true]);
    mang('da_vu_kiem', 'truong_minh_dang');
    expect(passiveDmg(quai(200))).toBe(1);
  });
});
