// Bãi quái thế giới mở, bỏ cuộc, hồi bãi, vùng an toàn, qua cổng và tỉnh lại ở thôn (docs/23, docs/24).
import type { Foe, Need, Pack, Point, Zone, ZoneGate, ZoneId } from '../types';
import { playSound } from './audio';
import { emit } from './events';
import { spawnFoe } from './foes';
import { TAU, clamp, dist, rand } from './math';
import { build, game } from './state';
import { buildMap, getZone, mapObstacles, world } from './world';
import { UNIT, viewH, viewW } from '../render/view';

export const AGGRO_R = 130;
export const LEASH_R = 260;
export const GATE_SAFE_R = 150;
export const RESPAWN_HIDE_R = 350;
export const GATE_R = 34;
export const GATE_STAND_T = 0.4;
export const GATE_FADE_T = 0.25;
export const ZONE_BANNER_T = 2.0;
export const PREFETCH_R = 300;
export const BOSS_OUT_RESET_T = 5.0;
export const HOME_ZONE_ID: ZoneId = 'bt_thon';

export const REALM_NAMES = ['', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
export const STAGE_NAMES = ['', 'Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Viên mãn'];

export function inSafeZone(pt: Point, zone: Zone | undefined = world.zone, pad = 0): boolean {
  if (!zone?.safe) {
    return false;
  }
  return Math.hypot(pt.x - zone.safe.x, pt.y - zone.safe.y) < zone.safe.r + pad;
}

export function nearAnyGate(pt: Point, zone: Zone | undefined = world.zone, limit = GATE_SAFE_R): boolean {
  if (!zone) {
    return false;
  }
  for (const g of zone.gates) {
    if (Math.hypot(pt.x - g.x, pt.y - g.y) < limit) {
      return true;
    }
  }
  return false;
}

/** Đẩy quái ra khỏi vùng an toàn và vòng 150 đơn vị quanh cổng. */
export function keepOutOfSanctuaries(e: Foe): void {
  const z = world.zone;
  if (!z) {
    return;
  }
  if (z.safe) {
    const minD = z.safe.r + e.r;
    const dx = e.x - z.safe.x;
    const dy = e.y - z.safe.y;
    const d = Math.hypot(dx, dy);
    if (d < minD) {
      const nx = d > 0.01 ? dx / d : 1;
      const ny = d > 0.01 ? dy / d : 0;
      e.x = z.safe.x + nx * minD;
      e.y = z.safe.y + ny * minD;
    }
  }
  for (const g of z.gates) {
    const dx = e.x - g.x;
    const dy = e.y - g.y;
    const d = Math.hypot(dx, dy);
    if (d < GATE_SAFE_R) {
      const nx = d > 0.01 ? dx / d : e.home ? (e.home.x >= g.x ? 1 : -1) : 1;
      const ny = d > 0.01 ? dy / d : 0;
      e.x = g.x + nx * GATE_SAFE_R;
      e.y = g.y + ny * GATE_SAFE_R;
    }
  }
}

/** Kiểm điều kiện need của cổng. Trả về câu thông báo nếu chưa đạt, hoặc null nếu đi qua được. */
export function checkGateNeed(need?: Need): string | null {
  if (!need) {
    return null;
  }
  if (need.realm) {
    const [reqR, reqS] = need.realm;
    const [curR, curS] = game?.realm ?? [1, 1];
    if (curR < reqR || (curR === reqR && curS < reqS)) {
      const rName = REALM_NAMES[reqR] ?? `cảnh giới ${reqR}`;
      const sName = STAGE_NAMES[reqS] ?? `tầng ${reqS}`;
      return `Cần đạt ${rName} ${sName} để qua cổng này.`;
    }
  }
  if (need.done) {
    const done = game?.questsDone ?? [];
    if (!done.includes(need.done)) {
      return `Cần hoàn thành nhiệm vụ ${need.done} để qua cổng này.`;
    }
  }
  if (need.quest) {
    const active = game?.questsActive ?? [];
    const done = game?.questsDone ?? [];
    if (!active.includes(need.quest) && !done.includes(need.quest)) {
      return `Cần nhận nhiệm vụ ${need.quest} để qua cổng này.`;
    }
  }
  return null;
}

function startRetreat(e: Foe): void {
  e.retreat = true;
  e.retreatT = 0;
  e.aggro = false;
  e.st = 'go';
  e.t = 1;
  e.burn = 0;
  e.slow = 0;
  e.stun = 0;
  e.frozen = 0;
  e.sunder = 0;
  e.mark = null;
  e.sk = null;
  e.rg = 0;
}

function isPackInSight(pack: Pack, p: Point): boolean {
  if (dist(pack, p) < RESPAWN_HIDE_R + pack.r) {
    return true;
  }
  const halfW = Math.max(RESPAWN_HIDE_R, viewW / (2 * UNIT) + pack.r * 0.5);
  const halfH = Math.max(140, viewH / (2 * UNIT) + pack.r * 0.5);
  return Math.abs(pack.x - p.x) < halfW && Math.abs(pack.y - p.y) < halfH;
}

function pickPackPoint(pack: Pack, zone: Zone, avoidHero: boolean): Point {
  if (pack.n <= 1) {
    return { x: pack.x, y: pack.y };
  }
  const obs = world.obs ?? [];
  const p = game.p;
  for (let i = 0; i < 40; i++) {
    const a = rand(TAU);
    const rr = Math.sqrt(rand()) * pack.r;
    const x = pack.x + Math.cos(a) * rr;
    const y = pack.y + Math.sin(a) * rr;
    if (x < 44 || x > zone.w - 44 || y < 72 || y > zone.h - 40) {
      continue;
    }
    if (world.wet?.(x, y)) {
      continue;
    }
    if (obs.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 16)) {
      continue;
    }
    if (inSafeZone({ x, y }, zone, 14)) {
      continue;
    }
    if (nearAnyGate({ x, y }, zone, GATE_SAFE_R)) {
      continue;
    }
    if (avoidHero && Math.hypot(x - p.x, y - p.y) < RESPAWN_HIDE_R) {
      continue;
    }
    return { x, y };
  }
  return { x: pack.x, y: pack.y };
}

