// Không bao giờ kẹt dưới nước (T44): trước đây cột cầu đẩy người chơi lọt xuống mép nước, từ đó bấm gì cũng không nhúc nhích.
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { stopWalk, walkToPoint, walking } from '../../../src/core/tu-di';
import { settle, world } from '../../../src/core/world';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { ROOT, open, release, run } from '../san';

const CO_NUOC = Object.values(ZONES).filter((z) => {
  const id = z.bg ?? z.id;
  const f = `${ROOT}public/assets/nen/${id}.nuoc.bin`;
  if (existsSync(f)) WATER_MASK[id] = WATER_MASK[z.id] ??= new Uint8Array(readFileSync(f));
  return existsSync(f) && !z.instance;
});
const uot = (o: { x: number; y: number }) => !!world.block && !!world.wet(o.x, o.y + 2);

afterEach(() => {
  stopWalk();
  release();
  setProgress(defaultProgress());
});

describe('không kẹt dưới nước', () => {
  it('đi và lướt sát mọi vật cản cạnh nước ở mọi khu, không lúc nào lọt xuống nước', () => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet' }, 'world');
    let cho = 0;
    const loi: string[] = [];
    for (const z of CO_NUOC) {
      enterZone(z.id, null, 'thử');
      if (!world.block) continue;
      // vật cản nào có nước trong tầm đẩy thì ép người chơi vào từ tám phía
      const sat = (world.obs ?? []).filter((q) =>
        [0, 1, 2, 3, 4, 5, 6, 7].some((i) => {
          const a = (i * Math.PI) / 4;
          return world.wet(q.x + Math.cos(a) * (q.r + 9), q.y + Math.sin(a) * (q.r + 9) * 0.75);
        }),
      );
      for (const q of sat) {
        cho++;
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          const o = { x: q.x + Math.cos(a) * (q.r + 5), y: q.y + Math.sin(a) * (q.r + 5) * 0.75 };
          if (uot(o)) continue;
          settle(o, 7);
          if (uot(o)) loi.push(`${z.id} ${q.x | 0},${q.y | 0}`);
        }
      }
    }
    expect(cho).toBeGreaterThan(30);
    expect([...new Set(loi)]).toEqual([]);
  }, 60000);

  it('lỡ đang ở dưới nước thì được đưa lên bờ gần nhất, đi tiếp được', () => {
    open({ reg: 'truc' }, 'world');
    enterZone('un_truc', null, 'thử');
    game.foes = [];
    Object.assign(game.p, { x: 608, y: 572 });
    expect(uot(game.p)).toBe(true);
    run(1 / 60);
    expect(uot(game.p)).toBe(false);
    expect(Math.hypot(game.p.x - 608, game.p.y - 572)).toBeLessThan(40);
    expect(walkToPoint({ x: 1158, y: 534 })).toBe(true);
    for (let i = 0; i < 60 * 40 && walking(); i++) {
      game.foes = [];
      run(1 / 60);
    }
    expect(Math.hypot(game.p.x - 1158, game.p.y - 534)).toBeLessThan(20);
  });

  it('đứng nép góc bờ nào thì tự đi cũng ra được, không vướng tại chỗ', () => {
    open({ reg: 'truc' }, 'world', 3);
    const ket: string[] = [];
    let lan = 0;
    // chỗ người chơi máy từng kẹt: góc bờ dưới chân cầu, bên phải là nước, phía trên cũng là nước
    const cho: Record<string, [number, number][]> = { un_truc: [[604, 568]] };
    for (const z of CO_NUOC) {
      enterZone(z.id, null, 'thử');
      if (!world.block) continue;
      const den = { ...z.spawn };
      const diem = [...(cho[z.id] ?? [])];
      for (let n = 0; n < 4000 && diem.length < 7; n++) {
        const x = 50 + Math.random() * (z.w - 100);
        const y = 80 + Math.random() * (z.h - 130);
        const o = { x, y };
        settle(o, 7);
        // chỗ khô, trống, mà bước 4 điểm sang phải hay lên trên là nước
        if (uot({ x, y }) || o.x != x || o.y != y || !uot({ x: x + 4, y }) || !uot({ x, y: y - 4 })) continue;
        diem.push([x, y]);
      }
      for (const [x, y] of diem) {
        game.foes = [];
        Object.assign(game.p, { x, y, vx: 0, vy: 0 });
        if (!walkToPoint(den)) continue;
        lan++;
        for (let i = 0; i < 60 * 4 && walking(); i++) {
          game.foes = [];
          run(1 / 60);
        }
        // bốn giây mà chưa rời chỗ được thì là vướng
        if (Math.hypot(game.p.x - x, game.p.y - y) < 30 && Math.hypot(den.x - x, den.y - y) > 60)
          ket.push(`${z.id} ${x | 0},${y | 0}`);
        stopWalk();
      }
    }
    expect(lan).toBeGreaterThan(60);
    expect(ket).toEqual([]);
  }, 120000);

  it('chạy lướt loạn xạ quanh cầu nửa phút vẫn ở trên bờ, quái bị xô cũng không rơi xuống nước', () => {
    open({ reg: 'truc' }, 'world', 7);
    enterZone('un_truc', null, 'thử');
    Object.assign(game.p, { x: 560, y: 520 });
    game.foes = [];
    for (let i = 0; i < 6; i++) spawnFoe('da', 520 + i * 6, 520 + (i % 3) * 6);
    for (let i = 0; i < 60 * 30; i++) {
      if (i % 20 == 0) {
        release();
        keys[['KeyD', 'KeyS', 'KeyA', 'KeyW'][(i / 20) % 4]] = 1;
        keys[['KeyS', 'KeyD'][(i / 40) & 1]] = 1;
        dodgeRoll();
      }
      game.p.hp = game.p.max;
      run(1 / 60);
      expect(uot(game.p), `giây ${(i / 60).toFixed(1)}`).toBe(false);
      for (const e of game.foes) if (!e.dead) expect(uot(e), `quái giây ${(i / 60).toFixed(1)}`).toBe(false);
    }
  });
});
