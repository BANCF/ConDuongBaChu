// Kết nối đồng hồ giờ chơi với màn chơi: nhắc nghỉ bằng pushNews, đợi qua trận trùm hoặc độ kiếp (T99).
import { secretBossHp } from '../core/bi-canh';
import { game, running } from '../core/state';
import { thapBossHp } from '../core/thap';
import { kiepRunning } from '../core/thien-kiep';
import { pushNews } from '../core/tin';
import { MAU_NHAC_NGHI } from '../data/nghi-tay';
import { createPlayClock, type PlayClock, type PlayStorage } from '../net/gio-choi';
import { isKiepOpen } from './thien-kiep';

let clock: PlayClock | null = null;
let wired = false;
let lastTickMs = 0;

function safeStorage(): PlayStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getClock(): PlayClock {
  if (!clock) {
    clock = createPlayClock(safeStorage());
  }
  return clock;
}

/** Đang thật sự ở trong trận và không tạm dừng */
function isPlayingNow(): boolean {
  return !!game && game.mode !== 'menu' && !game.over && running && document.body.classList.contains('play');
}

/** Đang đánh trùm hoặc đang độ kiếp thì hoãn nhắc cho tới khi xong */
export function isCombatBusy(): boolean {
  if (kiepRunning() || isKiepOpen()) {
    return true;
  }
  if (secretBossHp() !== null || thapBossHp() !== null) {
    return true;
  }
  return !!game?.foes.some((e) => !e.dead && e.hp > 0 && e.k === 'boss');
}

/** Gắn lắng nghe ẩn tab và rời trang để không đếm giờ khi không chơi */
export function initNhacNghi(): void {
  if (wired) {
    return;
  }
  wired = true;
  getClock();
  const sync = () => {
    const nowMs = Date.now();
    lastTickMs = nowMs;
    getClock().tick(nowMs, { visible: !document.hidden, playing: isPlayingNow() });
  };
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    const nowMs = Date.now();
    const c = getClock();
    c.tick(nowMs, { visible: false, playing: false });
    c.flush(nowMs);
  });
}

/** Gọi từ drawUi mỗi khung; tự giới hạn khoảng 1 giây một nhịp */
export function tickNhacNghi(): void {
  const nowMs = Date.now();
  if (nowMs - lastTickMs < 1000) {
    return;
  }
  lastTickMs = nowMs;
  const visible = !document.hidden;
  const playing = isPlayingNow();
  const c = getClock();
  c.tick(nowMs, { visible, playing });
  if (visible && playing) {
    const rem = c.takeReminder(isCombatBusy());
    if (rem) {
      pushNews(rem.message, MAU_NHAC_NGHI);
    }
  }
}

/** Dòng hiển thị tổng giờ chơi trong ngày cho thẻ Khác của Cài đặt */
export function todayPlayLine(): string {
  const nowMs = Date.now();
  const c = getClock();
  c.tick(nowMs, { visible: !document.hidden, playing: isPlayingNow() });
  return c.todayLine(nowMs);
}
