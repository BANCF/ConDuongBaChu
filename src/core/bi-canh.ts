// Bí cảnh (T28, docs/32): vào bằng Bí cảnh lệnh, giờ đếm, các đợt quái, trùm Băng Tinh Thủ Vệ đập sàn, rương thưởng.
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import {
  GUARD_SLAM_EVERY,
  GUARD_SLAM_R,
  GUARD_SLAM_WARN,
  SECRETS,
  SECRET_EXIT_SEC,
  SECRET_EXP_MUL,
  SECRET_WAVE_GAP,
  type SecretDef,
  type SecretSpawn,
} from '../data/bi-canh';
import { ITEM_COLORS, ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { Foe, PathId, Zone } from '../types';
import { ringFx } from '../combat/fx';
import { GROUND_D, playVfx, vfxTime } from '../combat/vfx';
import { playSound } from './audio';
import { hurtHero } from './damage';
import { addFx, addSparks, floatText, shakeScreen } from './effects';
import { emit, on } from './events';
import { spawnFoe } from './foes';
import { dist, rand } from './math';
import { GATE_FADE_T } from './packs';
import { addItem, addLenh, addLinhKhi, danDienCap, lenhCount, lenhName, prog } from './progress';
import { build, game } from './state';
import { getZone, world } from './world';

export type SecretPhase = 'nghi' | 'danh' | 'tru' | 'thang' | 'thua';

export interface SecretRun {
  def: SecretDef;
  /** giây còn lại */
  t: number;
  /** đợt đang đánh, 0 tới số đợt; bằng số đợt là tới trùm */
  wave: number;
  phase: SecretPhase;
  /** đếm ngược nghỉ giữa hai đợt, hoặc đếm ngược tự đưa ra sau khi xong */
  wait: number;
  chestOpen: boolean;
  /** lần này có dùng lệnh không (vào thẳng bằng lệnh thử thì không ghi kỷ lục) */
  paid: boolean;
}

let run: SecretRun | null = null;

export const secretRun = (): SecretRun | null => run;

/** Đang ở trong bí cảnh mà chưa xong thì không ngồi thiền */
export const secretBusy = () => !!run && (run.phase === 'danh' || run.phase === 'tru' || run.phase === 'nghi');

export function secretDefOfZone(zoneId: string): SecretDef | undefined {
  return Object.values(SECRETS).find((d) => d.zone === zoneId);
}

function spawnGroup(def: SecretDef, g: SecretSpawn, boss = false) {
  const pts = def.spawnPts;
  for (let i = 0; i < g.n; i++) {
    const [x, y] = boss ? [480, 330] : pts[(i + Math.floor(rand(pts.length))) % pts.length];
    const e = spawnFoe(g.k, x + rand(-18, 18), y + rand(-12, 12), g.loai, [g.realm, g.stage]);
    e.secret = true;
    // tu vi gấp 1,5, không đổi sinh lực
    e.scale = SECRET_EXP_MUL;
    e.aggro = true;
    if (boss) {
      e.slamT = 2.5;
    }
  }
}

function startWave() {
  if (!run) {
    return;
  }
  const def = run.def;
  if (run.wave < def.waves.length) {
    for (const g of def.waves[run.wave]) {
      spawnGroup(def, g);
    }
    run.phase = 'danh';
    game.zoneBanner = { name: `Đợt ${run.wave + 1} / ${def.waves.length}`, sub: def.name, t: 1.6 };
  } else {
    spawnGroup(def, def.boss, true);
    run.phase = 'tru';
    game.zoneBanner = { name: 'Băng Tinh Thủ Vệ', sub: 'Tránh vòng băng khi nó đập sàn', t: 2.2 };
    playSound('boss_roar', 0.8, 0.5);
  }
}

/** Vào khu bí cảnh: trừ 1 lệnh nếu có, bắt đầu đếm giờ. Rời khu: xóa lượt. */
function onZone() {
  const z = world.zone;
  const def = z ? secretDefOfZone(z.id) : undefined;
  if (!def || !z?.instance) {
    run = null;
    return;
  }
  const paid = lenhCount(def.region) > 0;
  if (paid) {
    prog.lenh[def.region] = lenhCount(def.region) - 1;
    emit('progress');
  }
  run = { def, t: def.timeSec, wave: 0, phase: 'nghi', wait: 1.2, chestOpen: false, paid };
}

on('zone', onZone);
on('mode', () => {
  run = null;
});

function leaveSecret(sub: string) {
  const z = world.zone;
  const out = z?.gates[0];
  if (!out || !game.travel || game.travel.fade) {
    return;
  }
  game.travel.fade = { phase: 'out', t: 0, d: GATE_FADE_T, to: out.to, at: out.at, subtitle: sub };
}

function openChest() {
  if (!run || run.chestOpen) {
    return;
  }
  const def = run.def;
  run.chestOpen = true;
  run.wait = SECRET_EXIT_SEC;
  const p = game.p;
  const paths = build.path as PathId[];
  const el = REGIONS[def.region].el;
  const n = Math.round(rand(def.reward[0], def.reward[1]));
  const got: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const kind = MACH_ITEM[paths[Math.floor(rand(paths.length)) % paths.length]];
    addItem(kind, el);
    got[kind] = (got[kind] ?? 0) + 1;
  }
  addLinhKhi(danDienCap());
  const used = def.timeSec - run.t;
  const first = !(def.id in prog.secrets);
  if (run.paid && (first || used < prog.secrets[def.id])) {
    prog.secrets[def.id] = Math.round(used * 10) / 10;
  }
  if (first) {
    addLenh(def.region);
  }
  let k = 0;
  for (const [kind, c] of Object.entries(got)) {
    const name = kind == 'yeuHon' ? `${ITEM_NAMES.yeuHon} (${ELEMENTS[el].n})` : ITEM_NAMES[kind as keyof typeof ITEM_NAMES];
    floatText(p.x, p.y - 60 - k * 16, `+${c} ${name}`, ITEM_COLORS[kind as keyof typeof ITEM_COLORS], 1);
    k++;
  }
  floatText(p.x, p.y - 60 - k * 16, 'Đan điền đầy linh khí', '#8fd0ff', 1);
  if (first) {
    floatText(p.x, p.y - 76 - k * 16, `+1 ${lenhName(def.region)} (lần đầu)`, '#f4d873', 1.1);
  }
  ringFx(p.x, p.y, 60, '#f4d873', 0.8, 0);
  addSparks(p.x, p.y - 20, '#f4d873', 30, 160, { up: 60 });
  playSound('level_up', 1, 0.6);
  emit('progress');
  emit('mach');
}

