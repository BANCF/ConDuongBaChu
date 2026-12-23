// Điểm khởi động: nạp tài nguyên, nối sự kiện, nối lớp lưu và chạy vòng lặp 60 bước/giây.
import * as Phaser from 'phaser';
import { IMAGES, WATER_MASK, loadAssets, loadZoneAssets } from './assets';
import { $ } from './core/env';
import { on } from './core/events';
import { clamp } from './core/math';
import { GATE_FADE_T, refreshZoneMap } from './core/packs';
import { build, game, running, setBuild, setRunning, startMode } from './core/state';
import { stepGame } from './core/step';
import { currentRegion, getZone, world } from './core/world';
import { REGIONS } from './data/regions';
import { drawFrame } from './render/frame';
import { createScene } from './render/scene';
import { initText } from './render/text';
import { cam, preloadGroundTexture, resize, showRegion, toPxX, toPxY } from './render/view';
import { createOffAuth, createSupabaseAuth, type AuthPort, type AuthState } from './net/auth';
import { isInAppBrowser, readNetConfig } from './net/config';
import { cloneBuild, cloneSave, type SaveFile, type SlotId } from './save/schema';
import { createSaveStore, type SaveStorage, type SaveStore } from './save/store';
import './styles/main.css';
import type { GameState } from './types';
import { closeBigMap, drawBigMap, initBigMap, openBigMap } from './ui/ban-do';
import { buildPads, drawHud, initHud } from './ui/hud';
import { initInput } from './ui/input';
import { hideLoginScreen, initLogin, showLoginScreen } from './ui/login';
import { initMenu, openStage, renderMenu, setMenuSlotLabel, setMenuWriteError } from './ui/menu';
import { drawMinimap, initMinimap, invalidateMinimap, setMinimapOpenHandler } from './ui/minimap';
import { hideSavesScreen, initSaves, setSavesAccount, showSavesScreen } from './ui/saves';
import { enterGame, setScreenHooks, showResult } from './ui/screens';
import { closeSignpost, initSignpost } from './ui/signpost';

let accumulator = 0;
let saveStore: SaveStore | null = null;
let authPort: AuthPort | null = null;
let booted = false;
let choseGuest = false;
let activeSlot: SlotId | null = null;
let activeSave: SaveFile | null = null;
let pendingPlaySeconds = 0;
let buildDirty = false;
let worldDirty = false;
let worldSaveClock = 0;
let buildSaveTimer: number | null = null;
let recordedGame: GameState | null = null;
let initialNotice: { text: string; kind: 'info' | 'err' } | undefined;

function getSafeLocalStorage(): SaveStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function syncWriteWarning() {
  if (!saveStore) {
    return;
  }
  setMenuWriteError(saveStore.hasWriteError());
}

function syncWorldPosition(): boolean {
  if (!activeSave || !game || game.mode !== 'world' || !world.zone) {
    return false;
  }
  const z = world.zone;
  const nx = Math.round(clamp(game.p.x, 0, z.w) * 10) / 10;
  const ny = Math.round(clamp(game.p.y, 0, z.h) * 10) / 10;
  if (activeSave.world.zone !== z.id || activeSave.world.x !== nx || activeSave.world.y !== ny) {
    activeSave.world = { zone: z.id, x: nx, y: ny };
    worldDirty = true;
    return true;
  }
  return false;
}

function startSavedWorld() {
  const w = activeSave?.world;
  if (w && getZone(w.zone)) {
    startMode('world', w.zone, { x: w.x, y: w.y });
    return;
  }
  startMode('world');
}

function persistActiveSave(force = false) {
  if (!saveStore || activeSlot === null || !activeSave) {
    return;
  }
  syncWorldPosition();
  if (!force && !buildDirty && !worldDirty && pendingPlaySeconds <= 0) {
    return;
  }
  if (pendingPlaySeconds > 0) {
    activeSave.playSeconds += pendingPlaySeconds;
    pendingPlaySeconds = 0;
  }
  if (buildDirty) {
    activeSave.build = cloneBuild(build);
    buildDirty = false;
  }
  worldDirty = false;
  worldSaveClock = 0;
  activeSave.updatedAt = Date.now();
  saveStore.writeSlot(activeSlot, activeSave);
  syncWriteWarning();
}

function flushPendingSaves() {
  if (buildSaveTimer !== null) {
    window.clearTimeout(buildSaveTimer);
    buildSaveTimer = null;
  }
  persistActiveSave(false);
}

function scheduleBuildSave() {
  if (!activeSave) {
    return;
  }
  buildDirty = true;
  activeSave.build = cloneBuild(build);
  if (buildSaveTimer !== null) {
    window.clearTimeout(buildSaveTimer);
  }
  buildSaveTimer = window.setTimeout(() => {
    buildSaveTimer = null;
    persistActiveSave(true);
  }, 500);
}

