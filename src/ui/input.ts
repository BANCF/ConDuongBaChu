// Nối phím, chuột, cảm ứng vào core/input.
import { wakeAudio } from '../core/audio';
import { $ } from '../core/env';
import { dodgeRoll, drinkPotion, swapWeapon } from '../core/hero-actions';
import { keys, mouse, setHeldPads, setJoystick, setMouse } from '../core/input';
import { game, running, setAutoAim } from '../core/state';
import { world } from '../core/world';
import { resize, stepZoomLevel, toWorld } from '../render/view';
import { closeBigMap, isBigMapOpen, toggleBigMap } from './ban-do';
import { placePads } from './hud';
import { toggleThien } from '../core/thien';
import { initThienButton } from './thien-nut';
import { closeMenuList, initMenuBar, isMenuListOpen, soonNotice } from './menu-bar';
import { closeBag, initBag, isBagOpen, toggleBag } from './hanh-trang';
import { closeArts, initArts, isArtsOpen, toggleArts } from './tu-luyen';
import { closeCharPanel, initCharPanel, isCharPanelOpen, toggleCharPanel } from './nhan-vat';
import { togglePause } from './screens';
import { isSmithOpen, talkAction, tapSmith } from './tho-ren';
import { closeSignpost, findSignpostAt, isSignpostOpen, openSignpost } from './signpost';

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
};

export function initInput() {
  addEventListener('keydown', (e) => {
    if (!game || game.mode == 'menu') {
      return;
    }
    if (isSmithOpen()) {
      return;
    }
    if (e.code == 'Escape') {
      if (isBigMapOpen()) {
        closeBigMap();
        return;
      }
      if (isSignpostOpen()) {
        closeSignpost();
        return;
      }
      if (isBagOpen()) {
        closeBag();
        return;
      }
      if (isArtsOpen()) {
        closeArts();
        return;
      }
      if (isCharPanelOpen()) {
        closeCharPanel();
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
      if (e.code == 'KeyE' && !e.repeat && talkAction()) {
        e.preventDefault();
        return;
      }
      if (e.code == 'KeyC') {
        if (!e.repeat) {
          e.preventDefault();
          toggleCharPanel();
        }
        return;
      }
      if (e.code == 'KeyV') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleThien();
        }
        return;
      }
      if (e.code == 'KeyB') {
        if (!e.repeat) {
          e.preventDefault();
          toggleBag();
        }
        return;
      }
      if (e.code == 'KeyP') {
        if (!e.repeat) {
          e.preventDefault();
          toggleArts();
        }
        return;
      }
      if (e.code == 'KeyT') {
        if (!e.repeat) {
          soonNotice('bQuest');
        }
        return;
      }
      if (e.code == 'KeyM') {
        if (!e.repeat && game.mode === 'world') {
          e.preventDefault();
          toggleBigMap();
        }
        return;
      }
      if (e.code == 'Minus' || e.code == 'NumpadSubtract') {
        if (!e.repeat && !isBigMapOpen()) {
          e.preventDefault();
          stepZoomLevel(1);
        }
        return;
      }
      if (e.code == 'Equal' || e.code == 'NumpadAdd') {
        if (!e.repeat && !isBigMapOpen()) {
          e.preventDefault();
          stepZoomLevel(-1);
        }
        return;
      }
    }
    if (/^(Arrow|Space)/.test(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) {
      return;
    }
    keys[e.code] = 1;
    if (e.code == 'Space') {
      dodgeRoll();
    }
    if (e.code == 'KeyJ') {
      game.p.buf = 0.15;
    }
    if (e.code == 'KeyQ') {
      swapWeapon();
    }
    if (e.code == 'KeyH') {
      drinkPotion();
    }
  });
  addEventListener('keyup', (e) => {
    delete keys[e.code];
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
  initCharPanel();
  initBag();
  initArts();
  initThienButton();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && running && !game.over) {
      togglePause();
    }
  });
}
