// Điểm khởi động: nạp tài nguyên, nối sự kiện, nối lớp lưu và chạy vòng lặp 60 bước/giây.
import { exitSpot } from './core/bi-canh';
import { setNow } from './core/gio';
import { meterFrame } from './combat/vfx';
import * as Phaser from 'phaser';
import { loadAssets } from './assets';
import { $ } from './core/env';
import { on } from './core/events';
import { clamp } from './core/math';
import { build, game, running, setBuild, setHeroName, setRunning, startMode } from './core/state';
import { stepGame } from './core/step';
import { canResume } from './core/packs';
import { world } from './core/world';
import { REGIONS } from './data/regions';
import { drawFrame } from './render/frame';
import { createScene, moSom } from './render/scene';
import { initText } from './render/text';
import type { AuthPort, AuthState } from './net/auth';
import { createAuth, syncKenh } from './net/mo-cong';
import { tickKhu } from './net/noi-khu';
import { chayAn, watchErrors } from './net/report';
import { ganThu } from './dev/may-nha';
import { checkName } from './save/name';
import {
  cloneBuild,
  cloneProgressSave,
  cloneSave,
  createDefaultBuild,
  createNewSave,
  type SaveFile,
  type SlotId,
} from './save/schema';
import { createSaveStore, type SaveStorage, type SaveStore } from './save/store';
import './styles/main.css';
import './styles/sach.css';
import './styles/the-gioi.css';
import './styles/nhiem-vu.css';
import './styles/thien-kiep.css';
import './styles/tai-khoan.css';
import './styles/ban-thu.css';
import './styles/tong-mon.css';
import './styles/phuc-loi.css';
import './styles/ngoai-trang.css';
import './styles/vong-quay.css';
import './styles/thap.css';
import './styles/the-nhanh.css';
import './styles/dong-dao.css';
import './styles/to-doi.css';
import './styles/it-chu.css';
import './styles/net.css';
import './styles/dang-nhap.css';
import './styles/dien-thoai.css';
import { makeKillTally } from './core/kill-tally';
import { defaultProgress, prog, setProgress } from './core/progress';
import { grantStarterArt } from './core/cong-phap';
import { grantStarterGear } from './core/trang-bi';
import { realmName } from './core/char-sheet';
import { clearNews, pushNews } from './core/tin';
import { beastJustOpened } from './core/yeu-than';
import { SKILLS } from './data/skills';
import type { GameState } from './types';
import { closeBigMap, initBigMap, openBigMap } from './ui/ban-do';
import { initTrial } from './ui/ban-thu';
import { giamTai } from './ui/cai-dat';
import { openConfirmDialog, openNameDialog } from './ui/dialog';
import { initDongDao } from './ui/dong-dao';
import { buildPads, initHud } from './ui/hud';
import { initKnHud } from './ui/ky-ngo-hud';
import { initThap } from './ui/thap';
import { initTheNhanh } from './ui/the-nhanh';
import { initInput } from './ui/input';
import { hideLoginScreen, initLogin, setLoginMsg, showLoginScreen } from './ui/login';
import { showLoadError, showLoadPart } from './ui/man-tai';
import { initMenu, openMaking, openStage, setMenuWriteError } from './ui/menu';
import { closeMenuList, paintMenuIcons } from './ui/menu-bar';
import { initMinimap, invalidateMinimap, setMinimapOpenHandler } from './ui/minimap';
import { drawUi } from './ui/moi-khung';
import { hideSavesScreen, initSaves, lockSaves, setSavesAccount, showSavesScreen } from './ui/saves';
import { enterGame, setScreenHooks, showResult } from './ui/screens';
import { closeBook } from './ui/sach';
import { setCharRecordSource, syncWho } from './ui/trang-nhan-vat';
import { taiHinhNet } from './ui/hinh-net';
import { prefetchZone, showZone } from './ui/nap-khu';
import { closeSignpost, initSignpost } from './ui/signpost';
import {
  askRemoveAccount,
  createHere,
  deskFlush,
  deskOnline,
  deskPlaying,
  enterAccount,
  exitAccount,
  freshSlot,
  initDesk,
  onAccount,
  sendBeforeExit,
} from './ui/tai-khoan';
import { initSmith, resetSmith } from './ui/tho-ren';
import { initKiep } from './ui/thien-kiep';