function recordBattleResultIfNeeded() {
  if (!activeSave || activeSlot === null || !game || game.mode !== 'fight' || !game.over || recordedGame === game) {
    return;
  }
  recordedGame = game;
  if (game.over.win) {
    activeSave.stats.wins += 1;
  } else {
    activeSave.stats.losses += 1;
  }
  activeSave.stats.kills += game.kills;
  activeSave.stats.bossKills += game.bossKills;
  persistActiveSave(true);
}

function enterSlot(slot: SlotId, save: SaveFile, created: boolean) {
  if (!saveStore) {
    return;
  }
  flushPendingSaves();
  activeSlot = slot;
  activeSave = cloneSave(save);
  recordedGame = null;
  saveStore.setActiveSlot(slot);
  if (created) {
    activeSave.updatedAt = Date.now();
    saveStore.writeSlot(slot, activeSave);
  }
  setBuild(activeSave.build);
  hideSavesScreen();
  $('#make').hidden = false;
  setMenuSlotLabel(slot);
  syncWriteWarning();
  renderMenu();
  openStage();
}

function openSavesPicker() {
  recordBattleResultIfNeeded();
  flushPendingSaves();
  setRunning(false);
  showSavesScreen();
}

function onFrame(dt: number) {
  dt = Math.min(0.05, dt / 1000);
  if (!game) {
    return;
  }
  if (running) {
    if (game.mode !== 'menu' && !game.over) {
      pendingPlaySeconds += dt;
    }
    if (game.stop > 0) {
      game.stop -= dt;
    } else {
      accumulator += dt;
      while (accumulator >= 1 / 60) {
        accumulator -= 1 / 60;
        stepGame(1 / 60);
      }
    }
    if (game.mode === 'world' && world.zone && !game.travel?.fade) {
      worldSaveClock += dt;
      if (worldSaveClock >= 1.5) {
        worldSaveClock = 0;
        if (syncWorldPosition()) {
          persistActiveSave(false);
        }
      }
    }
  }
  drawFrame();
  drawHud();
  drawMinimap();
  drawBigMap();
}

function isPlayingOrMaking(): boolean {
  const make = $('#make') as HTMLElement | null;
  const gameEl = $('#game') as HTMLElement | null;
  return (!!make && !make.hidden) || (!!gameEl && !gameEl.hidden);
}

function syncAuthScreen(state: AuthState) {
  if (!booted) {
    return;
  }
  if (state.status === 'off') {
    hideLoginScreen();
    setSavesAccount(null);
    if (!isPlayingOrMaking()) {
      showSavesScreen(initialNotice);
      initialNotice = undefined;
    }
    return;
  }
  if (state.status === 'in') {
    choseGuest = false;
    hideLoginScreen();
    setSavesAccount(state.account);
    if (!isPlayingOrMaking()) {
      showSavesScreen(initialNotice);
      initialNotice = undefined;
    }
    return;
  }
  setSavesAccount(null);
  if (choseGuest) {
    return;
  }
  if (isPlayingOrMaking()) {
    recordBattleResultIfNeeded();
    flushPendingSaves();
    setRunning(false);
  }
  showLoginScreen(state);
}

async function createAuth(): Promise<{ port: AuthPort; isInApp: () => boolean }> {
  if (import.meta.env.VITE_GIA_LAP === '1') {
    const fake = await import('./net/fake-auth');
    const port = fake.createFakeAuthFromUrl(window.location.href, window.sessionStorage);
    if (port) {
      return {
        port,
        isInApp: () => isInAppBrowser() || fake.isFakeInAppFromUrl(window.location.href),
      };
    }
  }
  const cfg = readNetConfig();
  return {
    port: cfg ? createSupabaseAuth(cfg) : createOffAuth(),
    isInApp: () => isInAppBrowser(),
  };
}

function boot() {
  booted = true;
  document.body.classList.add('ready');
  syncAuthScreen(authPort ? authPort.state() : { status: 'off' });
}

function syncZoneVisuals() {
  if (!game || game.mode !== 'world' || !world.zone) {
    return;
  }
  const bossTitle = $('#boss b');
  if (bossTitle) {
    bossTitle.textContent = REGIONS[currentRegion()].boss[1];
  }
  showRegion();
  resize();
  invalidateMinimap();
  cam.x = toPxX(game.p.x);
  cam.y = toPxY(game.p.y);
}