/** Màu vòng cảnh báo đòn dậm */
const SLAM_TONE = '#ff5a42';

/** Thủ Vệ đập sàn: vòng báo quanh nó, hết giờ báo thì ai đứng trong vòng mất máu */
function stepGuard(e: Foe, dt: number) {
  e.slamT = (e.slamT ?? GUARD_SLAM_EVERY) - dt;
  if (e.slamT > 0 || dist(e, game.p) > 230) {
    return;
  }
  e.slamT = GUARD_SLAM_EVERY * (e.hp < e.max * 0.5 ? 0.7 : 1);
  const r = GUARD_SLAM_R * (e.hp < e.max * 0.5 ? 1.25 : 1);
  const cx = e.x;
  const cy = e.y;
  e.holdT = GUARD_SLAM_WARN + 0.25;
  e.holdX = cx;
  e.holdY = cy;
  // vòng cảnh báo PVFX chạy đúng bằng thời gian báo (T23)
  const warn = playVfx('canh_bao', cx, cy, {
    tone: SLAM_TONE,
    rad: r,
    v: vfxTime('canh_bao') / GUARD_SLAM_WARN,
    d: GROUND_D + 1,
  });
  addFx({
    l: GUARD_SLAM_WARN,
    lay: 0,
    draw() {
      const k = this.t / GUARD_SLAM_WARN;
      gfx.ell(0, '#ff5a42', cx, cy, r, r * 0.62, (warn ? 0.06 : 0.12) + 0.18 * k);
      gfx.ring(0, '#ff8a6a', cx, cy, r, r * 0.62, 2, 0.8);
      gfx.ring(0, '#ffd0c0', cx, cy, r * k, r * 0.62 * k, 2, 0.7);
    },
    end() {
      if (e.dead) {
        return;
      }
      e.strikeT = 0.35;
      playVfx('vong_bang', cx, cy, { el: 'bang', rad: r * 0.85, v: 1.3, d: GROUND_D + 2, light: r * 1.5 });
      ringFx(cx, cy, r, '#b2eef6', 0.7, 0);
      ringFx(cx, cy, r * 0.6, '#ffffff', 0.5, 0);
      addSparks(cx, cy - 6, '#b2eef6', 26, 200);
      shakeScreen(9);
      playSound('hit_heavy', 0.9, 0.6);
      const p = game.p;
      const dx = (p.x - cx) / r;
      const dy = (p.y - cy) / (r * 0.62);
      if (dx * dx + dy * dy <= 1) {
        hurtHero(e.at * 2.2);
      }
    },
  });
}

