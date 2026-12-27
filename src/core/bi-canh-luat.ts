// Luật riêng của từng bí cảnh (T28, docs/32): hái linh quả mở cửa, trụ dưới trăng máu, hố cát và phiến đá, khe lửa, nước dâng, sườn chắn đạn.
import { SECRET_WAVE_GAP, type SecretRule } from '../data/bi-canh';
import { QUA_HOI, QUA_R } from '../data/bi-canh-moi';
import { boomFx, ringFx } from '../combat/fx';
import type { Foe } from '../types';
import { playSound } from './audio';
import { secretFoes, spawnGroup, type FireVent, type SecretRun } from './bi-canh-goi';
import { calmRuleHoaThan, setupRuleHoaThan, stepRuleHoaThan } from './bi-canh-luat-hoa-than';
import { BODY_Y } from './constants';
import { healHero, smiteHero } from './damage';
import { addSparks, floatText, shakeScreen } from './effects';
import { napKhi } from './linh-luc';
import { TAU, dist, rand } from './math';
import { game } from './state';
import { isPointInDangerZone, registerDanger, removeDanger } from './vung-do';
import { mapObstacles, world } from './world';

type Rule<K extends SecretRule['k']> = Extract<SecretRule, { k: K }>;

/** Lửa phun bấy nhiêu giây sau khi vạch báo xong */
export const VENT_BURN = 0.55;
/** Nửa bề rộng một khe lửa */
export const VENT_HALF = 19;
const BUBBLE_MAX = 5;
const BUBBLE_LIFE = 7;
const BUBBLE_R = 18;
/** Vòng nước dẹt theo mặt đất như mọi địa hình */
const FLAT = 0.72;

/** Đứng trong vòng dẹt không */
const inOval = (p: { x: number; y: number }, o: { x: number; y: number; rx: number; ry: number }) =>
  Math.hypot((p.x - o.x) / o.rx, (p.y - o.y) / o.ry) < 1;

/** Đang trong sân trùm của Vạn Đằng Mê Lộ */
export const inBossYard = (r: SecretRun) => r.def.luat?.k !== 'qua' || inOval(game.p, r.def.luat.san);

/** Trạng thái ban đầu của luật, gọi lúc vừa bước vào khu */
export function setupRule(r: SecretRun) {
  const l = r.def.luat;
  if (l?.k === 'qua') {
    r.qua = l.at.map(() => false);
  } else if (l?.k === 'cat') {
    r.phien = l.phien.map(() => 0);
  } else if (l?.k === 'trieu') {
    game.trieu = { x: l.x, y: l.y, r: l.tu };
  }
  setupRuleHoaThan(r);
}

/** Vạn Đằng: hái một quả thì yêu vật quanh đó kéo ra; hạ hết mới hái được quả khác; đủ quả thì cửa vào sân giữa mở */
export function stepFruit(r: SecretRun, l: Rule<'qua'>) {
  if (secretFoes().length) {
    return;
  }
  const n = r.qua.filter(Boolean).length;
  if (n >= l.at.length) {
    r.wave = r.def.waves.length;
    r.phase = 'nghi';
    r.wait = 0.9;
    openVines(r, l);
    return;
  }
  const i = l.at.findIndex(([x, y], k) => !r.qua[k] && dist(game.p, { x, y }) < QUA_R);
  if (i < 0) {
    return;
  }
  const [x, y] = l.at[i];
  r.qua[i] = true;
  r.wave = n;
  for (const g of r.def.waves[Math.min(n, r.def.waves.length - 1)]) {
    spawnGroup(r.def, g, false, { x, y });
  }
  healHero(game.p.max * QUA_HOI);
  ringFx(x, y, 40, '#ffb0c8', 0.6, 0);
  addSparks(x, y - 24, '#ffd0a0', 20, 120, { up: 50 });
  playSound('unlock', 1.1, 0.5);
  game.zoneBanner = { name: `Linh quả ${n + 1} / ${l.at.length}`, sub: 'Dây leo động, yêu vật kéo ra', t: 1.6 };
}

function openVines(r: SecretRun, l: Rule<'qua'>) {
  r.cuaMo = true;
  for (const q of world.props) {
    if (q.f === l.cua && !q.broken) {
      q.broken = true;
      addSparks(q.x, q.y - 18, '#9be28a', 14, 130, { up: 40 });
    }
  }
  world.obs = mapObstacles();
  shakeScreen(6);
  playSound('break_pot', 0.6, 0.6);
  game.zoneBanner = { name: 'Cửa dây leo đã mở', sub: 'Bước vào sân giữa mê lộ', t: 2.4 };
}

