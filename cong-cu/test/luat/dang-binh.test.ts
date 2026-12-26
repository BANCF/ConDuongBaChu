// Bài kiểm luật T87 Đợt A: 8 dạng binh khí, 40 món, 24 nội tại mới, nét riêng từng dạng, tháo món về đòn cũ, Đa Bảo Các và thẻ món.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { heroAttack } from '../../../src/combat/attack';
import { clawBleedCount } from '../../../src/combat/dang-can';
import { NO_NAP_GIAY, noTrangThai } from '../../../src/combat/dang-xa';
import { releaseHeavy } from '../../../src/combat/heavy-attacks';
import { charSheet } from '../../../src/core/char-sheet';
import { hurtHero } from '../../../src/core/damage';
import { dangCam } from '../../../src/core/dang-binh';
import { spawnFoe } from '../../../src/core/foes';
import { dist } from '../../../src/core/math';
import {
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
import { plainStock } from '../../../src/core/quay-quy';
import { build, game } from '../../../src/core/state';
import { addGear, dropPool, equipGear, unequipGear } from '../../../src/core/trang-bi';
import { COMBOS } from '../../../src/data/combos';
import { DANG_BINH, DANG_IDS_A } from '../../../src/data/dang-binh';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR, PASSIVES, type KhuonNoiTai, type PassiveCapDef } from '../../../src/data/trang-bi';
import { GEAR_DANG, PASSIVES_DANG } from '../../../src/data/trang-bi-dang';
import { PASSIVES_HUYEN } from '../../../src/data/trang-bi-huyen';
import { gfx, spritePool } from '../../../src/render/view';
import type { Foe } from '../../../src/types';
import { gearTip } from '../../../src/ui/sach-mon';
import { damageDuring, dummies, open, ROOT, run } from '../san';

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

/** Chuỗi chữ ký duy nhất của tổ hợp (when + khuôn + tham số) để kiểm không trùng nội tại cũ */
function sigKhuon(when: string, k: KhuonNoiTai): string {
  const tt = k.tt
    ? Object.entries(k.tt)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([a, b]) => `${a}:${b}`)
        .join(',')
    : '';
  return [when, k.k, k.he, k.n ?? '', k.r ?? '', k.l ?? '', k.cho ?? '', k.goc ?? '', k.h ?? '', k.neu ?? '', tt].join('|');
}

function macDang(b: string, mode: 'train' | 'world' = 'train'): GearItem {
  const d = GEAR_DANG[b];
  const realm = CAP[d.cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 1 });
  open({ reg: 'tuyet', wp: [d.w!] as typeof build.wp, path: ['linh', 'the'], root: ['hoa', 'loi'], org: 'tien' }, mode, 11);
  Object.assign(prog, { realm, stage: 1 });
  if (mode === 'world') {
    Object.assign(game.p, { x: 1130, y: 520, aim: 0, crit: 0 });
    game.foes = [];
  } else {
    Object.assign(game.p, { aim: 0, crit: 0 });
  }
  const item: GearItem = { b, g: d.cap * 4 + 3, r: 0, af: [] };
  addGear(item);
  expect(equipGear(0), b).toBe(true);
  return item;
}