/** Gọi mỗi bước trong chế độ thế giới, sau khi quái đã đi */
export function stepSecret(dt: number) {
  if (!run || game.mode !== 'world') {
    return;
  }
  if (game.travel?.fade) {
    return;
  }
  const r = run;
  if (r.phase === 'thang' || r.phase === 'thua') {
    if (r.phase === 'thang' && !r.chestOpen) {
      const spot = world.zone?.spots.find((s) => s.id === 'ruong');
      if (spot && dist(game.p, spot) <= spot.r + 14) {
        openChest();
      }
      return;
    }
    r.wait -= dt;
    if (r.wait <= 0) {
      leaveSecret(r.phase === 'thang' ? `Qua ${r.def.name}` : 'Hết giờ');
      r.wait = 99;
    }
    return;
  }
  r.t -= dt;
  if (r.t <= 0) {
    r.t = 0;
    r.phase = 'thua';
    r.wait = 1.5;
    game.zoneNotice = { text: 'Hết giờ. Bí cảnh khép lại.', t: 2 };
    for (const e of game.foes) {
      if (e.secret) {
        e.dead = true;
      }
    }
    return;
  }
  for (const e of game.foes) {
    if (e.dead || !e.secret) {
      continue;
    }
    if (e.loai === 'bang_tinh_thu_ve') {
      stepGuard(e, dt);
    }
    if ((e.holdT ?? 0) > 0) {
      e.holdT! -= dt;
      e.x = e.holdX!;
      e.y = e.holdY!;
      e.vx = 0;
      e.vy = 0;
    }
  }
  if (r.phase === 'nghi') {
    r.wait -= dt;
    if (r.wait <= 0) {
      startWave();
    }
    return;
  }
  const alive = game.foes.some((e) => e.secret && !e.dead && e.hp > 0);
  if (alive) {
    return;
  }
  if (r.phase === 'danh') {
    r.wave++;
    r.phase = 'nghi';
    r.wait = SECRET_WAVE_GAP;
    return;
  }
  // hạ trùm
  r.phase = 'thang';
  game.zoneBanner = { name: `Qua ${r.def.name}`, sub: 'Mở rương ở giữa sân', t: 2.4 };
  playSound('level_up', 0.8, 0.5);
}

/** Vẽ rương khi đã thắng */
export function drawSecret() {
  if (!run || run.phase !== 'thang') {
    return;
  }
  const spot = world.zone?.spots.find((s) => s.id === 'ruong');
  if (!spot) {
    return;
  }
  const pulse = 0.6 + 0.4 * Math.sin(game.t * 3);
  gfx.glow(spot.x, spot.y - 8, 40, '#f4d873', run.chestOpen ? 0.15 : 0.35 * pulse);
  gfx.ring(0, '#f4d873', spot.x, spot.y + 2, spot.r, spot.r * 0.5, 2, run.chestOpen ? 0.2 : 0.7 * pulse);
  drawSprite('p/vchest', spot.x, spot.y, { s: 1.1, a: run.chestOpen ? 0.6 : 1 });
  if (!run.chestOpen) {
    drawSprite('glow', spot.x, spot.y - 10, { s: 0.3, t: '#f4d873', a: 0.6 * pulse, add: 1, d: DEPTH_TOP + 50 });
  }
}

/** Dòng trạng thái trên màn: tên, đợt, giờ còn lại */
export function secretStatus(): string | null {
  if (!run) {
    return null;
  }
  const t = Math.ceil(run.t);
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const n = run.def.waves.length;
  const stage =
    run.phase === 'thang'
      ? run.chestOpen
        ? 'Đã mở rương'
        : 'Mở rương'
      : run.phase === 'thua'
        ? 'Hết giờ'
        : run.wave >= n
          ? 'Trùm'
          : `Đợt ${Math.min(run.wave + 1, n)} / ${n}`;
  return `${run.def.name} · ${stage} · ${clock}`;
}

/** Chỗ ghi vào bản lưu khi đang ở trong bí cảnh: đứng ở Bí Cảnh Môn bên ngoài */
export function exitSpot(z: Zone): { zone: string; x: number; y: number } | null {
  if (!z.instance || !z.gates[0]) {
    return null;
  }
  const out = z.gates[0];
  const g = getZone(out.to)?.gates.find((q) => q.id === out.at);
  return g ? { zone: out.to, x: g.x, y: g.y } : null;
}