/** Huyết Nguyệt: quái ra liên tục, mỗi phút nhanh và hung hơn một bậc */
export function stepMoon(r: SecretRun, l: Rule<'trang'>, dt: number) {
  const bac = Math.min(l.toc.length - 1, Math.floor((r.def.timeSec - r.t) / 60));
  if (bac > r.trang) {
    const sp = l.toc[bac] / l.toc[r.trang];
    const at = l.cong[bac] / l.cong[r.trang];
    for (const e of secretFoes()) {
      e.sp *= sp;
      e.at *= at;
    }
    r.trang = bac;
    r.wave = bac;
    shakeScreen(7);
    playSound('boss_roar', 0.6, 0.5);
    game.zoneBanner = { name: `Trăng đỏ bậc ${bac + 1}`, sub: 'Bầy yêu vật nhanh và hung hơn', t: 2 };
  }
  r.moi -= dt;
  if (r.moi > 0) {
    return;
  }
  const room = l.tran - secretFoes().length;
  if (room <= 0) {
    r.moi = 1;
    return;
  }
  r.moi = l.moi;
  let left = room;
  for (const g of r.def.waves[r.trang]) {
    const n = Math.min(g.n, left);
    left -= n;
    if (n > 0) {
      for (const e of spawnGroup(r.def, { ...g, n })) {
        hasten(e, l, r.trang);
      }
    }
  }
}

function hasten(e: Foe, l: Rule<'trang'>, bac: number) {
  e.sp *= l.toc[bac];
  e.at *= l.cong[bac];
}

/** Sa Táng: bốn hố cát luôn hút chân; giẫm lên phiến đá thì cả bốn hố lặng một lúc */
function stepSand(r: SecretRun, l: Rule<'cat'>, dt: number) {
  r.tat = Math.max(0, r.tat - dt);
  l.phien.forEach(([x, y], i) => {
    r.phien[i] = Math.max(0, r.phien[i] - dt);
    if (r.phien[i] > 0 || r.tat > 0 || dist(game.p, { x, y }) > 26) {
      return;
    }
    r.phien[i] = l.nghi;
    r.tat = l.tat;
    ringFx(x, y, 44, '#ffdf9a', 0.6, 0);
    shakeScreen(5);
    playSound('unlock', 0.7, 0.6);
    game.zoneNotice = { ten: 'Phiến đá lún xuống', text: `Hố cát lặng ${l.tat} giây`, t: 2 };
  });
  game.bayTam = r.tat > 0 ? [] : l.ho.map(([x, y, q]) => ({ k: 'ho', x, y, r: q, het: Infinity }));
}

/** Khe lửa dài tới mép sân bầu dục */
function ventLine(l: Rule<'lua'>, i: number): Pick<FireVent, 'x0' | 'y0' | 'x1' | 'y1'> {
  const s = l.san;
  if (i < l.ngang.length) {
    const y = l.ngang[i];
    const w = s.rx * Math.sqrt(Math.max(0, 1 - ((y - s.y) / s.ry) ** 2));
    return { x0: s.x - w, y0: y, x1: s.x + w, y1: y };
  }
  const x = l.doc[i - l.ngang.length];
  const h = s.ry * Math.sqrt(Math.max(0, 1 - ((x - s.x) / s.rx) ** 2));
  return { x0: x, y0: s.y - h, x1: x, y1: s.y + h };
}

/** Hỏa Linh Hạp: cứ vài giây chọn mấy khe, vạch đỏ báo trước rồi cả khe phun lửa. Quái quen lửa nên không sao. */
function stepVents(r: SecretRun, l: Rule<'lua'>, dt: number) {
  r.nhip -= dt;
  if (r.nhip <= 0) {
    r.nhip = l.moi;
    const all = [...l.ngang, ...l.doc].map((_, i) => i);
    const n = r.phase === 'tru' ? l.so[1] : l.so[0];
    for (let k = 0; k < n; k++) {
      const i = all.splice(Math.floor(rand(all.length)) % all.length, 1)[0];
      const v = ventLine(l, i);
      const len = Math.hypot(v.x1 - v.x0, v.y1 - v.y0);
      const z = registerDanger({
        kind: 'line',
        x: v.x0,
        y: v.y0,
        r: VENT_HALF,
        a: Math.atan2(v.y1 - v.y0, v.x1 - v.x0),
        len,
        halfW: VENT_HALF,
        createdAt: game.t,
        endAt: game.t + l.bao + VENT_BURN,
      });
      r.khe.push({ ...v, t: 0, hit: false, zone: z.id });
    }
    playSound('portal', 0.5, 0.35);
  }
  for (const v of r.khe) {
    const was = v.t;
    v.t += dt;
    if (was < l.bao && v.t >= l.bao) {
      shakeScreen(5);
      playSound('fireball', 0.6, 0.5);
    }
    const z = game.dangerZones?.find((q) => q.id === v.zone);
    if (v.t >= l.bao && !v.hit && z && isPointInDangerZone(game.p, z) && smiteHero(l.dau)) {
      v.hit = true;
      boomFx(game.p.x, game.p.y, 24, 'hoa');
    }
    if (v.t >= l.bao + VENT_BURN) {
      removeDanger(v.zone);
    }
  }
  r.khe = r.khe.filter((v) => v.t < l.bao + VENT_BURN);
}

