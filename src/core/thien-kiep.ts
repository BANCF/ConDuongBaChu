// Đột phá đại cảnh giới (T03, docs/12): ngưng tụ ở Vấn Kiếp Đài, rồi tự tay né sét. Chỉ luật; vẽ ở render/thien-kiep.ts.
import {
  KIEP,
  KIEP_BIG_R,
  KIEP_BIG_WARN,
  KIEP_DAI,
  KIEP_FAIL_BONUS,
  KIEP_FLASH_GAP,
  KIEP_GAP,
  KIEP_DO_MU,
  KIEP_HIT,
  KIEP_INTRO,
  KIEP_LOI,
  KIEP_LOI_DAN,
  KIEP_LOSS,
  KIEP_MA_WAVES,
  KIEP_NHE_TOI,
  KIEP_ORDER,
  KIEP_R,
  KIEP_RATE_MAX,
  KIEP_REST,
  KIEP_SEC,
  KIEP_SPREAD,
  KIEP_TAM_R,
  KIEP_TU,
  KIEP_VOLLEY,
  KIEP_WARN,
  KIEP_WAVE_MIN,
  type KiepVolley,
} from '../data/thien-kiep';
import { THAN_TRAN } from '../data/canh-gioi';
import { REALM_NAMES } from '../data/realms';
import type { DangerZone, HeroStatLine, KiepRun, Point } from '../types';
import { boltFx, boomFx, pillarFx, ringFx } from '../combat/fx';
import { playSound } from './audio';
import { realmName } from './char-sheet';
import { smiteHero } from './damage';
import { addFx, addSparks, shakeScreen } from './effects';
import { weaponAscend } from './ban-menh';
import { noteCt } from './cong-tich';
import { emit, on } from './events';
import { TAU, clamp, dist, rand } from './math';
import { chapterDone, mainId, questOf } from './nhiem-vu';
import { MAX_REALM, danDienCap, expNeed, prog, realmFactor, waitingBreakthrough } from './progress';
import { heroStats } from './rules';
import { build, game } from './state';
import { pushNews } from './tin';
import { drawDanger, isPointInDangerZone, registerDanger, removeDanger } from './vung-do';
import { world } from './world';

const Y_FLAT = 0.75;

/** Tên đại cảnh giới kế tiếp, theo thang của đại đạo đầu tiên */
export const nextRealmName = (r = prog.realm + 1): string => REALM_NAMES[build.path[0] == 'the' ? 'the' : 'linh'][r - 1] ?? '';

/** Lý do chưa đột phá được, hoặc null */
export function kiepDeny(): string | null {
  if (prog.realm >= MAX_REALM) {
    return 'Cảnh giới cao hơn nữa chưa ai ở Việt Long Tinh từng chạm tới.';
  }
  if (!waitingBreakthrough()) {
    return `Vấn Kiếp Đài chỉ mở cho người đã Viên mãn và đầy tu vi.`;
  }
  if (!chapterDone()) {
    return `Tâm còn vướng việc cũ: xong nhiệm vụ "${questOf(mainId(6))?.ten ?? ''}" rồi hãy tới.`;
  }
  return null;
}

/** Tỷ lệ ngưng tụ lần này, từ 0 tới 1 */
export const kiepRate = (): number =>
  Math.min(KIEP_RATE_MAX, (KIEP[prog.realm - 1]?.[0] ?? 0) + KIEP_FAIL_BONUS * Math.max(0, prog.failStreak));

/** Số đợt sét của lần này; Ma tu nhiều hơn */
export const kiepWaves = (): number => (KIEP[prog.realm - 1]?.[1] ?? 0) + (build.org == 'ma' ? KIEP_MA_WAVES : 0);

/** Một đợt dài bấy nhiêu giây, kể cả lúc nghỉ */
export const kiepWaveSec = (waves: number): number => Math.max(KIEP_WAVE_MIN, KIEP_SEC / waves);

/**
 * Phần sinh lực đầy mất khi trúng một tia. Sét nặng như nhau với mọi người cùng cảnh giới, nên thân dày giáp cứng thì
 * phần mất đi nhỏ hơn: mặc đồ tốt, luyện mạch, tu Thể đều đỡ được (T55).
 */
export function kiepHit(): number {
  const rf = realmFactor(prog.realm, prog.stage);
  const { max, df } = heroStats();
  const than = (THAN_TRAN.max * rf) / max;
  const giap = (2 * THAN_TRAN.df * rf) / (THAN_TRAN.df * rf + df);
  return KIEP_HIT * clamp((than * giap) ** KIEP_DO_MU, KIEP_NHE_TOI, 1) * (build.root.includes('loi') ? KIEP_LOI : 1);
}

