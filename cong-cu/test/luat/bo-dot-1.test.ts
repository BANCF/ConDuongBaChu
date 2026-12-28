// Bài kiểm luật Đợt 1 T111 (docs/117): nét riêng từng bộ (Phiến, Liêm, Cầm, Phất trần), cách dùng khéo của cả 36 chiêu, không choáng trùm, trần vật vẽ và dọn sạch khi đổi khu.
import { describe, expect, it } from 'vitest';
import { camThongKe, gayAmCam } from '../../../src/combat/an-bo-cam';
import { coHonNgan, liemThongKe } from '../../../src/combat/an-bo-liem';
import { phatTranThongKe } from '../../../src/combat/an-bo-phattran';
import { coLocNhap, phienThongKe, trangThaiMatGio } from '../../../src/combat/an-bo-phien';
import { addSeal, sealCount, sealsOf, seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { addShield } from '../../../src/core/damage';
import { addShot } from '../../../src/core/effects';
import { spawnFoe } from '../../../src/core/foes';
import { keys } from '../../../src/core/input';
import { dist } from '../../../src/core/math';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { BO_PRE } from '../../../src/data/bo-binh';
import { SKILLS } from '../../../src/data/skills';
import { GEAR } from '../../../src/data/trang-bi';
import { castSlots } from '../../../src/core/rules';
import { castNow, castSlot } from '../../../src/skills';
import type { DangId } from '../../../src/types';
import { damageDuring, dummies, open, release, run } from '../san';

const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];
const mon = (d: DangId) => Object.keys(GEAR).find((b) => GEAR[b].dang === d && GEAR[b].cap === 0)!;
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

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

describe('Bộ Phiến: nét riêng Mắt Gió, nhập lốc, thổi bạt đạn và 9 cách dùng khéo', () => {
  it('Mắt Gió hút nhẹ quái, bị quạt đẩy bay cắt quái và hai ấn chạm nhau nhập thành lốc lớn hơn', () => {
    camSan('phien');
    game.foes = [];
    const e = spawnFoe('truc', 392, 330);
    e.born = 0;
    e.hp = e.max = 99999;
    addSeal('phien', 368, 330);
    addSeal('phien', 418, 330);
    const x0 = e.x;
    run(0.4);
    expect(Math.abs(e.x - 368)).toBeLessThan(Math.abs(x0 - 368) + 6);
    const nhap0 = phienThongKe().soNhap;
    const day0 = phienThongKe().soDay;
    game.p.aim = 0;
    castNow('phien_linh', e);
    run(0.8);
    expect(phienThongKe().soDay).toBeGreaterThan(day0);
    expect(phienThongKe().soNhap).toBeGreaterThan(nhap0);
    expect(coLocNhap()).toBe(true);
    expect(sealsOf('phien').some((o) => trangThaiMatGio(o).cap >= 2)).toBe(true);
  });

  it('chiêu quạt thổi bạt đạn địch', () => {
    camSan('phien');
    addShot({ x: 375, y: 318, vx: -120, vy: 0, foe: 1, at: 10, r: 8, k: 'orb', l: 2 });
    const truoc = phienThongKe().soBatDan;
    castNow('phien_the', game.foes[0]);
    expect(phienThongKe().soBatDan).toBeGreaterThan(truoc);
    expect(game.shots.filter((s) => s.foe)).toHaveLength(0);
  });

  it('cách dùng khéo của cả 9 chiêu Phiến đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('phien_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('phien', k);
      const kheo = doChieu('phien', k, () => {
        if (k === 'phien_k') {
          const t = game.foes[0];
          addSeal('phien', t.x + Math.cos(1.65) * 44, t.y + Math.sin(1.65) * 30);
        } else {
          trangThaiMatGio(sealsOf('phien')[0]).cap = 2;
        }
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.22);
    }
  });

  it('Phiến không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('phien'));
});