let accumulator = 0;
let saveStore: SaveStore | null = null;
let authPort: AuthPort | null = null;
let booted = false;
let choseGuest = false;
let loadFailed = false;
/** Đang chơi nhân vật thử (T61): kho thật nằm chờ ở đây, rời ra thì trả lại */
let khoThat: SaveStore | null = null;
let roiThu: (() => void) | null = null;
let activeSlot: SlotId | null = null;
let activeSave: SaveFile | null = null;
/** Ô đang tạo nhân vật dở, chưa ghi gì */
let makingSlot: SlotId | null = null;
let pendingPlaySeconds = 0;
let worldDirty = false;
let worldSaveClock = 0;
let recordedGame: GameState | null = null;
/** cộng số quái hạ trong thế giới vào bản lưu, mỗi con một lần (docs/31) */
const tallyKills = makeKillTally();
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
  // trong bí cảnh thì lưu chỗ Bí Cảnh Môn, tải lại không vào giữa bí cảnh (T28)
  const out = exitSpot(z);
  const zid = out ? out.zone : z.id;
  const nx = out ? out.x : Math.round(clamp(game.p.x, 0, z.w) * 10) / 10;
  const ny = out ? out.y : Math.round(clamp(game.p.y, 0, z.h) * 10) / 10;
  if (activeSave.world.zone !== zid || activeSave.world.x !== nx || activeSave.world.y !== ny) {
    activeSave.world = { zone: zid, x: nx, y: ny };
    worldDirty = true;
    return true;
  }
  return false;
}

/** Cộng phần quái mới hạ trong thế giới vào bản lưu, không cộng trùng. Trả về true nếu có thêm. */
function syncWorldKills(): boolean {
  if (!activeSave || !game || game.mode !== 'world' || !tallyKills(game, activeSave.stats)) {
    return false;
  }
  worldDirty = true;
  return true;
}

/** Thành tích cho bảng nhân vật: phần đã lưu cộng phần chưa kịp lưu */
function charRecord() {
  syncWorldKills();
  const extraK = game && game.mode !== 'world' ? game.kills : 0;
  const extraB = game && game.mode !== 'world' ? game.bossKills : 0;
  return {
    kills: (activeSave?.stats.kills ?? 0) + extraK,
    bossKills: (activeSave?.stats.bossKills ?? 0) + extraB,
    playSeconds: (activeSave?.playSeconds ?? 0) + pendingPlaySeconds,
  };
}

