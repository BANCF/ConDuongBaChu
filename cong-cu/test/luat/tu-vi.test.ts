// Luật T02: tu vi theo chênh lệch cảnh giới, đan điền, ngồi thiền, món rơi và ba mạch (docs/11).
import { afterEach, describe, expect, it } from 'vitest';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import {
  addItem,
  addLinhKhi,
  danDienCap,
  defaultProgress,
  diffRow,
  expNeed,
  gainExp,
  killExp,
  kyIndex,
  machCap,
  prog,
  realmFactor,
  refineOnce,
  rollDrops,
  setProgress,
  type KillInfo,
} from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { atLinhTuyen } from '../../../src/core/linh-khi';
import { canMeditate, isMeditating, startThien, stopThien } from '../../../src/core/thien';
import { enterZone } from '../../../src/core/packs';
import { world } from '../../../src/core/world';
import { keys } from '../../../src/core/input';
import { foeTag, killInfoOf } from '../../../src/core/loot';
import { shortNum } from '../../../src/core/math';
import { open, release, run, seed } from '../san';
import { KILL_PACE as P } from '../../../src/data/tu-vi';

const TIEN1 = { org: 'tien', roots: 1 };
const k = (realm: number, stage: number, cls: KillInfo['cls'] = 'thuong'): KillInfo => ({ realm, stage, cls });

afterEach(() => {
  setProgress(defaultProgress());
  release();
});

describe('T02: cảnh giới và chỉ số', () => {
  it('hệ số chỉ số đủ 32 mốc theo công thức, Luyện Khí Sơ kỳ bằng 1', () => {
    expect(realmFactor(1, 1)).toBe(1);
    expect(realmFactor(1, 4)).toBeCloseTo(1.75, 5);
    expect(realmFactor(2, 1)).toBeCloseTo(2.6, 5);
    for (let r = 1; r <= 8; r++)
      for (let s = 1; s <= 4; s++) expect(realmFactor(r, s)).toBeCloseTo(2.6 ** (r - 1) * (1 + 0.25 * (s - 1)), 9);
    expect(kyIndex(1, 1)).toBe(0);
    expect(kyIndex(8, 4)).toBe(31);
  });

  it('kiểm tay: Luyện Khí Viên mãn 350 sinh lực, 35 công; Trúc Cơ Sơ kỳ 520 và 52 (chưa tính đại đạo)', () => {
    open({ path: ['linh'], org: 'tien' });
    setProgress({ ...defaultProgress(), stage: 4 });
    const a = heroStats();
    // Linh tu: sinh lực x0,9, công x1,18
    expect(a.max / 0.9).toBeCloseTo(350, 5);
    expect(a.atk / 1.18).toBeCloseTo(35, 5);
    setProgress({ ...defaultProgress(), realm: 2 });
    const b = heroStats();
    expect(b.max / 0.9).toBeCloseTo(520, 5);
    expect(b.atk / 1.18).toBeCloseTo(52, 5);
  });

  it('quái trong bãi mạnh theo cảnh giới của bãi, cọc gỗ thì không', () => {
    open({});
    const a = spawnFoe('da', 300, 300, undefined, [1, 1]);
    const b = spawnFoe('da', 300, 300, undefined, [1, 4]);
    expect(b.max / a.max).toBeCloseTo(1.75, 1);
    expect(b.realm).toBe(1);
    expect(b.stage).toBe(4);
    const c = spawnFoe('coc', 300, 300, undefined, [3, 1]);
    expect(c.max).toBe(spawnFoe('coc', 300, 300).max);
  });
});

