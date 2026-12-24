// Đo sức ba linh thú T24 (docs/40) bằng đúng con bot của bài Bạch Hổ: bot không né thua gần hết, bot biết né trễ 0,25s thắng phần lớn.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { isPointInDangerZone } from '../../../src/core/bach-ho';
import { dodgeRoll, drinkPotion } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { beastArena } from '../../../src/core/linh-thu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import { BEASTS } from '../../../src/data/linh-thu';
import { QUAI } from '../../../src/data/quai';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { castSlot } from '../../../src/skills';
import type { DangerZone, ElementId, OriginId, PathId, Point, WeaponId, Zone } from '../../../src/types';
import { ROOT, WEAPONS_ALL, open, release, run } from '../san';

const beastSpot = (z: Zone) => z.spots.find((s) => s.id === 'vong_tram')!;

const REACTION_DELAY = 0.25;
const MAX_FIGHT_SEC = 360;

function insideArena(x: number, y: number): boolean {
  return Math.hypot(x - beastArena().x, y - beastArena().y) <= beastArena().r - 27 && !world.wet?.(x, y);
}

function isShotThreat(pt: Point, tNow: number): boolean {
  for (const s of game.shots) {
    if (!s.foe || s.t < REACTION_DELAY) continue;
    // Dự đoán vị trí đạn trong 0,35 giây tới theo hướng bay đang thấy
    const vx = s.vx ?? 0;
    const vy = s.vy ?? 0;
    const dx = pt.x - s.x;
    const dy = pt.y - 12 - s.y;
    const spd2 = vx * vx + vy * vy;
    if (spd2 < 1) continue;
    const proj = Math.max(0, Math.min(0.4, (dx * vx + dy * vy) / spd2));
    const cx = s.x + vx * proj;
    const cy = s.y + vy * proj;
    if (Math.hypot(pt.x - cx, pt.y - 12 - cy) < s.r + 16) {
      return true;
    }
  }
  return tNow < -1;
}

function activeSeenDangers(tNow: number): DangerZone[] {
  const list = game.dangerZones ?? [];
  const out: DangerZone[] = [];
  for (let i = 0; i < list.length; i++) {
    const z = list[i];
    if (tNow - z.createdAt >= REACTION_DELAY && tNow <= z.endAt) {
      out.push(z);
    }
  }
  return out;
}

function pickSafeEscapeDir(p: Point, dangers: DangerZone[]): { dx: number; dy: number; urgent: boolean } | null {
  const inDanger = dangers.some((z) => isPointInDangerZone(p, z));
  const shotNear = isShotThreat(p, game.t);
  if (!inDanger && !shotNear) return null;

  let bestScore = -1e9;
  let bestDx = 0;
  let bestDy = 0;
  // Thử 16 hướng chạy ra ngoài vùng đỏ & đạn, giữ vị trí trong sân đấu
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI * 2) / 16;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    let score = 0;
    for (const stepDist of [32, 64, 96]) {
      const tx = p.x + ux * stepDist;
      const ty = p.y + uy * stepDist;
      if (!insideArena(tx, ty)) {
        score -= 220;
        continue;
      }
      // Tránh kẹt cột băng
      const hitPillar = (game.icePillars ?? []).some((pl) => !pl.broken && Math.hypot(tx - pl.x, ty - pl.y) < pl.r + 12);
      if (hitPillar) score -= 45;
      const bad = dangers.some((z) => isPointInDangerZone({ x: tx, y: ty }, z));
      if (!bad) score += 90;
      else score -= 35;
      if (!isShotThreat({ x: tx, y: ty }, game.t)) score += 25;
      else score -= 30;
    }
    // Ưu tiên hướng gần tâm sân để không bị ép vào mép vực
    const endX = p.x + ux * 64;
    const endY = p.y + uy * 64;
    score -= Math.hypot(endX - beastArena().x, endY - beastArena().y) * 0.12;
    if (score > bestScore) {
      bestScore = score;
      bestDx = ux;
      bestDy = uy;
    }
  }
  // Cấp bách nếu vùng đỏ sắp nổ trong 0,4s tới
  const urgent = dangers.some((z) => isPointInDangerZone(p, z) && z.endAt - game.t < 0.42);
  return { dx: bestDx, dy: bestDy, urgent };
}