/** Vào thế giới bằng đúng nhân vật trong bản lưu. Ba đại lục chưa dựng xong thì tạm ở Băng Thiên. */
function startSavedWorld() {
  if (activeSave) {
    setBuild(activeSave.build);
  }
  const w = activeSave?.world;
  if (w && canResume(w.zone)) {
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
  syncWorldKills();
  activeSave.progress = cloneProgressSave(prog);
  // lần trước ghi hỏng thì lần này ghi lại dù không có gì mới
  if (!force && !worldDirty && pendingPlaySeconds <= 0 && !saveStore.hasWriteError()) {
    return;
  }
  if (pendingPlaySeconds > 0) {
    activeSave.playSeconds += pendingPlaySeconds;
    pendingPlaySeconds = 0;
  }
  worldDirty = false;
  worldSaveClock = 0;
  activeSave.updatedAt = Date.now();
  saveStore.writeSlot(activeSlot, activeSave);
  syncWriteWarning();
}

function flushPendingSaves() {
  persistActiveSave(false);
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
  deskFlush();
}

/** Đạo hiệu của các ô khác trên máy này, để không đặt trùng */
function takenNames(except: SlotId): string[] {
  return (saveStore?.readAllSlots() ?? []).flatMap((s) =>
    s.status === 'ok' && s.slot !== except && s.save.name ? [s.save.name] : [],
  );
}

/** Rời nhân vật đang chơi: lưu nốt, tắt mọi bảng, dừng game */
function leaveCharacter() {
  recordBattleResultIfNeeded();
  flushPendingSaves();
  closeBigMap();
  closeSignpost();
  resetSmith();
  activeSlot = null;
  activeSave = null;
  if (khoThat) {
    saveStore = khoThat;
    khoThat = null;
    roiThu?.();
  }
  setProgress(defaultProgress());
  makingSlot = null;
  setHeroName('');
  openStage();
  setRunning(false);
  deskPlaying(null);
  deskFlush();
}

function openSavesPicker() {
  leaveCharacter();
  // đang chơi thử mà đăng nhập ở tab khác thì tới lúc này mới chuyển sang ô của tài khoản
  syncDesk();
  showSavesScreen();
}

/** Kho lưu đi theo tài khoản đang đăng nhập (O02). Không gọi giữa lúc đang chơi. */
function syncDesk() {
  const st = authPort?.state();
  if (st?.status === 'in') {
    void enterAccount(st.account, authPort?.characters);
  } else {
    exitAccount();
  }
}

function playSlot(slot: SlotId, save: SaveFile) {
  if (!saveStore) {
    return;
  }
  makingSlot = null;
  activeSlot = slot;
  activeSave = cloneSave(save);
  setProgress(save.progress);
  recordedGame = null;
  pendingPlaySeconds = 0;
  saveStore.setActiveSlot(slot);
  setHeroName(save.name);
  resetSmith();
  deskPlaying(khoThat ? null : slot);
  startSavedWorld();
}

/** Trả về câu báo lỗi để hiện dưới ô đạo hiệu, null là xong */
async function createCharacter(name: string): Promise<string | null> {
  if (!saveStore || makingSlot === null) {
    return null;
  }
  const slot = makingSlot;
  const save = createNewSave(Date.now(), build, name);
  const bad = await createHere(slot, name, save);
  if (bad) {
    return bad;
  }
  // trong lúc chờ mà đã rời màn tạo thì để nhân vật nằm ở màn chọn
  if (makingSlot === slot) {
    playSlot(slot, save);
  }
  return null;
}

/** Ô của tài khoản: hỏi mạng xem máy khác có chơi thêm không rồi mới vào */
async function openSlot(slot: SlotId, save: SaveFile, created: boolean) {
  if (created || !onAccount()) {
    enterSlot(slot, save, created);
    return;
  }
  lockSaves(true);
  const ready = await freshSlot(slot).finally(() => lockSaves(false));
  if (!ready || ($('#saves') as HTMLElement).hidden) {
    return;
  }
  const now = saveStore?.readSlot(slot);
  if (now?.status === 'ok') {
    enterSlot(slot, now.save, false);
    return;
  }
  showSavesScreen(now?.status === 'empty' ? { text: 'Nhân vật này đã bị xóa ở máy khác.', kind: 'info' } : undefined);
}

/** Ô trống thì tạo nhân vật; ô đã có thì vào thẳng game. Nhân vật cũ chưa có tên phải đặt tên trước. */
function enterSlot(slot: SlotId, save: SaveFile, created: boolean) {
  leaveCharacter();
  clearNews();
  if (created) {
    makingSlot = slot;
    setBuild(createDefaultBuild());
    hideSavesScreen();
    syncWriteWarning();
    openMaking();
    return;
  }
  if (save.name) {
    playSlot(slot, save);
    return;
  }
  const land = REGIONS[save.build.reg];
  openNameDialog(
    'Nhân vật này được tạo từ trước khi có đạo hiệu. Đặt một lần, sau này không đổi được.' +
      (land.mo ? '' : ` ${land.dl} chưa mở nên nhân vật tạm ở ${REGIONS.tuyet.dl}.`),
    (raw) => checkName(raw, takenNames(slot)),
    (name) => {
      const named = { ...cloneSave(save), name, updatedAt: Date.now() };
      saveStore?.writeSlot(slot, named);
      playSlot(slot, named);
    },
    () => showSavesScreen(),
  );
}

function onFrame(dt: number) {
  dt = Math.min(0.05, dt / 1000);
  if (!game) {
    return;
  }
  setNow(Date.now());
  // máy chạy dưới 50 khung mỗi giây mà người chơi chưa tự chọn thì chuyển hiệu ứng sang Gọn (T23)
  giamTai(running ? meterFrame(dt) : 0);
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
        const moved = syncWorldPosition();
        const killed = syncWorldKills();
        if (moved || killed || worldDirty) {
          persistActiveSave(false);
        }
      }
    }
  }
  tickKhu(dt);
  drawFrame();
  drawUi();
}

function isPlayingOrMaking(): boolean {
  const make = $('#make') as HTMLElement | null;
  const gameEl = $('#game') as HTMLElement | null;
  return (!!make && !make.hidden) || (!!gameEl && !gameEl.hidden);
}

function syncAuthScreen(state: AuthState) {
  syncKenh(state, authPort);
  if (!booted) {
    // hình đang tải: màn mở đầu không cần hình nên hiện luôn, các màn khác chờ boot()
    if (state.status === 'guest' || state.status === 'error') {
      if (!choseGuest && !loadFailed) {
        showLoginScreen(state);
      }
    } else {
      hideLoginScreen();
    }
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
      syncDesk();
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
    leaveCharacter();
  }
  exitAccount();
  showLoginScreen(state);
}