describe('T02: tu vi từ quái', () => {
  it('bảng chênh lệch đủ 9 mức, ngoài khoảng lấy đầu mút', () => {
    expect([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 9].map((d) => diffRow(d).exp)).toEqual([
      0, 0, 0.2, 0.5, 0.8, 1, 1.1, 1.2, 1.3, 1.5, 1.5,
    ]);
  });

  it('tu vi một con theo loại, kỳ quái, chênh lệch, linh căn, xuất thân', () => {
    // P: nhịp chung KILL_PACE, đo bằng bot 23/12
    expect(killExp(k(1, 1), TIEN1)).toBeCloseTo(10 * P, 9);
    expect(killExp(k(1, 1, 'tinhAnh'), TIEN1)).toBeCloseTo(30 * P, 9);
    expect(killExp(k(1, 1, 'trum'), TIEN1)).toBeCloseTo(100 * P, 9);
    // quái Trung kỳ: gốc x1,12, cao hơn 1 kỳ x1,1
    expect(killExp(k(1, 2), TIEN1)).toBeCloseTo(10 * 1.12 * 1.1 * P, 9);
    expect(killExp(k(1, 1), { org: 'tien', roots: 2 })).toBeCloseTo(8.5 * P, 9);
    expect(killExp(k(1, 1), { org: 'tien', roots: 3 })).toBeCloseTo(7.2 * P, 9);
    expect(killExp(k(1, 1), { org: 'ma', roots: 1 })).toBeCloseTo(11.5 * P, 9);
    // người ở Viên mãn đánh quái Sơ kỳ: thấp hơn 3 kỳ còn 0,2
    setProgress({ ...defaultProgress(), stage: 4 });
    expect(killExp(k(1, 1), TIEN1)).toBeCloseTo(2 * P, 9);
    // Trúc Cơ Viên mãn đánh Luyện Khí: thấp hơn quá 4 kỳ, không còn gì
    setProgress({ ...defaultProgress(), realm: 2, stage: 4 });
    expect(killExp(k(1, 4), TIEN1)).toBe(0);
    // quái đỏ: cao hơn từ 4 kỳ x1,5
    setProgress(defaultProgress());
    expect(killExp(k(2, 1), TIEN1)).toBeCloseTo(18 * 1.5 * P, 9);
  });

  it('hạ quái trong thế giới: 40% vào thẳng, 60% vào đan điền; ngoài thế giới không được gì', () => {
    open({}, 'world');
    const e = spawnFoe('da', game.p.x + 300, game.p.y, undefined, [1, 1]);
    killFoe(e);
    expect(prog.exp).toBeCloseTo(4 * P, 9);
    expect(prog.linhKhi).toBeCloseTo(6 * P, 9);
    open({}, 'train');
    setProgress(defaultProgress());
    killFoe(spawnFoe('da', 300, 300));
    expect(prog.exp).toBe(0);
  });

  it('đan điền đầy thì phần thừa bay mất', () => {
    expect(danDienCap()).toBe(150);
    expect(addLinhKhi(140)).toBe(0);
    expect(addLinhKhi(30)).toBe(20);
    expect(prog.linhKhi).toBe(150);
  });

  it('lên kỳ: phần dư sang kỳ sau, nhận nhiều lên nhiều kỳ, Viên mãn đầy thì đứng yên', () => {
    expect(gainExp(650)).toBe(1);
    expect(prog.stage).toBe(2);
    expect(prog.exp).toBe(50);
    expect(gainExp(810 + 1020)).toBe(2);
    expect(prog.stage).toBe(4);
    expect(prog.exp).toBe(50);
    gainExp(99999);
    expect(prog.stage).toBe(4);
    expect(prog.exp).toBe(expNeed());
    expect(prog.realm).toBe(1);
  });
});

describe('T02: món rơi', () => {
  // 2,5% mỗi con cộng đảm bảo rơi ở con thứ 51: kỳ vọng 0,025 / (1 - 0,975^50) = 3,48%
  it('10.000 con cùng kỳ: tỉ lệ rơi 3,2% tới 3,8% (2,5% gốc cộng đảm bảo rơi), không bao giờ quá 50 con liền không rơi', () => {
    seed(7);
    let n = 0;
    let gap = 0;
    let worst = 0;
    for (let i = 0; i < 10000; i++) {
      const got = rollDrops(k(1, 1), ['linh']).length;
      n += got;
      gap = got ? 0 : gap + 1;
      worst = Math.max(worst, gap);
    }
    expect(n / 10000).toBeGreaterThan(0.032);
    expect(n / 10000).toBeLessThan(0.038);
    expect(worst).toBeLessThanOrEqual(50);
  });

  it('tu ba mạch thì mỗi loại khoảng một phần ba; quái xám không rơi; trùm rơi chắc 2 món', () => {
    seed(3);
    const c = { yeuDan: 0, tinhHuyet: 0, yeuHon: 0 };
    for (let i = 0; i < 20000; i++) for (const it of rollDrops(k(1, 1), ['linh', 'the', 'hon'])) c[it]++;
    const total = c.yeuDan + c.tinhHuyet + c.yeuHon;
    for (const v of Object.values(c)) expect(v / total).toBeGreaterThan(0.28);
    expect(rollDrops(k(1, 1, 'trum'), ['the'])).toEqual(['tinhHuyet', 'tinhHuyet']);
    setProgress({ ...defaultProgress(), realm: 2, stage: 4 });
    for (let i = 0; i < 100; i++) expect(rollDrops(k(1, 1), ['linh'])).toEqual([]);
  });
});

describe('T02: ba mạch', () => {
  it('luyện tầng: đúng mạch đã chọn, tốn món theo bậc, không vượt trần', () => {
    expect(machCap()).toBe(3);
    // Luyện Khí: mỗi tầng 3 món
    for (let i = 0; i < 11; i++) addItem('yeuDan');
    addItem('yeuHon', 'loi');
    expect(refineOnce('hon', ['linh'])).toBe(false);
    expect(refineOnce('linh', ['linh'])).toBe(true);
    expect(refineOnce('linh', ['linh'])).toBe(true);
    expect(refineOnce('linh', ['linh'])).toBe(true);
    expect(refineOnce('linh', ['linh'])).toBe(false);
    expect(prog.mach.linh).toBe(3);
    expect(prog.items.yeuDan).toBe(2);
    // lên Trúc Cơ: trần 3 x 5 + 5 = 20, mỗi tầng tốn 6 món
    setProgress({ ...defaultProgress(), realm: 2, items: { yeuDan: 7, tinhHuyet: 0, yeuHon: {} } });
    expect(machCap()).toBe(20);
    expect(refineOnce('linh', ['linh'])).toBe(true);
    expect(refineOnce('linh', ['linh'])).toBe(false);
    expect(prog.items.yeuDan).toBe(1);
  });

  it('tầng mạch cộng vào chỉ số', () => {
    open({ path: ['linh', 'the', 'hon'] });
    const a = heroStats();
    setProgress({ ...defaultProgress(), mach: { linh: 4, the: 2, hon: 3 } });
    const b = heroStats();
    expect(b.atk / a.atk).toBeGreaterThan(1.05);
    expect(b.df).toBeGreaterThan(a.df);
    expect(b.crit - a.crit).toBeCloseTo(0.03, 9);
  });
});

