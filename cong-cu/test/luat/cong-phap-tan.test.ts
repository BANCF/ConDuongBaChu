// Bài kiểm luật T86 đợt 1 (docs/93): 24 công pháp mới, chỉ tiêu từng cấp và hệ, phân bố lúc chạy, điều kiện kích và boss có thật.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activeArts, equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { ARTS, type ArtStat } from '../../../src/data/cong-phap';
import { TAN_ARTS } from '../../../src/data/cong-phap-tan';
import { QUAI } from '../../../src/data/quai';
import { SKILLS } from '../../../src/data/skills';
import { POWERS, type PowerWhen } from '../../../src/data/than-thong';
import { TAN_POWERS } from '../../../src/data/than-thong-tan';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { gfx, spritePool } from '../../../src/render/view';
import { castSlot } from '../../../src/skills';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import { damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(TAN_ARTS);
const RING: [number, number][] = [
  [34, 0],
  [44, 14],
  [44, -14],
  [-34, 6],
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
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], org: 'tien' }, 'world', 11);
  enterZone('bt_nguyen', null);
  game.shots = [];
  game.seals = [];
  dummies(pts);
  // Độ Kiếp, khí hải đầy: đủ tu vi cho mọi bậc và đủ khí cho thần thông tự vận (T85)
  prog.realm = 8;
  prog.stage = 1;
  for (const id of ids) {
    prog.arts.known[id] = { t: 1, x: 0 };
  }
  ids.forEach((id, i) => equipArt(id, i ? ((i - 1) as 0 | 1) : 'chu'));
  game.p.mpMax = 50000;
  game.p.mp = 50000;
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

/** Dựng trạng thái thiếu điều kiện cho từng công pháp mới để xác nhận thần thông không tự nổ */
const THIEU_DIEU_KIEN: Record<string, () => void> = {
  thach_co_quyet: () => {
    game.p.moving = true;
  },
  chan_loi_quyet: () => {
    dummies([[40, 0]]);
  },
  khong_minh_quyet: () => {
    game.p.moving = true;
  },
  co_dang_kinh: () => {
    dummies([[40, 0]]);
  },
  sa_loi_chan_giai: () => {
    dummies([[140, 0]]);
  },
  hoang_tho_dien: () => {
    dummies([[40, 0]]);
  },
  xich_linh_quyet: () => {
    game.p.moving = true;
  },
  thai_vi_chuyen_kinh: () => {
    dummies([[160, 0]]);
    game.neLan = -99;
  },
  ngan_ba_hai_kinh: () => {
    dummies([[140, 0]]);
  },
  thanh_phong_buoc: () => {
    dummies([[-140, 0]]);
    game.neLan = -99;
  },
  tu_cuc_bang_dien: () => {
    dummies([[40, 0]]);
  },
  doan_kim_luc: () => {
    dummies([[120, 0]]);
  },
  xuan_lam_linh_kinh: () => {
    game.p.moving = true;
  },
  uy_hai_dao_kinh: () => {
    dummies([[40, 0]]);
  },
  cuu_nhac_tram_dien: () => {
    dummies([[120, 0]]);
  },
  tinh_hoa_luyen_kinh: () => {
    dummies([[40, 0]]);
  },
  bach_kiem_than_giai: () => {
    dummies([[130, 0]]);
  },
  han_quy_ngung_dien: () => {
    dummies([[140, 0]]);
    game.p.moving = true;
  },
  tieu_loi_soc_kinh: () => {
    dummies([[40, 0]]);
  },
  hao_kim_phap_kinh: () => {
    dummies([[40, 0]]);
  },
  chu_diem_liet_kinh: () => {
    game.p.moving = true;
  },
  van_loi_uyen_dien: () => {
    dummies([[40, 0]]);
  },
  tinh_suong_nguyet_dien: () => {
    game.p.moving = true;
  },
  vo_hinh_phong_kinh: () => {
    dummies([[-150, 0]]);
    game.neLan = -99;
  },
};

afterEach(() => setProgress(defaultProgress()));