describe('chỉ tiêu dữ liệu 8 dạng và 40 món Đợt A', () => {
  it('đủ 8 dạng, mỗi dạng 5 cấp (40 món), rải đều hệ (không hệ nào quá 6), nội tại đúng luật cấp', () => {
    const entries = Object.entries(GEAR_DANG);
    expect(DANG_IDS_A).toHaveLength(8);
    expect(entries).toHaveLength(40);

    // Mỗi dạng đủ đúng 5 cấp 0..4
    for (const dang of DANG_IDS_A) {
      const caps = entries
        .filter(([, d]) => d.dang === dang)
        .map(([, d]) => d.cap)
        .sort((a, b) => a - b);
      expect(caps, dang).toEqual([0, 1, 2, 3, 4]);
      for (const [, d] of entries.filter(([, q]) => q.dang === dang)) {
        expect(d.w).toBe(DANG_BINH[dang].me);
      }
    }

    // Hệ rải đều, không hệ nào quá 6 món
    const elCount = new Map<string, number>();
    for (const [, d] of entries) {
      elCount.set(d.el, (elCount.get(d.el) ?? 0) + 1);
    }
    expect(elCount.size).toBe(8);
    for (const [el, n] of elCount) {
      expect(n, `hệ ${el}`).toBeLessThanOrEqual(6);
      expect(n, `hệ ${el}`).toBeGreaterThanOrEqual(4);
    }

    // 24 nội tại mới cho Địa/Thiên/Linh, không trùng tổ hợp khuôn + tham số với cái cũ
    const passNew = Object.entries(PASSIVES_DANG);
    expect(passNew).toHaveLength(24);
    const oldSigs = new Set<string>();
    for (const [id, p] of Object.entries(PASSIVES)) {
      if (!(id in PASSIVES_DANG) && p.khuon) {
        oldSigs.add(sigKhuon(p.when, p.khuon));
      }
    }
    const newSigs = new Set<string>();
    for (const [id, p] of passNew) {
      const s = sigKhuon(p.when, p.khuon);
      expect(oldSigs.has(s), `${id} trùng tổ hợp khuôn với nội tại cũ`).toBe(false);
      expect(newSigs.has(s), `${id} trùng tổ hợp khuôn với nội tại mới khác`).toBe(false);
      newSigs.add(s);
    }

    // Hoàng cấp & Huyền cấp dùng nội tại sẵn có cùng cấp, mỗi cái không trùng quá 2 lần
    const hoangUse = new Map<string, number>();
    const huyenUse = new Map<string, number>();
    const huyenPool = new Set(Object.keys(PASSIVES_HUYEN));
    const hoangPool = new Set(
      Object.entries(PASSIVES)
        .filter(([id, p]) => !p.khuon && !huyenPool.has(id))
        .map(([id]) => id),
    );
    for (const [b, d] of entries) {
      if (d.cap === 0) {
        expect(hoangPool.has(d.p), `${b}: ${d.p} phải là nội tại Hoàng cấp`).toBe(true);
        hoangUse.set(d.p, (hoangUse.get(d.p) ?? 0) + 1);
      } else if (d.cap === 1) {
        expect(huyenPool.has(d.p), `${b}: ${d.p} phải là nội tại Huyền cấp`).toBe(true);
        huyenUse.set(d.p, (huyenUse.get(d.p) ?? 0) + 1);
      } else {
        expect(d.p in PASSIVES_DANG, `${b}: ${d.p} phải là nội tại mới`).toBe(true);
      }
    }
    for (const [p, n] of [...hoangUse, ...huyenUse]) {
      expect(n, `nội tại ${p} trùng quá 2 lần`).toBeLessThanOrEqual(2);
    }
  });

  it('mọi món đều có hình trong atlas, tên 2 đến 5 chữ, không trùng nhau và không trùng docs/09', () => {
    const doc09 = readFileSync(join(ROOT, 'docs/09-noi-dung-truyen.md'), 'utf8');
    const allNames = [...Object.values(GEAR).map((g) => g.n), ...Object.values(PASSIVES).map((p) => p.n)];
    expect(new Set(allNames).size).toBe(allNames.length);
    for (const [b, d] of Object.entries(GEAR_DANG)) {
      expect(ATLAS[d.ic], `thiếu hình atlas cho ${b}`).toBeTruthy();
      expect(d.n.split(/\s+/).length, d.n).toBeGreaterThanOrEqual(2);
      expect(d.n.split(/\s+/).length, d.n).toBeLessThanOrEqual(5);
      expect(doc09.includes(d.n), `${d.n} trùng tên trong docs/09`).toBe(false);
    }
    for (const [id, p] of Object.entries(PASSIVES_DANG)) {
      expect(doc09.includes(p.n), `nội tại ${id} (${p.n}) trùng docs/09`).toBe(false);
    }
  });

  it('Đa Bảo Các, rơi đồ, thẻ món và trang Nhân vật tự nhận đủ món và hiện đúng tên dạng', () => {
    for (let cap = 0; cap < 5; cap++) {
      const ban = plainStock(true, cap).map((i) => i.b);
      for (const dang of DANG_IDS_A) {
        const ma = Object.keys(GEAR_DANG).find((k) => GEAR_DANG[k].dang === dang && GEAR_DANG[k].cap === cap)!;
        expect(ban, `Đa Bảo Các cấp ${cap} thiếu ${ma}`).toContain(ma);
      }
    }
    // Rơi đồ
    open({ wp: ['kiem'] }, 'world', 3);
    expect(dropPool(0)).toContain('song_kiem_hoang');
    expect(dropPool(0)).toContain('trong_kiem_hoang');

    // Thẻ món có tên dạng + câu mô tả nhịp, trang Nhân vật hiện tên dạng thay tên loại
    const item = macDang('phien_linh', 'world');
    const tip = gearTip(item);
    expect(tip).toContain(DANG_BINH.phien.n);
    expect(tip).toContain(DANG_BINH.phien.d);
    const sheet = charSheet(game.p, { kills: 0, bossKills: 0, playSeconds: 0 });
    expect(sheet.weapon.held).toBe(DANG_BINH.phien.n);
  });
});

