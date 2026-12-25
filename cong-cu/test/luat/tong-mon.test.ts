// Luật tông môn, gia tộc (T39, docs/46): dữ liệu khớp truyện, xét điều kiện, vào, làm việc, lên bậc, đổi đồ, phe phản diện, bản lưu 13.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { artShelf } from '../../../src/core/cua-hang';
import { rollArtDrop } from '../../../src/core/bi-kip';
import { beastOf, noteBeastKill } from '../../../src/core/do-giam';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, gainExp, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { clearNews, news } from '../../../src/core/tin';
import {
  addCong,
  canJoin,
  curMon,
  fillJobs,
  jobAt,
  jobDone,
  jobText,
  joinMon,
  khoList,
  leaveMon,
  monBac,
  monChecks,
  monFxLines,
  monLine,
  monList,
  monNext,
  noteMonKill,
  noteMonSecret,
  swapJob,
  takeKho,
  turnInJob,
  washHands,
  washPrice,
} from '../../../src/core/tong-mon';
import { bonusOf } from '../../../src/core/tong-mon-bac';
import { ARTS } from '../../../src/data/cong-phap';
import { MON_BAC, MON_KHO, MON_LOAI, MON_PHAI, MON_VIEC } from '../../../src/data/tong-mon';
import { TAP_VAT } from '../../../src/data/tap-vat';
import { THE_LUC } from '../../../src/data/the-luc';
import { CONTINENTS } from '../../../src/data/the-gioi/dai-luc';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, createNewSave, validateSave } from '../../../src/save/schema';
import type { Build } from '../../../src/types';
import { open, release } from '../san';

/** Đứng ở thành lớn của một đại lục với nhân vật cho sẵn */
function at(city: string, b: Partial<Build> = {}, realm = 1, stage = 1) {
  setProgress(defaultProgress());
  clearNews();
  open({ reg: 'tuyet', wp: ['kiem'], root: ['phong'], path: ['linh'], ...b }, 'world', 5);
  Object.assign(prog, { realm, stage });
  enterZone(city, null);
}
const get = (id: string) => MON_PHAI.find((m) => m.id == id)!;

beforeEach(() => at('bt_thanh'));
afterEach(() => {
  setProgress(defaultProgress());
  clearNews();
  release();
});

describe('dữ liệu', () => {
  it('nơi nào cũng có trong danh sách thế lực, công pháp trấn phái trỏ đúng về nơi đó', () => {
    expect(new Set(MON_PHAI.map((m) => m.id)).size).toBe(MON_PHAI.length);
    expect(MON_PHAI).toHaveLength(22);
    for (const m of MON_PHAI) {
      const t = THE_LUC.find((x) => x.id == m.id);
      expect(t, m.id).toBeDefined();
      if (['tuyet', 'truc', 'viem', 'dao'].includes(m.noi)) expect(t!.noi, m.id).toBe(m.noi);
      expect(ARTS[m.art]?.mon, m.id).toBe(m.id);
      expect(ARTS[m.art].src, m.id).toContain(t!.n);
      expect(m.vao.length, m.id).toBeLessThanOrEqual(140);
      expect(m.vao, m.id).toMatch(/[.?!]$/);
      expect(m.vao + ARTS[m.art].d, m.id).not.toMatch(/ [–—] |Lạc Nam|Huyết Hoàng/);
    }
    expect(Object.values(ARTS).filter((a) => a.mon)).toHaveLength(22);
  });

  it('phe phản diện nào cũng phải trả giá và khó vào hơn; danh môn thì không mất gì', () => {
    for (const m of MON_PHAI) {
      expect(!!m.gia, m.id).toBe(m.loai == 'ta');
      expect(m.noi == 'an', m.id).toBe(m.loai == 'ta');
      if (m.gia) {
        expect(Object.values(m.gia).every((v) => v! < 0)).toBe(true);
        expect(m.can.length, m.id).toBeGreaterThanOrEqual(3);
      }
    }
    // Hậu Cung là chỗ của nhân vật chính, không mở cho người chơi
    expect(MON_PHAI.some((m) => m.id == 'hau_cung')).toBe(false);
  });

  it('đại lục nào cũng có ít nhất một nơi ai cũng vào được từ đầu, và một người tiếp dẫn ở thành lớn', () => {
    for (const c of CONTINENTS) {
      const open_ = MON_PHAI.filter((m) => m.noi == c.region && m.can.every((d) => d.k == 'coin'));
      expect(open_.length, c.region).toBeGreaterThan(0);
      expect(Object.values(NPCS).filter((n) => n.viec == 'mon' && n.zone == c.city)).toHaveLength(1);
    }
  });

  it('bậc và kho xếp tăng dần', () => {
    for (let i = 1; i < 4; i++) {
      expect(MON_BAC[i].cong).toBeGreaterThan(MON_BAC[i - 1].cong);
      expect(MON_BAC[i].ky).toBeGreaterThan(MON_BAC[i - 1].ky);
      expect(MON_BAC[i].x).toBeGreaterThan(MON_BAC[i - 1].x);
    }
    for (const l of Object.values(MON_LOAI)) expect(new Set(l.bac).size).toBe(4);
    // bậc cao nhất mở hai món: binh khí Cực phẩm (T47) và linh thạch cực phẩm
    expect(MON_KHO.filter((k) => k.bac == 3).map((k) => k.id)).toEqual(['binh_cuc', 'cuc']);
  });
});

