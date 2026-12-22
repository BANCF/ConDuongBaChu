// Kênh sự kiện để lõi báo cho giao diện. Lõi không được gọi thẳng ui/.
// Sự kiện: ready, mode (vào sân), loadout (đổi vũ khí hoặc yêu hình), over (hết trận).

const listeners: Record<string, (() => void)[]> = {};

export const on = (n: string, f: () => void) => {
  (listeners[n] ??= []).push(f);
};

export const emit = (n: string) => {
  for (const f of listeners[n] || []) {
    f();
  }
};
