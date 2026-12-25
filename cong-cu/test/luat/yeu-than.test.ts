// Yêu thân của Yêu tu (T19, T48): mỗi bản thể đủ bốn chiêu có hiệu ứng, mở theo cảnh giới, đổi ô khi hóa hình, yêu độc, nét riêng.
import { afterEach, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { defaultProgress, expNeed, gainExp, prog, setProgress } from '../../../src/core/progress';
import { castSlots, skillElement } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { skillOpen } from '../../../src/core/vu-ky';
import {
  addPoison,
  beastCrit,
  beastJustOpened,
  beastNeed,
  beastNeedShort,
  formMul,
  isBeastSkill,
  poisonOf,
} from '../../../src/core/yeu-than';
import { SKILL_ICON } from '../../../src/data/icons';
import { BEASTS } from '../../../src/data/ngoai-hinh';
import { SKILLS } from '../../../src/data/skills';
import { YEU_DOC, YEU_MO, YEU_PHAN, YEU_THAN } from '../../../src/data/yeu-than';
import { SKILL_CAST, castSlot } from '../../../src/skills';
import type { BeastId, ElementId } from '../../../src/types';
import { damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(YEU_THAN) as BeastId[];
const NEAR: [number, number][] = [
  [30, 0],
  [46, -16],
  [46, 16],
];

function beast(id: BeastId, mode: 'train' | 'world' = 'train', root: ElementId[] = ['hoa', 'bang', 'loi']) {
  setProgress(defaultProgress());
  open({ org: 'yeu', beast: id, path: ['linh'], root, wp: ['kiem'] }, mode, 5);
}

afterEach(() => setProgress(defaultProgress()));

describe('bộ chiêu của từng bản thể', () => {
  it('bản thể nào đã mở cũng có bốn chiêu riêng, đủ tên, biểu tượng và cách ra chiêu', () => {
    expect(IDS.sort()).toEqual((Object.keys(BEASTS) as BeastId[]).filter((k) => BEASTS[k].mo).sort());
    const all = IDS.flatMap((id) => YEU_THAN[id].sk);
    expect(new Set(all).size).toBe(IDS.length * 4);
    for (const k of all) {
      expect(isBeastSkill(k), k).toBe(true);
      expect(SKILLS[k]?.n, k).toBeTruthy();
      expect(SKILL_ICON[k], k).toBeTruthy();
      expect(SKILL_CAST[k as keyof typeof SKILL_CAST], k).toBeTypeOf('function');
    }
  });

  it.each(IDS)('%s: hóa hình thì cả bốn ô đổi, hết giờ thì về bộ cũ; chiêu nào cũng gây sát thương', (id) => {
    beast(id);
    const human = castSlots();
    expect(human.some(isBeastSkill)).toBe(false);
    castSlot(human.indexOf('yeu'));
    expect(game.p.form).toBeGreaterThan(8);
    expect(castSlots()).toEqual(YEU_THAN[id].sk);
    for (let i = 0; i < 4; i++) {
      beast(id);
      dummies(NEAR);
      game.p.form = 6;
      game.p.mp = 100;
      const d = damageDuring(() => {
        castSlot(i);
        run(3.5);
      });
      expect(d, YEU_THAN[id].sk[i]).toBeGreaterThan(game.p.atk * 0.5);
    }
    game.p.form = 0.05;
    run(0.2);
    expect(castSlots()).toEqual(human);
  });

  it('chiêu ra màu theo linh căn của nhân vật', () => {
    beast('xa');
    game.p.form = 5;
    expect(YEU_THAN.xa.sk.map(skillElement)).toEqual(['hoa', 'bang', 'loi', 'hoa']);
    beast('ho', 'train', ['tho']);
    expect(YEU_THAN.ho.sk.map(skillElement)).toEqual(['tho', 'tho', 'tho', 'tho']);
  });
});

describe('mở chiêu theo cảnh giới', () => {
  it('trong thế giới, mỗi mốc mở thêm một ô; chưa mở thì bấm không ra, không tốn linh lực', () => {
    beast('ho', 'world');
    const sk = YEU_THAN.ho.sk;
    const opened = () => sk.filter((k) => skillOpen(k)).length;
    expect(opened()).toBe(1);
    game.p.form = 9;
    game.p.mp = 100;
    castSlot(3);
    expect(game.p.cd[sk[3]] || 0).toBe(0);
    expect(game.p.mp).toBe(100);
    YEU_MO.forEach(([r, s], i) => {
      Object.assign(prog, { realm: r, stage: s });
      expect(opened(), `${r}/${s}`).toBe(i + 1);
    });
  });

  it('nhãn khóa nói rõ cần kỳ nào; lên đúng kỳ thì có chiêu để báo tin', () => {
    beast('xa', 'world');
    const sk = YEU_THAN.xa.sk;
    expect(beastNeedShort(sk[1])).toBe('Hậu kỳ');
    expect(beastNeed(sk[1])).toMatch(/Hậu kỳ$/);
    expect(beastNeedShort(sk[3])).not.toMatch(/kỳ/);
    expect(beastJustOpened()).toEqual([]);
    gainExp(expNeed());
    expect(beastJustOpened()).toEqual([]);
    gainExp(expNeed());
    expect(prog.stage).toBe(3);
    expect(beastJustOpened()).toEqual([sk[1]]);
  });
});

describe('nét riêng', () => {
  it('chỉ có tác dụng khi đang ở yêu hình', () => {
    beast('ho');
    expect(formMul('df')).toBe(1);
    game.p.form = 5;
    expect(formMul('df')).toBe(YEU_THAN.ho.df);
    expect(YEU_THAN.ho.df).toBeGreaterThan(Math.max(YEU_THAN.ho_ly.df, YEU_THAN.xa.df));
  });

  it('linh hồ lướt né hồi nhanh hơn hẳn', () => {
    const cd = (form: number) => {
      beast('ho_ly');
      game.p.form = form;
      dodgeRoll();
      return game.p.dodgeT;
    };
    expect(cd(5)).toBeLessThan(cd(0) * 0.6);
  });

  it('yêu độc cộng dồn tối đa năm tầng, ăn mòn dần rồi tự hết', () => {
    beast('xa');
    game.foes = [];
    const e = spawnFoe('coc', game.p.x + 200, game.p.y);
    for (let i = 0; i < 8; i++) {
      addPoison(e, 1, 'moc');
    }
    expect(poisonOf(e)).toBe(YEU_DOC.max);
    const d = damageDuring(() => run(YEU_DOC.sec + 0.5));
    expect(d).toBeGreaterThan(game.p.atk * YEU_DOC.co * YEU_DOC.max * 6);
    expect(poisonOf(e)).toBe(0);
    expect(damageDuring(() => run(2))).toBe(0);
  });

  it('đòn thường của Xà tộc gieo độc, các bản thể khác thì không', () => {
    for (const id of IDS) {
      beast(id);
      dummies([[30, 0]]);
      game.p.form = 5;
      const e = game.foes[0];
      let most = 0;
      keys.KeyJ = 1;
      run(1.5, () => {
        game.p.form = 5;
        most = Math.max(most, poisonOf(e));
      });
      release();
      expect(most > 0, id).toBe(id == 'xa');
    }
  });

  it('Ưng tộc nhanh nhất và thêm bạo kích, chỉ khi ở yêu hình', () => {
    beast('ung');
    expect(beastCrit()).toBe(0);
    game.p.form = 5;
    expect(beastCrit()).toBeCloseTo(0.15);
    for (const id of IDS.filter((k) => k != 'ung')) {
      expect(YEU_THAN.ung.spd, id).toBeGreaterThan(YEU_THAN[id].spd);
      beast(id);
      game.p.form = 5;
      expect(beastCrit(), id).toBe(0);
    }
  });

  it('Quy tộc đỡ đòn tốt nhất; bị đánh thì dội lại quanh mình, có nghỉ giữa hai lần, hình người thì không', () => {
    for (const id of IDS.filter((k) => k != 'quy')) {
      expect(YEU_THAN.quy.df, id).toBeGreaterThan(YEU_THAN[id].df);
    }
    const doi = (form: number, lan: number, cach: number) => {
      beast('quy');
      dummies(NEAR);
      game.p.form = form;
      return damageDuring(() => {
        for (let i = 0; i < lan; i++) {
          game.p.invulnT = 0;
          hurtHero(20);
          run(cach);
        }
      });
    };
    expect(doi(0, 1, 0.1)).toBe(0);
    const mot = doi(5, 1, 0.1);
    expect(mot).toBeGreaterThan(game.p.atk * YEU_THAN.quy.phan! * 0.5 * NEAR.length);
    // hai đòn dồn trong khoảng nghỉ chỉ dội một lần
    expect(doi(5, 2, 0.1)).toBeLessThan(mot * 1.6);
    expect(doi(5, 2, YEU_PHAN.nghi + 0.1)).toBeGreaterThan(mot * 1.4);
  });

  it('Huyền Giáp Phản Chấn: đỡ nhiều đòn thì dội mạnh hơn hẳn và lúc bung ra mạnh thêm', () => {
    const danh = (lan: number) => {
      beast('quy');
      dummies(NEAR);
      game.p.form = 9;
      game.p.mp = 100;
      let sau = 0;
      const d = damageDuring(() => {
        castSlot(YEU_THAN.quy.sk.indexOf('yt_phan'));
        run(0.3);
        for (let i = 0; i < lan; i++) {
          game.p.invulnT = 0;
          game.p.hp = game.p.max;
          hurtHero(10);
          run(YEU_PHAN.nghi + 0.1);
        }
        sau = game.p.phanN ?? 0;
        run(4);
      });
      return { d, sau };
    };
    const khong = danh(0);
    const ba = danh(3);
    expect(khong.sau).toBe(0);
    expect(ba.sau).toBe(3);
    expect(ba.d).toBeGreaterThan(khong.d * 1.4);
  });

  it('Toàn Giáp Phá Trận: thu mình vào mai suốt lúc lao, không trúng đòn, xong thì hiện lại thân', () => {
    beast('quy');
    dummies(NEAR);
    Object.assign(game.p, { form: 9, mp: 100 });
    castSlot(0);
    run(0.1);
    expect(game.p.cuonT ?? 0).toBeGreaterThan(0);
    const hp = game.p.hp;
    hurtHero(50);
    expect(game.p.hp).toBe(hp);
    run(0.6);
    expect(game.p.cuonT ?? 0).toBeLessThanOrEqual(0);
  });
});
