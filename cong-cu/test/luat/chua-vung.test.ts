// Chúa vùng (T35, docs/42): mỗi đại lục một con Trung kỳ, một con Hậu kỳ, Hiểm Địa Tứ Lục và Thượng Không Phù Châu mỗi khu một con; đòn nào cũng báo trước, một phát không quá 42% sinh lực, trúng liền nhau thì nặng dần tới 80% (T78, trước là 35%), nổi giận khi còn nửa máu, bỏ chạy thì đòn hẹn không rơi.
import { afterEach, describe, expect, it } from 'vitest';
import { TRUM } from '../../../src/data/canh-gioi';
import { applyDamage } from '../../../src/core/damage';
import { LEASH_R, enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { bongCon, chonBia, thapRun } from '../../../src/core/thap';
import { TAM_ANH } from '../../../src/core/thap-tang';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { LORDS, LORD_HIT } from '../../../src/data/chua-vung';
import { QUAI } from '../../../src/data/quai';
import { REGIONS } from '../../../src/data/regions';
import { CONTINENTS, MIDDLE, SKY, STAR, ZONES } from '../../../src/data/the-gioi/dai-luc';
import type { DangerZone } from '../../../src/types';
import { open, run } from '../san';

afterEach(() => setProgress(defaultProgress()));

const zoneOf = (id: string) => Object.values(ZONES).find((z) => z.packs.some((p) => p.loai === id))!;

/** Tâm Ảnh chỉ có trong Vấn Tâm Tháp (T43): vào tháp ở tầng 10 rồi đứng cạnh nó */
function enterAnh() {
  open({ reg: 'tuyet' }, 'world', 3);
  prog.realm = 2;
  prog.stage = 3;
  enterZone('vt_tuyet', 'ra');
  Object.assign(thapRun()!, { tang: 10 });
  chonBia(0);
  run(1.8);
  const [e] = bongCon();
  game.p.x = e.x + 10;
  game.p.y = e.y + 66;
  run(0.7);
  return e;
}

function enter(id: string) {
  if (id === TAM_ANH) return enterAnh();
  const z = zoneOf(id);
  open({ reg: REGIONS[z.region].hoang ? 'tuyet' : z.region }, 'world', 3);
  prog.realm = z.packs[0].realm;
  prog.stage = 3;
  enterZone(z.id, z.gates[0].id);
  const e = game.foes.find((q) => q.loai === id)!;
  game.foes = [e];
  game.p.x = e.x + 10;
  game.p.y = e.y + 66;
  run(0.7);
  return e;
}

describe('chúa vùng', () => {
  it('ra ngoài mép bãi mà người chơi còn trong bãi hay còn đứng cạnh thì đánh tiếp, không hồi đầy máu; người chơi bỏ đi hoặc dụ quá xa thì mới về (T98)', () => {
    const e = enter('xa_hau');
    const h = e.home!;
    const dat = (xe: number, xp: number) => {
      Object.assign(e, { x: h.x + xe, y: h.y, hp: e.max * 0.4, aggro: true, retreat: false });
      Object.assign(game.p, { x: h.x + xp, y: h.y });
      run(0.1);
    };
    dat(LEASH_R + 90, LEASH_R - 40);
    expect(e.retreat).toBeFalsy();
    expect(e.hp / e.max).toBeLessThan(0.45);
    dat(LEASH_R + 90, LEASH_R + 60);
    expect(e.retreat).toBeFalsy();
    dat(LEASH_R + 90, -LEASH_R - 40);
    expect(e.retreat).toBe(true);
    dat(LEASH_R + 190, LEASH_R + 190);
    expect(e.retreat).toBe(true);
  });

  it('mỗi đại lục đúng hai con: khu Trúc Cơ thứ hai và khu cuối; bốn khu Hiểm Địa, bốn khu Phù Châu và bốn khu Tinh Không mỗi khu một con; đều là tinh anh, lối đánh khác nhau', () => {
    const wild = [...MIDDLE.far, MIDDLE.hiem, ...SKY.far, SKY.hiem, ...STAR.far, STAR.hiem];
    expect(Object.keys(LORDS).filter((id) => id !== TAM_ANH)).toHaveLength(CONTINENTS.length * 2 + wild.length);
    for (const id of wild) {
      const l = ZONES[id].packs.filter((p) => p.loai && LORDS[p.loai]);
      expect([l.length, l[0].n], id).toEqual([1, 1]);
      expect(QUAI[l[0].loai!].elite, id).toBe(true);
    }
    for (const c of CONTINENTS) {
      const lords = c.far.map((z) => ZONES[z].packs.map((p) => p.loai).filter((l) => l && LORDS[l]));
      expect(
        lords.map((l) => l.length),
        c.region,
      ).toEqual([0, 1, 0, 1]);
      for (const [id] of [lords[1], lords[3]]) expect(QUAI[id!].elite).toBe(true);
    }
    expect(new Set(Object.values(LORDS).map((l) => l.moves.join())).size).toBe(Object.keys(LORDS).length);
  });

  it('chữ thập xoay: mỗi nhịp đứng đâu cũng chỉ trúng nhiều nhất một vệt, và luôn có khe để đứng', () => {
    const e = enter('bang_hau');
    let seen = 0;
    for (let i = 0; i < 60 * 30; i++) {
      game.p.hp = game.p.max;
      e.hp = e.max;
      run(1 / 60);
      // gom các vệt cùng một nhịp: ra cùng lúc
      const byBeat = new Map<number, DangerZone[]>();
      for (const z of game.dangerZones ?? [])
        if (z.kind === 'line' && z.halfW === LORD_HIT.xoay.half) byBeat.set(z.createdAt, [...(byBeat.get(z.createdAt) ?? []), z]);
      for (const beat of byBeat.values()) {
        if (beat.length !== 3) continue;
        seen++;
        if (seen % 20) continue;
        let free = 0;
        for (let k = 0; k < 72; k++)
          for (const d of [0, 20, 40, 70, 120, 170]) {
            const at = { x: e.x + Math.cos(k * 0.0873) * d, y: e.y + Math.sin(k * 0.0873) * d };
            const n = beat.filter((z) => isPointInDangerZone(at, z)).length;
            expect(n).toBeLessThanOrEqual(1);
            if (d === 70 && !n) free++;
          }
        expect(free).toBeGreaterThan(20);
      }
    }
    expect(seen).toBeGreaterThan(40);
  });

  it('đòn nào cũng báo trước ít nhất 0,7 giây', () => {
    for (const q of Object.values(LORD_HIT)) expect(q.warn).toBeGreaterThanOrEqual(0.7);
  });

  for (const id of Object.keys(LORDS)) {
    it(`${QUAI[id].name}: mất máu thì trước đó phải có vùng đỏ, đòn đầu không quá 42%, trúng liền không quá 80%, xoay đủ các đòn, còn nửa máu thì nổi giận`, () => {
      const e = enter(id);
      const p = game.p;
      let hits = 0;
      let most = 0;
      let dau = 0;
      let warned = 0;
      const kinds = new Set<string>();
      for (let i = 0; i < 60 * 40; i++) {
        if (i === 60 * 20) {
          expect(e.rg ?? 0).toBe(0);
          e.hp = e.max * 0.45;
        }
        p.hp = p.max;
        warned = Math.max(warned - 1, 0);
        if (game.dangerZones?.length) warned = 12;
        for (const z of game.dangerZones ?? []) kinds.add(z.kind);
        run(1 / 60);
        // đất còn cháy sau đòn là địa hình, vẽ rõ trên nền, không tính là đòn đánh
        if (p.hp < p.max - 0.01) {
          hits++;
          most = Math.max(most, (p.max - p.hp) / p.max);
          if (game.lienTrung?.n === 1) dau = Math.max(dau, (p.max - p.hp) / p.max);
          if (!game.trap) expect(warned, 'mất máu mà không có vùng đỏ').toBeGreaterThan(0);
        }
        // đứng yên một chỗ, không để bị đẩy
        e.hp = Math.max(e.hp, e.max * 0.4);
      }
      expect(e.rg).toBe(1);
      expect(hits).toBeGreaterThan(4);
      expect(dau, 'đòn đầu').toBeLessThanOrEqual(TRUM.tran + 0.02);
      expect(most, 'trúng liền').toBeLessThanOrEqual(TRUM.tranLien + 0.01);
      expect(kinds.size, [...kinds].join()).toBeGreaterThanOrEqual(2);
    });
  }

  it('Hồ Vương lao tới mép bãi thì dừng, không tự vượt dây xích rồi hồi đầy máu', () => {
    const e = enter('ho_vuong');
    const home = { ...e.home! };
    e.hp = e.max * 0.8;
    // người đứng gần mép dây xích, mỗi vòng một hướng, cho nó lao thẳng ra ngoài
    for (let i = 0; i < 60 * 60; i++) {
      const a = Math.floor(i / 600) * 1.05;
      game.p.x = home.x + Math.cos(a) * 200;
      game.p.y = home.y + Math.sin(a) * 200;
      game.p.hp = game.p.max;
      run(1 / 60);
      expect(e.retreat ?? false, `giây ${(i / 60).toFixed(1)}`).toBe(false);
      expect(Math.hypot(e.x - home.x, e.y - home.y)).toBeLessThan(LEASH_R);
    }
    expect(e.hp).toBeLessThan(e.max);
  });

  it('choáng tan nhanh gấp ba; hạ gục thì đòn đang hẹn không rơi nữa', () => {
    const e = enter('loi_chuong');
    e.stun = 1.5;
    run(0.6);
    expect(e.stun).toBeLessThanOrEqual(0);
    for (let i = 0; i < 60 * 8 && !game.dangerZones?.length; i++) run(1 / 60);
    expect(game.dangerZones?.length).toBeGreaterThan(0);
    game.p.hp = game.p.max;
    applyDamage(e, 1e9, '#fff');
    run(2);
    expect(game.p.hp).toBe(game.p.max);
    expect(game.dangerZones ?? []).toEqual([]);
  });
});