function fight(
  zone: Zone,
  org: OriginId,
  path: PathId[],
  root: ElementId[],
  wp: WeaponId[],
  seed: number,
  dodge: boolean,
): { win: boolean; sec: number } {
  // linh thú ở bãi Luyện Khí Viên mãn, người chơi tới đây cũng ở Viên mãn (chưa tính tầng mạch, trang bị)
  setProgress({ ...defaultProgress(), stage: 4 });
  open({ reg: zone.region, org, path, root, wp }, 'world', seed);
  enterZone(zone.id, null, '', { x: beastSpot(zone).x, y: beastSpot(zone).y + 55 });
  const p = game.p;
  const maxSteps = 60 * MAX_FIGHT_SEC;

  let i = 0;
  for (; i < maxSteps; i++) {
    // Thắng khi hạ được linh thú
    if (game.bossKills > 0) {
      release();
      return { win: true, sec: Math.round(i / 60) };
    }
    // Thua khi gục (game tự tỉnh lại ở khu 1)
    if (world.zone?.id !== zone.id) {
      release();
      return { win: false, sec: Math.round(i / 60) };
    }

    release();
    // Uống bình khi sinh lực xuống thấp (luật game thật, giới hạn đúng số bình đang có)
    if (p.hp < p.max * 0.52 && p.potions > 0 && p.potionT <= 0) {
      drinkPotion();
    }

    const boss = game.foes.find((e) => !e.dead && e.loai && BEASTS[e.loai]);
    const wolf = game.foes.find((e) => !e.dead && e.summonedByBoss && e.born <= 0);
    const target = wolf ?? boss;

    let dodging = false;
    if (dodge) {
      const dangers = activeSeenDangers(game.t);
      const esc = pickSafeEscapeDir(p, dangers);
      if (esc) {
        dodging = true;
        if (esc.dx > 0.25) keys.KeyD = 1;
        else if (esc.dx < -0.25) keys.KeyA = 1;
        if (esc.dy > 0.25) keys.KeyS = 1;
        else if (esc.dy < -0.25) keys.KeyW = 1;
        if (esc.urgent && p.dodgeT <= 0) {
          p.ma = Math.atan2(esc.dy, esc.dx);
          dodgeRoll();
        }
      }
    }

    if (!dodging && target) {
      const wId = wp[p.weaponIdx];
      const far = wId === 'cung' ? 128 : wId === 'truong' ? 116 : 36;
      const d = Math.hypot(target.x - p.x, target.y - p.y);
      const s = d > far + target.r ? 1 : d < far * 0.55 ? -1 : 0;
      let mx = s * (target.x - p.x);
      let my = s * (target.y - p.y);
      // Nếu đứng quá sát mép sân thì kéo nhẹ vào trong để không rời vòng
      const fromCenter = Math.hypot(p.x - beastArena().x, p.y - beastArena().y);
      if (fromCenter > 180) {
        mx += (beastArena().x - p.x) * 1.5;
        my += (beastArena().y - p.y) * 1.5;
      }
      if (mx > 6) keys.KeyD = 1;
      if (mx < -6) keys.KeyA = 1;
      if (my > 6) keys.KeyS = 1;
      if (my < -6) keys.KeyW = 1;
      // Khi linh thú bất tử chuyển pha không lãng phí chiêu lớn, vẫn giữ áp sát
      if ((target.invulnT ?? 0) <= 0) {
        keys.KeyJ = 1;
      }
    }

    if (!dodging && target && (target.invulnT ?? 0) <= 0 && i % 24 === 0) {
      const slots = skillSlots();
      const last = slots.length - 1;
      for (let j = last; j >= 0; j--) {
        if (j === last && p.hp > p.max * 0.72) continue;
        const before = game.casts ?? 0;
        castSlot(j);
        if ((game.casts ?? 0) > before) break;
      }
    }

    run(1 / 60);
  }
  release();
  return { win: false, sec: MAX_FIGHT_SEC };
}

const median = (nums: number[]) => {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

describe('cân bằng linh thú các đại lục', () => {
  afterAll(() => setProgress(defaultProgress()));
  for (const id of Object.keys(BEASTS))
    it(`${QUAI[id].name}: bot không né thắng < 20%, bot biết né thắng 55–95%, trung vị 1,5–4,5 phút`, () => {
      const zone = Object.values(ZONES).find((z) => z.packs.some((p) => p.loai === id))!;
      WATER_MASK[zone.id] = new Uint8Array(readFileSync(join(ROOT, `public/assets/nen/${zone.id}.nuoc.bin`)));
      const orgs: OriginId[] = ['tien', 'ma', 'yeu'];
      const roots: ElementId[][] = [['hoa', 'loi'], ['bang', 'thuy'], ['kim', 'phong', 'tho'], ['moc']];
      const paths: PathId[][] = [['linh'], ['the', 'hon'], ['linh', 'the', 'hon']];
      const rows: Record<string, unknown>[] = [];
      let k = 0;
      for (const w of WEAPONS_ALL)
        for (const path of paths) {
          const wp: WeaponId[] = [w, WEAPONS_ALL[(WEAPONS_ALL.indexOf(w) + 3) % 6]];
          const org = orgs[k % 3];
          const root = roots[k % 4];
          const a = fight(zone, org, path, root, wp, 300 + k, false);
          const b = fight(zone, org, path, root, wp, 400 + k, true);
          rows.push({
            w,
            path: path.join('+'),
            org,
            root: root.join('+'),
            dung: a.win,
            giayDung: a.sec,
            ne: b.win,
            giayNe: b.sec,
          });
          k++;
        }
      const no = rows.filter((r) => r.dung).length / rows.length;
      const yes = rows.filter((r) => r.ne);
      const med = median(yes.map((r) => r.giayNe as number));
      console.table(rows);
      console.log(
        `${QUAI[id].name} (hp ${QUAI[id].hp}, at ${QUAI[id].at}): không né ${(no * 100).toFixed(0)}%, biết né ${((yes.length / rows.length) * 100).toFixed(0)}%, trung vị ${med}s`,
      );
      expect(no).toBeLessThan(0.2);
      expect(yes.length / rows.length).toBeGreaterThanOrEqual(0.55);
      expect(yes.length / rows.length).toBeLessThanOrEqual(0.95);
      expect(med).toBeGreaterThanOrEqual(90);
      expect(med).toBeLessThanOrEqual(270);
    });
});