describe('chuỗi nhịp, trọng kích và nét riêng của từng dạng', () => {
  for (const dang of DANG_IDS_A) {
    it(`${DANG_BINH[dang].n}: chạy hết chuỗi nhịp đều trúng đòn, có trọng kích riêng, tháo ra về đòn cũ`, () => {
      const ma = `${dang}_linh`;
      macDang(ma, 'train');
      expect(dangCam()).toBe(dang);
      const isFar = dang === 'no' || dang === 'phien';
      dummies(
        isFar
          ? [
              [72, 0],
              [108, 0],
            ]
          : [
              [30, 0],
              [42, 8],
            ],
      );

      const n = DANG_BINH[dang].buoc.length;
      const dmgCombo = damageDuring(() => {
        for (let i = 0; i < n; i++) {
          heroAttack();
          run(DANG_BINH[dang].buoc[i].duration + 0.08);
        }
        run(0.8);
      });
      expect(dmgCombo, `${dang} chuỗi đòn thường`).toBeGreaterThan(0);

      const dmgHeavy = damageDuring(() => {
        game.p.attackT = 0;
        game.p.heavyT = 0;
        releaseHeavy(2, 0, game.foes[0]);
        run(1.3);
      });
      expect(dmgHeavy, `${dang} trọng kích`).toBeGreaterThan(0);

      // Tháo món về đòn cũ của loại mẹ
      expect(unequipGear('wp')).toBe(true);
      expect(dangCam()).toBeNull();
      const me = DANG_BINH[dang].me;
      game.p.attackT = 0;
      game.p.step = 0;
      heroAttack();
      expect(game.p.attackT).toBeCloseTo(COMBOS[me][0].duration, 2);
    });
  }

  it('Song kiếm: lướt né xong bấm đánh ra liền hai nhịp đầu và nhảy tới bước 2', () => {
    macDang('song_kiem_dia', 'train');
    dummies([[32, 0]]);
    game.p.after = 0.3;
    const dmg = damageDuring(() => {
      heroAttack();
      expect(game.p.step).toBe(2);
      run(0.35);
    });
    expect(dmg).toBeGreaterThan(0);
    // Phải có ít nhất 2 lần trừ máu từ 2 nhịp liền tay
    expect(game.dmgLog.length).toBeGreaterThanOrEqual(2);
  });

  it('Trọng kiếm: có lớp kiên cố khi vung và nhịp hai bổ sóng đất trúng quái ở xa', () => {
    macDang('trong_kiem_dia', 'train');
    dummies([[76, 0]]);
    game.p.shieldHp = 0;
    heroAttack(); // nhịp 1
    expect(game.p.shieldHp).toBeGreaterThan(0);
    run(DANG_BINH.trong_kiem.buoc[0].duration + 0.05);
    const dmg2 = damageDuring(() => {
      heroAttack(); // nhịp 2 bổ sóng đất tới 96
      run(0.7);
    });
    expect(dmg2).toBeGreaterThan(0);
  });

  it('Phủ: nhịp ba quăng rìu bay ra trúng lần một rồi quay về tay trúng lần hai', () => {
    macDang('phu_thien', 'train');
    dummies([[76, 0]]);
    for (let i = 0; i < 2; i++) {
      heroAttack();
      run(DANG_BINH.phu.buoc[i].duration + 0.04);
    }
    let sawRet = false;
    const hitsBefore = game.dmgLog.length;
    heroAttack(); // nhịp 3: quăng rìu bay ra rồi về tay
    run(1.3, () => {
      if (game.shots.some((s) => s.k === 'axe' && s.ret)) {
        sawRet = true;
      }
    });
    expect(sawRet).toBe(true);
    expect(game.dmgLog.length - hitsBefore).toBeGreaterThanOrEqual(2);
  });

  it('Liêm: kéo quái thường vào trong và đánh từ rìa lưỡi mạnh hơn đánh sát', () => {
    // Kiểm kéo quái thường
    macDang('liem_thien', 'world');
    const foe = spawnFoe('truc', game.p.x + 44, game.p.y);
    foe.hp = foe.max = 1e9;
    foe.born = 0;
    const d0 = dist(game.p, foe);
    heroAttack();
    run(0.3);
    expect(dist(game.p, foe)).toBeLessThan(d0);

    // Kiểm rìa lưỡi mạnh hơn đánh sát
    const doTai = (dx: number) => {
      macDang('liem_thien', 'train');
      dummies([[dx, 0]]);
      return damageDuring(() => {
        heroAttack();
        run(0.3);
      });
    };
    const sat = doTai(12);
    const ria = doTai(38);
    expect(ria).toBeGreaterThan(sat * 1.25);
  });

  it('Côn: đánh trúng cả quái phía trước lẫn quái đứng sau lưng', () => {
    macDang('con_linh', 'train');
    dummies([
      [34, 0],
      [-34, 0],
    ]);
    const [truoc, sau] = game.foes;
    let hitT = false;
    let hitS = false;
    heroAttack();
    run(0.25, () => {
      if (truoc.flash > 0) hitT = true;
      if (sau.flash > 0) hitS = true;
    });
    expect(hitT).toBe(true);
    expect(hitS).toBe(true);
  });

  it('Trảo: cộng dồn vết rách chảy máu tới 5 tầng, nhịp kế xé bùng xóa tầng và nổ mạnh', () => {
    macDang('trao_linh', 'train');
    dummies([[26, 0]]);
    const e = game.foes[0];
    for (let i = 1; i <= 5; i++) {
      heroAttack();
      run(DANG_BINH.trao.buoc[(i - 1) % 5].duration + 0.04);
      expect(clawBleedCount(e), `sau nhịp ${i}`).toBe(i);
    }
    const burst = damageDuring(() => {
      heroAttack(); // nhịp 6: vết đang 5 -> xé bùng!
      run(0.22);
    });
    expect(clawBleedCount(e)).toBe(0);
    expect(burst).toBeGreaterThan(game.p.atk * 0.9);
  });

  it('Nỏ: bắn 4 loạt liên châu 3 mũi rồi nạp tên 0,9 giây; mũi đầu sau khi nạp xuyên cả hàng', () => {
    macDang('no_linh', 'train');
    dummies([
      [60, 0],
      [96, 0],
      [132, 0],
    ]);
    for (let i = 0; i < 4; i++) {
      heroAttack();
      if (i === 3) {
        expect(game.p.attackT).toBeGreaterThanOrEqual(NO_NAP_GIAY + 0.3);
      }
      run(DANG_BINH.no.buoc[i].duration + 0.04);
    }
    expect(noTrangThai().lanNap).toBeGreaterThanOrEqual(1);
    expect(noTrangThai().napXuyen).toBe(true);

    // Bắn loạt đầu sau khi nạp: mũi đầu phải xuyên trúng cả 3 cọc xếp thẳng hàng
    const hitCoc = [false, false, false];
    heroAttack();
    run(0.55, () => {
      game.foes.forEach((f, idx) => {
        if (f.flash > 0) hitCoc[idx] = true;
      });
    });
    expect(hitCoc).toEqual([true, true, true]);
  });

  it('Phiến: nhịp 1 phóng lưỡi gió cánh cung và nhịp cuối quạt lốc đẩy quái lùi ra xa', () => {
    macDang('phien_linh', 'world');
    const foe = spawnFoe('truc', game.p.x + 56, game.p.y);
    foe.hp = foe.max = 1e9;
    foe.born = 0;
    let sawFan = false;
    heroAttack();
    run(0.25, () => {
      if (game.shots.some((s) => s.k === 'fan')) sawFan = true;
    });
    expect(sawFan).toBe(true);

    // Chuyển tới nhịp cuối (step 3) để quạt lốc đẩy quái ra
    foe.x = game.p.x + 42;
    foe.y = game.p.y;
    const d0 = dist(game.p, foe);
    game.p.step = 3;
    game.p.attackT = 0;
    game.p.last = game.t + 1;
    heroAttack();
    run(0.6);
    expect(dist(game.p, foe)).toBeGreaterThan(d0 + 8);
  });
});