describe('Bộ Liêm: nét riêng Hồn Ngân rìa lưỡi, gặt thu về hồi máu, dưới 30% máu và 9 cách dùng khéo', () => {
  it('đòn thường ở rìa lưỡi khắc Hồn Ngân; chiêu gặt thu về chém dọc đường và hồi máu tối đa 6%', () => {
    camSan('liem');
    game.foes = [];
    const e = spawnFoe('truc', game.p.x + 48, game.p.y);
    e.born = 0;
    e.hp = e.max = 99999;
    game.p.aim = 0;
    const khac0 = liemThongKe().soKhacRia;
    keys.KeyJ = 1;
    run(1.1);
    release();
    expect(liemThongKe().soKhacRia).toBeGreaterThan(khac0);
    expect(coHonNgan(e)).toBe(true);
    const giua = spawnFoe('truc', game.p.x + 24, game.p.y);
    giua.born = 0;
    giua.hp = giua.max = 99999;
    game.p.hp = game.p.max * 0.5;
    const hp0 = game.p.hp;
    const giuaHp0 = giua.hp;
    const gat0 = liemThongKe().soGat;
    castNow('liem_linh', e);
    run(0.7);
    expect(liemThongKe().soGat).toBeGreaterThan(gat0);
    expect(giua.hp).toBeLessThan(giuaHp0);
    expect(game.p.hp).toBeGreaterThan(hp0);
    expect(game.p.hp - hp0).toBeLessThanOrEqual(game.p.max * 0.061);
  });

  it('gặt quái dưới 30% máu mạnh hẳn, còn trùm chỉ tăng nhẹ không giết ngay', () => {
    const gatt = (laBoss: boolean, tiLeMau: number) => {
      camSan('liem');
      game.p.crit = 0;
      game.foes = [];
      const f = spawnFoe(laBoss ? 'boss' : 'truc', game.p.x + 70, game.p.y);
      f.born = 0;
      f.max = 10000;
      f.hp = 10000 * tiLeMau;
      addSeal('liem', f.x, f.y, { e: f });
      addSeal('liem', f.x, f.y, { e: f });
      const truoc = f.hp;
      castNow('liem_linh', f);
      run(0.6);
      return { mat: truoc - f.hp, dead: f.dead };
    };
    const thuongDay = gatt(false, 0.8);
    const thuongYeu = gatt(false, 0.25);
    expect(thuongYeu.mat / thuongDay.mat).toBeGreaterThan(1.38);
    const bossDay = gatt(true, 0.8);
    const bossYeu = gatt(true, 0.25);
    expect(bossYeu.dead).toBeFalsy();
    expect(bossYeu.mat / bossDay.mat).toBeGreaterThan(1.08);
    expect(bossYeu.mat / bossDay.mat).toBeLessThan(1.25);
  });

  it('cách dùng khéo của cả 9 chiêu Liêm đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('liem_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('liem', k);
      const kheo = doChieu('liem', k, () => {
        if (k === 'liem_k' || k === 'liem_hoanh') {
          for (const f of game.foes) {
            f.x = game.p.x + 86;
          }
        } else if (k === 'liem_linh') {
          for (const f of game.foes) {
            f.k = 'truc';
            f.max = 999999;
            f.hp = f.max * 0.2;
          }
        } else if (k === 'liem_the') {
          game.foes[0].x = game.p.x + 18;
          game.foes[0].y = game.p.y;
        } else if (k === 'liem_hon' || k === 'liem_truy') {
          game.foes[0].x = game.p.x + 84;
          addSeal('liem', game.foes[0].x, game.foes[0].y, { e: game.foes[0] });
        } else {
          addSeal('liem', game.foes[0].x, game.foes[0].y, { e: game.foes[0] });
        }
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.24);
    }
  });

  it('Liêm không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('liem'));
});

