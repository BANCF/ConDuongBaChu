// Đếm giờ chơi thực theo ngày trên máy, tab ẩn không đếm, chỉ giữ 7 ngày gần nhất và nhắc nghỉ mỗi 30 phút (T99).
import { CAU_NHAC_NGHI, GIU_SO_NGAY, KHOA_GIO_CHOI, LUU_MOI_GIAY, NGHI_DU_GIAY, NHAC_NGHI_GIAY } from '../data/nghi-tay';

export interface PlayStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface PlayTickState {
  visible: boolean;
  playing: boolean;
}

export interface RestReminder {
  message: string;
  minutes: number;
  count: number;
}

export interface PlayClock {
  tick(nowMs: number, state: PlayTickState): void;
  takeReminder(busy: boolean): RestReminder | null;
  todaySeconds(nowMs: number): number;
  todayLine(nowMs: number): string;
  streakSeconds(): number;
  flush(nowMs: number): void;
  snapshot(nowMs: number): Record<string, number>;
}

const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Đổi mốc thời gian (ms) sang khóa ngày địa phương dạng YYYY-MM-DD */
export function dayKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Mốc 0 giờ địa phương của ngày kế tiếp */
function nextMidnightMs(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
}

/** Chỉ giữ tối đa 7 ngày gần nhất tính tới ngày của nowMs */
export function pruneDays(days: Record<string, number>, nowMs: number): Record<string, number> {
  const d = new Date(nowMs);
  const cutoff = dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (GIU_SO_NGAY - 1)).getTime());
  const valid = Object.entries(days)
    .filter(([k, v]) => DAY_KEY_RE.test(k) && k >= cutoff && typeof v === 'number' && Number.isFinite(v) && v > 0)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, GIU_SO_NGAY);
  const out: Record<string, number> = {};
  for (const [k, v] of valid.reverse()) {
    out[k] = v;
  }
  return out;
}

/** Đọc giờ chơi đã lưu; dữ liệu hỏng hoặc không đọc được thì trả về rỗng */
function readStoredDays(storage: PlayStorage | null | undefined): Record<string, number> {
  if (!storage) {
    return {};
  }
  try {
    const raw = storage.getItem(KHOA_GIO_CHOI);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (DAY_KEY_RE.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

/** Đổi số giây sang câu ngắn: "0 phút", "25 phút", "1 giờ", "1 giờ 20 phút" */
export function formatGioChoi(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  if (mins === 0) {
    return '0 phút';
  }
  if (mins < 60) {
    return `${mins} phút`;
  }
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours} giờ ${rem} phút` : `${hours} giờ`;
}

/** Câu nhắc nghỉ mắt theo số giây chơi liên tục */
export function formatNhacNghi(streakSec: number, index: number): string {
  const tpl = CAU_NHAC_NGHI[Math.abs(index) % CAU_NHAC_NGHI.length];
  return tpl.replace('{gio}', formatGioChoi(Math.max(NHAC_NGHI_GIAY, streakSec)));
}

/** Tạo đồng hồ đếm giờ chơi nhận mốc thời gian từ ngoài vào để dễ kiểm thử */
export function createPlayClock(storage?: PlayStorage | null): PlayClock {
  let days = readStoredDays(storage);
  let lastMs: number | null = null;
  let pausedAtMs: number | null = null;
  let streakSec = 0;
  let nextRemindSec = NHAC_NGHI_GIAY;
  let remindCount = 0;
  let dirtySec = 0;

  function addRange(fromMs: number, toMs: number) {
    let cur = fromMs;
    while (cur < toMs) {
      const end = Math.min(toMs, nextMidnightMs(cur));
      const sec = (end - cur) / 1000;
      if (sec > 0) {
        const key = dayKey(cur);
        days[key] = (days[key] ?? 0) + sec;
      }
      cur = end;
    }
  }

  function flush(nowMs: number) {
    days = pruneDays(days, nowMs);
    dirtySec = 0;
    if (!storage) {
      return;
    }
    const rounded: Record<string, number> = {};
    for (const [k, v] of Object.entries(days)) {
      const s = Math.round(v);
      if (s > 0) {
        rounded[k] = s;
      }
    }
    try {
      storage.setItem(KHOA_GIO_CHOI, JSON.stringify(rounded));
    } catch {
      // bộ nhớ trình duyệt đầy hoặc bị chặn thì vẫn đếm trong phiên
    }
  }

  function tick(nowMs: number, state: PlayTickState) {
    const active = state.visible && state.playing;
    if (!active) {
      if (lastMs !== null) {
        if (nowMs > lastMs) {
          const deltaSec = (nowMs - lastMs) / 1000;
          addRange(lastMs, nowMs);
          streakSec += deltaSec;
        }
        lastMs = null;
        pausedAtMs = nowMs;
        flush(nowMs);
      } else if (pausedAtMs === null) {
        pausedAtMs = nowMs;
      }
      return;
    }

    if (lastMs === null) {
      if (pausedAtMs !== null && nowMs - pausedAtMs >= NGHI_DU_GIAY * 1000) {
        streakSec = 0;
        nextRemindSec = NHAC_NGHI_GIAY;
      }
      pausedAtMs = null;
      lastMs = nowMs;
      days = pruneDays(days, nowMs);
      return;
    }

    if (nowMs > lastMs) {
      const deltaSec = (nowMs - lastMs) / 1000;
      addRange(lastMs, nowMs);
      streakSec += deltaSec;
      dirtySec += deltaSec;
      lastMs = nowMs;
      if (dirtySec >= LUU_MOI_GIAY) {
        flush(nowMs);
      }
    } else {
      lastMs = nowMs;
    }
  }

  function takeReminder(busy: boolean): RestReminder | null {
    if (streakSec < nextRemindSec || busy) {
      return null;
    }
    const message = formatNhacNghi(streakSec, remindCount);
    const minutes = Math.floor(streakSec / 60);
    remindCount += 1;
    nextRemindSec = streakSec + NHAC_NGHI_GIAY;
    return { message, minutes, count: remindCount };
  }

  function todaySeconds(nowMs: number): number {
    return Math.floor(days[dayKey(nowMs)] ?? 0);
  }

  function todayLine(nowMs: number): string {
    return `Hôm nay đã chơi: ${formatGioChoi(todaySeconds(nowMs))}`;
  }

  return {
    tick,
    takeReminder,
    todaySeconds,
    todayLine,
    streakSeconds: () => streakSec,
    flush,
    snapshot: (nowMs: number) => ({ ...pruneDays(days, nowMs) }),
  };
}