describe('24 nội tại mới của Địa, Thiên, Linh cấp chạy đúng khuôn', () => {
  const kich = (when: PassiveCapDef['when'], e: Foe): void => {
    if (when === 'bao') onCrit(e);
    else if (when === 'ha') onKillPassive(e);
    else if (when === 'biDanh') onHurtPassive();
    else if (when === 'luot') onDodgePassive();
    else if (when === 'chieu') onCastPassive();
    else if (when === 'hop') onUltPassive();
  };

  for (const [id, def] of Object.entries(PASSIVES_DANG)) {
    const b = Object.keys(GEAR_DANG).find((k) => GEAR_DANG[k].p === id)!;
    it(`${def.n} (${def.khuon.k}): chạy đúng tác dụng và vẽ ra hiệu ứng`, () => {
      macDang(b, 'world');
      const e = spawnFoe('coc', game.p.x + 36, game.p.y);
      const e2 = spawnFoe('coc', game.p.x + 68, game.p.y + 12);
      e.hp = e.max = e2.hp = e2.max = 1e9;
      const k: KhuonNoiTai = def.khuon;
      const thay = new Set<string>();
      const quet = () => {
        net = [];
        for (const o of game.fx) if (o.t >= 0) o.draw?.();
        for (const q of net) thay.add(q);
      };
      if (k.k === 'hoi') {
        game.p.hp = game.p.max * 0.4;
        const truoc = game.p.hp;
        kich(def.when, e);
        run(1.5, quet);
        expect(game.p.hp).toBeGreaterThan(truoc);
      } else if (k.k === 'tang' || k.k === 'an') {
        kich(def.when, e);
        expect(passiveDmg(e)).toBeGreaterThan(1);
        run(0.3, quet);
      } else if (k.k === 'nhanh') {
        kich(def.when, e);
        expect(passiveSpeed()).toBeGreaterThan(1);
        run(0.3, quet);
      } else if (k.k === 'khien') {
        game.p.shieldHp = 0;
        kich(def.when, e);
        expect(game.p.shieldHp).toBeGreaterThan(0);
        run(0.3, quet);
      } else if (k.k === 'giam') {
        Object.assign(game.p, { hp: game.p.max, invulnT: 0, shieldHp: 0 });
        hurtHero(50);
        const raw = game.p.max - game.p.hp;
        kich(def.when, e);
        Object.assign(game.p, { hp: game.p.max, invulnT: 0, shieldHp: 0 });
        hurtHero(50);
        expect(game.p.max - game.p.hp).toBeLessThan(raw);
        run(0.3, quet);
      } else {
        const cho = 'cho' in k && typeof k.cho === 'number' ? k.cho : 0;
        const lau = 'l' in k && typeof k.l === 'number' ? k.l : 1.2;
        const dmg = damageDuring(() => {
          kich(def.when, e);
          run(Math.min(2.6, cho + lau + 0.6), () => {
            game.p.invulnT = 1;
            e.x = game.p.x + 36;
            e.y = game.p.y;
            e2.x = game.p.x + 68;
            e2.y = game.p.y + 12;
            quet();
          });
        });
        expect(dmg, id).toBeGreaterThan(0);
      }
      expect(thay.size, `${id} phải có nét vẽ`).toBeGreaterThan(0);
    });
  }
});
