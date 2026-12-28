// Bài kiểm luật Đợt 2 T111 (docs/117): nét riêng từng bộ (Trảo, Hoàn, Nỏ, Phi đao), cách dùng khéo của cả 36 chiêu, bấm ô chiêu thật castSlot, không choáng trùm, trần vật vẽ và dọn sạch khi đổi khu.
import { describe, expect, it } from 'vitest';
import { batDuocHoan, hoanThongKe } from '../../../src/combat/an-bo-hoan';
import { daLenDay, noThongKe } from '../../../src/combat/an-bo-no';
import { dangSauThuan, kichSauThuan, phiDaoThongKe, thuanThanAnhNhan } from '../../../src/combat/an-bo-phidao';
import { coDauVuot, sauLungQuai, traoThongKe } from '../../../src/combat/an-bo-trao';
import { clawBleedCount } from '../../../src/combat/dang-can';
import { addSeal, sealCount, seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { addShot } from '../../../src/core/effects';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { spawnFoe } from '../../../src/core/foes';
import { keys } from '../../../src/core/input';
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

describe('Bộ Trảo: nét riêng Dấu Vuốt, vồ nhảy theo dấu, sau lưng, chảy máu và 9 cách dùng khéo', () => {
  it('khắc Dấu Vuốt lên bầy, vồ nhảy liên tiếp qua con mồi và đánh từ sau lưng hoặc con chảy máu mạnh hơn', () => {
    camSan('trao');
    game.foes = [];
    const e1 = spawnFoe('truc', game.p.x + 42, game.p.y);
    const e2 = spawnFoe('truc', game.p.x + 115, game.p.y + 18);
    e1.born = e2.born = 0;
    e1.hp = e1.max = e2.hp = e2.max = 99999;
    addSeal('trao', e1.x, e1.y, { e: e1 });
    addSeal('trao', e2.x, e2.y, { e: e2 });
    expect(coDauVuot(e1)).toBe(true);
    expect(coDauVuot(e2)).toBe(true);
    const vo0 = traoThongKe().soVo;
    castNow('trao_linh', e1);
    run(0.7);
    expect(traoThongKe().soVo).toBeGreaterThan(vo0 + 1);
    expect(game.p.x).toBeGreaterThan(380);
    // Đòn thường gây chảy máu và nhận diện sau lưng
    camSan('trao');
    game.p.x = game.foes[0].x + 24;
    expect(sauLungQuai(game.foes[0])).toBe(true);
    camSan('trao');
    keys.KeyJ = 1;
    run(0.5);
    release();
    expect(clawBleedCount(game.foes[0]) > 0).toBe(true);
  });

  it('cách dùng khéo của cả 9 chiêu Trảo đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('trao_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('trao', k);
      const kheo = doChieu('trao', k, () => {
        if (k === 'trao_san' || k === 'trao_cuong' || k === 'trao_h') {
          addSeal('trao', game.foes[0].x, game.foes[0].y, { e: game.foes[0] });
        } else if (k === 'trao_k') {
          // Đứng sau lưng cả 3 cọc trước mặt (mặt cọc quay sang trái)
          game.p.x = game.foes[1].x + 28;
          game.p.y = game.foes[0].y;
          game.p.aim = Math.PI;
        } else {
          // Gây vết rách chảy máu bằng đòn thường ngắn
          keys.KeyJ = 1;
          run(0.35);
          release();
          game.p.attackT = 0;
          game.p.swing = null;
        }
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.24);
    }
  });

  it('Trảo không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('trao'));

  it(
    'đo cân bằng cho Trảo (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('trao', [
        ['trao_xe', 6],
        ['trao_vo', 10],
        ['trao_san', 14],
        ['trao_cuong', 18],
      ]),
    90_000,
  );
});

