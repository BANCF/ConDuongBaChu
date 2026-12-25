// Bot đánh Hàn Uyên Bạch Hổ, dùng chung cho bài đo cân bằng (T20) và bài đo quen đòn (T44): không né, né trễ 0,25 giây, hoặc chỉ kịp để ý một phần vùng đỏ.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WATER_MASK } from '../../src/assets';
import { BACH_HO_ARENA_CX, BACH_HO_ARENA_CY, isPointInDangerZone } from '../../src/core/bach-ho';
import { dodgeRoll, drinkPotion } from '../../src/core/hero-actions';
import { keys } from '../../src/core/input';
import { enterZone } from '../../src/core/packs';
import { defaultProgress, setProgress } from '../../src/core/progress';
import { skillSlots } from '../../src/core/rules';
import { game } from '../../src/core/state';
import { world } from '../../src/core/world';
import { castSlot } from '../../src/skills';
import type { DangerZone, ElementId, OriginId, PathId, Point, WeaponId } from '../../src/types';
import { ROOT, open, release, run } from './san';

const REACTION_DELAY = 0.25;
const MAX_FIGHT_SEC = 360;

function ensureNhaiMask() {
  if (!WATER_MASK.bt_nhai) {
    WATER_MASK.bt_nhai = new Uint8Array(readFileSync(join(ROOT, 'public/assets/nen/bt_nhai.nuoc.bin')));
  }
}

function insideArena(x: number, y: number): boolean {
  return Math.hypot(x - BACH_HO_ARENA_CX, y - BACH_HO_ARENA_CY) <= 188 && !world.wet?.(x, y);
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
    score -= Math.hypot(endX - BACH_HO_ARENA_CX, endY - BACH_HO_ARENA_CY) * 0.12;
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

export function runBachHoTrial(
  org: OriginId,
  path: PathId[],
  root: ElementId[],
  wp: WeaponId[],
  seed: number,
  dodge: boolean,
  /** them: kỳ của người chơi, số lần đã gục trước nó, để ý được mấy phần vùng đỏ (1 là thấy hết) */
  them: { ky?: number; quen?: number; y?: number } = {},
): { win: boolean; sec: number; con: number } {
  const { ky = 4, quen = 0, y: chuY = 1 } = them;
  let con = 1;
  ensureNhaiMask();
  // T02: Bạch Hổ ở bãi Luyện Khí Viên mãn, người chơi tới đây cũng ở Viên mãn (chưa tính tầng mạch)
  setProgress({ ...defaultProgress(), stage: ky, quen: quen ? { bach_ho: quen } : {} });
  open({ reg: 'tuyet', org, path, root, wp }, 'world', seed);
  enterZone('bt_nhai', null, '', { x: 550, y: 470 });
  const p = game.p;
  const maxSteps = 60 * MAX_FIGHT_SEC;

  let i = 0;
  for (; i < maxSteps; i++) {
    // Thắng khi hạ được Hàn Uyên Bạch Hổ
    if (game.bossKills > 0) {
      release();
      return { win: true, sec: Math.round(i / 60), con: 0 };
    }
    // Thua khi gục (game tự tỉnh lại ở bt_thon)
    if (world.zone?.id !== 'bt_nhai') {
      release();
      return { win: false, sec: Math.round(i / 60), con };
    }

    release();
    // Uống bình khi sinh lực xuống thấp (luật game thật, giới hạn đúng số bình đang có)
    if (p.hp < p.max * 0.52 && p.potions > 0 && p.potionT <= 0) {
      drinkPotion();
    }

    const boss = game.foes.find((e) => !e.dead && e.loai === 'bach_ho');
    if (boss) con = boss.hp / boss.max;
    const wolf = game.foes.find((e) => !e.dead && e.summonedByBoss && e.born <= 0);
    const target = wolf ?? boss;

    let dodging = false;
    if (dodge) {
      // mỗi vùng đỏ để ý được hay không là theo số của nó, không đổi giữa chừng
      const dangers = activeSeenDangers(game.t).filter((z) => chuY >= 1 || (z.id * 0.618034 + seed * 0.137) % 1 < chuY);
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
      const fromCenter = Math.hypot(p.x - BACH_HO_ARENA_CX, p.y - BACH_HO_ARENA_CY);
      if (fromCenter > 180) {
        mx += (BACH_HO_ARENA_CX - p.x) * 1.5;
        my += (BACH_HO_ARENA_CY - p.y) * 1.5;
      }
      if (mx > 6) keys.KeyD = 1;
      if (mx < -6) keys.KeyA = 1;
      if (my > 6) keys.KeyS = 1;
      if (my < -6) keys.KeyW = 1;
      // Khi Bạch Hổ bất tử chuyển pha không lãng phí chiêu lớn, vẫn giữ áp sát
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
  return { win: false, sec: MAX_FIGHT_SEC, con };
}
