// Trạng thái chung: build của người chơi và ván đang chạy (game).
import type { Build, GameMode, GameState } from '../types';
import { MAP_H, MAP_W, STAGE_X, STAGE_Y } from './constants';
import { emit } from './events';
import { spawnFoe } from './foes';
import { heroStats } from './rules';
import { buildMap, mapObstacles, world } from './world';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { WEAPONS } from '../data/weapons';

export let build: Build = {
  reg: 'truc',
  org: 'tien',
  path: ['linh'],
  root: ['hoa', 'loi'],
  wp: ['kiem', 'truong'],
};

export const isBuild = (s) =>
  s &&
  REGIONS[s.reg] &&
  ORIGINS[s.org] &&
  s.path?.length &&
  s.path.every((k) => PATHS[k]) &&
  s.root?.length &&
  s.root.every((k) => ELEMENTS[k]) &&
  s.wp?.length == 2 &&
  s.wp.every((k) => WEAPONS[k]);

export function loadBuild() {
  try {
    const s = JSON.parse(localStorage.getItem('lkk') || 'null');
    if (isBuild(s)) {
      build = {
        reg: s.reg,
        org: s.org,
        path: s.path,
        root: s.root,
        wp: s.wp,
      };
    }
  } catch {}
}

export const saveBuild = () => {
  try {
    localStorage.setItem('lkk', JSON.stringify(build));
  } catch {}
};

export let game: GameState = null;

export let autoAim = true;

export let running = false;

export function newGame(mode: GameMode) {
  const st = heroStats();
  game = {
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
    seals: [],
    p: {
      x: mode == 'menu' ? STAGE_X : MAP_W / 2,
      y: mode == 'menu' ? STAGE_Y : MAP_H / 2 + 66,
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
      mp: 100,
      shieldHp: 0,
      shieldT: 0,
      weaponIdx: 0,
      cd: {},
      attackT: 0,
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
      potions: build.org == 'tien' ? 4 : 3,
      potionT: 0,
      flash: 0,
      ...st,
    },
  };
}

export function startMode(mode: GameMode) {
  newGame(mode);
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
