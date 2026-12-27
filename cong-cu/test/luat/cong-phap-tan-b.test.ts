// Bài kiểm luật cho 16 công pháp mới đợt 2 (T91, docs/97): chỉ tiêu cấp, hệ, chỗ lấy, lúc chạy, điều kiện kích và thưởng chơi khéo.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activeArts, equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS, type ArtStat } from '../../../src/data/cong-phap';
import { TAN_ARTS_B } from '../../../src/data/cong-phap-tan-b';
import { QUAI } from '../../../src/data/quai';
import { SKILLS } from '../../../src/data/skills';
import { POWERS, type PowerWhen } from '../../../src/data/than-thong';
import { TAN_POWERS_B } from '../../../src/data/than-thong-tan-b';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { gfx, spritePool } from '../../../src/render/view';
import { castSlot } from '../../../src/skills';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import { ELEMENTS_ALL, damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(TAN_ARTS_B);
const RING: [number, number][] = [
  [36, 0],
  [46, 16],
  [46, -16],
  [-36, 6],
];
const ALL_WHEN: PowerWhen[] = ['danh', 'ket', 'bao', 'ha', 'biDanh', 'luot', 'chieu', 'nhip'];

let netVe = 0;
const anhGia: object = new Proxy(
  {},
  {
    get: (_, k) => (k == 'fr' || k == 'tk' ? undefined : k == 'visible' ? true : () => (k == 'setTexture' && netVe++, anhGia)),
    set: () => true,
  },
);
const beCu = Object.getPrototypeOf(spritePool);
beforeAll(() => {
  Object.setPrototypeOf(
    spritePool,
    new Proxy(Array.prototype, { get: (t, k) => (/^\d+$/.test(String(k)) ? anhGia : Reflect.get(t, k)) }),
  );
  for (const k of ['line', 'ring', 'ell', 'glow', 'light'] as const) {
    vi.spyOn(gfx, k).mockImplementation(() => void netVe++);
  }
});
afterAll(() => {
  Object.setPrototypeOf(spritePool, beCu);
  vi.restoreAllMocks();
});

function field(ids: string[] = [], pts: [number, number][] = RING) {
  setProgress(defaultProgress());
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], org: 'tien' }, 'world', 13);
  enterZone('bt_nguyen', null);
  game.shots = [];
  game.seals = [];
  dummies(pts);
  prog.realm = 8;
  prog.stage = 1;
  refreshHeroStats(true);
  for (const id of ids) {
    prog.arts.known[id] = { t: 1, x: 0 };
  }
  ids.forEach((id, i) => equipArt(id, i ? ((i - 1) as 0 | 1) : 'chu'));
}

function rest() {
  run(0.1);
  Object.assign(powerState(), { ready: {}, fired: {}, n: {} });
}

const tick = (sec: number) =>
  run(sec, () => {
    for (const o of game.fx) {
      if (o.t >= 0) {
        o.draw?.();
      }
    }
  });

const DO: Record<PowerWhen, () => void> = {
  danh: () => {
    keys.KeyJ = 1;
    tick(6.5);
    release();
  },
  ket: () => {
    keys.KeyJ = 1;
    tick(3.5);
    release();
  },
  bao: () => {
    game.p.crit = 1;
    keys.KeyJ = 1;
    tick(0.6);
    release();
    tick(1.2);
  },
  ha: () => {
    const e = spawnFoe('da', game.p.x + 30, game.p.y, undefined, [1, 4]);
    e.born = 0;
    e.hp = 1;
    keys.KeyJ = 1;
    tick(1);
    release();
    tick(1.4);
  },
  biDanh: () => {
    game.p.invulnT = 0;
    hurtHero(40);
    tick(1.3);
  },
  luot: () => {
    dodgeRoll();
    tick(1.2);
  },
  chieu: () => {
    game.p.mp = game.p.mpMax;
    castSlot(0);
    tick(2);
  },
  nhip: () => {
    game.p.hp = game.p.max * 0.4;
    tick(1.6);
  },
};