function spawnPackFoes(pack: Pack, zone: Zone, isRespawn: boolean): void {
  const sc = pack.scale ?? 1;
  for (let i = 0; i < pack.n; i++) {
    const pt = pickPackPoint(pack, zone, isRespawn);
    const e = spawnFoe(pack.k, pt.x, pt.y);
    e.hp = Math.round(e.hp * sc);
    e.max = e.hp;
    e.at = Math.round(e.at * sc);
    e.born = isRespawn ? 0.6 : 0;
    e.packId = pack.id;
    e.home = { x: pack.x, y: pack.y };
    e.aggro = false;
    e.retreat = false;
    keepOutOfSanctuaries(e);
  }
}

export function initPacks(zone: Zone): void {
  game.packs = zone.packs.map((pack) => ({
    pack,
    respawnT: 0,
    cleared: false,
    bossOutT: 0,
  }));
  for (const pack of zone.packs) {
    spawnPackFoes(pack, zone, false);
  }
}

/** Dựng lại bản đồ khu sau khi mặt nạ nước tải xong trên trình duyệt, giữ nguyên quái và bảo đảm không kẹt nước. */
export function refreshZoneMap(zone: Zone): void {
  if (!game || game.mode !== 'world' || world.zone?.id !== zone.id) {
    return;
  }
  buildMap(zone);
  world.obs = mapObstacles();
  if (world.wet?.(game.p.x, game.p.y)) {
    game.p.x = zone.spawn.x;
    game.p.y = zone.spawn.y;
  }
  for (const e of game.foes) {
    if (!e.dead && e.home && world.wet?.(e.x, e.y)) {
      e.x = e.home.x;
      e.y = e.home.y;
    }
  }
}

