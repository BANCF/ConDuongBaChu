// Trạng thái chung: build của người chơi và ván đang chạy (game).
import { DEFAULT_LOOK } from '../data/ngoai-hinh';
import type { Build, GameMode, GameState, Point, ZoneId } from '../types';
import { STAGE_X, STAGE_Y } from './constants';
import { emit, lang } from './events';
import { spawnFoe } from './foes';
import { potionCap } from './nhiem-vu';
import { HOME_ZONE_ID, enterZone } from './packs';
import { datProg, type Progress } from './progress';
import { heroStats } from './rules';
import { buildMap, mapObstacles, world } from './world';

export let build: Build = {
  reg: 'tuyet',
  org: 'tien',
  path: ['linh'],
  root: ['hoa'],
  wp: [],
  look: { ...DEFAULT_LOOK },
};

/** Sao chép sâu lựa chọn nhân vật để các ô lưu không lẫn mảng với nhau. */
export function setBuild(next: Build) {
  build.reg = next.reg;
  build.org = next.org;
  build.path = [...next.path];
  build.root = [...next.root];
  build.wp = [...next.wp];
  build.look = { ...next.look };
  build.beast = next.beast;
}

/** Đạo hiệu của nhân vật đang chơi, hiện trên đầu */
export let heroName = '';

export function setHeroName(name: string) {
  heroName = name;
}

export let game: GameState = null;

export let autoAim = true;

export let running = false;

/** Một ván mới tinh với một nhân vật có các chỉ số `st` */
function vanMoi(mode: GameMode, st: ReturnType<typeof heroStats>): GameState {
  return {
    mode,
    t: 0,
    wave: -1,
    next: 1.2,
    foes: [],
    shots: [],
    fx: [],
    particles: [],
    texts: [],
    shake: 0,
    stop: 0,
    dmgLog: [],
    over: null,
    kills: 0,
    bossKills: 0,
    seals: [],
    p: {
      x: mode == 'menu' ? STAGE_X : world.w / 2,
      y: mode == 'menu' ? STAGE_Y : world.h / 2 + 66,
      vx: 0,
      vy: 0,
      aim: 0,
      ma: 0,
      step: 0,
      after: 0,
      heavyT: 0,
      streak: 0,
      streakT: 0,
      link: 0,
      linkT: 0,
      lastSkill: '',
      steel: 0,
      charging: null,
      buf: 0,
      hp: st.max,
      mp: st.mpMax,
      shieldHp: 0,
      shieldT: 0,
      weaponIdx: 0,
      cd: {},
      attackT: 0,
      nghiT: 0,
      cho: null,
      castT: 0,
      hold: 0,
      combo: 0,
      swing: null,
      dash: null,
      dodgeT: 0,
      invulnT: 0,
      haste: 0,
      rage: 0,
      form: 0,
      potions: potionCap(mode),
      potionT: 0,
      flash: 0,
      ...st,
    },
  };
}

/** Nạp linh lực, không quá mức tối đa */
export const napLinh = (v: number): void => {
  game.p.mp = Math.min(game.p.mpMax, game.p.mp + v);
};

export function newGame(mode: GameMode) {
  const st = heroStats();
  world.w = 720;
  world.h = 560;
  game = vanMoi(mode, st);
}

/** Ván của một người chơi khác (O07A): có ván, bộ nhân vật và tiến trình riêng */
export interface VanKhac {
  game: GameState;
  build: Build;
  prog: Progress;
}

/** Trỏ ván, bộ nhân vật, tiến trình sang người khác, chạy f rồi trả lại. Bên trong không báo gì cho giao diện. Không có `await` ở trong f. */
export function trongVan<T>(v: VanKhac, f: () => T): T {
  const g = game;
  const b = build;
  const p = datProg(v.prog);
  game = v.game;
  build = v.build;
  try {
    return lang(f);
  } finally {
    game = g;
    build = b;
    datProg(p);
  }
}

/** Dựng ván cho một người chơi khác đứng ở (x, y) trong khu đang mở */
export function moVanKhac(b: Build, pr: Progress, x: number, y: number): VanKhac {
  const v = { build: b, prog: pr } as VanKhac;
  const g = game;
  const b0 = build;
  const p0 = datProg(pr);
  build = b;
  try {
    v.game = vanMoi('world', heroStats(true));
  } finally {
    game = g;
    build = b0;
    datProg(p0);
  }
  Object.assign(v.game.p, { x, y });
  return v;
}

export function startMode(mode: GameMode, zoneId?: ZoneId, pos?: Point) {
  newGame(mode);
  if (mode == 'world') {
    game.packs = [];
    game.lastCombatT = -99;
    game.travel = { gateId: null, standT: 0, lockGateId: null };
    enterZone(zoneId ?? HOME_ZONE_ID, null, '', pos);
    running = true;
    emit('mode');
    return;
  }
  if (mode == 'train') {
    game.p.y = 320;
    for (const [x, y] of [
      [360, 246],
      [318, 232],
      [402, 232],
      [236, 296],
      [486, 302],
    ]) {
      spawnFoe('coc', x, y);
    }
  }
  buildMap();
  world.obs = mapObstacles();
  running = true;
  emit('mode');
}

export function setRunning(value) {
  running = value;
}

export function setAutoAim(value) {
  autoAim = value;
}
