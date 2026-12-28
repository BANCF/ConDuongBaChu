// Bài kiểm cân bằng T92: mỗi món mới mặc kèm vũ khí trụ kiếm lệch không quá 4% so với món cũ cùng ô cùng cấp; không bộ mới 5 món vượt bộ cũ cùng cấp quá 6%.
import { afterAll, describe, expect, it } from 'vitest';
import { heroAttack } from '../../../src/combat/attack';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { addGear, equipGear } from '../../../src/core/trang-bi';
import { DO_BO } from '../../../src/data/do-bo';
import { DO_BO_THEM } from '../../../src/data/do-bo-them';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR } from '../../../src/data/trang-bi';
import { GEAR_THEM } from '../../../src/data/trang-bi-them';
import { castSlot } from '../../../src/skills';
import { damageDuring, open, release, run } from '../san';

/** Kiếm trụ đại diện cho từng cấp (Hoàng -> Linh) */
const KIEM_TRU = ['suong_hoa_kiem', 'tinh_lac_kiem', 'giao_uyen_kiem', 'pha_quan_kiem', 'van_tam_kiem'] as const;
const SEEDS = [17, 43] as const;
const DURATION = 12;

const COC_4: [number, number][] = [
  [30, 0],
  [36, 12],
  [36, -12],
  [44, 0],
];

/** Đo DPS của nhân vật cầm kiếm trụ cùng cấp kèm danh sách món `wear` trong thế giới thực */
function doDps(cap: number, wear: readonly string[], seedVal: number): number {
  const realm = CAP[cap].realm[0];
  setProgress(defaultProgress());
  prog.realm = realm;
  open({ reg: 'tuyet', org: 'tien', path: ['linh', 'hon'], root: ['kim', 'hoa'], wp: ['kiem', 'dao'] }, 'world', seedVal);
  prog.realm = realm;

  const mac = (b: string) => {
    const item: GearItem = { b, g: GEAR[b].cap * 4 + 3, r: 0, af: [] };
    addGear(item);
    equipGear(0);
  };
  mac(KIEM_TRU[cap]);
  for (const b of wear) mac(b);

  game.foes = [];
  Object.assign(game.p, { x: 1130, y: 520, aim: 0, hp: game.p.max, mp: game.p.mpMax });
  for (const [dx, dy] of COC_4) {
    const e = spawnFoe('coc', 1130 + dx, 520 + dy);
    e.hp = e.max = 1e9;
    e.born = 0;
  }

  const dmg = damageDuring(() => {
    run(DURATION, (i) => {
      const p = game.p;
      p.x = 1130;
      p.y = 520;
      p.aim = 0;
      p.invulnT = 1;
      if (i > 0 && i % 240 === 0) {
        dodgeRoll();
      } else if (i % 75 === 30) {
        castSlot(0);
      } else if (i % 180 === 90) {
        castSlot(1);
      } else {
        heroAttack();
      }
    });
  });
  return dmg / DURATION;
}

const avgDps = (cap: number, wear: readonly string[]) => SEEDS.reduce((s, seed) => s + doDps(cap, wear, seed), 0) / SEEDS.length;

describe('cân bằng 90 món mới và 15 bộ mới (T92)', () => {
  afterAll(() => {
    setProgress(defaultProgress());
    release();
  });

  it('mỗi món mới mặc kèm kiếm trụ lệch không quá 4% so với món cũ cùng ô cùng cấp', () => {
    const oldIds = Object.keys(GEAR).filter((b) => !(b in GEAR_THEM) && !GEAR[b].dau && !GEAR[b].mon && !GEAR[b].ky);
    const baseCache = new Map<string, number>();

    const baseline = (cap: number, k: string, nhom?: string): number => {
      const key = `${cap}:${k}:${nhom ?? ''}`;
      const got = baseCache.get(key);
      if (got !== undefined) return got;
      const peers = oldIds.filter((b) => GEAR[b].cap === cap && GEAR[b].k === k && (!nhom || GEAR[b].nhom === nhom));
      const val = peers.reduce((s, b) => s + avgDps(cap, [b]), 0) / peers.length;
      baseCache.set(key, val);
      return val;
    };

    const lechCao: { ma: string; cap: number; lech: number }[] = [];
    const vuot: string[] = [];
    for (const [b, d] of Object.entries(GEAR_THEM)) {
      const base = baseline(d.cap, d.k, d.nhom);
      const cur = avgDps(d.cap, [b]);
      const diffPct = ((cur - base) / base) * 100;
      if (Math.abs(diffPct) > 4) {
        vuot.push(`${b}(c${d.cap}/${d.k}): ${diffPct.toFixed(2)}%`);
      }
      if (Math.abs(diffPct) > 2.5) {
        lechCao.push({ ma: b, cap: d.cap, lech: Math.round(diffPct * 100) / 100 });
      }
    }
    if (lechCao.length) {
      console.table(lechCao);
    }
    expect(vuot, 'các món lệch quá 4%').toEqual([]);
  }, 150_000);

  it('không bộ mới đủ 5 món nào vượt bộ cũ cùng cấp quá 6%', () => {
    const newSetIds = new Set(DO_BO_THEM.map((b) => b.id));
    const oldSets = DO_BO.filter((b) => !newSetIds.has(b.id));
    const bang: Record<string, { cap: number; cu: number; moi: number; vuotPct: number }> = {};
    const vuotBo: string[] = [];

    for (let cap = 0; cap < CAP.length; cap++) {
      const cuList = oldSets.filter((b) => b.cap === cap);
      const base = cuList.reduce((s, bo) => s + avgDps(cap, bo.mon), 0) / cuList.length;
      for (const bo of DO_BO_THEM.filter((x) => x.cap === cap)) {
        const cur = avgDps(cap, bo.mon);
        const vuotPct = ((cur - base) / base) * 100;
        bang[bo.n] = {
          cap,
          cu: Math.round(base * 10) / 10,
          moi: Math.round(cur * 10) / 10,
          vuotPct: Math.round(vuotPct * 100) / 100,
        };
        if (vuotPct > 6) {
          vuotBo.push(`${bo.id}(c${cap}): +${vuotPct.toFixed(2)}%`);
        }
      }
    }
    console.table(bang);
    expect(vuotBo, 'các bộ vượt quá 6%').toEqual([]);
  }, 150_000);
});
