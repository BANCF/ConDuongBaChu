// Bài kiểm luật Đợt 3 T111 (docs/117): nét riêng từng bộ (Song kiếm, Trọng kiếm, Nhuyễn kiếm, Loan đao), cách dùng khéo của cả 36 chiêu, bấm ô chiêu thật castSlot, không choáng trùm, trần vật vẽ và dọn sạch khi đổi khu.
import { describe, expect, it } from 'vitest';
import { dangChayLoanDao, loanDaoBoThongKe } from '../../../src/combat/an-bo-loandao';
import { coNganXa, nhuyenKiemThongKe, vuaLuotNhuyenKiem } from '../../../src/combat/an-bo-nhuyenkiem';
import { ghiTheSongKiem, songKiemThongKe } from '../../../src/combat/an-bo-songkiem';
import { trongKiemThongKe, vuaBiDanhTrongKiem } from '../../../src/combat/an-bo-trongkiem';
import { addSeal, sealCount, seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { equipArt } from '../../../src/core/cong-phap';
import { addShield, hurtHero } from '../../../src/core/damage';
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

const THE_SONGKIEM: Record<string, 'duong' | 'am' | 'hop'> = {
  songkiem_k: 'duong',
  songkiem_linh: 'am',
  songkiem_the: 'duong',
  songkiem_hon: 'am',
  songkiem_h: 'hop',
  songkiem_giao: 'duong',
  songkiem_cuc: 'am',
  songkiem_nghi: 'duong',
  songkiem_thai: 'am',
};

describe('Bộ Song kiếm: nét riêng Song Kiếm Ảnh, Âm Dương luân phiên 4 giây và 9 cách dùng khéo', () => {
  it('ra chiêu khác thế trong 4 giây kích hoạt luân phiên mạnh thêm, cùng thế hoặc quá 4 giây thì không', () => {
    camSan('song_kiem');
    castNow('songkiem_k', game.foes[0]);
    run(0.35);
    expect(sealCount('song_kiem')).toBeGreaterThanOrEqual(3);
    expect(songKiemThongKe().theTruoc).toBe('duong');
    const luan0 = songKiemThongKe().soLuanPhien;
    // Khác thế (Dương -> Âm) trong 4s -> kích hoạt luân phiên
    castNow('songkiem_linh', game.foes[0]);
    expect(songKiemThongKe().soLuanPhien).toBe(luan0 + 1);
    expect(songKiemThongKe().dangLuanPhien).toBe(true);
    // Cùng thế (Âm -> Âm) -> không kích hoạt luân phiên
    const luan1 = songKiemThongKe().soLuanPhien;
    castNow('songkiem_hon', game.foes[0]);
    expect(songKiemThongKe().soLuanPhien).toBe(luan1);
    expect(songKiemThongKe().dangLuanPhien).toBe(false);
    // Quá 4,2 giây -> hết hạn luân phiên
    run(4.2);
    expect(songKiemThongKe().conHan).toBe(false);
    const luan2 = songKiemThongKe().soLuanPhien;
    castNow('songkiem_the', game.foes[0]);
    expect(songKiemThongKe().soLuanPhien).toBe(luan2);
  });

  it('cách dùng khéo (luân phiên Âm Dương) của cả 9 chiêu Song kiếm đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('songkiem_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('song_kiem', k);
      const the = THE_SONGKIEM[k];
      const kheo = doChieu('song_kiem', k, () => {
        ghiTheSongKiem(the === 'duong' ? 'am' : 'duong');
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Song kiếm không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('song_kiem'));

  it(
    'đo cân bằng cho Song kiếm (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('song_kiem', [
        ['songkiem_giao', 6],
        ['songkiem_cuc', 10],
        ['songkiem_nghi', 14],
        ['songkiem_thai', 18],
      ]),
    90_000,
  );
});

describe('Bộ Trọng kiếm: nét riêng Thạch Trụ vỡ bắn mảnh đá, chịu đòn (hoặc khiên đỡ) trả trong 2 giây và 9 cách dùng khéo', () => {
  it('trongkiem_k dựng 3 Thạch Trụ; chém trúng trụ thì trụ vỡ bắn mảnh đá xuyên quái phía sau; bị đánh hoặc khiên đỡ mở 2 giây phản đòn', () => {
    camSan('trong_kiem');
    game.foes = [];
    const truoc = spawnFoe('truc', game.p.x + 36, game.p.y);
    const sau = spawnFoe('truc', game.p.x + 112, game.p.y);
    truoc.born = sau.born = 0;
    truoc.hp = truoc.max = sau.hp = sau.max = 99999;
    castNow('trongkiem_k', truoc);
    run(0.35);
    expect(sealCount('trong_kiem')).toBeGreaterThanOrEqual(3);
    const sauHp0 = sau.hp;
    const vo0 = trongKiemThongKe().soVoTru;
    castNow('trongkiem_linh', truoc);
    run(0.45);
    expect(trongKiemThongKe().soVoTru).toBeGreaterThan(vo0);
    expect(sau.hp).toBeLessThan(sauHp0);
    // Khiên đỡ hết đòn vẫn bật phản đòn trong 2 giây rồi tắt sau 2,2 giây
    game.p.invulnT = 0;
    addShield(game.p.max * 0.15, 5);
    const hp0 = game.p.hp;
    hurtHero(10);
    expect(game.p.hp).toBe(hp0);
    expect(vuaBiDanhTrongKiem()).toBe(true);
    // hết quái để không còn ai đánh thêm trong lúc chờ hết 2 giây
    game.foes = [];
    run(2.2);
    expect(vuaBiDanhTrongKiem()).toBe(false);
  });

  it('cách dùng khéo (chịu đòn trong 2 giây) của cả 9 chiêu Trọng kiếm đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('trongkiem_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('trong_kiem', k);
      const kheo = doChieu('trong_kiem', k, () => {
        game.p.invulnT = 0;
        addShield(game.p.max * 0.15, 4);
        hurtHero(10);
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Trọng kiếm không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('trong_kiem'));

  it(
    'đo cân bằng cho Trọng kiếm (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('trong_kiem', [
        ['trongkiem_bo', 6],
        ['trongkiem_nham', 10],
        ['trongkiem_son', 14],
        ['trongkiem_nhac', 18],
      ]),
    90_000,
  );
});

describe('Bộ Nhuyễn kiếm: nét riêng Ngân Xà Ấn, đường cong chữ S, giật kéo tụ bầy, sau lướt né 1,5 giây và 9 cách dùng khéo', () => {
  it('quấn Ngân Xà Ấn lên quái, giật dải kiếm kéo các con bị quấn lại gần nhau, lướt né mở 1,5 giây cường hóa rồi hết', () => {
    camSan('nhuyen_kiem');
    game.foes = [];
    const e1 = spawnFoe('truc', game.p.x + 56, game.p.y - 38);
    const e2 = spawnFoe('truc', game.p.x + 56, game.p.y + 38);
    e1.born = e2.born = 0;
    e1.hp = e1.max = e2.hp = e2.max = 99999;
    addSeal('nhuyen_kiem', e1.x, e1.y, { e: e1 });
    addSeal('nhuyen_kiem', e2.x, e2.y, { e: e2 });
    expect(coNganXa(e1)).toBe(true);
    expect(coNganXa(e2)).toBe(true);
    const kc0 = dist(e1, e2);
    const keo0 = nhuyenKiemThongKe().soKeoTu;
    castNow('nhuyenkiem_hon', e1);
    run(0.35);
    expect(nhuyenKiemThongKe().soKeoTu).toBeGreaterThan(keo0);
    expect(dist(e1, e2)).toBeLessThan(kc0 - 8);
    // Lướt né mở 1,5 giây cường hóa
    expect(vuaLuotNhuyenKiem()).toBe(false);
    dodgeRoll();
    run(0.4);
    expect(vuaLuotNhuyenKiem()).toBe(true);
    run(1.6);
    expect(vuaLuotNhuyenKiem()).toBe(false);
  });

  it('cách dùng khéo (sau lướt né trong 1,5 giây) của cả 9 chiêu Nhuyễn kiếm đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('nhuyenkiem_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('nhuyen_kiem', k);
      const kheo = doChieu('nhuyen_kiem', k, () => {
        game.p.aim = 0;
        dodgeRoll();
        run(0.24);
        // Trả người về vị trí gốc đo cùng cự ly cọc gỗ mà vẫn còn trong 1,5 giây sau lướt né
        game.p.x = 340;
        game.p.y = 330;
        game.p.aim = 0;
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.25);
    }
  });

  it('Nhuyễn kiếm không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('nhuyen_kiem'));

  it(
    'đo cân bằng cho Nhuyễn kiếm (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('nhuyen_kiem', [
        ['nhuyenkiem_uon', 6],
        ['nhuyenkiem_xa', 10],
        ['nhuyenkiem_trien', 14],
        ['nhuyenkiem_long', 18],
      ]),
    90_000,
  );
});