/** Tu vi mất khi trượt */
export const kiepLoss = (): number => Math.round(expNeed() * KIEP_LOSS);

/** Từ lúc bắt đầu ngưng tụ tới lúc sét tan */
export const kiepRunning = (): boolean => !!game?.kiep && ['tu', 'mo', 'danh'].includes(game.kiep.phase);

/** Đang đứng giữa đài, rảnh tay để ngưng tụ */
export const atKiep = (): boolean =>
  !!game &&
  game.mode == 'world' &&
  !!world.zone?.kiep &&
  !game.kiep &&
  !game.travel?.fade &&
  dist(game.p, KIEP_DAI) <= KIEP_TAM_R;

/** Các loạt sét của đợt thứ n (đếm từ 0): [giây trong đợt, kiểu] */
export function wavePlan(n: number, waves: number): [number, KiepVolley][] {
  const active = kiepWaveSec(waves) - KIEP_REST;
  const want = KIEP_VOLLEY[0] + KIEP_VOLLEY[1] * (n + 1);
  // tia chính cuối đợt báo trước lâu, phải đánh xong trước lúc nghỉ
  const room = active - KIEP_BIG_WARN;
  const count = Math.max(2, Math.min(want, Math.floor(room / KIEP_GAP) + 1));
  const row = KIEP_ORDER[Math.min(n, KIEP_ORDER.length - 1)];
  return Array.from({ length: count }, (_, i) => [(room * i) / (count - 1), i == count - 1 ? 'lon' : row[i % row.length]]);
}

const inDai = (q: Point, pad = 0): boolean => Math.hypot(q.x - KIEP_DAI.x, (q.y - KIEP_DAI.y) / Y_FLAT) <= KIEP_DAI.r - pad;

/** Chỗ rải ngẫu nhiên quanh người, luôn nằm trên mặt đài */
function scatter(): Point {
  const p = game.p;
  for (let i = 0; i < 12; i++) {
    const a = rand(TAU);
    const d = 34 + rand(KIEP_SPREAD - 34);
    const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * Y_FLAT };
    if (inDai(q, 8)) {
      return q;
    }
  }
  return { x: KIEP_DAI.x, y: KIEP_DAI.y };
}

/** Chớp sáng cả màn, thưa đủ để không bao giờ quá 3 lần một giây. Bên vẽ đọc game.kiep.flash */
function flash(r: KiepRun, k: number) {
  if (r.t - r.flashT >= KIEP_FLASH_GAP) {
    r.flashT = r.t;
    r.flash = k;
    r.flashes++;
  }
}

/** Sét chạm đất: cột sét, vệt cháy, tiếng nổ; ai còn trong vòng thì trúng */
function land(r: KiepRun, z: DangerZone, big: boolean) {
  const { x, y } = z;
  boltFx({ x: x + rand(-26, 26), y: y - 250 }, { x, y }, '#9a8cff', 0);
  if (big) {
    boltFx({ x: x + rand(-60, 60), y: y - 250 }, { x, y }, '#e6d8ff', 0);
    boomFx(x, y, z.r * 0.8, 'loi');
  }
  pillarFx(x, y, 'loi', big ? 1.7 : 1);
  addSparks(x, y - 4, '#cfc4ff', big ? 22 : 8, big ? 190 : 120, { up: 40 });
  addFx({ lay: 0, l: 5, chay: big ? 26 : 14, x, y });
  flash(r, big ? 1 : 0.6);
  if (r.t - r.soundT > 0.09) {
    r.soundT = r.t;
    playSound('explosion', big ? 0.7 : rand(1.15, 1.45), big ? 0.65 : 0.34);
  }
  shakeScreen(big ? 7 : 3);
  if (isPointInDangerZone(game.p, z) && smiteHero(kiepHit())) {
    r.hits++;
  }
}

/** Một tia: báo trước đủ lâu rồi mới đánh */
function strike(x: number, y: number, rad = KIEP_R, warn = KIEP_WARN) {
  const r = game.kiep!;
  const z = registerDanger({ kind: 'circle', x, y, r: rad, createdAt: game.t, endAt: game.t + warn });
  addFx({
    lay: 0,
    l: warn,
    draw() {
      drawDanger(z, clamp(this.t / warn, 0, 1));
    },
    end() {
      removeDanger(z.id);
      if (game.kiep === r && kiepRunning()) {
        land(r, z, rad > KIEP_R);
      }
    },
  });
}

/** Gọi f sau d giây, chỉ khi trận này còn đang đánh */
function afterSec(d: number, f: () => void) {
  const r = game.kiep!;
  addFx({
    l: d,
    end() {
      if (game.kiep === r && kiepRunning()) {
        f();
      }
    },
  });
}