/** Chơi bằng nhân vật thử (T61): ghi vào kho riêng, kho thật chờ tới lúc rời ra */
function playTest(store: SaveStore, save: SaveFile) {
  leaveCharacter();
  clearNews();
  khoThat = saveStore;
  saveStore = store;
  playSlot(1, save);
}

function boot() {
  booted = true;
  void ganThu(getSafeLocalStorage(), playTest).then((f) => (roiThu = f));
  document.body.classList.add('ready');
  if (choseGuest) {
    // đã bấm chơi thử từ lúc hình còn đang tải
    enterAsGuest();
    return;
  }
  const state: AuthState = authPort ? authPort.state() : { status: 'off' };
  if ((state.status === 'guest' || state.status === 'error') && !$('#login').hidden) {
    // màn mở đầu đang hiện rồi, vẽ lại thì mất cú bấm đang dở
    return;
  }
  syncAuthScreen(state);
}

/** Chơi thử: vào thẳng màn chọn ô lưu trên máy. Hình chưa tải xong thì boot() làm nốt. */
function enterAsGuest() {
  choseGuest = true;
  hideLoginScreen();
  if (booted) {
    showSavesScreen(initialNotice);
    initialNotice = undefined;
  }
}

function handleZoneEntered() {
  if (!game || game.mode !== 'world' || !world.zone) {
    return;
  }
  closeSignpost();
  persistActiveSave(true);
  showZone();
}

on('ready', boot);
on('zone', handleZoneEntered);
on('safe', () => persistActiveSave(true));
on('prefetch', prefetchZone);
// tu vi, món, tầng đổi thì lần tự lưu kế tiếp ghi lại; lên kỳ và luyện tầng thì ghi ngay
on('progress', () => {
  worldDirty = true;
});
on('levelup', () => {
  syncWho();
  pushNews(`Đột phá ${realmName(build.path[0], prog.realm, prog.stage)}`, '#ffd36a');
  for (const k of beastJustOpened()) {
    pushNews(`Yêu thân lĩnh ngộ ${SKILLS[k].n}`, '#8ff0c0');
  }
  persistActiveSave(true);
});
on('mach', () => persistActiveSave(true));
on('arts', () => persistActiveSave(true));
on('gear', () => (persistActiveSave(true), game && game.mode != 'menu' && buildPads()));
on('phucLoi', () => persistActiveSave(true));
on('ngoaiTrang', () => persistActiveSave(true));
on('tran', () => persistActiveSave(true));
// nhận việc, trả việc thì ghi ngay; đếm thêm một con thì chờ lần tự lưu kế tiếp
on('quest', () => {
  worldDirty = true;
});
on('questLog', () => persistActiveSave(true));
on('hurt', () => {
  closeBigMap();
  // sách che giữa màn nên bị đánh thì tự đóng để còn thấy mà né (T31)
  closeBook();
});
on('mode', () => {
  flushPendingSaves();
  clearNews();
  recordedGame = null;
  closeBigMap();
  closeSignpost();
  closeBook();
  closeMenuList();
  hideLoginScreen();
  hideSavesScreen();
  enterGame();
  paintMenuIcons();
  invalidateMinimap();
});
on('loadout', buildPads);
on('hinhNet', () => game && game.mode != 'menu' && (buildPads(), paintMenuIcons()));
on('over', () => {
  recordBattleResultIfNeeded();
  showResult();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    recordBattleResultIfNeeded();
    flushPendingSaves();
    deskFlush();
  } else {
    deskOnline();
  }
});

window.addEventListener('online', deskOnline);

window.addEventListener('pagehide', () => {
  recordBattleResultIfNeeded();
  flushPendingSaves();
  deskFlush();
});

window.addEventListener('beforeunload', () => {
  recordBattleResultIfNeeded();
  flushPendingSaves();
});