describe('xin vào', () => {
  it('Bách Hoa Tông chỉ thu nữ; Thanh Vân Tông đòi thuần thục kiếm; phải đứng ở thành lớn', () => {
    expect(canJoin(get('bach_hoa'))).toBe(false);
    build.look.sex = 'nu';
    expect(canJoin(get('bach_hoa'))).toBe(true);
    enterZone('bt_thon', null);
    expect(monChecks(get('bach_hoa')).map((c) => c.ok)).toEqual([true, false]);
    enterZone('un_thanh', null);
    expect(canJoin(get('bach_hoa'))).toBe(false);
    enterZone('bt_thanh', null);
    expect(canJoin(get('thanh_van'))).toBe(true);
    prog.mastery.kiem = 0;
    expect(canJoin(get('thanh_van'))).toBe(false);
  });

  it('Hồ Tộc nhận đúng bản thể; Đại Địa Bộ Lạc nhận hoặc linh căn Thổ hoặc thể tu', () => {
    at('un_thanh', { org: 'yeu' });
    build.beast = 'ho_ly';
    expect([canJoin(get('ho_toc')), canJoin(get('giao_toc'))]).toEqual([true, false]);
    build.beast = 'xa';
    expect([canJoin(get('ho_toc')), canJoin(get('giao_toc'))]).toEqual([false, true]);
    at('hs_kim', { root: ['tho'] });
    expect(canJoin(get('dai_dia'))).toBe(true);
    at('hs_kim', { path: ['the'] });
    expect(canJoin(get('dai_dia'))).toBe(true);
    at('hs_kim');
    expect(canJoin(get('dai_dia'))).toBe(false);
  });

  it('lễ nhập môn trừ đúng một lần; đang theo một nơi thì không vào nơi khác', () => {
    prog.coin = 250;
    expect(joinMon('bang_huyen')).toBe(true);
    expect([prog.coin, prog.mon.id, prog.mon.ta, prog.mon.viec.length]).toEqual([50, 'bang_huyen', false, 3]);
    expect(monLine()).toBe('Băng Huyền Đế Quốc, Tân binh');
    build.look.sex = 'nu';
    expect(joinMon('bach_hoa')).toBe(false);
    expect(leaveMon()).toBe(true);
    expect(joinMon('bach_hoa')).toBe(true);
  });

  it('chỗ tốt cộng vào chỉ số và nhân lên theo bậc; rời đi thì về như cũ', () => {
    const base = heroStats();
    prog.coin = 200;
    joinMon('bang_huyen');
    const one = heroStats();
    expect(one.df).toBeGreaterThan(base.df);
    expect(one.max).toBeGreaterThan(base.max);
    prog.realm = 2;
    const two0 = heroStats().df;
    addCong(200);
    expect(monBac()).toBe(1);
    expect(heroStats().df).toBeGreaterThan(two0);
    prog.realm = 1;
    leaveMon();
    expect(heroStats()).toEqual(base);
  });
});

