// Số bản đang chạy và dò bản mới (O03). Có bản mới thì báo, không bao giờ tự tải lại giữa lúc chơi.
declare const __BAN__: string;

/** Ví dụ "0.5.0 (af78ce3, 24/12/2026)" */
export const BAN: string = typeof __BAN__ === 'string' ? __BAN__ : 'thử';

/** Dò mỗi 10 phút, và khi quay lại trang */
export const CHECK_EVERY = 600_000;

export interface VersionWatch {
  check(): Promise<void>;
  stop(): void;
}

/** ban.json nằm cạnh index.html, ghi lúc dựng. Không đọc được thì thôi, lần sau dò tiếp. */
export function watchVersion(
  onNew: () => void,
  read: () => Promise<string>,
  mine = BAN,
  now: () => number = Date.now,
): VersionWatch {
  let last = now();
  let found = false;
  const check = async () => {
    if (found) {
      return;
    }
    last = now();
    try {
      const live = await read();
      if (live && live !== mine && !found) {
        found = true;
        onNew();
      }
    } catch {
      // mất mạng hoặc chạy bản một file
    }
  };
  const timer = setInterval(() => {
    if (now() - last >= CHECK_EVERY) {
      void check();
    }
  }, 60_000);
  return { check, stop: () => clearInterval(timer) };
}

export async function readLiveVersion(): Promise<string> {
  const base = import.meta.env.BASE_URL ?? './';
  const res = await fetch(`${base}ban.json`, { cache: 'no-store' });
  if (!res.ok) {
    return '';
  }
  const j = (await res.json()) as { ban?: unknown };
  return typeof j.ban === 'string' ? j.ban : '';
}
