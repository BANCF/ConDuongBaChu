// Luật T22: bảng nhân vật đọc đúng chỉ số đang dùng trong trận, tên cảnh giới theo đại đạo đầu, đếm quái không trùng.
import { describe, expect, it } from 'vitest';
import { charSheet, pct, playTime, realmName, type CharSheet } from '../../../src/core/char-sheet';
import { makeKillTally } from '../../../src/core/kill-tally';
import { setHeroName } from '../../../src/core/state';
import type { Build } from '../../../src/types';
import { open } from '../san';

const REC = { kills: 0, bossKills: 0, playSeconds: 0 };

const BUILDS: Partial<Build>[] = [
  { org: 'tien', path: ['linh'], root: ['hoa'] },
  { org: 'ma', path: ['the'], root: ['bang', 'loi'] },
  { org: 'yeu', path: ['hon'], root: ['kim', 'moc', 'thuy'] },
  { org: 'tien', path: ['linh', 'the'], root: ['phong'] },
  { org: 'ma', path: ['the', 'hon'], root: ['tho', 'hoa'] },
  { org: 'yeu', path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'] },
];

/** tìm số theo tên trong mọi nhóm chỉ số */
const stat = (s: CharSheet, name: string) => s.groups.flatMap((g) => g.rows).find(([n]) => n == name)?.[1];

describe('T22: bảng nhân vật', () => {
  for (const b of BUILDS) {
    it(`chỉ số trên bảng khớp game.p: ${b.org} ${b.path!.join('+')}`, () => {
      const g = open(b);
      const p = g.p;
      const s = charSheet(p, REC);
      expect(stat(s, 'Sinh lực')).toBe(`${Math.round(p.hp)} / ${Math.round(p.max)}`);
      expect(stat(s, 'Công')).toBe(`${Math.round(p.atk)}`);
      expect(stat(s, 'Thủ')).toBe(`${Math.round(p.df)}`);
      expect(stat(s, 'Bạo kích')).toBe(pct(p.crit));
      expect(stat(s, 'Xuyên giáp')).toBe(pct(p.pen));
      expect(stat(s, 'Giảm hồi chiêu')).toBe(pct(p.cooldownCut));
      expect(stat(s, 'Hút sinh lực')).toBe(pct(p.lifesteal));
      expect(s.groups.map((x) => x.title)).toEqual(['Tấn công', 'Phòng thủ', 'Hồi phục']);
      expect(s.rootChips.map((r) => r.name).length).toBe(b.root!.length);
      // mạch đã chọn sáng, phần chia đúng PATH_SHARE
      const share = [0, 1, 0.54, 0.37][b.path!.length];
      for (const row of s.pathRows) {
        expect(row.on).toBe(b.path!.includes(row.id));
        expect(row.share).toBe(row.on ? share : 0);
      }
    });
  }

  it('mạch đã chọn ghi đúng mức nâng theo phần chia', () => {
    const s = charSheet(open({ path: ['linh', 'the'] }).p, REC);
    const linh = s.pathRows.find((r) => r.id == 'linh')!;
    expect(linh.effects).toContain('Công +9,7%'); // 0,18 x 0,54
    const hon = s.pathRows.find((r) => r.id == 'hon')!;
    expect(hon.on).toBe(false);
    expect(hon.effects).toContain('Bạo kích +15%'); // chưa chọn: xem trước mức trọn mạch
  });

  it('tên cảnh giới theo đại đạo đầu tiên, Thể tu giữ thang Chuyển', () => {
    expect(realmName('the')).toBe('Nhất Chuyển Sơ kỳ');
    expect(realmName('linh')).toBe('Luyện Khí Sơ kỳ');
    expect(realmName('hon')).toBe('Luyện Khí Sơ kỳ');
    expect(realmName('the', 8, 4)).toBe('Bát Chuyển Viên mãn');
    expect(realmName('linh', 8, 4)).toBe('Độ Kiếp Viên mãn');
    expect(realmName('linh', 99, 0)).toBe('Độ Kiếp Sơ kỳ');
    expect(charSheet(open({ path: ['the', 'linh'] }).p, REC).realm).toBe('Nhất Chuyển Sơ kỳ');
    expect(charSheet(open({ path: ['hon', 'the'] }).p, REC).realm).toBe('Luyện Khí Sơ kỳ');
  });

  it('tên, vũ khí, tay không, thời gian chơi', () => {
    setHeroName('');
    const g = open({ wp: ['kiem', 'dao'] });
    let s = charSheet(g.p, { kills: 12, bossKills: 1, playSeconds: 3725 });
    expect(s.name).toBe('Vô danh');
    expect(s.weapon.held).not.toBe('Tay không');
    expect(s.weapon.spare).not.toBeNull();
    expect(s.weapon.skills.length).toBeGreaterThan(0);
    expect(s.record).toEqual([
      ['Quái đã hạ', '12'],
      ['Trùm đã hạ', '1'],
      ['Thời gian chơi', '1 giờ 2 phút'],
    ]);
    setHeroName('Lâm Phong');
    s = charSheet(open({ wp: [] }).p, REC);
    expect(s.name).toBe('Lâm Phong');
    expect(s.weapon.bare).toBe(true);
    expect(s.weapon.held).toBe('Tay không');
    expect(s.weapon.skills).toEqual([]);
    setHeroName('');
    expect(playTime(42)).toBe('42 giây');
    expect(playTime(600)).toBe('10 phút');
  });

  it('phần trăm: dưới 10% có một chữ số lẻ, dấu phẩy', () => {
    expect(pct(0.012)).toBe('1,2%');
    expect(pct(0.1)).toBe('10%');
    expect(pct(0.2555)).toBe('26%');
    expect(pct(0)).toBe('0%');
  });
});

describe('T22: đếm quái hạ trong thế giới vào bản lưu', () => {
  it('cộng phần mới, không cộng trùng khi gọi lại', () => {
    const tally = makeKillTally();
    const stats = { kills: 5, bossKills: 0 };
    const g = { kills: 0, bossKills: 0 };
    expect(tally(g, stats)).toBe(false);
    g.kills = 3;
    expect(tally(g, stats)).toBe(true);
    expect(tally(g, stats)).toBe(false);
    expect(stats).toEqual({ kills: 8, bossKills: 0 });
    g.kills = 4;
    g.bossKills = 1;
    expect(tally(g, stats)).toBe(true);
    expect(stats).toEqual({ kills: 9, bossKills: 1 });
  });

  it('sang ván mới thì đếm lại từ 0, không trừ ngược', () => {
    const tally = makeKillTally();
    const stats = { kills: 0, bossKills: 0 };
    tally({ kills: 7, bossKills: 2 }, stats);
    const next = { kills: 1, bossKills: 0 };
    expect(tally(next, stats)).toBe(true);
    expect(stats).toEqual({ kills: 8, bossKills: 2 });
    // số trong ván giảm (không nên xảy ra) thì không trừ bản lưu
    next.kills = 0;
    expect(tally(next, stats)).toBe(false);
    expect(stats).toEqual({ kills: 8, bossKills: 2 });
  });
});