describe('chỉ tiêu và dữ liệu 24 công pháp mới (T86)', () => {
  it('đủ 24 quyển đúng bậc g, hệ, chỗ lấy cho Hoàng, Địa, Thiên, Linh cấp', () => {
    expect(IDS).toHaveLength(24);
    expect(Object.keys(TAN_POWERS).sort()).toEqual([...IDS].sort());

    const hoang = IDS.filter((id) => capOf(TAN_ARTS[id].g) == 0);
    const dia = IDS.filter((id) => capOf(TAN_ARTS[id].g) == 2);
    const thien = IDS.filter((id) => capOf(TAN_ARTS[id].g) == 3);
    const linh = IDS.filter((id) => capOf(TAN_ARTS[id].g) == 4);

    expect(hoang.map((id) => TAN_ARTS[id].g).sort((a, b) => a - b)).toEqual([2, 3]);
    expect(hoang.map((id) => TAN_ARTS[id].el).sort()).toEqual(['loi', 'tho']);
    for (const id of hoang) {
      expect(TAN_ARTS[id].shop, id).toBeUndefined();
      expect(TAN_ARTS[id].boss, id).toBeUndefined();
      expect(TAN_ARTS[id].chest, id).toBeUndefined();
      expect(TAN_ARTS[id].mon, id).toBeUndefined();
    }

    expect(dia.map((id) => TAN_ARTS[id].g).sort((a, b) => a - b)).toEqual([8, 8, 8, 9, 9, 9, 10, 10, 11, 11]);
    expect(dia.map((id) => TAN_ARTS[id].el ?? 'null').sort()).toEqual([
      'bang',
      'hoa',
      'kim',
      'loi',
      'moc',
      'null',
      'null',
      'phong',
      'tho',
      'thuy',
    ]);
    const diaShop = dia.filter((id) => TAN_ARTS[id].shop == 1);
    const diaBoss = dia.filter((id) => !!TAN_ARTS[id].boss);
    expect(diaShop).toHaveLength(4);
    expect(diaBoss).toHaveLength(6);
    expect(diaShop.map((id) => TAN_ARTS[id].vung).sort()).toEqual(['dao', 'truc', 'tuyet', 'viem']);

    expect(thien.map((id) => TAN_ARTS[id].g).sort((a, b) => a - b)).toEqual([12, 12, 13, 13, 14, 14, 15]);
    const thienEls = thien.map((id) => TAN_ARTS[id].el);
    expect(thienEls).toEqual(expect.arrayContaining(['moc', 'thuy', 'tho']));
    expect(new Set(thienEls).size).toBe(7);
    expect(thien.filter((id) => TAN_ARTS[id].shop == 1)).toHaveLength(4);
    expect(thien.filter((id) => !!TAN_ARTS[id].boss)).toHaveLength(3);

    expect(linh.map((id) => TAN_ARTS[id].g).sort((a, b) => a - b)).toEqual([16, 16, 17, 18, 19]);
    expect(linh.map((id) => TAN_ARTS[id].el).sort()).toEqual(['bang', 'hoa', 'kim', 'loi', 'phong']);
    expect(linh.filter((id) => TAN_ARTS[id].shop == 1)).toHaveLength(2);
    expect(linh.filter((id) => !!TAN_ARTS[id].boss)).toHaveLength(3);
  });

  it('không trùng mã hay tên; không ghi cảnh giới vào src; boss trỏ đúng quái thật', () => {
    const oldArtIds = new Set(Object.keys(ARTS).filter((id) => !(id in TAN_ARTS)));
    const skillIds = new Set(Object.keys(SKILLS));
    const gearIds = new Set(Object.keys(GEAR));
    const otherNames = new Set([
      ...Object.entries(ARTS)
        .filter(([id]) => !(id in TAN_ARTS))
        .map(([, a]) => a.n),
      ...Object.entries(POWERS)
        .filter(([id]) => !(id in TAN_POWERS))
        .map(([, p]) => p.n),
      ...Object.values(SKILLS).map((s) => s.n),
      ...Object.values(GEAR).map((g) => g.n),
      ...Object.values(PASSIVES).map((p) => p.n),
    ]);
    const tanNames = new Set<string>();
    const bosses = new Set<string>();

    for (const id of IDS) {
      const a = TAN_ARTS[id];
      const p = TAN_POWERS[id];
      expect(id, id).toMatch(/^[a-z0-9_]+$/);
      expect(oldArtIds.has(id), `${id} trùng ARTS cũ`).toBe(false);
      expect(skillIds.has(id), `${id} trùng SKILLS`).toBe(false);
      expect(gearIds.has(id), `${id} trùng GEAR`).toBe(false);
      expect(otherNames.has(a.n), `${a.n} trùng tên sẵn có`).toBe(false);
      expect(otherNames.has(p.n), `${p.n} trùng tên sẵn có`).toBe(false);
      expect(tanNames.has(a.n), `${a.n} trùng tên mới`).toBe(false);
      expect(tanNames.has(p.n), `${p.n} trùng tên mới`).toBe(false);
      tanNames.add(a.n);
      tanNames.add(p.n);
      expect(a.src, id).not.toMatch(/Luyện Khí|Trúc Cơ|Kim Đan|Nguyên Anh|Luyện Hư|Hợp Thể|Độ Kiếp|cần /i);
      expect(a.d.length, id).toBeLessThanOrEqual(110);
      expect(a.d.endsWith('.'), id).toBe(true);
      expect(a.d, id).not.toMatch(/[–—]/);
      expect(p.d.length, id).toBeLessThanOrEqual(120);
      expect(p.d, id).toMatch(/\{v\}.*\.$/);
      expect(p.d, id).not.toMatch(/[–—]/);
      if (a.el === null) {
        expect(a.fx.el, `${id} không hệ không có dòng el`).toBeUndefined();
      }
      for (const k of Object.keys(a.fx) as ArtStat[]) {
        expect(a.fx[k], `${id}.${k}`).toBeGreaterThan(0);
      }
      if (a.boss) {
        expect(QUAI[a.boss], `${id} boss ${a.boss}`).toBeTruthy();
        expect(QUAI[a.boss].elite, `${id} boss ${a.boss} phải là tinh anh/trùm`).toBe(true);
        expect(bosses.has(a.boss), `trùng boss ${a.boss}`).toBe(false);
        bosses.add(a.boss);
      }
    }
  });

  it('cd, every đạt tối thiểu và phân bố lúc chạy cân bằng (2..5 quyển mỗi loại, nhip <= 3)', () => {
    const dem: Record<PowerWhen, number> = { danh: 0, ket: 0, bao: 0, ha: 0, biDanh: 0, luot: 0, chieu: 0, nhip: 0 };
    for (const id of IDS) {
      const g = TAN_ARTS[id].g;
      const p = TAN_POWERS[id];
      dem[p.when]++;
      if (p.when == 'danh') {
        expect(p.every, id).toBeGreaterThanOrEqual(5);
      }
      const cap = capOf(g);
      if (cap == 2) expect(p.cd, id).toBeGreaterThanOrEqual(6);
      if (cap == 3) expect(p.cd, id).toBeGreaterThanOrEqual(8);
      if (cap == 4) expect(p.cd, id).toBeGreaterThanOrEqual(10);
    }
    for (const w of ALL_WHEN) {
      expect(dem[w], `lúc chạy ${w}`).toBeGreaterThanOrEqual(2);
      expect(dem[w], `lúc chạy ${w}`).toBeLessThanOrEqual(5);
    }
    expect(dem.nhip).toBeLessThanOrEqual(3);
  });
});