describe('Bộ Loan đao: nét riêng Phong Đao Ảnh tự cứa gộp nhịp, chạy liên tục 0,6 giây, vừa chạy vừa xoay và 9 cách dùng khéo', () => {
  it('Phong Đao Ảnh tự cứa nhẹ con áp sát; chạy liên tục từ 0,6 giây bật cường hóa, dừng lại thì tắt; chiêu xoay cho vừa chạy vừa xoay', () => {
    camSan('loan_dao');
    seedSeals('loan_dao', 3);
    expect(dangChayLoanDao()).toBe(false);
    const cua0 = loanDaoBoThongKe().soCuaAn;
    run(0.9);
    expect(loanDaoBoThongKe().soCuaAn).toBeGreaterThan(cua0);
    // Chạy liên tục 0,7 giây -> bật cường hóa
    keys.KeyD = 1;
    run(0.75);
    expect(dangChayLoanDao()).toBe(true);
    // Vừa chạy vừa xoay: ra chiêu loandao_linh vẫn tiếp tục di chuyển được
    const xBefore = game.p.x;
    castNow('loandao_linh', game.foes[0]);
    run(0.4);
    expect(game.p.x).toBeGreaterThan(xBefore + 12);
    // Dừng lại -> tắt cường hóa
    release();
    run(0.25);
    expect(dangChayLoanDao()).toBe(false);
  });

  it('cách dùng khéo (chạy liên tục từ 0,6 giây) của cả 9 chiêu Loan đao đều tăng sát thương rõ rệt', () => {
    const chieu = Object.keys(SKILLS).filter((k) => k.startsWith('loandao_'));
    expect(chieu).toHaveLength(9);
    for (const k of chieu) {
      const thuong = doChieu('loan_dao', k);
      const kheo = doChieu('loan_dao', k, () => {
        // Chạy sang phải 0,4s rồi quay trái 0,4s để đủ >0,6s chạy liên tục và về đúng chỗ giữa 4 cọc gỗ
        keys.KeyD = 1;
        run(0.4);
        release();
        keys.KeyA = 1;
        run(0.4);
        release();
        game.p.x = 340;
        game.p.y = 330;
        game.p.aim = 0;
      });
      expect(kheo / thuong, `${k} khéo=${kheo.toFixed(1)} vs thường=${thuong.toFixed(1)}`).toBeGreaterThan(1.24);
    }
  });

  it('Loan đao không choáng trùm, giữ trần 60 vật và dọn sạch khi đổi khu', () => kiemKhongChoangVaDonKhu('loan_dao'));

  it(
    'đo cân bằng cho Loan đao (lĩnh ngộ, vũ kỹ sách, thần thông)',
    () =>
      kiemCanBangBo('loan_dao', [
        ['loandao_xoay', 6],
        ['loandao_cat', 10],
        ['loandao_bao', 14],
        ['loandao_mac', 18],
      ]),
    90_000,
  );
});

describe('bấm ô chiêu thật khi cầm binh khí Đợt 3', () => {
  for (const d of ['song_kiem', 'trong_kiem', 'nhuyen_kiem', 'loan_dao'] as DangId[])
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
