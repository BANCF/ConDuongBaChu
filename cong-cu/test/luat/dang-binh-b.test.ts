// Bài kiểm luật T87 Đợt B: 8 dạng binh khí Đợt B, 40 món, 24 nội tại mới không trùng cả Đợt A, nét riêng từng dạng, tháo món về đòn cũ, Đa Bảo Các và thẻ món.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { heroAttack } from '../../../src/combat/attack';
import { loanDaoTrangThai } from '../../../src/combat/dang-can-b';
import { camTrangThai, hoanTrangThai, phatTranTrangThai, phiDaoCamCount, phiDaoThuCount } from '../../../src/combat/dang-xa-b';
import { releaseHeavy } from '../../../src/combat/heavy-attacks';
import { charSheet } from '../../../src/core/char-sheet';
import { hurtHero } from '../../../src/core/damage';
import { dangCam } from '../../../src/core/dang-binh';
import { addShot } from '../../../src/core/effects';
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
import { DANG_BINH, DANG_IDS_B } from '../../../src/data/dang-binh';
import { HINH_NET } from '../../../src/data/hinh-net';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR, PASSIVES, type KhuonNoiTai, type PassiveCapDef } from '../../../src/data/trang-bi';
import { GEAR_DANG_B, PASSIVES_DANG_B } from '../../../src/data/trang-bi-dang-b';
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
  const d = GEAR_DANG_B[b];
  const realm = CAP[d.cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 1 });
  open({ reg: 'tuyet', wp: [d.w!] as typeof build.wp, path: ['linh', 'the'], root: ['hoa', 'loi'], org: 'tien' }, mode, 19);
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

