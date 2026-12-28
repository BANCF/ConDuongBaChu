// Bài kiểm luật cho 24 công pháp bậc cao mới (T110, docs/116): chỉ tiêu phẩm/hệ, hai thức, vật trên sân, bung/tan và tự dọn.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activeArts, equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll, swapWeapon } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS, type ArtStat } from '../../../src/data/cong-phap';
import { TAN_ARTS_C } from '../../../src/data/cong-phap-tan-c';
import { QUAI } from '../../../src/data/quai';
import { SKILLS } from '../../../src/data/skills';
import { POWERS, type PowerWhen } from '../../../src/data/than-thong';
import { TAN_POWERS_C } from '../../../src/data/than-thong-tan-c';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { gfx, spritePool } from '../../../src/render/view';
import { castSlot } from '../../../src/skills';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import {
  MAX_VAT_HAI_THUC,
  demHaiThuc,
  donVatHaiThuc,
  vatHaiThuc,
  type VatHaiThuc,
  type ViecHaiThuc,
} from '../../../src/skills/than-thong-hai-thuc';
import { ELEMENTS_ALL, damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(TAN_ARTS_C);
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
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], org: 'tien' }, 'world', 17);
  enterZone('bt_nguyen', null);
  donVatHaiThuc();
  game.shots = [];
  game.seals = [];
  dummies(pts);
  prog.realm = 8;
  prog.stage = 4;
  refreshHeroStats(true);
  for (const id of ids) {
    prog.arts.known[id] = { t: 1, x: 0 };
  }
  ids.forEach((id, i) => equipArt(id, i ? ((i - 1) as 0 | 1) : 'chu'));
  game.p.mpMax = 50000;
  game.p.mp = 50000;
}