/** Thận Lâu: nước dâng dần thu vòng đứng được; bọt khí nổi lên, chạm vào thì thở được mà hồi sinh lực */
function stepTide(r: SecretRun, l: Rule<'trieu'>, dt: number) {
  const k = Math.min(1, (r.def.timeSec - r.t) / (r.def.timeSec * 0.75));
  game.trieu = { x: l.x, y: l.y, r: l.tu + (l.den - l.tu) * k };
  r.botT -= dt;
  if (r.botT <= 0) {
    r.botT = l.bot;
    if (r.bot.length < BUBBLE_MAX) {
      const a = rand(TAU);
      const q = Math.sqrt(rand()) * game.trieu.r * 0.86;
      r.bot.push({ x: l.x + Math.cos(a) * q, y: l.y + Math.sin(a) * q * FLAT + 24, t: 0, l: BUBBLE_LIFE });
    }
  }
  const p = game.p;
  for (const b of r.bot) {
    b.t += dt;
    b.y -= 7 * dt;
    if (dist(p, b) < BUBBLE_R && b.t > 0.5) {
      b.t = 99;
      healHero(p.max * l.hoi);
      napKhi('ha', 1.6);
      ringFx(b.x, b.y - 10, 24, '#c8f4ff', 0.4);
      addSparks(b.x, b.y - 12, '#e4fbff', 12, 80, { up: 30 });
      playSound('level_up', 1.6, 0.25);
    }
  }
  r.bot = r.bot.filter((b) => b.t < b.l);
}

/** Cự Kình: đạn của quái bay trúng sườn cá thì vỡ, nên nấp sau sườn được */
function stepRibs(l: Rule<'xuong'>) {
  const ribs = world.props.filter((q) => q.f === l.chan);
  for (const o of game.shots) {
    if (!o.foe || o.t > 90) {
      continue;
    }
    if (ribs.some((q) => Math.hypot(o.x - q.x, o.y + BODY_Y - q.y) < q.r + o.r)) {
      o.t = 99;
      addSparks(o.x, o.y, '#e8e0cc', 6, 80);
    }
  }
}

/** Phần luật chạy suốt lượt, không kể đang nghỉ hay đang đánh */
export function stepRule(r: SecretRun, dt: number) {
  const l = r.def.luat;
  if (!l) {
    return;
  }
  if (l.k === 'cat') stepSand(r, l, dt);
  else if (l.k === 'lua') stepVents(r, l, dt);
  else if (l.k === 'trieu') stepTide(r, l, dt);
  else if (l.k === 'xuong') stepRibs(l);
  else stepRuleHoaThan(r, dt);
}

/** Xong lượt thì địa hình hiền lại để người chơi thong thả mở rương */
export function calmRule(r: SecretRun) {
  game.bayTam = [];
  game.trieu = null;
  for (const v of r.khe) {
    removeDanger(v.zone);
  }
  r.khe = [];
  r.bot = [];
  calmRuleHoaThan();
}

/** Đợt đánh riêng theo luật (hái quả, trụ trăng). Trả về true nếu luật tự lo phần này. */
export function stepRuleFight(r: SecretRun, dt: number): boolean {
  const l = r.def.luat;
  if (l?.k === 'qua') {
    stepFruit(r, l);
    return true;
  }
  if (l?.k === 'trang') {
    stepMoon(r, l, dt);
    return true;
  }
  return false;
}

/** Vào trận: luật nào tự mở màn thì báo ở đây. Trả về true nếu không cần gọi đợt đầu. */
export function openRule(r: SecretRun): boolean {
  const l = r.def.luat;
  if (l?.k === 'qua' && !r.cuaMo) {
    game.zoneBanner = { name: `Hái ${l.at.length} linh quả`, sub: r.def.name, t: 2.4 };
    return true;
  }
  if (l?.k === 'trang') {
    game.zoneBanner = { name: `Trụ ${Math.round(r.def.timeSec / 60)} phút`, sub: r.def.name, t: 2.4 };
    floatText(game.p.x, game.p.y - 60, 'trăng đỏ lên', '#ff8a86', 1.2);
    return true;
  }
  return false;
}

/** Chữ giữa dòng trạng thái theo luật, hoặc null thì dùng "Đợt" */
export function ruleStage(r: SecretRun): string | null {
  const l = r.def.luat;
  if (l?.k === 'qua') {
    return r.cuaMo ? 'Vào sân giữa' : `Linh quả ${r.qua.filter(Boolean).length} / ${l.at.length}`;
  }
  if (l?.k === 'trang') {
    return `Trăng đỏ bậc ${r.trang + 1}`;
  }
  return null;
}