describe('chỉ tiêu dữ liệu 8 dạng và 40 món Đợt B', () => {
  it('đủ 8 dạng, mỗi dạng 5 cấp (40 món), rải đều hệ (không hệ nào quá 6), nội tại mới không trùng cả Đợt A', () => {
    const entries = Object.entries(GEAR_DANG_B);
    expect(DANG_IDS_B).toHaveLength(8);
    expect(entries).toHaveLength(40);

    for (const dang of DANG_IDS_B) {
      const caps = entries
        .filter(([, d]) => d.dang === dang)
        .map(([, d]) => d.cap)
        .sort((a, b) => a - b);
      expect(caps, dang).toEqual([0, 1, 2, 3, 4]);
      for (const [, d] of entries.filter(([, q]) => q.dang === dang)) {
        expect(d.w).toBe(DANG_BINH[dang].me);
      }
    }

    const elCount = new Map<string, number>();
    for (const [, d] of entries) {
      elCount.set(d.el, (elCount.get(d.el) ?? 0) + 1);
    }
    expect(elCount.size).toBe(8);
    for (const [el, n] of elCount) {
      expect(n, `hệ ${el}`).toBeLessThanOrEqual(6);
      expect(n, `hệ ${el}`).toBeGreaterThanOrEqual(4);
    }

    // 24 nội tại mới Đợt B không trùng tổ hợp khuôn + tham số với MỌI nội tại đã có kể cả Đợt A
    const passNew = Object.entries(PASSIVES_DANG_B);
    expect(passNew).toHaveLength(24);
    const oldSigs = new Set<string>();
    for (const [id, p] of Object.entries(PASSIVES)) {
      if (id in PASSIVES_DANG_B) continue;
      if ('khuon' in p && p.khuon) {
        oldSigs.add(sigKhuon(p.when, p.khuon));
      }
    }
    const newSigs = new Set<string>();
    for (const [id, p] of passNew) {
      const sig = sigKhuon(p.when, p.khuon);
      expect(oldSigs.has(sig), `${id} trùng tổ hợp nội tại cũ/Đợt A`).toBe(false);
      expect(newSigs.has(sig), `${id} trùng tổ hợp nội tại mới Đợt B`).toBe(false);
      newSigs.add(sig);
    }

    // Hoàng/Huyền dùng nội tại sẵn có đúng cấp, không trùng quá 2 lần; Địa/Thiên/Linh dùng đúng 24 nội tại mới
    const dungHoang = new Map<string, number>();
    const dungHuyen = new Map<string, number>();
    const dungMoi = new Set<string>();
    for (const [b, d] of entries) {
      if (d.cap === 0) {
        expect(d.p in PASSIVES_DANG_B, b).toBe(false);
        expect(d.p in PASSIVES_HUYEN, b).toBe(false);
        dungHoang.set(d.p, (dungHoang.get(d.p) ?? 0) + 1);
      } else if (d.cap === 1) {
        expect(d.p in PASSIVES_HUYEN, b).toBe(true);
        dungHuyen.set(d.p, (dungHuyen.get(d.p) ?? 0) + 1);
      } else {
        expect(d.p in PASSIVES_DANG_B, b).toBe(true);
        expect(dungMoi.has(d.p), `${b} trùng nội tại mới`).toBe(false);
        dungMoi.add(d.p);
      }
    }
    for (const [p, n] of dungHoang) expect(n, `Hoàng ${p}`).toBeLessThanOrEqual(2);
    for (const [p, n] of dungHuyen) expect(n, `Huyền ${p}`).toBeLessThanOrEqual(2);
    expect(dungMoi.size).toBe(24);
  });

  it('40 món Đợt B có hình trong ATLAS và HINH_NET, tên không trùng GEAR/PASSIVES/docs/09, Đa Bảo Các và thẻ món nhận đủ', () => {
    const doc09 = readFileSync(join(ROOT, 'docs/09-noi-dung-truyen.md'), 'utf8');
    const allNames = new Set(Object.values(GEAR).map((d) => d.n));
    expect(allNames.size).toBe(Object.keys(GEAR).length);
    const allPassNames = new Set(Object.values(PASSIVES).map((p) => p.n));
    expect(allPassNames.size).toBe(Object.keys(PASSIVES).length);

    for (const [b, d] of Object.entries(GEAR_DANG_B)) {
      expect(ATLAS[d.ic], `thiếu atlas ${d.ic}`).toBeTruthy();
      expect(HINH_NET.includes(d.ic), `thiếu HINH_NET ${d.ic}`).toBe(true);
      expect(doc09.includes(d.n), `tên trùng docs/09: ${d.n}`).toBe(false);
      expect(d.d.length, `mô tả quá dài: ${b}`).toBeLessThanOrEqual(110);
      expect(d.d.endsWith('.'), `mô tả phải kết thúc dấu chấm: ${b}`).toBe(true);
    }

    // Đa Bảo Các và dropPool đều nhận món Đợt B ở mọi cấp 0..4
    for (let cap = 0; cap <= 4; cap++) {
      const stock = plainStock(true, cap).map((i) => i.b);
      const bCap = Object.keys(GEAR_DANG_B).filter((k) => GEAR_DANG_B[k].cap === cap);
      for (const b of bCap) {
        expect(stock.includes(b), `Đa Bảo Các thiếu ${b}`).toBe(true);
      }
    }
    open({ wp: ['kiem', 'truong'] }, 'train', 5);
    expect(dropPool(0).includes('nhuyen_kiem_hoang')).toBe(true);
    expect(dropPool(0).includes('cam_hoang')).toBe(true);
    expect(dropPool(0).includes('phat_tran_hoang')).toBe(true);

    // Thẻ món và trang Nhân vật hiện tên dạng và mô tả nhịp
    const item = macDang('nhuyen_kiem_linh', 'train');
    const tip = gearTip(item);
    expect(tip).toContain('Dạng: Nhuyễn kiếm');
    expect(tip).toContain(DANG_BINH.nhuyen_kiem.d);
    expect(charSheet(game.p, { kills: 0, bossKills: 0, playSeconds: 0 }).weapon.held).toBe('Nhuyễn kiếm');
  });
});