describe('việc và công', () => {
  const kill = (la: string) => {
    const b = beastOf(la)!;
    const e = spawnFoe('den', game.p.x + 60, game.p.y);
    e.loai = la.includes('.') ? undefined : la;
    if (la.includes('.')) e.k = la.split('.')[1] as typeof e.k;
    noteBeastKill(e);
    noteMonKill(e);
    return b;
  };
  beforeEach(() => {
    prog.coin = 200;
    joinMon('bang_huyen');
  });

  it('ba việc khác nhau, việc hạ quái nhắm loài ở đại lục đang đứng và hợp sức', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const v = prog.mon.viec;
      expect(v).toHaveLength(3);
      expect(new Set(v.map((x) => x.k + x.la)).size).toBe(3);
      for (const x of v) {
        seen.add(x.k);
        expect(jobText(x).ten.length).toBeLessThan(60);
        if (x.k == 'nop') expect(TAP_VAT[x.la]).toBeDefined();
        if (x.k == 'ha' || x.k == 'trum') {
          const b = beastOf(x.la)!;
          expect(b.region).toBe('tuyet');
          expect(b.boss).toBe(x.k == 'trum');
          expect(b.band[0]).toBeLessThanOrEqual(3);
        }
      }
      swapJob(i % 3);
    }
    expect(seen.has('ha') && seen.has('nop')).toBe(true);
  });

  it('hạ đúng loài thì đếm, đủ thì trả lấy công và linh thạch, việc mới treo lên ngay', () => {
    prog.mon.viec = [{ k: 'ha', la: 'tuyet.truc', n: 3, at: 0 }];
    kill('tuyet.den');
    expect(prog.mon.viec[0].at).toBe(0);
    expect(turnInJob(0)).toBe(false);
    for (let i = 0; i < 5; i++) kill('tuyet.truc');
    expect(prog.mon.viec[0].at).toBe(3);
    const coin = prog.coin;
    expect(turnInJob(0)).toBe(true);
    expect([prog.mon.cong, prog.mon.tong, prog.coin - coin]).toEqual([MON_VIEC.ha.cong, MON_VIEC.ha.cong, MON_VIEC.ha.coin]);
    expect(prog.mon.viec).toHaveLength(3);
  });

  it('nộp tạp vật: đếm thẳng trong túi, lấy phẩm thấp trước; bí cảnh thì đếm lúc mở rương', () => {
    prog.mon.viec = [
      { k: 'nop', la: 'nanh', n: 6, at: 0 },
      { k: 'bi', la: '', n: 1, at: 0 },
    ];
    prog.junk = { 'nanh.0': 4, 'nanh.3': 5 };
    expect([jobAt(prog.mon.viec[0]), jobDone(prog.mon.viec[0])]).toEqual([6, true]);
    turnInJob(0);
    expect(prog.junk).toEqual({ 'nanh.3': 3 });
    noteMonSecret();
    expect(prog.mon.viec.find((v) => v.k == 'bi')!.at).toBe(1);
  });

  it('lên bậc cần cả công lẫn cảnh giới; lên kỳ thì bậc tới theo và có báo', () => {
    addCong(900);
    expect(monBac()).toBe(0);
    expect(monNext()!.ky).toContain('Trúc Cơ');
    prog.realm = 1;
    prog.stage = 4;
    prog.realm = 2;
    prog.stage = 1;
    expect(monBac()).toBe(1);
    prog.stage = 3;
    clearNews();
    gainExp(2500);
    expect([prog.stage, monBac()]).toEqual([4, 2]);
    expect(news.some((n) => n.s.includes('Phó tướng'))).toBe(true);
  });

  it('kho: thiếu bậc, thiếu công thì khóa; đổi được công pháp trấn phái rồi tới tâm đắc', () => {
    expect(takeKho('art')).toBe(false);
    prog.realm = 2;
    addCong(700);
    expect(khoList().find((k) => k.id == 'art')!.why).toBe('');
    expect(takeKho('art')).toBe(true);
    expect(prog.arts.known.huyen_giap).toBeDefined();
    expect(prog.mon.cong).toBe(550);
    expect(prog.mon.tong).toBe(700);
    expect(khoList().some((k) => k.id == 'art')).toBe(false);
    expect(takeKho('tam')).toBe(true);
    expect(prog.arts.known.huyen_giap.x).toBeGreaterThan(0);
    const cot = prog.mat.yeuCot;
    takeKho('yeu_cot');
    expect(prog.mat.yeuCot).toBe(cot + 10);
    expect(khoList().find((k) => k.id == 'cuc')!.why).toContain('Đại tướng');
    // hình của món nào cũng có thật trong tấm hình chung
    const frames = Object.keys(JSON.parse(readFileSync('public/assets/hinh/atlas.json', 'utf8')));
    khoList().forEach((k) => expect(/^(bk|tg)\//.test(k.ic) || frames.includes(k.ic), k.ic).toBe(true));
    prog.realm = 3;
    prog.stage = 4;
    addCong(3000);
    const bag = prog.gear.bag.length;
    expect(takeKho('cuc')).toBe(true);
    expect(prog.gear.bag.length).toBe(bag + 1);
    expect(prog.gear.bag[0].g % 4).toBe(3);
    // rời đi thì công pháp đã học vẫn còn
    leaveMon();
    expect(prog.arts.known.huyen_giap).toBeDefined();
    expect([prog.mon.cong, prog.mon.tong]).toEqual([0, 0]);
  });
});