async function start() {
  moSom();
  taiHinhNet();
  // tải hình ngay từ đầu, trong lúc đó màn mở đầu đã bấm được
  const assets = loadAssets(showLoadPart).then(
    () => true,
    (e) => {
      console.error(e);
      loadFailed = true;
      hideLoginScreen();
      showLoadError();
      return false;
    },
  );
  const base = getSafeLocalStorage();
  saveStore = createSaveStore(base);
  initDesk({
    guest: saveStore,
    base,
    useStore: (store) => {
      khoThat ? (khoThat = store) : (saveStore = store);
      syncWriteWarning();
    },
    playing: () => (khoThat ? null : activeSlot),
    leave: openSavesPicker,
    hold: () => {
      const was = running;
      setRunning(false);
      return () => setRunning(was);
    },
  });
  const mig = saveStore.migrateLegacy();
  if (mig.migrated && mig.slot) {
    initialNotice = { text: `Đã chuyển nhân vật cũ sang ô lưu ${mig.slot}.`, kind: 'info' };
  } else if (!mig.migrated && mig.reason === 'full') {
    initialNotice = { text: 'Cả 3 ô lưu đều đã có dữ liệu. Bản lưu cũ vẫn được giữ nguyên.', kind: 'info' };
  }
  const authSetup = await createAuth();
  authPort = authSetup.port;
  authPort.onChange(syncAuthScreen);
  initLogin({
    onSignIn: () => {
      void authPort?.signIn();
    },
    onGuest: enterAsGuest,
    onRetry: () => {
      void authPort?.retry?.();
    },
    isInApp: authSetup.isInApp,
    getPageUrl: () => window.location.href,
  });
  initTrial({
    names: () => {
      const st = authPort?.state();
      const heroes = saveStore?.readAllSlots() ?? [];
      return [st?.status === 'in' ? st.account.name : '', ...heroes.map((s) => (s.status === 'ok' ? s.save.name : ''))];
    },
    beforeReload: () => {
      recordBattleResultIfNeeded();
      flushPendingSaves();
      return sendBeforeExit();
    },
  });
  syncAuthScreen(authPort.state());
  if (!(await assets)) {
    return;
  }
  initText();
  initHud();
  initMinimap();
  initKnHud();
  initThap();
  initTheNhanh();
  initDongDao();
  initBigMap();
  setMinimapOpenHandler(() => {
    openBigMap();
  });
  initSignpost();
  setCharRecordSource(charRecord);
  initInput();
  initMenu({
    onBack: openSavesPicker,
    checkName: (raw) => checkName(raw, makingSlot === null ? [] : takenNames(makingSlot)),
    onCreate: createCharacter,
  });
  initKiep();
  initSmith({
    onTake: (w) => {
      setBuild({ ...build, wp: [w] });
      game.p.weaponIdx = 0;
      // vũ khí đầu tiên kèm công pháp nhập môn (T29)
      prog.mastery[w] ??= 0;
      grantStarterArt();
      grantStarterGear();
      if (activeSave) {
        activeSave.build = cloneBuild(build);
        persistActiveSave(true);
      }
    },
    onTry: (w) => {
      flushPendingSaves();
      setBuild({ ...build, wp: [w] });
      startMode('train');
    },
    onEndTry: startSavedWorld,
  });
  // lắp vũ khí loại khác vào ô phụ (T34): ghi vào bản lưu, lúc đánh thử thì thôi
  on('build', () => {
    if (activeSave && game?.mode === 'world') {
      activeSave.build = cloneBuild(build);
      persistActiveSave(true);
    }
  });
  initSaves(saveStore, {
    onSelectSlot: (slot, save, created) => void openSlot(slot, save, created),
    onSignOut: async () => {
      choseGuest = false;
      const out = () => void authPort?.signOut();
      lockSaves(true);
      const sent = await sendBeforeExit().finally(() => lockSaves(false));
      if (sent) {
        out();
        return;
      }
      openConfirmDialog(
        'Còn phần chơi chưa lên tài khoản',
        'Đăng xuất bây giờ thì phần đó nằm lại trên máy này. Lần sau đăng nhập đúng tài khoản này ở máy này, game gửi tiếp.',
        'Vẫn đăng xuất',
        'Ở lại',
        out,
      );
    },
    onRemoveAccount: () =>
      void askRemoveAccount(async () => {
        choseGuest = false;
        await authPort?.signOut();
        setLoginMsg('Đã xóa tài khoản và mọi nhân vật trên tài khoản. Nhân vật chơi thử trên máy này vẫn còn.');
      }),
  });
  setScreenHooks({
    onBeforeLeavePlay: () => {
      recordBattleResultIfNeeded();
      flushPendingSaves();
    },
    onPause: flushPendingSaves,
    onEnterWorld: startSavedWorld,
    onSwitchCharacter: openSavesPicker,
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
        chayAn(() => onFrame(dt));
      },
    },
  } as any);
}

if (import.meta.env.DEV || (import.meta.env.VITE_GIA_LAP === '1' && location.search.includes('thu'))) {
  // cửa sổ cho bài test hình ảnh, bản phát hành không có đoạn này
  import('./dev/hook').then((m) => m.expose());
}

watchErrors();
start();
