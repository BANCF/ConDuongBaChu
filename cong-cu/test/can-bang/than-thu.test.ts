// Đo linh thú (T84, docs/113): trong một trận với một con đứng yên, thú góp bao nhiêu so với đòn thường của chủ.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { castSlot } from '../../../src/skills/index';
import { keys } from '../../../src/core/input';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { nuoiMoi } from '../../../src/core/so-thu';
import { game } from '../../../src/core/state';
import { YEU_KY_IDS } from '../../../src/data/than-thu';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { THU, THU_LINH_IDS, type LinhId } from '../../../src/data/thu-cuoi';
import type { ZoneId } from '../../../src/types';
import { ROOT, open, run } from '../san';

const GIAY = 60;
/** Lượng máu lấy được trong một phút: đánh thường liền tay, chiêu nào hồi xong thì ra */
function lay(realm: number, linh: LinhId | null, cap = 1, sao = 0): number {
  setProgress(defaultProgress());
  const z = Object.values(ZONES).find((q) => q.region === 'truc' && !q.instance && q.gates.length)!;
  WATER_MASK[z.id] ??= new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${z.bg ?? z.id}.nuoc.bin`));
  open({ reg: z.region }, 'world', 5);
  prog.realm = realm;
  prog.stage = 2;
  enterZone(z.id as ZoneId, z.gates[0].id);
  game.foes = [];
  game.packs = [];
  if (linh) {
    prog.thu.co.push(linh);
    prog.thu.linh = linh;
    prog.thu.nuoi[linh] = {
      ...nuoiMoi(),
      cap,
      sao,
      ky: YEU_KY_IDS.slice(0, sao >= 6 ? 4 : sao >= 2 ? 2 : 1).map((k) => [k, 0, 0]),
    };
  }
  refreshHeroStats(true);
  const e = spawnFoe('da', game.p.x + 34, game.p.y);
  const at = { x: game.p.x, y: game.p.y };
  Object.assign(e, { born: 0, hp: 1e12, max: 1e12, sp: 0, at: 0, df: game.p.atk, aggro: true, realm, stage: 2 });
  keys.KeyJ = 1;
  for (let i = 0; i < GIAY * 60; i++) {
    Object.assign(e, { x: at.x + 34, y: at.y, vx: 0, vy: 0, aggro: true, retreat: false, dead: false });
    Object.assign(game.p, { x: at.x, y: at.y, aim: 0 });
    if (i % 30 == 0) {
      castSlot((i / 30) % 4);
    }
    run(1 / 60);
  }
  delete keys.KeyJ;
  return 1e12 - e.hp;
}

it('thú góp sức vừa phải: mới nuôi thì thấy có, nuôi hết cỡ thì không thay được chủ', () => {
  for (const [realm, cap, sao, tu, den] of [
    [1, 4, 0, 1.02, 1.15],
    [4, 28, 2, 1.05, 1.25],
    [8, 60, 6, 1.08, 1.4],
  ] as const) {
    const goc = (lay(realm, null) + lay(realm, null)) / 2;
    const ds = THU_LINH_IDS.map((id): [LinhId, number] => [id, lay(realm, id, cap, sao) / goc]);
    console.log(`cảnh giới ${realm} cấp ${cap} sao ${sao}:`, ds.map(([id, v]) => `${THU[id].n} ${v.toFixed(2)}`).join(', '));
    for (const [id, v] of ds) {
      if (id != 'giap_quy') expect(v, `${THU[id].n} ở cảnh giới ${realm}`).toBeGreaterThan(tu);
      expect(v, `${THU[id].n} ở cảnh giới ${realm}`).toBeLessThan(den);
    }
  }
}, 240000);