describe('Bộ Cầm: nét riêng Huyền Âm, hòa âm, lạc điệu, ru ngủ, nâng nhịp và 9 cách dùng khéo', () => {
  it('đan hai chiêu khác nhau thành hòa âm mạnh hơn, lặp cùng một chiêu thành lạc điệu yếu đi', () => {
    const thuong = doChieu('cam', 'cam_linh');
    const hoa = doChieu('cam', 'cam_linh', () => {
      gayAmCam('cam_k');
    });
    const lac = doChieu('cam', 'cam_linh', () => {
      gayAmCam('cam_linh');
    });
    expect(hoa / thuong).toBeGreaterThan(1.3);
    expect(lac / thuong).toBeLessThan(0.82);
    expect(camThongKe().soLacDieu).toBeGreaterThan(0);
  });

  it('chiêu ru ngủ làm chậm mạnh, chiêu nâng nhịp tăng tốc và hồi linh lực, chiêu hợp 5 dây mạnh hơn 3 dây', () => {
    camSan('cam');
    game.p.mp = 40;
    castNow('cam_the', game.foes[0]);
    expect(game.p.haste).toBeGreaterThan(3);
    expect(game.p.mp).toBeGreaterThan(40);
    castNow('cam_hon', game.foes[0]);
    run(0.4);
    expect(game.foes[0].slow).toBeGreaterThan(2.5);
    const baDay = doChieu('cam', 'cam_h');
    const namDay = doChieu('cam', 'cam_h', () => {
      seedSeals('cam', 5);
    });
    expect(namDay).toBeGreaterThan(baDay * 1.15);
  });

  it('cách dùng khéo (hòa âm) của cả 9 chiêu Cầm đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('cam_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('cam', k);
      const kheo = doChieu('cam', k, () => {
        seedSeals('cam', 5);
        gayAmCam(k === 'cam_k' ? 'cam_linh' : 'cam_k');
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.28);
    }
  });

  it('Cầm không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('cam'));
});

describe('Bộ Phất trần: nét riêng Nút Vân Ti, sợi tơ cứa chậm, giật tơ, siết vòng, cuốn đạn và 9 cách dùng khéo', () => {
  it('sợi tơ giữa các Nút Vân Ti cứa và làm chậm quái băng qua; giật kéo quái; siết khép vòng; cuốn đạn hóa nút mới', () => {
    camSan('phat_tran');
    game.foes = [];
    const e = spawnFoe('truc', 390, 330);
    e.born = 0;
    e.hp = e.max = 99999;
    addSeal('phat_tran', 390, 290);
    addSeal('phat_tran', 390, 370);
    const cua0 = phatTranThongKe().soCuaTo;
    const hp0 = e.hp;
    run(0.3);
    expect(phatTranThongKe().soCuaTo).toBeGreaterThan(cua0);
    expect(e.slow).toBeGreaterThan(1);
    expect(e.hp).toBeLessThan(hp0);
    const giat0 = phatTranThongKe().soGiat;
    castNow('phattran_linh', e);
    run(0.4);
    expect(phatTranThongKe().soGiat).toBeGreaterThan(giat0);
    const kcTruoc = dist(sealsOf('phat_tran')[0], sealsOf('phat_tran')[1]);
    castNow('phattran_hon', e);
    const kcSau = dist(sealsOf('phat_tran')[0], sealsOf('phat_tran')[1]);
    expect(kcSau).toBeLessThan(kcTruoc * 0.8);
    const nut0 = sealCount('phat_tran');
    addShot({ x: game.p.x + 42, y: game.p.y, vx: -100, vy: 0, foe: 1, at: 10, r: 8, k: 'orb', l: 2 });
    castNow('phattran_the', e);
    expect(game.shots.filter((s) => s.foe)).toHaveLength(0);
    expect(sealCount('phat_tran')).toBeGreaterThan(nut0);
  });

  it('cách dùng khéo của cả 9 chiêu Phất trần đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('phattran_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('phat_tran', k);
      const kheo = doChieu('phat_tran', k, () => {
        addSeal('phat_tran', game.foes[0].x + 25, game.foes[0].y + 20);
        for (const f of game.foes) {
          f.slow = 3;
        }
        addShield(game.p.max * 0.1, 4);
        addShot({ x: game.p.x + 45, y: game.p.y, vx: -90, vy: 0, foe: 1, at: 8, r: 8, k: 'orb', l: 2 });
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.24);
    }
  });

  it('Phất trần không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('phat_tran'));
});

describe('bấm ô chiêu thật khi cầm binh khí có bộ riêng', () => {
  for (const d of ['phien', 'liem', 'cam', 'phat_tran'] as DangId[])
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