const THIEU_DIEU_KIEN: Record<string, () => void> = {
  canh_sat_kinh: () => dummies([[120, 0]]),
  thanh_truc_dien: () => dummies([[40, 0]]),
  luu_ly_hai_quyet: () => dummies([[140, 0]]),
  sa_diem_phan_kinh: () => {
    game.p.moving = true;
  },
  hau_tho_tru_dien: () => {
    dummies([[140, 0]]);
    game.p.moving = true;
  },
  bang_tam_kinh: () => {
    game.p.moving = true;
  },
  tinh_loi_dien: () => dummies([[150, 0]]),
  truy_van_phong_kinh: () => {
    dummies([[-150, 0]]);
    game.neLan = -99;
  },
  thien_moc_sinh_dien: () => dummies([[40, 0]]),
  tram_nhac_tho_kinh: () => dummies([[40, 0]]),
  kim_o_huy_dien: () => dummies([[40, 0]]),
  bach_de_kim_kinh: () => {
    game.p.moving = true;
  },
  han_tuy_nguyet_dien: () => {
    dummies([[140, 0]]);
    game.p.moving = true;
  },
  thuong_hai_thuy_kinh: () => {
    game.p.moving = true;
  },
  thanh_tieu_loi_dien: () => dummies([[40, 0]]),
  vo_nhai_phong_kinh: () => {
    dummies([[-150, 0]]);
    game.neLan = -99;
  },
};

afterEach(() => setProgress(defaultProgress()));

describe('chỉ tiêu và dữ liệu 16 công pháp mới đợt 2 (T91)', () => {
  it('đủ 16 quyển đúng bậc g (Địa 4, Thiên 6, Linh 6), đúng 2 quyển mỗi hệ, nửa bán nửa rơi trùm', () => {
    expect(IDS).toHaveLength(16);
    expect(Object.keys(TAN_POWERS_B).sort()).toEqual([...IDS].sort());

    const dia = IDS.filter((id) => capOf(TAN_ARTS_B[id].g) == 2);
    const thien = IDS.filter((id) => capOf(TAN_ARTS_B[id].g) == 3);
    const linh = IDS.filter((id) => capOf(TAN_ARTS_B[id].g) == 4);

    expect(dia.map((id) => TAN_ARTS_B[id].g).sort((a, b) => a - b)).toEqual([8, 9, 10, 11]);
    expect(thien.map((id) => TAN_ARTS_B[id].g).sort((a, b) => a - b)).toEqual([12, 12, 13, 13, 15, 15]);
    expect(linh.map((id) => TAN_ARTS_B[id].g).sort((a, b) => a - b)).toEqual([16, 17, 17, 18, 19, 19]);

    for (const el of ELEMENTS_ALL) {
      expect(
        IDS.filter((id) => TAN_ARTS_B[id].el == el),
        `hệ ${el}`,
      ).toHaveLength(2);
    }

    expect(IDS.filter((id) => TAN_ARTS_B[id].shop == 1)).toHaveLength(8);
    expect(IDS.filter((id) => !!TAN_ARTS_B[id].boss)).toHaveLength(8);
  });

  it('không trùng mã, tên, boss với dữ liệu cũ; câu chữ và cd đúng luật', () => {
    const oldArtIds = new Set(Object.keys(ARTS).filter((id) => !(id in TAN_ARTS_B)));
    const oldBosses = new Set(
      Object.entries(ARTS)
        .filter(([id]) => !(id in TAN_ARTS_B))
        .map(([, a]) => a.boss)
        .filter(Boolean),
    );
    const otherNames = new Set([
      ...Object.entries(ARTS)
        .filter(([id]) => !(id in TAN_ARTS_B))
        .map(([, a]) => a.n),
      ...Object.entries(POWERS)
        .filter(([id]) => !(id in TAN_POWERS_B))
        .map(([, p]) => p.n),
      ...Object.values(SKILLS).map((s) => s.n),
      ...Object.values(GEAR).map((g) => g.n),
      ...Object.values(PASSIVES).map((p) => p.n),
    ]);
    const names = new Set<string>();
    const bosses = new Set<string>();
    const dem: Record<PowerWhen, number> = { danh: 0, ket: 0, bao: 0, ha: 0, biDanh: 0, luot: 0, chieu: 0, nhip: 0 };

    for (const id of IDS) {
      const a = TAN_ARTS_B[id];
      const p = TAN_POWERS_B[id];
      expect(oldArtIds.has(id), id).toBe(false);
      expect(otherNames.has(a.n), a.n).toBe(false);
      expect(otherNames.has(p.n), p.n).toBe(false);
      expect(names.has(a.n), a.n).toBe(false);
      expect(names.has(p.n), p.n).toBe(false);
      names.add(a.n);
      names.add(p.n);
      expect(a.src, id).not.toMatch(/Luyện Khí|Trúc Cơ|Kim Đan|Nguyên Anh|Luyện Hư|Hợp Thể|Độ Kiếp|cần /i);
      expect(a.d.length, id).toBeLessThanOrEqual(110);
      expect(a.d.endsWith('.'), id).toBe(true);
      expect(a.d, id).not.toMatch(/[—–]/);
      expect(p.d.length, id).toBeLessThanOrEqual(120);
      expect(p.d, id).toMatch(/\{v\}.*\.$/);
      expect(p.d, id).not.toMatch(/[—–]/);
      for (const k of Object.keys(a.fx) as ArtStat[]) {
        expect(a.fx[k], `${id}.${k}`).toBeGreaterThan(0);
      }
      if (a.boss) {
        expect(QUAI[a.boss], `${id} boss ${a.boss}`).toBeTruthy();
        expect(QUAI[a.boss].elite, `${id} boss ${a.boss}`).toBe(true);
        expect(oldBosses.has(a.boss), `trùng boss cũ ${a.boss}`).toBe(false);
        expect(bosses.has(a.boss), `trùng boss mới ${a.boss}`).toBe(false);
        bosses.add(a.boss);
      }
      dem[p.when]++;
      const cap = capOf(a.g);
      if (cap == 2) expect(p.cd, id).toBeGreaterThanOrEqual(6);
      if (cap == 3) expect(p.cd, id).toBeGreaterThanOrEqual(8);
      if (cap == 4) expect(p.cd, id).toBeGreaterThanOrEqual(10);
      if (p.when == 'danh') expect(p.every, id).toBeGreaterThanOrEqual(5);
    }
    for (const w of ALL_WHEN) {
      expect(dem[w], `lúc chạy ${w}`).toBe(2);
    }
  });
});