describe('phe phản diện', () => {
  const ready = () => {
    at('bt_thanh', {}, 3, 1);
    prog.coin = 9999;
    prog.quai = { 'tuyet.truc': 5000 };
  };
  it('đủ điều kiện thì ở đâu cũng vào được, có mảnh giấy nhắn; vào rồi mang tiếng tà', () => {
    ready();
    expect(canJoin(get('bong_dem'))).toBe(true);
    expect(canJoin(get('that_sat'))).toBe(false);
    enterZone('bt_nguyen', null);
    clearNews();
    noteMonKill(spawnFoe('truc', game.p.x + 50, game.p.y));
    expect(news.some((n) => n.s.includes('Đảo Bóng Đêm'))).toBe(true);
    expect(joinMon('bong_dem')).toBe(true);
    expect(prog.mon.ta).toBe(true);
    expect(monFxLines(get('bong_dem'), 0).gia.join()).toContain('Sinh lực −4%');
    leaveMon();
    enterZone('bt_thanh', null);
    // danh môn từ chối cho tới khi rửa tay
    expect(canJoin(get('bang_huyen'))).toBe(false);
    const c = prog.coin;
    expect(washHands()).toBe(true);
    expect(c - prog.coin).toBe(washPrice());
    expect(canJoin(get('bang_huyen'))).toBe(true);
  });

  it('nằm vùng ở Huyết Linh Tông: tới kỳ bốn đại lục diệt nó thì được rút ra kèm quà, sau đó không còn trong danh sách', () => {
    ready();
    prog.nv.done = ['bt10'];
    expect(joinMon('huyet_linh')).toBe(true);
    Object.assign(prog, { realm: 8, stage: 1 });
    expect(curMon()).toBeDefined();
    const coin = prog.coin;
    clearNews();
    gainExp(275190);
    expect(prog.stage).toBe(2);
    expect([prog.mon.id, prog.mon.ta]).toEqual([null, false]);
    expect(prog.coin).toBeGreaterThan(coin);
    expect(news.some((n) => n.s.includes('nằm vùng'))).toBe(true);
    expect(monList().some((m) => m.id == 'huyet_linh')).toBe(false);
  });
});

