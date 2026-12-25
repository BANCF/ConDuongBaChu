// Kênh sự kiện để lõi báo cho giao diện. Lõi không được gọi thẳng ui/.
// Sự kiện: ready, mode (vào sân), loadout (đổi vũ khí hoặc yêu hình), over (hết trận).

const listeners: Record<string, (() => void)[]> = {};

export const on = (n: string, f: () => void) => {
  (listeners[n] ??= []).push(f);
};

let im = 0;

/** Chạy f mà không báo gì cho giao diện: dùng khi dựng lại động tác của người chơi khác (O07A) */
export function lang<T>(f: () => T): T {
  im++;
  try {
    return f();
  } finally {
    im--;
  }
}

export const emit = (n: string) => {
  if (im) {
    return;
  }
  for (const f of listeners[n] || []) {
    f();
  }
};