describe('Bộ Hoàn: nét riêng Hoàn Ảnh, nảy quái, bắt vòng và bắt hụt, khóa chậm, chặn đạn và 9 cách dùng khéo', () => {
  it('vòng nảy giữa quái quay về, đứng đúng đường thì bắt được thêm ấn và cường hóa; né đi thì bắt hụt rơi tắt', () => {
    camSan('hoan');
    const bat0 = hoanThongKe().soBat;
    const nay0 = hoanThongKe().soNay;
    const an0 = sealCount('hoan');
    castNow('hoan_linh', game.foes[0]);
    run(1.3);
    expect(hoanThongKe().soNay).toBeGreaterThan(nay0);
    expect(hoanThongKe().soBat).toBeGreaterThan(bat0);
    expect(hoanThongKe().dangTiepHoan).toBe(true);
    expect(sealCount('hoan')).toBeGreaterThan(an0);
    // Bắt hụt khi bước ra khỏi đường vòng về
    camSan('hoan');
    const hut0 = hoanThongKe().soHut;
    castNow('hoan_linh', game.foes[0]);
    run(0.06);
    game.p.x = 220;
    game.p.y = 220;
    run(1.4);
    expect(hoanThongKe().soHut).toBeGreaterThan(hut0);
  });

  it('vòng lớn trùm xuống khóa chậm quái, vòng lồng nhau chặn sạch đạn địch', () => {
    camSan('hoan');
    castNow('hoan_hon', game.foes[0]);
    run(0.35);
    expect(game.foes[0].slow).toBeGreaterThan(2.5);
    addShot({ x: game.p.x + 44, y: game.p.y, vx: -110, vy: 0, foe: 1, at: 10, r: 8, k: 'orb', l: 2 });
    const chan0 = hoanThongKe().soChanDan;
    castNow('hoan_the', game.foes[0]);
    expect(hoanThongKe().soChanDan).toBeGreaterThan(chan0);
    expect(game.shots.filter((s) => s.foe)).toHaveLength(0);
  });

  it('cách dùng khéo của cả 9 chiêu Hoàn đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('hoan_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('hoan', k);
      const kheo = doChieu('hoan', k, () => {
        batDuocHoan('kim');
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.24);
    }
  });

  it('Hoàn không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('hoan'));

  it(
    'đo cân bằng cho Hoàn (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('hoan', [
        ['hoan_song', 6],
        ['hoan_long', 10],
        ['hoan_vuc', 14],
        ['hoan_gioi', 18],
      ]),
    90_000,
  );
});

describe('Bộ Nỏ: nét riêng Cơ Quan tự bắn, xuyên nạp loạt tên, đứng yên 0,6s lên dây, bật lùi đặt bẫy và 9 cách dùng khéo', () => {
  it('Cơ Quan tự bắn tên mảnh theo nhịp thưa, chiêu xuyên Cơ Quan nạp thêm loạt tên, đứng yên 0,6s lên dây và bước đi thì tụt', () => {
    camSan('no');
    castNow('no_k', game.foes[0]);
    run(0.3);
    expect(sealCount('no')).toBeGreaterThanOrEqual(3);
    const tu0 = noThongKe().soTuBan;
    run(1.3);
    expect(noThongKe().soTuBan).toBeGreaterThan(tu0);
    expect(daLenDay()).toBe(true);
    // Di chuyển thì tụt lên dây
    keys['KeyD'] = 1;
    run(0.2);
    release();
    expect(daLenDay()).toBe(false);
    // Đứng yên lại 0,7s thì lên dây lại
    run(0.7);
    expect(daLenDay()).toBe(true);
    // Xuyên qua Cơ Quan kích hoạt loạt tên phụ
    const nap0 = noThongKe().soNapLoat;
    castNow('no_xuyen', game.foes[0]);
    expect(noThongKe().soNapLoat).toBeGreaterThan(nap0);
  });

  it('no_the bật lùi khoác khiên 12% và bỏ lại bẫy răng cưa kích nổ khi quái bước vào', () => {
    camSan('no');
    const x0 = game.p.x;
    const bay0 = noThongKe().soBayNo;
    game.foes[0].x = x0 + 26;
    game.foes[0].y = game.p.y;
    castNow('no_the', game.foes[0]);
    expect(game.p.x).toBeLessThan(x0);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.15 + 1);
    run(0.4);
    expect(noThongKe().soBayNo).toBeGreaterThan(bay0);
    expect(game.foes[0].slow).toBeGreaterThan(2);
  });

  it('cách dùng khéo của cả 9 chiêu Nỏ đều tăng sát thương rõ rệt khi đứng yên từ 0,6 giây', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('no_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('no', k);
      const kheo = doChieu('no', k, () => {
        run(0.72);
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Nỏ không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('no'));

  it(
    'đo cân bằng cho Nỏ (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('no', [
        ['no_xuyen', 6],
        ['no_bay', 10],
        ['no_tran', 14],
        ['no_than', 18],
      ]),
    90_000,
  );
});

