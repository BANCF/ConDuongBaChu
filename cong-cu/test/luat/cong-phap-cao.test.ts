// Bài kiểm luật T56 đợt 2b (docs/78): 20 công pháp Địa, Thiên, Linh cấp, 20 thần thông, bìa và thang ART_GRADES.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activeArts, equipArt, powerValue } from '../../../src/core/cong-phap';
import { artShelf, buy } from '../../../src/core/cua-hang';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS, ART_GRADES, type ArtStat } from '../../../src/data/cong-phap';
import { CAO_ARTS } from '../../../src/data/cong-phap-cao';
import { POWERS, type PowerWhen } from '../../../src/data/than-thong';
import { CAO_POWERS } from '../../../src/data/than-thong-cao';
import { gfx, spritePool } from '../../../src/render/view';
import { castSlot } from '../../../src/skills';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import { powerText } from '../../../src/ui/sach-mon';
import { damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(CAO_ARTS);
const RING: [number, number][] = [
  [36, 0],
  [54, 18],
  [54, -18],
  [-36, 8],
];

let netVe = 0;
const anhGia: object = new Proxy(
  {},
  {
    get: (_, k) =>
      k == 'fr' || k == 'tk' ? undefined : k == 'visible' ? true : (...a: unknown[]) => (k == 'setTexture' && netVe++, anhGia),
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

function field(ids: string[] = []) {
  setProgress(defaultProgress());
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], org: 'tien' }, 'world', 7);
  enterZone('bt_nguyen', null);
  game.shots = [];
  game.seals = [];
  dummies(RING);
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

let seen = new Set<unknown>();
const tick = (sec: number) =>
  run(sec, () => {
    for (const o of game.fx) {
      seen.add(o);
      if (o.t >= 0) {
        o.draw?.();
      }
    }
    for (const s of game.shots) {
      seen.add(s);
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
    const e = spawnFoe('da', game.p.x + 32, game.p.y, undefined, [1, 4]);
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
    tick(1.4);
  },
  luot: () => {
    dodgeRoll();
    tick(1.3);
  },
  chieu: () => {
    game.p.mp = game.p.mpMax;
    castSlot(0);
    tick(2.4);
  },
  nhip: () => {
    game.p.hp = game.p.max * 0.4;
    tick(1.8);
  },
};

afterEach(() => setProgress(defaultProgress()));

describe('dữ liệu 20 công pháp Địa, Thiên, Linh cấp', () => {
  it('đủ 20 quyển đúng cấp, đúng vùng, đúng src, không quyển hệ null nào có dòng el', () => {
    expect(IDS).toHaveLength(20);
    expect(Object.keys(CAO_POWERS).sort()).toEqual([...IDS].sort());
    const dia = IDS.filter((id) => capOf(CAO_ARTS[id].g) == 2);
    const thien = IDS.filter((id) => capOf(CAO_ARTS[id].g) == 3);
    const linh = IDS.filter((id) => capOf(CAO_ARTS[id].g) == 4);
    expect(dia).toHaveLength(8);
    expect(thien).toHaveLength(7);
    expect(linh).toHaveLength(5);

    for (const v of ['tuyet', 'truc', 'viem', 'dao']) {
      expect(
        dia.filter((id) => CAO_ARTS[id].vung == v),
        v,
      ).toHaveLength(2);
    }
    for (const id of dia) {
      expect(CAO_ARTS[id].src, id).toMatch(/^Tàng Kinh Các [^,]+$/);
    }
    for (const id of thien) {
      expect(CAO_ARTS[id].vung, id).toBeUndefined();
      expect(CAO_ARTS[id].src, id).toBe('Tàng Kinh Các');
    }
    for (const id of linh) {
      expect(CAO_ARTS[id].vung, id).toBeUndefined();
      expect(CAO_ARTS[id].src, id).toBe('Tàng Kinh Các');
    }

    for (const id of IDS) {
      const a = CAO_ARTS[id];
      expect(ARTS[id], id).toBe(a);
      expect(a.shop, id).toBe(1);
      expect(a.d.length, id).toBeLessThanOrEqual(110);
      expect(a.d.endsWith('.'), id).toBe(true);
      expect(a.d, id).not.toMatch(/[–—]/);
      const keysFx = Object.keys(a.fx) as ArtStat[];
      expect(keysFx.length, id).toBeGreaterThanOrEqual(3);
      expect(keysFx.length, id).toBeLessThanOrEqual(capOf(a.g) >= 3 ? 4 : 3);
      if (a.el === null) {
        expect(a.fx.el, `${id} hệ null không có el`).toBeUndefined();
      }
      for (const val of Object.values(a.fx)) {
        expect(Math.round(val * 200), `${id} làm tròn 0,005`).toBeCloseTo(val * 200, 6);
      }
    }
  });

  it('không quyển nào trong 20 quyển hơn quyển khác ở mọi dòng chỉ số', () => {
    for (const a of IDS) {
      for (const b of IDS) {
        if (a == b) {
          continue;
        }
        const A = CAO_ARTS[a];
        const B = CAO_ARTS[b];
        const stats = new Set([...Object.keys(A.fx), ...Object.keys(B.fx)]) as Set<ArtStat>;
        let aHonMoiDong = true;
        for (const s of stats) {
          const va = s == 'el' ? (A.el == B.el ? (A.fx.el ?? 0) : A.fx.el ? 0 : 0) : (A.fx[s] ?? 0);
          const vb = s == 'el' ? (B.fx.el ?? 0) : (B.fx[s] ?? 0);
          if (s == 'el' && A.el !== B.el && B.fx.el) {
            aHonMoiDong = false;
            break;
          }
          if (va < vb) {
            aHonMoiDong = false;
            break;
          }
        }
        expect(aHonMoiDong, `${a} không được hơn ${b} ở mọi dòng`).toBe(false);
      }
    }
  });

  it('ART_GRADES đủ 20 bậc 0..19, tu vi tăng chặt và tầng tăng theo tiểu phẩm trong mỗi cấp', () => {
    expect(ART_GRADES).toHaveLength(20);
    for (let g = 1; g < ART_GRADES.length; g++) {
      expect(ART_GRADES[g].need, `need bậc ${g}`).toBeGreaterThan(ART_GRADES[g - 1].need);
      if (capOf(g) == capOf(g - 1)) {
        expect(ART_GRADES[g].max, `max bậc ${g}`).toBeGreaterThanOrEqual(ART_GRADES[g - 1].max);
      }
    }
    expect(ART_GRADES[7]).toMatchObject({ n: 'Huyền cấp cực phẩm', max: 9, need: 940 });
    expect(ART_GRADES[8]).toMatchObject({ n: 'Địa cấp hạ phẩm', max: 6, need: 1300 });
    expect(ART_GRADES[12]).toMatchObject({ n: 'Thiên cấp hạ phẩm', max: 7, need: 3300 });
    expect(ART_GRADES[16]).toMatchObject({ n: 'Linh cấp hạ phẩm', max: 8, need: 8000 });
    expect(ART_GRADES[19]).toMatchObject({ n: 'Linh cấp cực phẩm', max: 9, need: 15000 });
  });

  it('Nhất Niệm Khai Thiên mạnh nhất và cd 12; {v} thay đúng số cho cả 20 quyển', () => {
    expect(POWERS.khai_thien.cd).toBe(12);
    for (const id of IDS) {
      if (id != 'khai_thien') {
        expect(POWERS.khai_thien.v, id).toBeGreaterThan(POWERS[id].v);
      }
      field([id]);
      const txt = powerText(id);
      expect(txt, id).not.toContain('{v}');
      const pct = Math.round(powerValue(id, 'chu') * 1000) / 10;
      const expected = `${pct}`.replace('.', ',') + '%';
      expect(txt, id).toContain(expected);
    }
  });
});

describe('20 thần thông Địa, Thiên, Linh cấp chạy đúng luật và có hình', () => {
  for (const id of IDS) {
    it(`${CAO_ARTS[id].n}: vận vào thì ${CAO_POWERS[id].n} chạy đúng lúc, có hình cả khi không WebGL2, không để ấn`, () => {
      field([id]);
      expect(activeArts().map(([k]) => k)).toEqual([id]);
      rest();
      seen = new Set();
      netVe = 0;
      DO[POWERS[id].when]();
      const drawn = seen.size;
      const veCo = netVe;
      expect(powerState().fired[id] ?? 0, 'số lần chạy').toBeGreaterThan(0);
      expect(veCo, 'vẽ được bằng gfx khi không WebGL2').toBeGreaterThan(0);

      // so với lúc không vận công pháp
      field([]);
      rest();
      seen = new Set();
      DO[POWERS[id].when]();
      expect(drawn).toBeGreaterThan(seen.size);
    });
  }

  it('mỗi thần thông gây sát thương đúng mô tả, không để lại ấn, không kích phản ứng', () => {
    for (const id of IDS) {
      field([id]);
      rest();
      const when = POWERS[id].when;
      const e = game.foes[0];
      game.seals = [];
      for (const f of game.foes) {
        f.mark = null;
      }
      const d = damageDuring(() => {
        for (let i = 0; i < (POWERS[id].every ?? 1); i++) {
          firePowers(when, { e, x: e.x, y: e.y, a: 0 });
        }
        run(2.5);
      });
      expect(d, id).toBeGreaterThan(10);
      expect(game.seals.length, `${id} không để ấn`).toBe(0);
      for (const f of game.foes) {
        expect(f.mark, `${id} không gắn ấn hệ lên quái`).toBeNull();
      }
    }
  });

  it('thần thông khiên và hồi sinh lực tạo đúng khiên hoặc hồi máu', () => {
    for (const id of ['dia_mach_c', 'loi_the', 'kien_moc']) {
      field([id]);
      rest();
      game.p.shieldHp = 0;
      firePowers('biDanh', { e: game.foes[0], x: game.foes[0].x, y: game.foes[0].y, a: 0 });
      expect(game.p.shieldHp, `${id} tạo khiên`).toBeGreaterThan(0);
    }
    for (const [id, when] of [
      ['huyet_lien', 'ha'],
      ['kien_moc', 'biDanh'],
    ] as const) {
      field([id]);
      rest();
      game.p.hp = game.p.max * 0.4;
      const truoc = game.p.hp;
      firePowers(when, { e: game.foes[0], x: game.foes[0].x, y: game.foes[0].y, a: 0 });
      run(1.6);
      expect(game.p.hp, `${id} hồi sinh lực`).toBeGreaterThan(truoc);
    }
  });

  it('Tàng Kinh Các bán đúng cảnh giới và đúng đại lục cho 20 quyển mới', () => {
    field();
    prog.coin = 1e12;
    [prog.realm, prog.stage] = [3, 2]; // Địa cấp Hạ phẩm cần Kim Đan Hậu kỳ (T85), còn thiếu một kỳ
    expect(artShelf().find((i) => i.id == 'ngoc_lo')?.cao).toBe(1);
    expect(buy(artShelf().find((i) => i.id == 'ngoc_lo')!)).toBe(false);

    prog.stage = 3; // đủ tu vi thì mua được Địa cấp của đại lục đang đứng (Băng Thiên)
    expect(buy(artShelf().find((i) => i.id == 'ngoc_lo')!)).toBe(true);
    expect(artShelf().find((i) => i.id == 'xich_sa')?.xa).toBe('viem');
    expect(buy(artShelf().find((i) => i.id == 'xich_sa')!)).toBe(false);
    expect(buy(artShelf().find((i) => i.id == 'huyet_lien')!)).toBe(false);

    [prog.realm, prog.stage] = [6, 1]; // Luyện Hư mua được Thiên cấp, chưa mua được Linh cấp
    expect(buy(artShelf().find((i) => i.id == 'huyet_lien')!)).toBe(true);
    expect(buy(artShelf().find((i) => i.id == 'khai_thien')!)).toBe(false);

    prog.realm = 8; // Độ Kiếp mua được Linh cấp Cực phẩm
    expect(buy(artShelf().find((i) => i.id == 'khai_thien')!)).toBe(true);
  });
});