describe('T02: ngồi thiền', () => {
  it('ngồi được khi không có quái để ý; đứt khi đi hoặc bị đánh; linh khí đầy đan điền thành tu vi trong 40 giây (T55)', () => {
    // Tuyết Nguyên: ngoài vùng an toàn nên quái đánh được, không có linh tuyền
    open({}, 'world');
    enterZone('bt_nguyen', null);
    game.foes = [];
    addLinhKhi(150);
    expect(canMeditate()).toBe(true);
    expect(startThien()).toBe(true);
    run(20);
    expect(prog.linhKhi).toBeCloseTo(75, 0);
    expect(prog.exp).toBeCloseTo(75, 0);
    keys.KeyD = 1;
    run(0.05);
    expect(isMeditating()).toBe(false);
    release();
    // bị đánh: đứt và 3 giây sau mới ngồi lại được
    startThien();
    hurtHero(1);
    expect(isMeditating()).toBe(false);
    expect(canMeditate()).toBe(false);
    run(3.1);
    expect(canMeditate()).toBe(true);
    // quái đang để ý trong 160 đơn vị thì không ngồi được
    const e = spawnFoe('da', game.p.x + 100, game.p.y, undefined, [1, 1]);
    e.aggro = true;
    expect(canMeditate()).toBe(false);
    stopThien();
  });

  it('linh tuyền ở Tuyết Khê Thôn: nhanh gấp đôi', () => {
    open({}, 'world');
    game.foes = [];
    const spot = world.zone!.spots!.find((s) => s.id.startsWith('linh_tuyen'))!;
    expect(spot).toBeTruthy();
    game.p.x = spot.x;
    game.p.y = spot.y;
    expect(atLinhTuyen()).toBe(true);
    addLinhKhi(150);
    startThien();
    run(10);
    expect(prog.linhKhi).toBeCloseTo(75, 0);
    stopThien();
  });
  it('tự luyện hóa khi thiền: chọn mạch ít tầng nhất, người tu ba mạch lên đều', () => {
    open({ path: ['linh', 'the', 'hon'] }, 'world');
    enterZone('bt_nguyen', null);
    game.foes = [];
    setProgress({ ...defaultProgress(), items: { yeuDan: 9, tinhHuyet: 9, yeuHon: { bang: 9 } } });
    expect(startThien()).toBe(true);
    run(9.5);
    expect(prog.mach).toEqual({ linh: 1, the: 1, hon: 1 });
    stopThien();
  });
});

describe('hiển thị và bãi', () => {
  it('số gọn cho chữ nổi', () => {
    expect(shortNum(980)).toBe('980');
    expect(shortNum(1200)).toBe('1,2k');
    expect(shortNum(12_400)).toBe('12,4k');
    expect(shortNum(150_000)).toBe('150k');
    expect(shortNum(3_500_000)).toBe('3,5tr');
    expect(shortNum(-2000)).toBe('-2k');
  });

  it('nhãn cảnh giới trên đầu quái tô màu theo chênh lệch', () => {
    setProgress(defaultProgress());
    expect(foeTag(spawnFoe('da', 0, 0, undefined, [1, 1]))).toEqual({ realm: 'Luyện Khí Sơ kỳ', color: '#ffffff' });
    expect(foeTag(spawnFoe('da', 0, 0, undefined, [1, 2])).color).toBe('#f4d873');
    expect(foeTag(spawnFoe('da', 0, 0, undefined, [2, 1])).color).toBe('#ff4a3a');
    prog.stage = 4;
    expect(foeTag(spawnFoe('da', 0, 0, undefined, [1, 1])).color).toBe('#8a8a8a');
  });

  it('bãi có scale thì nhân thêm vào tu vi nhận được', () => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet' }, 'world', 2);
    enterZone('bt_thon', null);
    const wolf = game.foes.find((e) => e.packId === 'bt_thon_soi')!;
    expect(wolf.scale).toBe(1.15);
    const k = killInfoOf(wolf);
    expect(killExp(k, { org: 'tien', roots: 1 })).toBeCloseTo(1.15 * killExp({ ...k, scale: 1 }, { org: 'tien', roots: 1 }), 6);
  });
});