/** Chuyển sang khu mới, đặt người chơi đúng cổng đối ứng, tọa độ khôi phục (pos), hoặc spawn. */
export function enterZone(zoneId: ZoneId, atGateId: string | null, subtitle = '', pos?: Point): Zone {
  const dest = getZone(zoneId) ?? getZone(HOME_ZONE_ID)!;
  buildMap(dest);
  world.obs = mapObstacles();
  game.foes = [];
  game.shots = [];
  game.fx = [];
  game.particles = [];
  game.texts = [];
  game.seals = [];
  game.prefetchZone = null;
  game.zoneNotice = null;
  const p = game.p;
  const destGate = atGateId ? dest.gates.find((g) => g.id === atGateId) : undefined;
  if (destGate) {
    p.x = destGate.x;
    p.y = destGate.y;
  } else if (pos) {
    const cx = clamp(pos.x, 40, dest.w - 40);
    const cy = clamp(pos.y, 70, dest.h - 36);
    if (world.wet?.(cx, cy)) {
      p.x = dest.spawn.x;
      p.y = dest.spawn.y;
    } else {
      p.x = cx;
      p.y = cy;
    }
  } else {
    p.x = dest.spawn.x;
    p.y = dest.spawn.y;
  }
  p.vx = 0;
  p.vy = 0;
  p.dash = null;
  p.swing = null;
  p.charging = null;
  p.invulnT = Math.max(p.invulnT, 0.5);
  const nearGate = destGate ?? (pos ? dest.gates.find((g) => dist(p, g) <= GATE_R + 10) : undefined);
  game.travel = {
    gateId: null,
    standT: 0,
    fade: game.travel?.fade,
    lockGateId: nearGate ? nearGate.id : null,
    loading: false,
  };
  game.inSafe = inSafeZone(p, dest);
  initPacks(dest);
  game.zoneBanner = {
    name: dest.name,
    sub: subtitle,
    t: ZONE_BANNER_T,
  };
  emit('zone');
  return dest;
}

/** Gục ở chế độ world: tỉnh dậy ở thôn, hồi đầy, không mất gì, không dùng endGame. */
export function respawnAtVillage(): void {
  const p = game.p;
  p.hp = p.max;
  p.mp = 100;
  p.shieldHp = 0;
  p.shieldT = 0;
  p.dead = 0;
  p.form = 0;
  p.swing = null;
  p.dash = null;
  p.charging = null;
  p.vx = 0;
  p.vy = 0;
  p.invulnT = 1.5;
  const maxPot = build.org === 'tien' ? 4 : 3;
  if (p.potions < maxPot) {
    p.potions = maxPot;
  }
  game.travel = {
    gateId: null,
    standT: 0,
    fade: {
      phase: 'in',
      t: 0,
      d: GATE_FADE_T,
      to: HOME_ZONE_ID,
      at: null,
      subtitle: 'Tỉnh lại ở thôn',
    },
    lockGateId: null,
    loading: false,
  };
  enterZone(HOME_ZONE_ID, null, 'Tỉnh lại ở thôn');
}

