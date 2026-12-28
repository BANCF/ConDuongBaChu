// Bài kiểm luật Đợt 4 T111 (docs/117): nét riêng từng bộ (Phủ, Côn, Kích, Đinh ba), cách dùng khéo của cả 36 chiêu, bấm ô chiêu thật castSlot, không choáng trùm, trần vật vẽ và dọn sạch khi đổi khu.
import { describe, expect, it } from 'vitest';
import { conThongKe, datNhipCon } from '../../../src/combat/an-bo-con';
import { dinhBaThongKe, duBaLop, ghiLopSong, soLopSong } from '../../../src/combat/an-bo-dinhba';
import { coChienKy, kichThongKe, vuaLaoToiKich } from '../../../src/combat/an-bo-kich';
import { laDonHa, phuThongKe } from '../../../src/combat/an-bo-phu';
import { addSeal, sealCount, seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { addShot } from '../../../src/core/effects';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { dist } from '../../../src/core/math';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { castSlots, isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { BO_PRE } from '../../../src/data/bo-binh';
import { ARTS } from '../../../src/data/cong-phap';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { SKILLS_CAO } from '../../../src/data/skills-cao';
import { SKILLS_TAN } from '../../../src/data/skills-tan';
import { GEAR } from '../../../src/data/trang-bi';
import { castNow, castSlot } from '../../../src/skills';
import type { BoId, DangId, WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, release, run } from '../san';

const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];
const mon = (d: DangId) => Object.keys(GEAR).find((b) => GEAR[b].dang === d && GEAR[b].cap === 0)!;
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const weaponOfRef = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

function camSan(d: DangId, n = 1) {
  setProgress(defaultProgress());
  open({ wp: [meCua(d)], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', n);
  prog.gear.eq.wp = { b: mon(d), g: 0, r: 0, af: [] } as never;
  dummies(RING);
}

function doChieu(d: DangId, k: string, setup?: () => void): number {
  return mean(
    [1, 2, 3, 4].map((n) => {
      camSan(d, n);
      seedSeals(d, 3);
      setup?.();
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.2);
      });
    }),
  );
}

function castPowerBo(k: string, bo: BoId): number {
  const w = meCua(bo);
  const laDang = bo !== w;
  return mean(
    [1, 2, 3, 4].map((n) => {
      setProgress(defaultProgress());
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', n);
      if (laDang) {
        prog.gear.eq.wp = { b: mon(bo as DangId), g: 0, r: 0, af: [] } as never;
      }
      dummies(RING);
      seedSeals(bo, 3);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.5);
      });
    }),
  );
}