describe('16 thần thông mới chạy đúng điều kiện, vẽ hình, gây sát thương và thưởng chơi khéo', () => {
  for (const id of IDS) {
    it(`${TAN_ARTS_B[id].n}: đủ điều kiện chạy có hình, thiếu điều kiện không chạy`, () => {
      field([id]);
      expect(activeArts().map(([k]) => k)).toEqual([id]);
      rest();
      netVe = 0;
      DO[TAN_POWERS_B[id].when]();
      expect(powerState().fired[id] ?? 0, 'đủ điều kiện phải chạy').toBeGreaterThan(0);
      expect(netVe, 'có vẽ').toBeGreaterThan(0);

      field([id]);
      rest();
      THIEU_DIEU_KIEN[id]();
      const when = TAN_POWERS_B[id].when;
      const e = game.foes[0];
      for (let i = 0; i < (TAN_POWERS_B[id].every ?? 1); i++) {
        firePowers(when, { e, x: game.p.x, y: game.p.y, a: 0 });
      }
      expect(powerState().fired[id] ?? 0, 'thiếu điều kiện không được chạy').toBe(0);
    });
  }

  it('mọi thần thông gây sát thương, không để khí ấn hay ấn hệ', () => {
    for (const id of IDS) {
      field([id]);
      rest();
      const when = TAN_POWERS_B[id].when;
      const e = when == 'ha' ? undefined : game.foes[0];
      game.seals = [];
      for (const f of game.foes) f.mark = null;
      const d = damageDuring(() => {
        for (let i = 0; i < (TAN_POWERS_B[id].every ?? 1); i++) {
          firePowers(when, e ? { e, x: e.x, y: e.y, a: 0 } : { x: 376, y: 330, a: 0 });
        }
        run(2);
      });
      expect(d, id).toBeGreaterThan(10);
      expect(game.seals.length, id).toBe(0);
      for (const f of game.foes) expect(f.mark, id).toBeNull();
    }
  });

  it('thưởng chơi khéo: Sa Diễm Phần Thân Kinh thưởng quái cháy lúc ra chiêu, Vô Nhai Ngự Phong Kinh thưởng né sát đòn', () => {
    field(['sa_diem_phan_kinh']);
    rest();
    const d0 = damageDuring(() => {
      for (let i = 0; i < 6; i++) firePowers('danh', { a: 0 });
      run(1.5);
    });
    field(['sa_diem_phan_kinh']);
    rest();
    for (const f of game.foes) f.burn = 4;
    const d1 = damageDuring(() => {
      for (let i = 0; i < 6; i++) firePowers('danh', { a: 0 });
      run(1.5);
    });
    expect(d1).toBeGreaterThan(d0 * 1.18);

    field(['vo_nhai_phong_kinh']);
    rest();
    game.neLan = -99;
    const n0 = damageDuring(() => {
      firePowers('luot', { x: game.p.x, y: game.p.y, a: 0 });
      run(1.5);
    });
    field(['vo_nhai_phong_kinh']);
    rest();
    game.neLan = game.t;
    const n1 = damageDuring(() => {
      firePowers('luot', { x: game.p.x, y: game.p.y, a: 0 });
      run(1.5);
    });
    expect(n1).toBeGreaterThan(n0 * 1.25);
  });
});