describe('24 thần thông mới chạy đúng lúc, đúng điều kiện và không tự nổ khi thiếu điều kiện', () => {
  for (const id of IDS) {
    it(`${TAN_ARTS[id].n}: đủ điều kiện thì chạy có hình và sát thương, thiếu điều kiện thì không chạy`, () => {
      field([id]);
      expect(activeArts().map(([k]) => k)).toEqual([id]);
      rest();
      seen = new Set();
      netVe = 0;
      DO[TAN_POWERS[id].when]();
      expect(powerState().fired[id] ?? 0, 'đủ điều kiện phải chạy').toBeGreaterThan(0);
      expect(netVe, 'có vẽ bằng gfx').toBeGreaterThan(0);

      // thiếu điều kiện: gọi thẳng firePowers cũng phải từ chối
      field([id]);
      rest();
      THIEU_DIEU_KIEN[id]();
      const when = TAN_POWERS[id].when;
      const e = game.foes[0];
      for (let i = 0; i < (TAN_POWERS[id].every ?? 1); i++) {
        firePowers(when, { e, x: game.p.x, y: game.p.y, a: 0 });
      }
      expect(powerState().fired[id] ?? 0, 'thiếu điều kiện không được chạy').toBe(0);
    });
  }

  it('mọi thần thông gây sát thương, không để lại khí ấn hay ấn hệ', () => {
    for (const id of IDS) {
      field([id]);
      rest();
      const when = TAN_POWERS[id].when;
      const e = when == 'ha' ? undefined : game.foes[0];
      game.seals = [];
      for (const f of game.foes) {
        f.mark = null;
      }
      const d = damageDuring(() => {
        for (let i = 0; i < (TAN_POWERS[id].every ?? 1); i++) {
          firePowers(when, e ? { e, x: e.x, y: e.y, a: 0 } : { x: 374, y: 330, a: 0 });
        }
        run(2);
      });
      expect(d, id).toBeGreaterThan(10);
      expect(game.seals.length, `${id} không để khí ấn`).toBe(0);
      for (const f of game.foes) {
        expect(f.mark, `${id} không gắn ấn hệ`).toBeNull();
      }
    }
  });

  it('thưởng chơi khéo tăng sát thương khi đạt điều kiện nâng cao (né sát đòn, quái cháy, nối chiêu)', () => {
    // lướt né sát đòn tăng lực Thái Vi Chuyển Khí Kinh
    field(['thai_vi_chuyen_kinh']);
    rest();
    game.neLan = -99;
    const thuong = damageDuring(() => {
      firePowers('luot', { x: game.p.x, y: game.p.y, a: 0 });
      run(1.5);
    });
    field(['thai_vi_chuyen_kinh']);
    rest();
    game.neLan = game.t;
    const kheo = damageDuring(() => {
      firePowers('luot', { x: game.p.x, y: game.p.y, a: 0 });
      run(1.5);
    });
    expect(kheo).toBeGreaterThan(thuong * 1.25);

    // quái đang cháy nhận thêm sát thương từ Xích Linh Phần Ảnh Quyết; tắt bạo kích để không lẫn may rủi
    field(['xich_linh_quyet']);
    rest();
    game.p.crit = 0;
    const d0 = damageDuring(() => {
      for (let i = 0; i < 6; i++) firePowers('danh', { a: 0 });
      run(1.5);
    });
    field(['xich_linh_quyet']);
    rest();
    game.p.crit = 0;
    for (const f of game.foes) f.burn = 4;
    const d1 = damageDuring(() => {
      for (let i = 0; i < 6; i++) firePowers('danh', { a: 0 });
      run(1.5);
    });
    expect(d1).toBeGreaterThan(d0 * 1.15);
  });
});