function handleZoneEntered() {
  if (!game || game.mode !== 'world' || !world.zone) {
    return;
  }
  closeSignpost();
  invalidateMinimap();
  persistActiveSave(true);
  const z = world.zone;
  const bgKey = z.bg ?? z.id;
  if (IMAGES[bgKey] && WATER_MASK[bgKey]) {
    if (game.travel) {
      game.travel.loading = false;
    }
    syncZoneVisuals();
    return;
  }
  const tr = (game.travel ??= { gateId: null, standT: 0, lockGateId: null });
  tr.loading = true;
  if (!tr.fade) {
    tr.fade = { phase: 'in', t: 0, d: GATE_FADE_T, to: z.id, at: null };
  }
  void loadZoneAssets(bgKey)
    .then(() => {
      if (!game || game.mode !== 'world' || world.zone?.id !== z.id) {
        return;
      }
      refreshZoneMap(z);
      syncZoneVisuals();
      if (game.travel) {
        game.travel.loading = false;
      }
    })
    .catch((err) => {
      console.error(err);
      if (game && game.mode === 'world' && world.zone?.id === z.id) {
        if (game.travel) {
          game.travel.loading = false;
        }
        game.zoneNotice = { text: 'Không tải được nền khu. Kiểm tra mạng rồi thử lại.', t: 3 };
      }
    });
}

function handleZonePrefetch() {
  const id = game?.prefetchZone;
  if (!id) {
    return;
  }
  const z = getZone(id);
  if (!z) {
    return;
  }
  const bgKey = z.bg ?? z.id;
  void loadZoneAssets(bgKey)
    .then(() => {
      if (IMAGES[bgKey]) {
        preloadGroundTexture(bgKey, IMAGES[bgKey]);
      }
    })
    .catch(() => undefined);
}

on('ready', boot);
on('zone', handleZoneEntered);
on('safe', () => persistActiveSave(true));
on('prefetch', handleZonePrefetch);
on('hurt', closeBigMap);
on('mode', () => {
  flushPendingSaves();
  recordedGame = null;
  closeBigMap();
  closeSignpost();
  hideLoginScreen();
  hideSavesScreen();
  enterGame();
  invalidateMinimap();
});
on('loadout', buildPads);
on('over', () => {
  recordBattleResultIfNeeded();
  showResult();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    recordBattleResultIfNeeded();
    flushPendingSaves();
  }
});

window.addEventListener('pagehide', () => {
  recordBattleResultIfNeeded();
  flushPendingSaves();
});

window.addEventListener('beforeunload', () => {
  recordBattleResultIfNeeded();
  flushPendingSaves();
});

async function start() {
  try {
    await loadAssets();
  } catch (e) {
    $('#load').textContent = 'Không tải được tài nguyên. Kiểm tra mạng rồi tải lại trang.';
    console.error(e);
    return;
  }
  saveStore = createSaveStore(getSafeLocalStorage());
  const mig = saveStore.migrateLegacy();
  if (mig.migrated && mig.slot) {
    initialNotice = { text: `Đã chuyển nhân vật cũ sang ô lưu ${mig.slot}.`, kind: 'info' };
  } else if (!mig.migrated && mig.reason === 'full') {
    initialNotice = { text: 'Cả 3 ô lưu đều đã có dữ liệu. Bản lưu cũ vẫn được giữ nguyên.', kind: 'info' };
  }
  const authSetup = await createAuth();
  authPort = authSetup.port;
  authPort.onChange(syncAuthScreen);
  initText();
  initHud();
  initMinimap();
  initBigMap();
  setMinimapOpenHandler(() => {
    openBigMap();
  });
  initSignpost();
  initInput();
  initLogin({
    onSignIn: () => {
      void authPort?.signIn();
    },
    onGuest: () => {
      choseGuest = true;
      hideLoginScreen();
      showSavesScreen(initialNotice);
      initialNotice = undefined;
    },
    onRetry: () => {
      void authPort?.retry?.();
    },
    isInApp: authSetup.isInApp,
    getPageUrl: () => window.location.href,
  });
  initMenu({
    onBuildChange: scheduleBuildSave,
    onSwitchSlot: openSavesPicker,
    onStartWorld: startSavedWorld,
  });
  initSaves(saveStore, {
    onSelectSlot: enterSlot,
    onSignOut: () => {
      choseGuest = false;
      recordBattleResultIfNeeded();
      flushPendingSaves();
      void authPort?.signOut();
    },
  });
  setScreenHooks({
    onBeforeLeavePlay: () => {
      recordBattleResultIfNeeded();
      flushPendingSaves();
    },
    onPause: flushPendingSaves,
    onEnterWorld: startSavedWorld,
    hasSaveError: () => !!saveStore?.hasWriteError(),
  });
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'cv',
    width: 320,
    height: 200,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE },
    render: { maxLights: 22, powerPreference: 'high-performance' },
    backgroundColor: '#0b1418',
    scene: {
      create: createScene,
      update(_t: number, dt: number) {
        onFrame(dt);
      },
    },
  } as any);
}

if ((import.meta as any).env?.DEV || location.search.includes('thu')) {
  // cửa sổ cho bài test hình ảnh, không có trong bản phát hành thường
  import('./dev/hook').then((m) => m.expose());
}

start();
