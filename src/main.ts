// Điểm khởi động: nạp tài nguyên, nối sự kiện, nối lớp lưu và chạy vòng lặp 60 bước/giây.
import * as Phaser from 'phaser';
import { loadAssets } from './assets';
import { $ } from './core/env';
import { on } from './core/events';
import { build, game, running, setBuild, setRunning } from './core/state';
import { stepGame } from './core/step';
import { drawFrame } from './render/frame';
import { createScene } from './render/scene';
import { initText } from './render/text';
import { createOffAuth, createSupabaseAuth, type AuthPort, type AuthState } from './net/auth';
import { isInAppBrowser, readNetConfig } from './net/config';
import { cloneBuild, cloneSave, type SaveFile, type SlotId } from './save/schema';
import { createSaveStore, type SaveStorage, type SaveStore } from './save/store';
import './styles/main.css';
import type { GameState } from './types';
import { buildPads, drawHud, initHud } from './ui/hud';
import { initInput } from './ui/input';
import { hideLoginScreen, initLogin, showLoginScreen } from './ui/login';
import { initMenu, openStage, renderMenu, setMenuSlotLabel, setMenuWriteError } from './ui/menu';
import { hideSavesScreen, initSaves, setSavesAccount, showSavesScreen } from './ui/saves';
import { enterGame, setScreenHooks, showResult } from './ui/screens';

let accumulator = 0;
let saveStore: SaveStore | null = null;
let authPort: AuthPort | null = null;
let booted = false;
let choseGuest = false;
let activeSlot: SlotId | null = null;
let activeSave: SaveFile | null = null;
let pendingPlaySeconds = 0;
let buildDirty = false;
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

function persistActiveSave(force = false) {
  if (!saveStore || activeSlot === null || !activeSave) {
    return;
  }
  if (!force && !buildDirty && pendingPlaySeconds <= 0) {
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
    if ((game.mode === 'fight' || game.mode === 'train') && !game.over) {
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
  }
  drawFrame();
  drawHud();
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

on('ready', boot);
on('mode', () => {
  flushPendingSaves();
  recordedGame = null;
  hideLoginScreen();
  hideSavesScreen();
  enterGame();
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