describe('công pháp trấn phái', () => {
  it('không rơi từ quái, không bày ở Tàng Kinh Các', () => {
    expect(artShelf().some((i) => ARTS[i.id].mon)).toBe(false);
    for (let i = 0; i < 4000; i++) {
      const id = rollArtDrop(undefined, true);
      if (id) expect(ARTS[id].mon).toBeUndefined();
    }
  });
});

describe('cân bằng', () => {
  it('chỗ tốt ở bậc cao nhất không quá 6% một dòng (tốc độ, thiền, linh lực, tu vi không quá 8%)', () => {
    for (const m of MON_PHAI) {
      const b = bonusOf({ ...m, gia: undefined }, 3);
      for (const [k, v] of Object.entries({ ...b.stat, ...b.el })) expect(v, `${m.id} ${k}`).toBeLessThanOrEqual(0.0801);
      const manh = (b.stat.atk ?? 0) + (b.stat.skill ?? 0) + (b.stat.combo ?? 0) + (b.stat.crit ?? 0) + (b.stat.pen ?? 0);
      expect(manh, m.id).toBeLessThanOrEqual(0.101);
    }
  });
});

describe('bản lưu 13', () => {
  it('bản 12 nâng lên thì chưa theo nơi nào; lưu rồi đọc lại y nguyên', () => {
    const s = createNewSave(1, build, 'Vân Hạc') as unknown as Record<string, any>;
    const old = JSON.parse(JSON.stringify(s));
    old.version = 12;
    delete old.progress.mon;
    const r = migrateSave(old);
    expect(r.status).toBe('ok');
    if (r.status == 'ok') {
      expect(r.save.version).toBe(SAVE_VERSION);
      expect(r.save.progress.mon).toEqual({ id: null, cong: 0, tong: 0, viec: [], ta: false });
      r.save.progress.mon = { id: 'quy_toc', cong: 40, tong: 90, viec: [{ k: 'ha', la: 'truc.den', n: 18, at: 5 }], ta: false };
      const v = validateSave(JSON.parse(JSON.stringify(r.save)));
      expect(v.ok && v.value.progress.mon).toEqual(r.save.progress.mon);
    }
  });

  it('nơi lạ thì bỏ, số sai thì báo hỏng, việc quá hạn mức thì cắt', () => {
    const s = createNewSave(1, build, 'Vân Hạc') as unknown as Record<string, any>;
    const put = (mon: unknown) => {
      const c = JSON.parse(JSON.stringify(s));
      c.progress.mon = mon;
      return validateSave(c);
    };
    const a = put({ id: 'khong_co', cong: 5, tong: 9, viec: [], ta: true });
    expect(a.ok && a.value.progress.mon).toEqual({ id: null, cong: 0, tong: 0, viec: [], ta: true });
    expect(put({ id: 'quy_toc', cong: -1, tong: 9, viec: [], ta: false }).ok).toBe(false);
    const v = { k: 'ha', la: 'truc.den', n: 3, at: 99 };
    const b = put({ id: 'quy_toc', cong: 90, tong: 9, viec: [v, v, v, v, { ...v, k: 'la' }], ta: false });
    expect(b.ok && [b.value.progress.mon.cong, b.value.progress.mon.viec.length, b.value.progress.mon.viec[0].at]).toEqual([
      9, 3, 3,
    ]);
  });
});