function rest() {
  run(0.1);
  donVatHaiThuc();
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

/** Kích thức một của thần thông id bằng đường thật hoặc firePowers chuẩn xác */
function kichThucMot(id: string) {
  const d = TAN_POWERS_C[id];
  const e = d.when == 'ha' ? undefined : game.foes[0];
  for (let i = 0; i < (d.every ?? 1); i++) {
    firePowers(d.when, e ? { e, x: e.x, y: e.y, a: 0 } : { x: 376, y: 330, a: 0 });
  }
  tick(0.12);
}

/** Giả người chơi làm đúng việc tương ứng với vật v để bung thức hai */
function lamViecVoiVat(v: VatHaiThuc) {
  const p = game.p;
  if (v.viec == 'luot_qua') {
    // đặt người chơi một bên vật rồi lướt xuyên qua tâm vật
    p.dash = null;
    p.dodgeT = 0;
    p.x = v.x - 28;
    p.y = v.y;
    p.aim = 0;
    tick(0.05);
    dodgeRoll();
    tick(0.35);
  } else if (v.viec == 'danh_trung') {
    p.x = v.x - 22;
    p.y = v.y;
    p.aim = 0;
    p.attackT = 0;
    p.swing = null;
    keys.KeyJ = 1;
    tick(0.25);
    release();
    tick(0.2);
  } else if (v.viec == 'dung_trong') {
    p.x = v.x;
    p.y = v.y;
    tick(v.can + 0.25);
  } else if (v.viec == 'du_quai') {
    tick(0.4);
    for (const f of game.foes) {
      f.x = v.x;
      f.y = v.y;
    }
    tick(0.25);
  } else if (v.viec == 'doi_vu_khi') {
    p.x = v.x;
    p.y = v.y;
    swapWeapon();
    tick(0.25);
  } else if (v.viec == 'chieu_qua') {
    p.x = v.x - 36;
    p.y = v.y;
    p.aim = 0;
    p.cd = {};
    p.nghiT = 0;
    p.mp = p.mpMax;
    castSlot(1);
    tick(0.25);
  } else if (v.viec == 'roi_xa') {
    tick(0.25);
    p.x = v.x - (v.can + 20);
    p.y = v.y;
    tick(0.2);
  }
}

afterEach(() => {
  release();
  donVatHaiThuc();
  setProgress(defaultProgress());
});

describe('chỉ tiêu và dữ liệu công pháp mới đợt 4 (T110)', () => {
  it('đủ dữ liệu song song giữa TAN_ARTS_C và TAN_POWERS_C, không trùng mã/tên/boss, câu chữ và hồi chiêu đúng luật', () => {
    expect(IDS).toHaveLength(24);
    expect(Object.keys(TAN_POWERS_C).sort()).toEqual([...IDS].sort());

    const oldArtIds = new Set(Object.keys(ARTS).filter((id) => !(id in TAN_ARTS_C)));
    const oldBosses = new Set(
      Object.entries(ARTS)
        // công pháp theo bộ binh khí (T111) được chung trùm: quyển nào cũng rơi được, xem vu-ky.test.ts
        .filter(([id, a]) => !(id in TAN_ARTS_C) && !a.bo)
        .map(([, a]) => a.boss)
        .filter(Boolean),
    );
    const otherNames = new Set([
      ...Object.entries(ARTS)
        .filter(([id]) => !(id in TAN_ARTS_C))
        .map(([, a]) => a.n),
      ...Object.entries(POWERS)
        .filter(([id]) => !(id in TAN_POWERS_C))
        .map(([, p]) => p.n),
      ...Object.values(SKILLS).map((s) => s.n),
      ...Object.values(GEAR).map((g) => g.n),
      ...Object.values(PASSIVES).map((p) => p.n),
    ]);
    const names = new Set<string>();
    const bosses = new Set<string>();

    // kiểm tra trần fx theo bậc g đang có
    const maxFx: Record<number, Partial<Record<ArtStat, number>>> = {};
    for (const [id, a] of Object.entries(ARTS)) {
      if (id in TAN_ARTS_C) continue;
      maxFx[a.g] ??= {};
      for (const k of Object.keys(a.fx) as ArtStat[]) {
        maxFx[a.g][k] = Math.max(maxFx[a.g][k] ?? 0, a.fx[k] ?? 0);
      }
    }

    for (const id of IDS) {
      const a = TAN_ARTS_C[id];
      const p = TAN_POWERS_C[id];
      expect(a.g, id).toBeGreaterThanOrEqual(14);
      expect(a.g, id).toBeLessThanOrEqual(19);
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
      expect(p.n.split(' ').length, id).toBeGreaterThanOrEqual(3);

      for (const k of Object.keys(a.fx) as ArtStat[]) {
        expect(a.fx[k], `${id}.${k}`).toBeGreaterThan(0);
        const cap = maxFx[a.g]?.[k];
        if (cap) {
          expect(a.fx[k]!, `${id}.${k} vượt bậc g=${a.g}`).toBeLessThanOrEqual(cap + 1e-6);
        }
      }

      if (a.boss) {
        expect(QUAI[a.boss], `${id} boss ${a.boss}`).toBeTruthy();
        expect(QUAI[a.boss].elite, `${id} boss ${a.boss}`).toBe(true);
        expect(oldBosses.has(a.boss), `trùng boss cũ ${a.boss}`).toBe(false);
        expect(bosses.has(a.boss), `trùng boss mới ${a.boss}`).toBe(false);
        bosses.add(a.boss);
      }

      const cap = capOf(a.g);
      if (cap == 3) expect(p.cd, id).toBeGreaterThanOrEqual(9);
      if (cap == 4) expect(p.cd, id).toBeGreaterThanOrEqual(11);
      if (p.when == 'danh') expect(p.every, id).toBeGreaterThanOrEqual(6);
    }

    // khi đủ 24 quyển kiểm đủ phân bố phẩm, hệ, chỗ lấy, lúc chạy
    if (IDS.length == 24) {
      for (let g = 14; g <= 19; g++) {
        const nhom = IDS.filter((id) => TAN_ARTS_C[id].g == g);
        expect(nhom, `bậc g=${g}`).toHaveLength(4);
        expect(new Set(nhom.map((id) => TAN_ARTS_C[id].el)).size, `không trùng hệ g=${g}`).toBe(4);
        expect(
          nhom.filter((id) => TAN_ARTS_C[id].shop == 1),
          `shop g=${g}`,
        ).toHaveLength(2);
        expect(
          nhom.filter((id) => !!TAN_ARTS_C[id].boss),
          `boss g=${g}`,
        ).toHaveLength(2);
      }
      for (const el of ELEMENTS_ALL) {
        expect(
          IDS.filter((id) => TAN_ARTS_C[id].el == el),
          `hệ ${el}`,
        ).toHaveLength(3);
      }
      for (const v of ['tuyet', 'truc', 'viem', 'dao']) {
        expect(
          IDS.filter((id) => TAN_ARTS_C[id].shop == 1 && TAN_ARTS_C[id].vung == v),
          `vung ${v}`,
        ).toHaveLength(3);
      }
      for (const w of ALL_WHEN) {
        const n = IDS.filter((id) => TAN_POWERS_C[id].when == w).length;
        expect(n, `lúc chạy ${w}`).toBeGreaterThanOrEqual(2);
        expect(n, `lúc chạy ${w}`).toBeLessThanOrEqual(4);
      }
    }
  });
});

describe('thần thông hai thức: thức một để lại vật, làm đúng việc thì bung thức hai, không làm gì thì tan', () => {
  const demViec: Partial<Record<ViecHaiThuc, number>> = {};

  for (const id of IDS) {
    it(`${TAN_ARTS_C[id].n}: thức một có vật và hình, làm đúng việc bung thức hai, không làm gì thì tan`, () => {
      // Nhánh 1: làm đúng việc để bung thức hai
      field([id]);
      expect(activeArts().map(([k]) => k)).toEqual([id]);
      rest();
      netVe = 0;
      const d1 = damageDuring(() => kichThucMot(id));
      expect(powerState().fired[id] ?? 0, 'thức một phải chạy').toBeGreaterThan(0);
      expect(d1, 'thức một có sát thương').toBeGreaterThan(5);
      expect(vatHaiThuc(), 'có vật trên sân').toHaveLength(1);
      const vat = vatHaiThuc()[0];
      expect(vat.id).toBe(id);
      expect(vat.l).toBeGreaterThanOrEqual(3);
      expect(vat.l).toBeLessThanOrEqual(5);
      demViec[vat.viec] = (demViec[vat.viec] ?? 0) + 1;

      // Dời quái về quanh vật trước khi bung thức hai để đo sát thương thức hai
      if (vat.viec != 'du_quai') {
        game.foes[0].x = vat.x + 12;
        game.foes[0].y = vat.y;
      }
      const d2 = damageDuring(() => {
        lamViecVoiVat(vat);
        tick(1.5);
      });
      expect(demHaiThuc().bung[id] ?? 0, 'làm đúng việc phải bung thức hai').toBe(1);
      expect(d2, 'thức hai phải gây sát thương').toBeGreaterThan(10);
      expect(vatHaiThuc(), 'bung xong vật rời sân').toHaveLength(0);
      expect(netVe, 'có vẽ hình').toBeGreaterThan(0);
      expect(game.seals.length, 'không để khí ấn').toBe(0);

      // Nhánh 2: không làm gì -> vật tự tan, KHÔNG bung thức hai
      field([id]);
      rest();
      kichThucMot(id);
      expect(vatHaiThuc(), 'có vật trên sân').toHaveLength(1);
      const v2 = vatHaiThuc()[0];
      // Đứng cách vật một khoảng an toàn (nếu là dung_trong thì đứng ngoài; nếu là roi_xa thì đứng gần)
      if (v2.viec == 'dung_trong') {
        game.p.x = v2.x + 120;
        game.p.y = v2.y;
      } else if (v2.viec == 'roi_xa') {
        game.p.x = v2.x;
        game.p.y = v2.y;
      }
      tick(v2.l + 0.6);
      expect(demHaiThuc().bung[id] ?? 0, 'không làm gì thì không bung').toBe(0);
      expect(demHaiThuc().tan[id] ?? 0, 'hết giờ vật phải tan').toBe(1);
      expect(vatHaiThuc(), 'tan xong hết vật').toHaveLength(0);
    });
  }

  it('mỗi loại việc dùng nhiều nhất 5 quyển, trần 2 vật trên sân, đổi khu dọn sạch và không choáng trùm', () => {
    for (const [k, n] of Object.entries(demViec)) {
      expect(n!, `việc ${k}`).toBeLessThanOrEqual(5);
    }

    // Kiểm trần 2 vật trên sân cùng lúc (vận 3 quyển)
    const ba = IDS.slice(0, 3);
    field(ba);
    rest();
    for (const id of ba) {
      kichThucMot(id);
    }
    expect(vatHaiThuc().length, 'tối đa 2 vật trên sân').toBeLessThanOrEqual(MAX_VAT_HAI_THUC);

    // Đổi khu thì dọn sạch vật
    enterZone('bt_thon', null);
    expect(vatHaiThuc(), 'đổi khu dọn sạch').toHaveLength(0);

    // Kiểm không choáng trùm (boss) và không bị đánh gây khiên > 15%
    field(['thanh_lien_dai_dien']);
    rest();
    game.p.shieldHp = 0;
    game.p.invulnT = 0;
    hurtHero(20);
    tick(0.2);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.15 + 0.01);

    field(['phuong_an_tran_dien']);
    rest();
    const boss = spawnFoe('boss', 376, 330, 'bach_ho', [5, 4]);
    boss.born = 0;
    boss.stun = 0;
    kichThucMot('phuong_an_tran_dien');
    const vat = vatHaiThuc()[0];
    tick(0.4);
    boss.x = vat.x;
    boss.y = vat.y;
    tick(0.9);
    expect(boss.stun, 'không choáng trùm').toBe(0);
  });
});
