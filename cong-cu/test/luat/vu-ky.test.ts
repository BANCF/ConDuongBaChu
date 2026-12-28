// Bài kiểm T29 (docs/35): thuần thục vũ khí mở chiêu, cảnh giới vũ kỹ, đòn chậm của chiêu nhận đúng phần thưởng, công pháp, bí kíp, bản lưu.
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { seedSeals } from '../../../src/combat/seals';
import { bossArtOf, bossArtsOf, rollArtDrop } from '../../../src/core/bi-kip';
import { guideText } from '../../../src/core/chi-dan';
import {
  artBonus,
  artNeed,
  equipArt,
  grantStarterArt,
  learnArt,
  sideOpen,
  trainArts,
  unequipArt,
} from '../../../src/core/cong-phap';
import { defaultProgress, gainExp, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { spawnFoe } from '../../../src/core/foes';
import { onFoeKilled } from '../../../src/core/loot';
import { clearNews, news } from '../../../src/core/tin';
import { gainMastery, gainSkillXp, masteryTier, skillOpen, skillRank } from '../../../src/core/vu-ky';
import { ARTS, MASTERY_TIERS, SKILL_RANKS } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';
import { migrateSave } from '../../../src/save/migrate';
import { createNewSave, validateSave } from '../../../src/save/schema';
import { castNow, castSlot } from '../../../src/skills';
import type { PathId } from '../../../src/types';
import { damageDuring, dummies, open, run } from '../san';

/** Thế giới với nhân vật vừa nhận kiếm: thuần thục 0, chưa có công pháp */
function freshWorld(path: PathId[] = ['linh', 'the', 'hon']) {
  setProgress(defaultProgress());
  open({ wp: ['kiem'], path, root: ['hoa'], org: 'tien' }, 'world', 3);
  prog.mastery = { kiem: 0 };
  clearNews();
}

afterEach(() => setProgress(defaultProgress()));

describe('thuần thục vũ khí và lĩnh ngộ chiêu', () => {
  it('mới nhận kiếm chỉ có chiêu Khởi; lên tầng thì mở đúng thứ tự, có bảng tin', () => {
    freshWorld();
    expect(masteryTier('kiem')).toBe(1);
    expect(skillOpen('kiem_k')).toBe(true);
    expect(skillOpen('kiem_linh')).toBe(false);
    gainMastery('kiem', MASTERY_TIERS[1].need);
    expect(skillOpen('kiem_linh')).toBe(true);
    expect(skillOpen('kiem_the')).toBe(false);
    expect(news.some((n) => n.s.includes(SKILLS.kiem_linh.n))).toBe(true);
    gainMastery('kiem', MASTERY_TIERS[2].need - MASTERY_TIERS[1].need);
    expect(skillOpen('kiem_the') && skillOpen('kiem_hon')).toBe(true);
    expect(skillOpen('kiem_h')).toBe(false);
    gainMastery('kiem', MASTERY_TIERS[3].need);
    expect(skillOpen('kiem_h')).toBe(true);
    expect(masteryTier('kiem')).toBe(4);
  });

  it('bấm chiêu chưa mở thì không ra chiêu, không tốn linh lực', () => {
    freshWorld();
    dummies([[40, 0]]);
    const mp = game.p.mp;
    castSlot(1);
    expect(game.p.mp).toBe(mp);
    expect(game.p.cd.kiem_linh ?? 0).toBe(0);
    castSlot(0);
    expect(game.p.mp).toBeLessThan(mp);
  });

  it('chiêu xuất thân mở khi một vũ khí tới Tiểu thành; sân luyện công mở đủ', () => {
    freshWorld();
    expect(skillOpen('tien')).toBe(false);
    gainMastery('kiem', MASTERY_TIERS[2].need);
    expect(skillOpen('tien')).toBe(true);
    open({ wp: ['kiem'] }, 'train', 1);
    prog.mastery = {};
    expect(skillOpen('kiem_h')).toBe(true);
  });

  it('hạ quái cùng cảnh giới khi cầm kiếm thì thuần thục tăng 1; cọc gỗ không tính', () => {
    freshWorld();
    dummies([[40, 0]]);
    onFoeKilled(game.foes[0]);
    expect(prog.mastery.kiem).toBe(0);
    onFoeKilled(spawnFoe('da', game.p.x + 300, game.p.y, undefined, [1, 1]));
    expect(prog.mastery.kiem).toBeCloseTo(1, 5);
  });
});

describe('cảnh giới vũ kỹ', () => {
  it('dùng khi có quái gần mới được tính; lên Tiểu thành thì hồi chiêu và linh lực giảm đúng bảng', () => {
    freshWorld();
    gainMastery('kiem', 1000);
    castSlot(0);
    expect(prog.skillXp.kiem_k ?? 0).toBe(0);
    dummies([[40, 0]]);
    Object.assign(game.p, { cd: {}, nghiT: 0 });
    castSlot(0);
    expect(prog.skillXp.kiem_k).toBe(1);
    prog.skillXp.kiem_k = SKILL_RANKS[1].need - 1;
    Object.assign(game.p, { cd: {}, nghiT: 0 });
    game.p.mp = 100;
    castSlot(0);
    expect(skillRank('kiem_k')).toBe(1);
    Object.assign(game.p, { cd: {}, nghiT: 0 });
    game.p.mp = 100;
    castSlot(0);
    const D = SKILLS.kiem_k;
    expect(game.p.cd.kiem_k).toBeCloseTo(D.cd * (1 - game.p.cooldownCut) * SKILL_RANKS[1].cd, 5);
    // linh lực chỉ đủ cho giá Tiểu thành: cảnh giới 0 không ra chiêu, Tiểu thành thì ra
    prog.skillXp.kiem_k = 0;
    Object.assign(game.p, { cd: {}, nghiT: 0 });
    game.p.mp = D.mp * SKILL_RANKS[1].mp + 0.01;
    castSlot(0);
    expect(game.p.cd.kiem_k ?? 0).toBe(0);
    prog.skillXp.kiem_k = SKILL_RANKS[1].need;
    game.p.nghiT = 0;
    castSlot(0);
    expect(game.p.cd.kiem_k).toBeGreaterThan(0);
  });

  it('đòn rơi chậm của Cửu Tiêu Kiếm Lạc nhận đủ phần Viên mãn (+20%)', () => {
    const hit = (xp: number) => {
      freshWorld(['linh']);
      gainMastery('kiem', 1000);
      prog.skillXp.kiem_h = xp;
      dummies([
        [32, 0],
        [46, -20],
        [46, 20],
      ]);
      seedSeals('kiem', 6);
      return damageDuring(() => {
        castNow('kiem_h', game.foes[0]);
        run(4);
      });
    };
    const d0 = hit(0);
    const d3 = hit(SKILL_RANKS[3].need);
    expect(d0).toBeGreaterThan(20);
    expect(d3 / d0).toBeGreaterThan(1 + SKILL_RANKS[3].dmg - 0.03);
    expect(d3 / d0).toBeLessThan(1 + SKILL_RANKS[3].dmg + 0.03);
  });

  it('gainSkillXp bỏ qua mã lạ', () => {
    freshWorld();
    gainSkillXp('khong_co');
    expect(prog.skillXp.khong_co).toBeUndefined();
  });
});

describe('công pháp', () => {
  it('chưa vận gì thì chỉ số y như trước T29', () => {
    freshWorld();
    const a = artBonus();
    expect(Object.values(a.stat).every((v) => v == 0)).toBe(true);
    expect(a.el).toEqual({});
  });

  it('nhận vũ khí đầu kèm Dẫn Khí Quyết làm chủ tu; tu vi nuôi chủ tu đủ phần, phụ tu nửa phần, hợp linh căn nhanh 20%', () => {
    freshWorld();
    grantStarterArt();
    expect(prog.arts.chu).toBe('dan_khi');
    expect(heroStats().expMul).toBeCloseTo(1 + ARTS.dan_khi.fx.exp!, 5);
    learnArt('xich_diem');
    prog.stage = 2;
    expect(sideOpen(0)).toBe(true);
    expect(equipArt('xich_diem', 0)).toBe(true);
    trainArts(100);
    expect(prog.arts.known.dan_khi.x).toBeCloseTo(100, 5);
    // hệ Hỏa hợp linh căn Hỏa: nửa phần nhân 1,2
    expect(prog.arts.known.xich_diem.x).toBeCloseTo(60, 5);
  });

  it('đủ tu vi thì lên tầng, công pháp tầng cao mạnh hơn, đặt vào ô khác thì đổi chỗ, gỡ thì mất', () => {
    freshWorld();
    learnArt('canh_kim');
    equipArt('canh_kim', 'chu');
    const pen1 = artBonus().stat.pen;
    gainExp(artNeed('canh_kim', 1) + 1);
    expect(prog.arts.known.canh_kim.t).toBe(2);
    expect(artBonus().stat.pen).toBeCloseTo(pen1 * 1.25, 5);
    learnArt('loi_am');
    equipArt('loi_am', 'chu');
    expect(prog.arts.chu).toBe('loi_am');
    unequipArt('chu');
    expect(prog.arts.chu).toBeNull();
    expect(artBonus().stat.crit).toBe(0);
  });

  it('ô phụ tu chưa mở thì không đặt được', () => {
    freshWorld();
    learnArt('thiet_cot');
    expect(equipArt('thiet_cot', 1)).toBe(false);
  });

  it('bí kíp trùng thành tâm đắc; tầng tối đa thì không cộng nữa', () => {
    freshWorld();
    learnArt('thiet_cot');
    expect(learnArt('thiet_cot')).toBe('insight');
    expect(prog.arts.known.thiet_cot.x).toBeCloseTo(artNeed('thiet_cot', 1) / 2, 5);
    prog.arts.known.thiet_cot = { t: 3, x: 0 };
    expect(learnArt('thiet_cot')).toBe('max');
  });

  it('trùm có công pháp riêng: lần đầu chắc chắn rơi, ghi lại để lần sau chỉ còn 30%', () => {
    freshWorld();
    expect(bossArtOf('bach_ho')).toBe('bach_ho');
    expect(rollArtDrop('bach_ho', true)).toBe('bach_ho');
    expect(prog.arts.boss).toContain('bach_ho');
    let n = 0;
    for (let i = 0; i < 400; i++) if (rollArtDrop('bach_ho', true)) n++;
    expect(n / 400).toBeGreaterThan(0.2);
    expect(n / 400).toBeLessThan(0.4);
    expect(rollArtDrop('soi', false)).toBeNull();
  });

  it('trùm giữ nhiều công pháp: quyển nào cũng lấy được, quyển chưa có rơi trước', () => {
    const trum = [...new Set(Object.values(ARTS).flatMap((d) => d.boss ?? []))];
    expect(trum.some((l) => bossArtsOf(l).length > 1)).toBe(true);
    for (const l of trum) {
      freshWorld();
      const co = new Set<string>();
      for (let i = 0; i < 200 && co.size < bossArtsOf(l).length; i++) {
        const id = rollArtDrop(l, true);
        if (id) {
          expect(co.has(id), `${l} rơi lại ${id} khi còn quyển chưa có`).toBe(false);
          co.add(id);
          learnArt(id);
        }
      }
      expect([...co].sort(), l).toEqual(bossArtsOf(l).sort());
    }
  });

  it('chỉ dẫn nhắc vận công pháp mới khi còn ô trống', () => {
    freshWorld();
    learnArt('phong_anh');
    expect(guideText(false)).toContain('Phong Ảnh Bộ Kinh');
    equipArt('phong_anh', 'chu');
    expect(guideText(false)).not.toContain('chưa vận');
  });
});

describe('bản lưu version 5', () => {
  it('ghi rồi đọc lại giữ thuần thục, cảnh giới vũ kỹ, công pháp; mã lạ bị bỏ, không hỏng bản lưu', () => {
    const save = createNewSave(
      1000,
      { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'], look: DEFAULT_LOOK },
      'Vân Hạc',
    );
    save.progress.mastery = { kiem: 37.5 };
    save.progress.skillXp = { kiem_k: 12 };
    save.progress.arts = { known: { dan_khi: { t: 2, x: 40 } }, chu: 'dan_khi', phu: [null, null], boss: ['bach_ho'] };
    const raw = JSON.parse(JSON.stringify(save));
    raw.progress.skillXp.chieu_la = 3;
    raw.progress.arts.known.cong_phap_la = { t: 1, x: 0 };
    raw.progress.arts.phu = ['cong_phap_la', null];
    const res = validateSave(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.progress.mastery).toEqual({ kiem: 37.5 });
      expect(res.value.progress.skillXp).toEqual({ kiem_k: 12 });
      expect(res.value.progress.arts).toEqual({
        known: { dan_khi: { t: 2, x: 40 } },
        chu: 'dan_khi',
        phu: [null, null],
        boss: ['bach_ho'],
      });
    }
  });

  it('bản 4 chưa có vũ khí thì không nhận gì; tầng âm thì hỏng', () => {
    const { progress, ...rest } = createNewSave(
      1000,
      { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: [], look: DEFAULT_LOOK },
      'Vân Hạc',
    );
    const { mastery, skillXp, arts, ...p4 } = progress;
    const res = migrateSave({ ...rest, progress: p4, version: 4 });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.save.progress.mastery).toEqual({});
      expect(res.save.progress.arts.chu).toBeNull();
    }
    const bad = JSON.parse(
      JSON.stringify(
        createNewSave(1000, { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: [], look: DEFAULT_LOOK }),
      ),
    );
    bad.progress.mastery = { kiem: -1 };
    expect(validateSave(bad).ok).toBe(false);
  });
});