describe('Bộ Phi đao: nét riêng Ảnh Nhận cắm đất, thuấn thân hoán chỗ mở 1s cường hóa, tề phóng dao và 9 cách dùng khéo', () => {
  it('phidao_k cắm 3 Ảnh Nhận, thuấn thân hoán chỗ bằng walkTo (không xuyên tường) mở 1s cường hóa và hết sau 1s, Ảnh Nhận tề phóng', () => {
    camSan('phi_dao');
    castNow('phidao_k', game.foes[0]);
    run(0.25);
    expect(sealCount('phi_dao')).toBeGreaterThanOrEqual(3);
    const thuan0 = phiDaoThongKe().soThuanThan;
    const x0 = game.p.x;
    const y0 = game.p.y;
    const o = thuanThanAnhNhan('gan', game.foes[0], 'phong');
    expect(o).toBeTruthy();
    expect(phiDaoThongKe().soThuanThan).toBeGreaterThan(thuan0);
    expect(Math.hypot(game.p.x - x0, game.p.y - y0)).toBeGreaterThan(10);
    expect(dangSauThuan()).toBe(true);
    // Hết cửa sổ sau 1,1 giây
    run(1.1);
    expect(dangSauThuan()).toBe(false);
    // Mọi Ảnh Nhận cùng phóng dao về mục tiêu
    const te0 = phiDaoThongKe().soTePhong;
    castNow('phidao_linh', game.foes[0]);
    expect(phiDaoThongKe().soTePhong).toBeGreaterThanOrEqual(te0 + 3);
  });

  it('phidao_the thuấn thân thoát ra Ảnh Nhận xa quái nhất, khoác khiên 12% và mở 1s cường hóa', () => {
    camSan('phi_dao');
    addSeal('phi_dao', 250, 330);
    addSeal('phi_dao', 420, 330);
    const thoat0 = phiDaoThongKe().soThoatThan;
    castNow('phidao_the', game.foes[0]);
    expect(phiDaoThongKe().soThoatThan).toBeGreaterThan(thoat0);
    expect(game.p.x).toBeLessThan(300);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.15 + 1);
    expect(dangSauThuan()).toBe(true);
  });

  it('cách dùng khéo của cả 9 chiêu Phi đao đều tăng sát thương rõ rệt sau khi thuấn thân', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('phidao_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('phi_dao', k);
      const kheo = doChieu('phi_dao', k, () => {
        kichSauThuan(1.0);
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Phi đao không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('phi_dao'));

  it(
    'đo cân bằng cho Phi đao (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('phi_dao', [
        ['phidao_quat', 6],
        ['phidao_thuan', 10],
        ['phidao_vuc', 14],
        ['phidao_thien', 18],
      ]),
    90_000,
  );
});

describe('bấm ô chiêu thật khi cầm binh khí Đợt 2', () => {
  for (const d of ['trao', 'hoan', 'no', 'phi_dao'] as DangId[])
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
