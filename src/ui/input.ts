// Nối phím, chuột, cảm ứng vào core/input.
import { wakeAudio } from '../core/audio';
import { $ } from '../core/env';
import { dodgeRoll, drinkPotion, swapWeapon } from '../core/hero-actions';
import { isBangHoiSinh } from '../core/hoi-sinh';
import { keys, mouse, setHeldPads, setJoystick, setMouse } from '../core/input';
import { game, running, setAutoAim } from '../core/state';
import { actionOf } from '../core/tuy-chon';
import { initOptions } from './tuy-chon-nho';
import { world } from '../core/world';
import { resize, stepZoomLevel, toWorld } from '../render/view';
import { closeBigMap, isBigMapOpen, toggleBigMap } from './ban-do';
import { placePads } from './hud';
import { toggleThien } from '../core/thien';
import { batCuoi } from '../core/thu-cuoi';
import { initThienButton } from './thien-nut';
import { initThuButton } from './thu-nut';
import { initGuide } from './chi-dan-hud';
import { initTalk, isTalkOpen, talkKey } from './hop-thoai';
import { initNhan } from './nhan-nut';
import { closeMenuList, initMenuBar, isMenuListOpen } from './menu-bar';
import { closeTheDao, isTheDaoOpen, noiKey, tapDongDao, toggleNoi } from './dong-dao';
import { closeBook, initBook, isBookOpen, toggleBook, type PageId } from './sach';
import { togglePause } from './screens';
import { isKiepOpen } from './thien-kiep';
import { isSmithOpen, talkAction, tapSmith } from './tho-ren';
import { initWalkButton, toggleWalk } from './tu-di-nut';
import { initTrack } from './viec-hud';
import { closeSignpost, findSignpostAt, isSignpostOpen, openSignpost } from './signpost';

/** Phím mở thẳng từng trang của cuốn sách (T31) */
const BOOK_KEYS: Record<string, PageId> = {
  KeyC: 'nv',
  KeyB: 'tui',
  KeyL: 'vk',
  KeyP: 'cp',
  KeyT: 'viec',
  KeyU: 'giam',
  KeyO: 'gh',
  KeyN: 'pl',
  KeyY: 'nt',
  KeyI: 'thu',
};

const TAP_MS = 250;
const TAP_PX = 10;
export const WHEEL_ZOOM_COOLDOWN_MS = 200;