const aim = (rad?: number, warn?: number) => strike(game.p.x, game.p.y, rad, warn);

const VOLLEY: Record<KiepVolley, () => void> = {
  rai() {
    aim();
    for (let i = 0; i < 2; i++) {
      const q = scatter();
      strike(q.x, q.y);
    }
  },
  duoi() {
    aim();
    afterSec(0.38, () => aim());
    afterSec(0.76, () => aim());
  },
  vong() {
    const { x, y } = game.p;
    const gap = Math.floor(rand(8));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const q = { x: x + Math.cos(a) * 74, y: y + Math.sin(a) * 74 * Y_FLAT };
      // chừa một lối ra rộng hai ô; chỗ ngoài mặt đài thì bỏ
      if (i != gap && i != (gap + 1) % 8 && inDai(q, -12)) {
        strike(q.x, q.y);
      }
    }
    afterSec(0.7, () => aim());
  },
  lon() {
    aim(KIEP_BIG_R, KIEP_BIG_WARN);
  },
};

const statLine = (): HeroStatLine => {
  const s = heroStats();
  return { max: s.max, mpMax: s.mpMax, atk: s.atk, df: s.df };
};

const newRun = (): KiepRun => {
  const waves = kiepWaves();
  return {
    realm: prog.realm + 1,
    waves,
    wave: 0,
    phase: 'tu',
    w: 0,
    t: 0,
    plan: wavePlan(0, waves),
    mat: 0,
    hits: 0,
    flash: 0,
    flashT: -9,
    flashes: 0,
    soundT: -9,
    truoc: statLine(),
  };
};

/** Ngồi xuống giữa đài ngưng tụ; KIEP_TU giây sau mới biết thành hay trượt. Trả về false nếu chưa được phép. */
export function condense(): boolean {
  if (kiepDeny() || !atKiep()) {
    return false;
  }
  game.kiep = newRun();
  playSound('portal', 0.6, 0.5);
  emit('kiep');
  return true;
}

/** Sét bắt đầu kéo tới (sau khi ngưng tụ thành) */
export function startKiep() {
  const p = game.p;
  const r = (game.kiep = newRun());
  game.foes = [];
  game.shots = [];
  r.phase = 'mo';
  if (p.form > 0) {
    p.form = 0;
    emit('loadout');
  }
  p.hp = p.max;
  p.mp = p.mpMax;
  game.zoneBanner = { name: `Thiên Kiếp ${nextRealmName()}`, sub: `${r.waves} đợt sét. Bước ra khỏi vòng đỏ`, t: KIEP_INTRO };
  ringFx(p.x, p.y, 120, '#cfe4ff', 0.7, 0);
  addSparks(p.x, p.y - 12, '#cfe4ff', 34, 190, { up: 70 });
  playSound('boss_roar', 0.55, 0.6);
  emit('kiep');
}

/** Ngưng tụ hỏng: linh khí tan, mất một phần tu vi, đứng lại trên đài */
function failCondense(r: KiepRun) {
  const p = game.p;
  r.phase = 'truot';
  r.w = 0;
  r.mat = kiepLoss();
  loseKiep();
  ringFx(p.x, p.y, 70, '#9a8f86', 0.8, 0);
  addSparks(p.x, p.y - 14, '#8fa4c8', 40, 170, { l: 1.4 });
  shakeScreen(5);
  playSound('explosion', 0.6, 0.4);
  emit('kiep');
}

/** Đóng bảng kết quả: trả đài về lúc yên */
export function closeKiep() {
  if (game?.kiep && !kiepRunning()) {
    game.kiep = null;
    emit('kiep');
  }
}

/** Trượt hay gục: mất 10% tu vi của kỳ, lần sau dễ hơn */
function loseKiep() {
  prog.exp = Math.max(0, prog.exp - kiepLoss());
  prog.failStreak = Math.min(99, prog.failStreak + 1);
  emit('progress');
  emit('questLog');
}

/** Qua kiếp: lên Sơ kỳ của cảnh giới mới */
function passKiep(r: KiepRun) {
  const p = game.p;
  r.phase = 'qua';
  r.w = 0;
  game.dangerZones = [];
  prog.realm = r.realm;
  prog.stage = 1;
  prog.exp = 0;
  prog.failStreak = 0;
  prog.linhKhi = Math.min(prog.linhKhi, danDienCap());
  weaponAscend();
  noteCt('kiep');
  emit('levelup');
  emit('progress');
  r.sau = statLine();
  p.mp = p.mpMax;
  r.flashT = r.t;
  r.flash = 1;
  for (let i = 0; i < 3; i++) {
    afterPass(i * 0.18, () => {
      pillarFx(p.x, p.y, 'kim', 2.2 + i * 0.5);
      ringFx(p.x, p.y, 90 + i * 60, ['#ffe9a8', '#cfe4ff', '#ffffff'][i], 0.9, 0);
    });
  }
  addSparks(p.x, p.y - 10, '#ffe9a8', 60, 240, { up: 90, l: 2 });
  pushNews(`Thiên Kiếp trúng ${r.hits} tia sét`, '#cfe4ff');
  playSound('boss_roar', 1.2, 0.4);
  shakeScreen(9);
  emit('kiep');
}

