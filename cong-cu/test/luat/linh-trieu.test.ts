// T96: từ Kim Đan, yêu thú khắp nơi lên bậc theo người chơi; bầy có thủ lĩnh biến dị (docs/102).
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { chetBien, hoaBien, stepBien } from '../../../src/core/bien-di';
import { foeClass, foeDisplayName, spawnFoe } from '../../../src/core/foes';
import { trieuTheo } from '../../../src/core/linh-trieu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, diffRow, kyIndex, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { getZone, zonesOfLand } from '../../../src/core/world';
import { BIEN, BIEN_DI, BIEN_ID, TRIEU_TU } from '../../../src/data/linh-trieu';
import { LANDS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import type { ZoneId } from '../../../src/types';
import { open, run } from '../san';

const tu = (realm: number, stage = 1) => setProgress({ ...defaultProgress(), realm, stage });
const moi = LANDS.flatMap(zonesOfLand);
const thon = LANDS.map((l) => l.home);

describe('linh triều (T96)', () => {
  beforeEach(() => {
    tu(1);
    open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'] }, 'world', 3);
  });
  afterAll(() => setProgress(defaultProgress()));

  it('dưới Kim Đan thì thế giới giữ nguyên bậc', () => {
    for (const r of [1, 2]) {
      tu(r);
      for (const id of moi) {
        expect(
          getZone(id)!
            .packs.filter((p) => !p.need)
            .map((p) => [p.realm, p.stage]),
          id,
        ).toEqual(ZONES[id].packs.filter((p) => !p.need).map((p) => [p.realm, p.stage]));
      }
    }
  });

  it('từ Kim Đan, ngoài thôn đầu không còn bãi nào thấp bậc hơn người chơi, và bãi cao bậc thì không bị hạ', () => {
    for (let r = TRIEU_TU; r <= 8; r++) {
      tu(r);
      for (const id of moi.filter((i) => !thon.includes(i))) {
        for (const p of getZone(id)!.packs.filter((q) => !q.need)) {
          const goc = ZONES[id].packs.find((q) => q.id === p.id)!;
          expect(p.realm, `${id} ${p.id}`).toBe(Math.max(goc.realm, r));
          expect([1, 2, 3, 4]).toContain(p.stage);
        }
      }
    }
  });

  it('kỳ nào của tám đại cảnh giới cũng có từ 10 khu trở lên cho đủ tu vi, và còn chỗ khó hơn sức mình', () => {
    for (let r = 1; r <= 8; r++) {
      for (let s = 1; s <= 4; s++) {
        tu(r, s);
        const lech = (id: ZoneId) =>
          Math.max(
            -99,
            ...getZone(id)!
              .packs.filter((p) => !p.need)
              .map((p) => kyIndex(p.realm, p.stage) - kyIndex(r, s))
              .filter((d) => d <= 2),
          );
        const hop = moi.filter((id) => diffRow(lech(id)).exp >= 0.8);
        expect(hop.length, `bậc ${r} kỳ ${s}`).toBeGreaterThanOrEqual(r == 1 && s < 3 ? 6 : 10);
      }
    }
  });

  it('thôn đầu và bãi của nhiệm vụ không lên bậc', () => {
    tu(8);
    for (const id of thon) {
      expect(getZone(id)!.packs.filter((p) => !p.need)).toEqual(ZONES[id].packs.filter((p) => !p.need));
    }
    const can = moi.flatMap((id) => getZone(id)!.packs.filter((p) => p.need));
    expect(can.length).toBeGreaterThan(0);
    expect(can.every((p) => p.realm < 8)).toBe(true);
  });

  it('cùng cảnh giới thì trả về đúng một bản của khu, lên bậc thì bản mới', () => {
    tu(3);
    const a = getZone('bt_nguyen');
    expect(getZone('bt_nguyen')).toBe(a);
    tu(4);
    expect(getZone('bt_nguyen')).not.toBe(a);
    expect(trieuTheo(1, 1)).toEqual([4, 1]);
    expect(trieuTheo(5, 2)).toEqual([5, 2]);
  });

  it('vào khu cũ ở Nguyên Anh: quái mang bậc Nguyên Anh, có bầy có thủ lĩnh; ở Luyện Khí thì không', () => {
    tu(4);
    let co = 0;
    for (let i = 0; i < 4; i++) {
      enterZone('bt_nguyen', null);
      expect(game.foes.every((e) => e.realm === 4)).toBe(true);
      const bien = game.foes.filter((e) => e.bien);
      expect(bien.length).toBeLessThanOrEqual(getZone('bt_nguyen')!.packs.length);
      co += bien.length;
    }
    expect(co).toBeGreaterThan(2);
    tu(1);
    enterZone('bt_nguyen', null);
    expect(game.foes.some((e) => e.bien)).toBe(false);
  });

  it('năm tính nết: tên, hạng tinh anh, cuồng lên khi yếu, lành lại khi được ngơi, chết thì nổ có báo trước', () => {
    tu(4);
    enterZone('bt_nguyen', null);
    const bai = getZone('bt_nguyen')!.packs[0];
    game.foes = [];
    for (const id of BIEN_ID) {
      const e = spawnFoe('da', bai.x, bai.y, undefined, [4, 1]);
      const [hp, at] = [e.max, e.at];
      hoaBien(e, id);
      expect(foeClass(e)).toBe('tinhAnh');
      expect(foeDisplayName(e).startsWith(BIEN_DI[id].n)).toBe(true);
      expect(e.max).toBe(Math.round(hp * BIEN_DI[id].hp));
      expect(e.at).toBeCloseTo(at * BIEN_DI[id].at);
      if (id == 'cuong') {
        const truoc = e.at;
        stepBien(e, 0.1);
        expect(e.at).toBe(truoc);
        e.hp = e.max * 0.4;
        stepBien(e, 0.1);
        stepBien(e, 0.1);
        expect(e.at).toBeCloseTo(truoc * BIEN.cuong.at);
      }
      if (id == 'hoi') {
        e.hp = e.max * 0.5;
        for (let i = 0; i < 20; i++) stepBien(e, 0.1);
        expect(e.hp).toBe(e.max * 0.5);
        for (let i = 0; i < 20; i++) stepBien(e, 0.1);
        expect(e.hp).toBeGreaterThan(e.max * 0.5);
      }
      if (id == 'no') {
        game.foes = [];
        game.p.x = e.x;
        game.p.y = e.y;
        game.p.max = game.p.hp = 1e6;
        chetBien(e);
        expect(game.dangerZones?.length).toBe(1);
        run(0.5);
        expect(game.p.hp).toBe(game.p.max);
        run(0.8);
        expect(game.dangerZones?.length).toBe(0);
        expect(game.p.hp).toBeLessThan(game.p.max);
      }
    }
  });
});