/** Giới hạn tốc độ đổi khung hình bằng lăn chuột / bàn di: mỗi 200 ms chỉ cho đổi tối đa một mức. */
export function createWheelZoomLimiter(cooldownMs = WHEEL_ZOOM_COOLDOWN_MS) {
  let lastAt = -Infinity;
  return {
    canStep(nowMs: number): boolean {
      if (nowMs - lastAt < cooldownMs) {
        return false;
      }
      lastAt = nowMs;
      return true;
    },
    touch(nowMs: number): void {
      if (nowMs > lastAt) {
        lastAt = nowMs;
      }
    },
  };
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function handleSignpostTap(clientX: number, clientY: number): boolean {
  if (!game || game.mode !== 'world' || !running || !world.zone) {
    return false;
  }
  const pt = toWorld(clientX, clientY);
  if (tapSmith(pt)) {
    return true;
  }
  if (findSignpostAt(world.zone, pt)) {
    wakeAudio();
    openSignpost(world.zone);
    return true;
  }
  if (isSignpostOpen()) {
    closeSignpost();
  }
  if (tapDongDao(pt)) {
    wakeAudio();
    return true;
  }
  closeTheDao();
  return false;
}

export const setTouch = () => {
  if (document.body.classList.contains('touch')) {
    return;
  }
  document.body.classList.add('touch');
  $('#stick').hidden = false;
  setAutoAim(true);
  placePads();
  window.addEventListener('resize', placePads);
};

/**
 * Chạm vào một chỗ làm bảng mở ra ngay (bản đồ nhỏ, bảng chỉ đường) thì lúc nhấc tay, trình duyệt coi như bấm vào thứ
 * vừa hiện dưới ngón tay: mở bản đồ lớn mà nhân vật tự chạy đi. Cú bấm rơi ngoài chỗ ngón tay đặt xuống thì bỏ.
 */
function chanBamLot() {
  const dat = new Map<number, Node>();
  addEventListener(
    'pointerdown',
    (e) => {
      dat.set(e.pointerId, e.target as Node);
      // kéo cần điều khiển thì không có cú bấm nào theo sau: chỉ nhớ vài chỗ đặt tay gần nhất
      if (dat.size > 8) {
        dat.delete(dat.keys().next().value as number);
      }
    },
    true,
  );
  addEventListener(
    'click',
    (e) => {
      const id = (e as PointerEvent).pointerId;
      const a = dat.get(id);
      const b = e.target as Node;
      dat.delete(id);
      // chỗ đặt tay đã bị vẽ lại thì không so được, cứ cho qua
      if (a && e.detail > 0 && a.isConnected && !a.contains(b) && !b.contains(a)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
}

export function initInput() {
  initOptions();
  addEventListener('keydown', (e) => {
    // phím đổi được (T04): từ đây chỉ nói tới việc, không nói tới phím vật lý
    const code = actionOf(e.code);
    if (!game || game.mode == 'menu') {
      return;
    }
    if (isSmithOpen() || isKiepOpen() || isBangHoiSinh()) {
      return;
    }
    if (running && isTalkOpen()) {
      talkKey(e);
      return;
    }
    if (noiKey(code)) {
      e.preventDefault();
      return;
    }
    if (code == 'Escape') {
      if (isTheDaoOpen()) {
        closeTheDao();
        return;
      }
      if (isBigMapOpen()) {
        closeBigMap();
        return;
      }
      if (isSignpostOpen()) {
        closeSignpost();
        return;
      }
      if (isBookOpen()) {
        closeBook();
        return;
      }
      if (isMenuListOpen()) {
        closeMenuList();
        return;
      }
      togglePause();
      return;
    }
    if (!running || isTypingTarget(e.target)) {
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (code == 'KeyE' && !e.repeat && talkAction()) {
        e.preventDefault();
        return;
      }
      if (BOOK_KEYS[code]) {
        if (!e.repeat) {
          e.preventDefault();
          toggleBook(BOOK_KEYS[code]);
        }
        return;
      }
      if (code == 'KeyR') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleNoi();
        }
        return;
      }
      if (code == 'KeyG') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleWalk();
        }
        return;
      }
      if (code == 'KeyV') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleThien();
        }
        return;
      }
      if (code == 'KeyX') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          batCuoi();
        }
        return;
      }
      if (code == 'KeyM') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleBigMap();
        }
        return;
      }
      if (code == 'Minus' || code == 'NumpadSubtract') {
        if (!e.repeat && !isBigMapOpen()) {
          e.preventDefault();
          stepZoomLevel(1);
        }
        return;
      }
      if (code == 'Equal' || code == 'NumpadAdd') {
        if (!e.repeat && !isBigMapOpen()) {
          e.preventDefault();
          stepZoomLevel(-1);
        }
        return;
      }
    }
    if (/^(Arrow|Space)/.test(code)) {
      e.preventDefault();
    }
    if (e.repeat) {
      return;
    }
    keys[code] = 1;
    if (code == 'Space') {
      dodgeRoll();
    }
    if (code == 'KeyJ') {
      game.p.buf = 0.15;
    }
    if (code == 'KeyQ') {
      swapWeapon();
    }
    if (code == 'KeyH') {
      drinkPotion();
    }
  });
  addEventListener('keyup', (e) => {
    delete keys[actionOf(e.code)];
  });
  addEventListener('blur', () => {
    for (const k in keys) {
      delete keys[k];
    }
    mouse.down = mouse.r = false;
    setHeldPads({});
  });
  {
    const z = $('#hit');
    z.addEventListener('pointermove', (e) => {
      setMouse({
        ...mouse,
        x: e.clientX,
        y: e.clientY,
        on: e.pointerType == 'mouse',
      });
    });
    z.addEventListener('pointerdown', (e) => {
      const isPrimary = e.pointerType == 'touch' || (e.pointerType == 'mouse' && e.button == 0);
      if (isPrimary && handleSignpostTap(e.clientX, e.clientY)) {
        if (e.pointerType == 'touch') {
          e.preventDefault();
        }
        return;
      }
      if (e.pointerType == 'mouse') {
        wakeAudio();
        setMouse({
          x: e.clientX,
          y: e.clientY,
          on: true,
          down: e.button == 0 || mouse.down,
          r: e.button == 2 || mouse.r,
        });
      }
    });
    addEventListener('pointerup', (e) => {
      if (e.pointerType == 'mouse') {
        if (e.button == 0) {
          mouse.down = false;
        }
        if (e.button == 2) {
          mouse.r = false;
        }
      }
    });
    z.addEventListener('contextmenu', (e) => e.preventDefault());
    const wheelLimiter = createWheelZoomLimiter(WHEEL_ZOOM_COOLDOWN_MS);
    z.addEventListener(
      'wheel',
      (e) => {
        if (!game || game.mode == 'menu' || !running || isBigMapOpen() || isSignpostOpen()) {
          return;
        }
        if (Math.abs(e.deltaY) < 1) {
          return;
        }
        e.preventDefault();
        if (!wheelLimiter.canStep(performance.now())) {
          return;
        }
        stepZoomLevel(e.deltaY > 0 ? 1 : -1);
        wheelLimiter.touch(performance.now());
      },
      { passive: false },
    );
  }
  if (matchMedia('(pointer:coarse)').matches) {
    setTouch();
  }
  chanBamLot();
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType == 'touch') {
        setTouch();
      }
    },
    true,
  );
  {
    const z = $('#stick');
    const b = z.children[0];
    const i = z.children[1];
    let id: number | null = null;
    let ox = 0;
    let oy = 0;
    let downAt = 0;
    let maxDist = 0;
    z.addEventListener('pointerdown', (e) => {
      if (id !== null) {
        return;
      }
      e.preventDefault();
      id = e.pointerId;
      const r = z.getBoundingClientRect();
      ox = e.clientX;
      oy = e.clientY;
      downAt = performance.now();
      maxDist = 0;
      b.hidden = i.hidden = false;
      for (const q of [b, i]) {
        q.style.left = ox - r.left + 'px';
        q.style.top = oy - r.top + 'px';
      }
      try {
        z.setPointerCapture(id);
      } catch {}
      setJoystick({
        x: 0,
        y: 0,
      });
      wakeAudio();
    });
    z.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) {
        return;
      }
      const dx = e.clientX - ox;
      const dy = e.clientY - oy;
      maxDist = Math.max(maxDist, Math.hypot(dx, dy));
      let x = dx / 46;
      let y = dy / 46;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      setJoystick({
        x,
        y,
      });
      const r = z.getBoundingClientRect();
      i.style.left = ox - r.left + x * 46 + 'px';
      i.style.top = oy - r.top + y * 46 + 'px';
    });
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      const dist = Math.max(maxDist, Math.hypot(e.clientX - ox, e.clientY - oy));
      const dt = performance.now() - downAt;
      id = null;
      setJoystick(null);
      b.hidden = i.hidden = true;
      if (e.type === 'pointerup' && dt <= TAP_MS && dist < TAP_PX) {
        handleSignpostTap(ox, oy);
      }
    };
    z.addEventListener('pointerup', up);
    z.addEventListener('pointercancel', up);
  }
  initMenuBar();
  initBook();
  initTalk();
  const who = $('#bWho') as HTMLButtonElement;
  who.addEventListener('pointerdown', (e) => e.stopPropagation());
  who.onclick = () => {
    toggleBook('nv');
    who.blur();
  };
  initThienButton();
  initThuButton();
  initWalkButton();
  initTrack();
  initGuide();
  initNhan();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && running && !game.over) {
      togglePause();
    }
  });
}