const afterPass = (d: number, f: () => void) => addFx({ l: Math.max(0.01, d), end: f });

/** Giữ người trên mặt đài khi sét đang giáng */
function holdInside() {
  const p = game.p;
  const dx = p.x - KIEP_DAI.x;
  const dy = (p.y - KIEP_DAI.y) / Y_FLAT;
  const d = Math.hypot(dx, dy);
  const lim = KIEP_DAI.r - 7;
  if (d > lim) {
    p.x = KIEP_DAI.x + (dx / d) * lim;
    p.y = KIEP_DAI.y + (dy / d) * lim * Y_FLAT;
  }
}

/** Gọi mỗi bước ở chế độ thế giới */
export function stepKiep(dt: number) {
  const r = game.kiep;
  if (!r) {
    return;
  }
  r.flash = Math.max(0, r.flash - dt * 4);
  r.w += dt;
  if (r.phase == 'qua') {
    return;
  }
  if (r.phase == 'truot') {
    return;
  }
  if (r.phase == 'tu') {
    // bị giữ giữa đài cho tới khi linh khí tụ xong
    game.p.x += (KIEP_DAI.x - game.p.x) * Math.min(1, dt * 6);
    game.p.y += (KIEP_DAI.y - game.p.y) * Math.min(1, dt * 6);
    if (r.w >= KIEP_TU) {
      if (rand() < kiepRate()) {
        startKiep();
      } else {
        failCondense(r);
      }
    }
    return;
  }
  // sét đang giáng thì không tự hồi sinh lực như lúc đi đường
  game.lastCombatT = game.t;
  holdInside();
  if (r.phase == 'mo') {
    if (r.w >= KIEP_INTRO) {
      r.phase = 'danh';
      r.w = 0;
    }
    return;
  }
  r.t += dt;
  while (r.plan.length && r.w >= r.plan[0][0]) {
    VOLLEY[r.plan.shift()![1]]();
  }
  if (r.w >= kiepWaveSec(r.waves)) {
    r.wave++;
    r.w = 0;
    if (r.wave >= r.waves) {
      passKiep(r);
      return;
    }
    r.plan = wavePlan(r.wave, r.waves);
    game.zoneBanner = { name: `Đợt ${r.wave + 1} / ${r.waves}`, sub: r.wave == r.waves - 1 ? 'Đợt cuối' : 'Mây lại tụ', t: 1.4 };
    playSound('boss_roar', 0.7, 0.35);
  }
}

/** Giây còn lại của cả trận */
export const kiepLeft = (r: KiepRun): number => Math.max(0, kiepWaveSec(r.waves) * r.waves - r.t);

/** Dòng trạng thái trên màn */
export function kiepStatus(): string | null {
  const r = game?.kiep;
  if (!r || r.phase == 'guc' || r.phase == 'truot') {
    return null;
  }
  if (r.phase == 'tu') {
    return `Đang ngưng tụ ${nextRealmName()}`;
  }
  if (r.phase == 'qua') {
    return `Đã lên ${realmName(build.path[0], prog.realm, prog.stage)}`;
  }
  const s = Math.ceil(kiepLeft(r));
  return `Thiên Kiếp · Đợt ${Math.min(r.wave + 1, r.waves)} / ${r.waves} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// gục giữa kiếp: coi như trượt. Phát ra trước khi người được đưa về khu 1.
on('guc', () => {
  const r = game?.kiep;
  if (!r || !kiepRunning()) {
    return;
  }
  r.phase = 'guc';
  r.mat = kiepLoss();
  loseKiep();
  pushNews(`Thiên Kiếp đánh bật: mất ${r.mat} tu vi, lần sau ngưng tụ ${Math.round(kiepRate() * 100)}%`, '#ff9a8a');
});

/** Đã nghe lời dẫn trong lần mở game này chưa */
let told = false;
on('zone', () => {
  if (!game) {
    return;
  }
  game.kiep = null;
  if (world.zone?.kiep && !told && prog.realm == 1 && !kiepDeny()) {
    told = true;
    (game.canhCho ??= []).push(KIEP_LOI_DAN);
  }
});
on('mode', () => {
  told = false;
});