export function stepPacks(dt: number): void {
  const z = world.zone;
  if (!z) {
    return;
  }
  const p = game.p;
  if (game.zoneBanner) {
    game.zoneBanner.t -= dt;
    if (game.zoneBanner.t <= 0) {
      game.zoneBanner = null;
    }
  }
  if (game.zoneNotice) {
    game.zoneNotice.t -= dt;
    if (game.zoneNotice.t <= 0) {
      game.zoneNotice = null;
    }
  }
  const tr = (game.travel ??= { gateId: null, standT: 0, lockGateId: null });
  if (tr.fade) {
    const f = tr.fade;
    if (f.phase === 'out') {
      p.invulnT = Math.max(p.invulnT, 0.25);
      f.t += dt;
      if (f.t >= f.d) {
        tr.fade = { ...f, phase: 'in', t: 0 };
        enterZone(f.to, f.at, f.subtitle ?? '');
      }
      return;
    }
    if (!tr.loading) {
      f.t += dt;
      if (f.t >= f.d) {
        tr.fade = undefined;
      }
    }
  }
  // nạp trước khu kề bên khi lại gần cổng dưới 300 đơn vị
  for (const g of z.gates) {
    if (dist(p, g) < PREFETCH_R && game.prefetchZone !== g.to) {
      game.prefetchZone = g.to;
      emit('prefetch');
    }
  }
  // mở khóa cổng vừa bước ra khi người chơi rời khỏi vòng cổng
  if (tr.lockGateId) {
    const lg = z.gates.find((g) => g.id === tr.lockGateId);
    if (!lg || dist(p, lg) > GATE_R + 10) {
      tr.lockGateId = null;
    }
  }
  // đứng trong vòng cổng 0,4 giây thì tối màn 0,25 giây rồi sang khu mới
  let insideGate: ZoneGate | null = null;
  for (const g of z.gates) {
    if (dist(p, g) <= GATE_R) {
      insideGate = g;
      break;
    }
  }
  if (insideGate && insideGate.id !== tr.lockGateId && !tr.fade) {
    const blockMsg = checkGateNeed(insideGate.need);
    if (blockMsg) {
      tr.gateId = null;
      tr.standT = 0;
      if (!game.zoneNotice || game.zoneNotice.text !== blockMsg || game.zoneNotice.t < 0.4) {
        game.zoneNotice = { text: blockMsg, t: 2.2 };
      }
    } else {
      if (tr.gateId !== insideGate.id) {
        tr.gateId = insideGate.id;
        tr.standT = 0;
      }
      tr.standT += dt;
      if (tr.standT >= GATE_STAND_T) {
        tr.gateId = null;
        tr.standT = 0;
        tr.fade = { phase: 'out', t: 0, d: GATE_FADE_T, to: insideGate.to, at: insideGate.at };
        if (game.prefetchZone !== insideGate.to) {
          game.prefetchZone = insideGate.to;
          emit('prefetch');
        }
        playSound('portal', 1, 0.4);
        return;
      }
    }
  } else {
    tr.gateId = null;
    tr.standT = 0;
  }

  const playerSafe = inSafeZone(p, z);
  if (playerSafe && !game.inSafe) {
    game.inSafe = true;
    emit('safe');
  } else if (!playerSafe && game.inSafe) {
    game.inSafe = false;
  }
  const playerGateSafe = nearAnyGate(p, z, GATE_SAFE_R);
  const bossRing = z.spots.find((s) => s.id === 'vong_tram');
  const packMap = new Map((game.packs ?? []).map((pr) => [pr.pack.id, pr]));

  for (const e of game.foes) {
    if (e.dead || !e.home || e.retreat) {
      continue;
    }
    if (e.k === 'boss' && bossRing) {
      const pr = e.packId ? packMap.get(e.packId) : undefined;
      const inRing = dist(p, bossRing) <= bossRing.r;
      if (!e.aggro) {
        if (inRing || e.hp < e.max) {
          e.aggro = true;
          if (pr) {
            pr.bossOutT = 0;
          }
        }
      } else if (!inRing) {
        if (pr) {
          pr.bossOutT += dt;
          if (pr.bossOutT >= BOSS_OUT_RESET_T) {
            startRetreat(e);
            pr.bossOutT = 0;
          }
        }
      } else if (pr) {
        pr.bossOutT = 0;
      }
      continue;
    }
    if (!e.aggro) {
      if (!playerSafe && !playerGateSafe && (dist(e, p) <= AGGRO_R || e.hp < e.max)) {
        e.aggro = true;
      }
    } else if (playerSafe || dist(e, e.home) > LEASH_R) {
      startRetreat(e);
    }
  }

  // hồi lại bãi đã dọn sạch sau every giây, không hiện trong tầm nhìn người chơi
  for (const pr of game.packs ?? []) {
    const alive = game.foes.some((e) => !e.dead && e.packId === pr.pack.id);
    if (!alive) {
      if (!pr.cleared) {
        pr.cleared = true;
        pr.respawnT = pr.pack.every;
      } else {
        pr.respawnT -= dt;
        if (pr.respawnT <= 0 && !isPackInSight(pr.pack, p)) {
          spawnPackFoes(pr.pack, z, true);
          pr.cleared = false;
          pr.respawnT = 0;
          pr.bossOutT = 0;
        }
      }
    } else if (pr.cleared) {
      pr.cleared = false;
      pr.respawnT = 0;
    }
  }

  // hồi sinh lực: vùng an toàn 15%/giây + đầy bình; ngoài trận 5 giây thì 4%/giây
  if (playerSafe) {
    p.hp = Math.min(p.max, p.hp + p.max * 0.15 * dt);
    const maxPot = build.org === 'tien' ? 4 : 3;
    if (p.potions < maxPot) {
      p.potions = maxPot;
    }
    for (const o of game.shots) {
      if (o.foe && inSafeZone(o, z)) {
        o.t = 99;
      }
    }
  } else {
    const anyAggro = game.foes.some((e) => !e.dead && e.aggro);
    if (!anyAggro && game.t - (game.lastCombatT ?? -99) >= 5) {
      p.hp = Math.min(p.max, p.hp + p.max * 0.04 * dt);
    }
  }
}