function artWorldDamageBo(d: DangId, art: string | null, g: number, n: number): number {
  const w = meCua(d);
  setProgress(defaultProgress());
  open({ wp: [w], path: ['linh', 'the', 'hon'], root: ['phong'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  dummies(RING);
  [prog.realm, prog.stage] = TU_VI_CAN[g];
  prog.gear.eq.wp = { b: mon(d), g: 0, r: 0, af: [] } as never;
  prog.mastery[d] = 900;
  prog.mastery[w] = 900;
  refreshHeroStats(true);
  if (art) {
    prog.arts.known[art] = { t: 1, x: 0 };
    equipArt(art, 'chu');
  }
  Object.assign(game.p, { atk: 20, crit: 0.12, comboMul: 1, skillMul: 1, elMul: {}, pen: 0, max: 200 });
  seedSeals(d, 3);
  const dmg = damageDuring(() => {
    keys.KeyJ = 1;
    run(24, (i) => {
      const p = game.p;
      p.hp = p.max * 0.65;
      p.mp = p.mpMax;
      p.x = 340;
      p.y = 330;
      if (i % 90 === 0) {
        castSlot((i / 90) % 3);
      }
      if (i % 300 === 150) {
        dodgeRoll();
      }
      if (i % 300 === 299) {
        p.shieldHp = 0;
        p.invulnT = 0;
        hurtHero(10);
      }
    });
  });
  release();
  setProgress(defaultProgress());
  return dmg;
}

const ALL_REF = { ...SKILLS_TAN, ...SKILLS_CAO };
const gocCache: Partial<Record<WeaponId, Record<string, number>>> = {};
const tbCache: Record<number, number> = {};

function gocCua(w: WeaponId): Record<string, number> {
  if (!gocCache[w]) {
    const r: Record<string, number> = {};
    for (const q of ['k', 'linh', 'the', 'hon', 'h']) {
      r[q] = castPowerBo(`${w}_${q}`, w);
    }
    gocCache[w] = r;
  }
  return gocCache[w]!;
}

function tbSach(g: number): number {
  if (tbCache[g] === undefined) {
    const list = Object.keys(ALL_REF).filter((id) => ALL_REF[id].g === g);
    tbCache[g] = mean(list.map((id) => castPowerBo(id, weaponOfRef(id))));
  }
  return tbCache[g];
}

function kiemCanBangBo(d: DangId, sach: readonly (readonly [string, number])[]) {
  const pre = BO_PRE[d];
  const me = meCua(d);
  const goc = gocCua(me);
  let sumBo = 0;
  let sumGoc = 0;
  const rows: string[] = [];
  const bad: string[] = [];
  for (const q of ['k', 'linh', 'the', 'hon', 'h']) {
    const v = castPowerBo(`${pre}_${q}`, d);
    const r = v / goc[q];
    sumBo += v;
    sumGoc += goc[q];
    rows.push(`${pre}_${q}: ${v.toFixed(1)} vs ${me}_${q} ${goc[q].toFixed(1)} (${(r * 100).toFixed(1)}%)`);
    if (r < 0.85 || r > 1.15) {
      bad.push(`${pre}_${q}: ${(r * 100).toFixed(1)}%`);
    }
  }
  const tot = sumBo / sumGoc;
  rows.push(`${pre} TONG: ${(tot * 100).toFixed(1)}%`);
  if (tot < 0.93 || tot > 1.07) {
    bad.push(`${pre} TONG: ${(tot * 100).toFixed(1)}%`);
  }
  for (const [k, g] of sach) {
    const tb = tbSach(g);
    const v = castPowerBo(k, d);
    const diff = (v / tb - 1) * 100;
    rows.push(`${k}(g${g}): ${v.toFixed(1)} vs tb=${tb.toFixed(1)} (${diff.toFixed(1)}%)`);
    if (Math.abs(v - tb) / tb >= 0.12) {
      bad.push(`${k}(g${g}): ${diff.toFixed(1)}%`);
    }
  }
  for (const id of Object.keys(ARTS).filter((x) => ARTS[x].bo === d)) {
    const g = ARTS[id].g;
    const [lo, hi] = g === 10 ? [0.16, 0.26] : [0.24, 0.36];
    const base = mean([1, 2, 3].map((n) => artWorldDamageBo(d, null, g, n)));
    const withArt = mean([1, 2, 3].map((n) => artWorldDamageBo(d, id, g, n)));
    const gain = withArt / base - 1;
    rows.push(`${id}(g${g}): ${(gain * 100).toFixed(1)}%`);
    if (gain < lo || gain > hi) {
      bad.push(`${id}(g${g}): ${(gain * 100).toFixed(1)}%`);
    }
  }
  console.log(rows.join('\n'));
  expect(bad).toEqual([]);
}

function kiemKhongChoangVaDonKhu(d: DangId) {
  const pre = BO_PRE[d];
  setProgress(defaultProgress());
  open({ wp: [meCua(d)], root: ['phong'], path: ['linh', 'the', 'hon'] }, 'world', 1);
  enterZone('bt_nguyen', null);
  prog.gear.eq.wp = { b: mon(d), g: 0, r: 0, af: [] } as never;
  game.foes = [];
  const boss = spawnFoe('boss', 400, 330);
  boss.born = 0;
  boss.hp = boss.max = 999999;
  game.p.x = 340;
  game.p.y = 330;
  for (const k of Object.keys(SKILLS).filter((q) => q.startsWith(pre + '_'))) {
    game.fx = [];
    game.shots = [];
    seedSeals(d, 3);
    boss.stun = 0;
    castNow(k, boss);
    let peak = 0;
    run(1.2, () => {
      expect(boss.stun, `trùm bị choáng bởi ${k}`).toBeLessThanOrEqual(0);
      peak = Math.max(peak, game.fx.length + game.shots.length);
    });
    expect(peak, `${k} vượt trần 60 vật cùng lúc (${peak})`).toBeLessThanOrEqual(60);
  }
  seedSeals(d, 2);
  expect(sealCount(d)).toBeGreaterThan(0);
  enterZone('bt_thon', null);
  expect(game.seals).toHaveLength(0);
  expect(game.fx).toHaveLength(0);
}

describe('Bộ Phủ: nét riêng Lưỡi Phủ Cắm bật bay về tay, đòn đốn hạ địch <40% máu (kể cả trùm, không giết thẳng) và 9 cách dùng khéo', () => {
  it('phu_k cắm 3 Lưỡi Phủ; phu_linh gọi bật bay xoay về tay cắt quái trên đường về; trùm <40% máu chịu đau hơn nhưng không bị giết thẳng', () => {
    camSan('phu');
    game.foes = [];
    const giua = spawnFoe('truc', game.p.x + 52, game.p.y);
    giua.born = 0;
    giua.hp = giua.max = 99999;
    addSeal('phu', game.p.x + 115, game.p.y);
    const hp0 = giua.hp;
    const bat0 = phuThongKe().soBatVe;
    castNow('phu_linh', giua);
    run(0.35);
    expect(phuThongKe().soBatVe).toBeGreaterThan(bat0);
    expect(giua.hp).toBeLessThan(hp0);
    // Trùm còn 30% máu (<40%) chịu đòn đốn hạ mạnh hơn, vẫn sống (không giết thẳng)
    game.foes = [];
    const boss = spawnFoe('boss', game.p.x + 42, game.p.y);
    boss.born = 0;
    boss.max = 100000;
    boss.hp = 30000;
    expect(laDonHa(boss)).toBe(true);
    const don0 = phuThongKe().soDonHa;
    castNow('phu_k', boss);
    run(0.45);
    expect(phuThongKe().soDonHa).toBeGreaterThan(don0);
    expect(boss.dead).toBeFalsy();
    expect(boss.hp).toBeGreaterThan(20000);
    expect(sealCount('phu')).toBeGreaterThanOrEqual(3);
  });

  it('cách dùng khéo (địch dưới 40% sinh lực) của cả 9 chiêu Phủ đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('phu_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('phu', k);
      const kheo = doChieu('phu', k, () => {
        // cọc gỗ tự đầy sinh lực lại mỗi khung hình nên phải giữ nó ở 35%
        for (const f of game.foes) {
          Object.defineProperty(f, 'hp', { get: () => f.max * 0.35, set: () => {} });
        }
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Phủ không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('phu'));

  it(
    'đo cân bằng cho Phủ (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('phu', [
        ['phu_che', 6],
        ['phu_don', 10],
        ['phu_lam', 14],
        ['phu_khai', 18],
      ]),
    90_000,
  );
});

describe('Bộ Côn: nét riêng Côn Ảnh Hộ Thân đỡ đạn/đòn vỡ một khúc, đánh nhịp ba không ngắt quá 5 giây và 9 cách dùng khéo', () => {
  it('Côn Ảnh vỡ một khúc khi đỡ đạn địch hoặc bị đánh; mỗi chiêu thứ ba trong 5 giây kích nhịp ba, quá 5 giây thì đứt chuỗi', () => {
    camSan('con');
    seedSeals('con', 3);
    expect(sealCount('con')).toBe(3);
    // Đạn địch bay sát thân -> vỡ 1 khúc Côn Ảnh chắn đạn
    const dan0 = conThongKe().soVoDoDan;
    addShot({ x: game.p.x + 34, y: game.p.y, vx: -40, vy: 0, foe: 1, at: 10, l: 1, r: 6, k: 'orb', c: '#ff6060' });
    run(0.15);
    expect(conThongKe().soVoDoDan).toBe(dan0 + 1);
    expect(sealCount('con')).toBe(2);
    // Bị đánh -> vỡ thêm 1 khúc Côn Ảnh đỡ một phần đòn
    const don0 = conThongKe().soVoDoDon;
    game.p.invulnT = 0;
    hurtHero(10);
    run(0.1);
    expect(conThongKe().soVoDoDon).toBe(don0 + 1);
    expect(sealCount('con')).toBe(1);
    // Đánh nhịp ba: chiêu 1 -> nhip=1, chiêu 2 -> nhip=2, chiêu 3 -> kích nhịp ba!
    const ba0 = conThongKe().soNhipBa;
    castNow('con_k', game.foes[0]);
    expect(conThongKe().nhip).toBe(1);
    castNow('con_linh', game.foes[0]);
    expect(conThongKe().nhip).toBe(2);
    castNow('con_the', game.foes[0]);
    expect(conThongKe().soNhipBa).toBe(ba0 + 1);
    expect(conThongKe().nhip).toBe(0);
    // Quá 5,2 giây không đánh -> nhịp đứt về 0
    castNow('con_k', game.foes[0]);
    expect(conThongKe().nhip).toBe(1);
    run(5.2);
    expect(conThongKe().nhip).toBe(0);
  });

  it('cách dùng khéo (chiêu thứ ba trong chuỗi 5 giây) của cả 9 chiêu Côn đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('con_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('con', k);
      const kheo = doChieu('con', k, () => {
        datNhipCon(2);
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Côn không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('con'));

  it(
    'đo cân bằng cho Côn (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('con', [
        ['con_hoa', 6],
        ['con_dai', 10],
        ['con_vien', 14],
        ['con_thien', 18],
      ]),
    90_000,
  );
});

describe('Bộ Kích: nét riêng Chiến Kỳ Ấn, lưỡi ngạnh móc kéo quái về, đánh từ cách >= 90 hay vừa lao tới và 9 cách dùng khéo', () => {
  it('cắm Chiến Kỳ Ấn, móc kéo con mồi về gần bằng lưỡi ngạnh; đánh con mang cờ từ cách >=90 hay ngay sau lướt né mạnh thêm', () => {
    camSan('kich');
    game.foes = [];
    const e1 = spawnFoe('truc', game.p.x + 105, game.p.y);
    e1.born = 0;
    e1.hp = e1.max = 99999;
    addSeal('kich', e1.x, e1.y, { e: e1 });
    expect(coChienKy(e1)).toBe(true);
    const kc0 = dist(game.p, e1);
    const moc0 = kichThongKe().soMocKeo;
    const xa0 = kichThongKe().soXa90;
    castNow('kich_linh', e1);
    run(0.35);
    expect(kichThongKe().soMocKeo).toBeGreaterThan(moc0);
    expect(kichThongKe().soXa90).toBeGreaterThan(xa0);
    expect(dist(game.p, e1)).toBeLessThan(kc0 - 10);
    // Lướt né mở 1,5 giây lao tới rồi tắt
    expect(vuaLaoToiKich()).toBe(false);
    dodgeRoll();
    run(0.35);
    expect(vuaLaoToiKich()).toBe(true);
    run(1.65);
    expect(vuaLaoToiKich()).toBe(false);
  });

  it('cách dùng khéo (sau lướt né hay từ cách >=90) của cả 9 chiêu Kích đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('kich_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('kich', k);
      const kheo = doChieu('kich', k, () => {
        game.p.aim = 0;
        dodgeRoll();
        run(0.24);
        // Trả người về chỗ cũ và đặt lại p.aim (lướt làm đổi hướng ngắm)
        game.p.x = 340;
        game.p.y = 330;
        game.p.aim = 0;
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
    // Kiểm thêm điều kiện đứng cách con mang Chiến Kỳ Ấn từ 90 đơn vị trở lên
    const gan = doChieu('kich', 'kich_k');
    const xa = mean(
      [1, 2, 3, 4].map((n) => {
        camSan('kich', n);
        for (const f of game.foes) {
          f.x += 70;
        }
        seedSeals('kich', 3);
        game.p.aim = 0;
        return damageDuring(() => {
          castNow('kich_k', game.foes[0]);
          run(5.2);
        });
      }),
    );
    expect(xa / gan, `kich_k cách >=90 (${xa.toFixed(1)}) vs gần (${gan.toFixed(1)})`).toBeGreaterThan(1.25);
  });

  it('Kích không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('kich'));

  it(
    'đo cân bằng cho Kích (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('kich', [
        ['kich_moc', 6],
        ['kich_xung', 10],
        ['kich_tran', 14],
        ['kich_tuong', 18],
      ]),
    90_000,
  );
});

describe('Bộ Đinh ba: nét riêng Xoáy Triều hút nhẹ, ba lớp sóng nối nhau kích Tam Trùng Triều và 9 cách dùng khéo', () => {
  it('Xoáy Triều hút nhẹ quái thường lại gần tâm xoáy; trúng đủ 3 lớp sóng kích Tam Trùng Triều', () => {
    camSan('dinh_ba');
    game.foes = [];
    const e1 = spawnFoe('truc', game.p.x + 84, game.p.y);
    e1.born = 0;
    e1.hp = e1.max = 99999;
    addSeal('dinh_ba', game.p.x + 40, game.p.y);
    const kc0 = dist(e1, { x: game.p.x + 40, y: game.p.y });
    const hut0 = dinhBaThongKe().soHut;
    run(0.7);
    expect(dinhBaThongKe().soHut).toBeGreaterThan(hut0);
    expect(dist(e1, { x: game.p.x + 40, y: game.p.y })).toBeLessThan(kc0 - 5);
    // Chiêu đi thành 3 lớp sóng nối nhau -> sau 3 lớp đạt đủ 3 tầng Tam Trùng Triều
    expect(soLopSong(e1)).toBe(0);
    expect(duBaLop(e1)).toBe(false);
    const ba0 = dinhBaThongKe().soDuBaLop;
    castNow('dinhba_k', e1);
    run(0.5);
    expect(soLopSong(e1)).toBe(3);
    expect(duBaLop(e1)).toBe(true);
    expect(dinhBaThongKe().soDuBaLop).toBeGreaterThan(ba0);
  });

  it('cách dùng khéo (con đã trúng đủ ba lớp sóng) của cả 9 chiêu Đinh ba đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('dinhba_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('dinh_ba', k);
      const kheo = doChieu('dinh_ba', k, () => {
        for (const f of game.foes) {
          ghiLopSong(f, 3);
        }
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Đinh ba không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('dinh_ba'));

  it(
    'đo cân bằng cho Đinh ba (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('dinh_ba', [
        ['dinhba_ba', 6],
        ['dinhba_xoay', 10],
        ['dinhba_trieu', 14],
        ['dinhba_hai', 18],
      ]),
    90_000,
  );
});

describe('bấm ô chiêu thật khi cầm binh khí Đợt 4', () => {
  for (const d of ['phu', 'con', 'kich', 'dinh_ba'] as DangId[])
    it(`${d}: đủ 3 khí ấn của bộ thì chiêu Hợp ra, thiếu ấn thì không`, () => {
      const ra = (an: number) => {
        camSan(d);
        prog.mastery[d] = 99999;
        game.p.mp = game.p.mpMax = 9999;
        seedSeals(d, an);
        const k = `${BO_PRE[d]}_h`;
        const i = castSlots().indexOf(k);
        expect(i, 'chiêu Hợp nằm trong ô').toBeGreaterThanOrEqual(0);
        castSlot(i);
        return (game.p.cd[k] ?? 0) > 0;
      };
      expect(ra(3)).toBe(true);
      expect(ra(1)).toBe(false);
    });
});