describe('chuỗi nhịp, trọng kích và nét riêng của 8 dạng Đợt B', () => {
  for (const dang of DANG_IDS_B) {
    it(`${DANG_BINH[dang].n}: chạy đủ chuỗi nhịp và trọng kích đều trúng đòn; tháo món về đòn cũ`, () => {
      const b = `${dang}_dia`;
      macDang(b, 'train');
      expect(dangCam()).toBe(dang);
      dummies([
        [40, 0],
        [68, 12],
        [68, -12],
      ]);
      const buoc = DANG_BINH[dang].buoc;
      const total = damageDuring(() => {
        for (let i = 0; i < buoc.length; i++) {
          heroAttack();
          run(buoc[i].duration + 0.05);
        }
        run(0.75);
      });
      expect(total, `chuỗi nhịp ${dang}`).toBeGreaterThan(0);

      const heavyDmg = damageDuring(() => {
        game.p.attackT = 0;
        game.p.heavyT = 0;
        releaseHeavy(2, 0, game.foes[0]);
        run(0.95);
      });
      expect(heavyDmg, `trọng kích ${dang}`).toBeGreaterThan(0);

      expect(unequipGear('wp')).toBe(true);
      expect(dangCam()).toBeNull();
      const me = DANG_BINH[dang].me;
      const cuDmg = damageDuring(() => {
        game.p.attackT = 0;
        for (let i = 0; i < COMBOS[me].length; i++) {
          heroAttack();
          run(COMBOS[me][i].duration + 0.04);
        }
        run(0.4);
      });
      expect(cuDmg, `đòn cũ ${me}`).toBeGreaterThan(0);
    });
  }

  it('Nhuyễn kiếm: nhịp 3 quấn vòng qua mục tiêu trúng cả con đứng sau và nhịp cuối bật thẳng đâm xa', () => {
    macDang('nhuyen_kiem_linh', 'train');
    dummies([
      [42, 0],
      [78, 0],
    ]);
    const sau = game.foes[1];
    // Đánh nhịp 1 -> 2 -> 3
    for (let i = 0; i < 2; i++) {
      heroAttack();
      run(DANG_BINH.nhuyen_kiem.buoc[i].duration + 0.04);
    }
    let hitSau = false;
    heroAttack(); // nhịp 3: quấn vòng trúng cả con đứng sau
    run(DANG_BINH.nhuyen_kiem.buoc[2].duration + 0.04, () => {
      if (sau.flash > 0) hitSau = true;
    });
    expect(hitSau).toBe(true);

    // Nhịp 4 -> 5 bật thẳng đâm xa trúng cọc ở khoảng cách 98
    heroAttack();
    run(DANG_BINH.nhuyen_kiem.buoc[3].duration + 0.04);
    dummies([[98, 0]]);
    const xa = game.foes[0];
    let hitXa = false;
    heroAttack(); // nhịp 5
    run(0.35, () => {
      if (xa.flash > 0) hitXa = true;
    });
    expect(hitXa).toBe(true);
  });

  it('Loan đao: bước lách sang bên và chém trúng sau lưng quái mạnh hơn chém trước mặt', () => {
    const doHuong = (dx: number, aim: number) => {
      macDang('loan_dao_thien', 'train');
      dummies([[dx, 0]]);
      game.p.aim = aim;
      const y0 = game.p.y;
      const dmg = damageDuring(() => {
        heroAttack();
        run(0.25);
      });
      return { dmg, dy: Math.abs(game.p.y - y0) };
    };
    // Cọc quay mặt sang trái (PI): đứng bên trái cọc (dx = +34) là trước mặt, đứng bên phải cọc (dx = -34) là sau lưng
    const truoc = doHuong(34, 0);
    const sau = doHuong(-34, Math.PI);
    expect(truoc.dy).toBeGreaterThan(4);
    expect(loanDaoTrangThai().soLanLung).toBeGreaterThanOrEqual(1);
    expect(sau.dmg).toBeGreaterThan(truoc.dmg * 1.25);
  });

  it('Kích: đâm móc kéo quái thường về gần hơn và nhịp cuối vung ngang nửa vòng trúng cả quái bên sườn', () => {
    macDang('kich_thien', 'world');
    const foe = spawnFoe('truc', game.p.x + 62, game.p.y);
    foe.hp = foe.max = 1e9;
    foe.born = 0;
    const d0 = dist(game.p, foe);
    heroAttack();
    run(0.25);
    expect(dist(game.p, foe)).toBeLessThan(d0);

    // Nhịp cuối vung ngang nửa vòng rất rộng trúng cả cọc ở hai bên sườn
    macDang('kich_linh', 'train');
    dummies([
      [40, 0],
      [10, 48],
      [10, -48],
    ]);
    for (let i = 0; i < 3; i++) {
      heroAttack();
      run(DANG_BINH.kich.buoc[i].duration + 0.04);
    }
    const hitSide = [false, false];
    heroAttack(); // nhịp 4
    run(0.35, () => {
      if (game.foes[1].flash > 0) hitSide[0] = true;
      if (game.foes[2].flash > 0) hitSide[1] = true;
    });
    expect(hitSide).toEqual([true, true]);
  });

  it('Đinh ba: nhịp thường đâm 3 đường song song trúng cọc lệch ngang và nhịp cuối phóng 3 tia theo hệ', () => {
    macDang('dinh_ba_linh', 'train');
    dummies([
      [48, -12],
      [48, 12],
    ]);
    const hit2 = [false, false];
    heroAttack();
    run(0.22, () => {
      if (game.foes[0].flash > 0) hit2[0] = true;
      if (game.foes[1].flash > 0) hit2[1] = true;
    });
    expect(hit2).toEqual([true, true]);

    // Chạy tới nhịp 4 cắm đất phóng 3 tia trident
    for (let i = 1; i < 3; i++) {
      run(DANG_BINH.dinh_ba.buoc[i - 1].duration + 0.04);
      heroAttack();
    }
    run(DANG_BINH.dinh_ba.buoc[2].duration + 0.04);
    let maxTrident = 0;
    heroAttack(); // nhịp 4
    run(0.35, () => {
      const n = game.shots.filter((s) => s.k === 'trident').length;
      if (n > maxTrident) maxTrident = n;
    });
    expect(maxTrident).toBeGreaterThanOrEqual(3);
  });

  it('Hoàn: ném vòng đập nảy qua 2 mục tiêu rồi quay về tay; vòng chưa về thì nhịp kế đánh tay gần', () => {
    macDang('hoan_linh', 'train');
    dummies([
      [44, 0],
      [78, 36],
    ]);
    let sawRet = false;
    heroAttack(); // nhịp 1: ném vòng
    run(0.16);
    // Vòng đang bay chưa về: bấm nhịp 2 phải đánh tay gần!
    game.p.attackT = 0;
    heroAttack();
    expect(hoanTrangThai().soLanDanhGan).toBeGreaterThanOrEqual(1);
    run(1.1, () => {
      if (game.shots.some((s) => s.k === 'ring' && s.ret)) sawRet = true;
    });
    expect(hoanTrangThai().soLanNay).toBeGreaterThanOrEqual(1);
    expect(sawRet).toBe(true);
  });

  it('Phi đao: phóng dao xòe cắm lên quái tối đa 6 cái và nhịp cuối thu hồi hết dao xuyên lưng', () => {
    macDang('phi_dao_linh', 'train');
    dummies([[52, 0]]);
    const e = game.foes[0];
    // 4 nhịp đầu (2 + 3 + 3 + 4 dao) cắm tối đa 6 cái lên cọc
    for (let i = 0; i < 4; i++) {
      heroAttack();
      run(DANG_BINH.phi_dao.buoc[i].duration + 0.04);
    }
    expect(phiDaoCamCount(e)).toBe(6);

    const dmgThu = damageDuring(() => {
      heroAttack(); // nhịp 5: thu hồi toàn bộ 6 dao
      run(0.35);
    });
    expect(phiDaoCamCount(e)).toBe(0);
    expect(phiDaoThuCount()).toBeGreaterThanOrEqual(1);
    expect(dmgThu).toBeGreaterThan(0);
  });

  it('Cầm: bấm đúng nhịp trong khoảng nốt sáng sóng kế rộng hơn; nhịp cuối ba dây cùng rung', () => {
    macDang('cam_linh', 'train');
    dummies([[60, 0]]);
    heroAttack(); // nhịp 1 mở cửa sổ nốt sáng
    const r1 = game.shots.find((s) => s.k === 'note')!.r;
    run(DANG_BINH.cam.buoc[0].duration + 0.05); // đang nằm trong cửa sổ nốt sáng!
    heroAttack(); // nhịp 2 đúng nhịp -> sóng rộng hơn
    const notes2 = game.shots.filter((s) => s.k === 'note');
    const r2 = notes2[notes2.length - 1].r;
    expect(camTrangThai().soLanDung).toBeGreaterThanOrEqual(1);
    expect(r2).toBeGreaterThan(r1 * 1.25);

    // Chạy tiếp tới nhịp 4: ba dây cùng rung -> tạo ít nhất 3 sóng âm đồng thời
    run(DANG_BINH.cam.buoc[1].duration + 0.05);
    heroAttack();
    run(DANG_BINH.cam.buoc[2].duration + 0.05);
    game.shots = [];
    heroAttack(); // nhịp 4
    expect(game.shots.filter((s) => s.k === 'note').length).toBe(3);
  });

  it('Phất trần: nhịp 3 cuốn đạn địch trả ngược lại và nhịp cuối xoay thành khiên tơ đẩy quái ra', () => {
    macDang('phat_tran_linh', 'world');
    const foe = spawnFoe('truc', game.p.x + 42, game.p.y);
    foe.hp = foe.max = 1e9;
    foe.born = 0;
    // Đánh nhịp 1 -> 2 -> chuẩn bị nhịp 3
    for (let i = 0; i < 2; i++) {
      heroAttack();
      run(DANG_BINH.phat_tran.buoc[i].duration + 0.04);
    }
    // Bắn 1 viên đạn địch sát gần người chơi rồi tung nhịp 3 cuốn trả lại
    addShot({
      x: game.p.x + 52,
      y: game.p.y - 12,
      vx: -120,
      vy: 0,
      foe: 1,
      at: 30,
      r: 7,
      k: 'orb',
      l: 2,
      c: '#ff6644',
    });
    heroAttack(); // nhịp 3 cuốn đạn địch trả ngược
    run(DANG_BINH.phat_tran.buoc[2].duration + 0.04);
    expect(phatTranTrangThai().soDanDaTra).toBeGreaterThanOrEqual(1);

    // Nhịp 4: xoay thành khiên tơ đẩy quái lùi ra xa
    const d0 = dist(game.p, foe);
    game.p.shieldHp = 0;
    heroAttack(); // nhịp 4
    run(0.35);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(dist(game.p, foe)).toBeGreaterThan(d0 + 6);
  });
});

describe('24 nội tại mới Đợt B của Địa, Thiên, Linh cấp chạy đúng khuôn', () => {
  const kich = (when: PassiveCapDef['when'], e: Foe): void => {
    if (when === 'bao') onCrit(e);
    else if (when === 'ha') onKillPassive(e);
    else if (when === 'biDanh') onHurtPassive();
    else if (when === 'luot') onDodgePassive();
    else if (when === 'chieu') onCastPassive();
    else if (when === 'hop') onUltPassive();
  };

  for (const [id, def] of Object.entries(PASSIVES_DANG_B)) {
    const b = Object.keys(GEAR_DANG_B).find((k) => GEAR_DANG_B[k].p === id)!;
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
