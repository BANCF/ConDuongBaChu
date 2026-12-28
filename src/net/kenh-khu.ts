// Đường truyền tin trong một khu (O07A, docs/55) hoặc trong một tổ (O07B, docs/58). Hai bản cùng một khuôn: BroadcastChannel giữa các cửa sổ của cùng một máy (chơi thử),
// và kênh Realtime của Supabase khi đã đăng nhập. Sau này có máy chủ riêng (O06) thì thêm bản thứ ba, phần còn lại giữ nguyên.
import { clamp } from '../core/math';

export interface KenhKhu {
  /** đã nối xong, gửi được chưa */
  thong(): boolean;
  gui(tin: unknown): void;
  dong(): void;
}
/** khu: mã khu, hoặc `to:<mã tổ>` */
export type MoKenh = (khu: string, nhan: (tin: unknown) => void) => KenhKhu;

const TEN = (khu: string) => (khu.includes(':') ? `lkk:${khu}` : `lkk:khu:${khu}`);

/** Bao lâu gửi một lô, theo số người đang nghe: mỗi tin đi tới mọi người nên tổng số tin tăng theo bình phương số người */
export const nhipGui = (nguoi: number): number => clamp((nguoi * nguoi) / 80, 0.16, 1.2) * 1000;

/** Các cửa sổ mở cùng một trang trên máy này */
export const moKenhMay: MoKenh = (khu, nhan) => {
  if (typeof BroadcastChannel == 'undefined') {
    return { thong: () => false, gui: () => {}, dong: () => {} };
  }
  const k = new BroadcastChannel(TEN(khu));
  k.onmessage = (e) => nhan(e.data);
  return {
    thong: () => true,
    gui: (tin) => k.postMessage(tin),
    dong: () => k.close(),
  };
};

/** Phần của thư viện Supabase mà file này dùng */
export interface KenhMang {
  on(type: 'broadcast', filter: { event: string }, f: (msg: { payload?: unknown }) => void): KenhMang;
  subscribe(f: (status: string) => void): KenhMang;
  send(msg: { type: 'broadcast'; event: string; payload: unknown }): Promise<unknown>;
}
export interface MayKenh {
  channel(ten: string, opts: { config: { broadcast: { self: boolean; ack: boolean } } }): KenhMang;
  removeChannel(k: KenhMang): Promise<unknown>;
}

const SU_KIEN = 't';

/** Kênh Realtime của Supabase. layMay: lấy máy khách đã đăng nhập, chờ được. */
export const moKenhMang =
  (layMay: () => Promise<MayKenh>): MoKenh =>
  (khu, nhan) => {
    let may: MayKenh | null = null;
    let kenh: KenhMang | null = null;
    let thong = false;
    let bo = false;
    void layMay()
      .then((m) => {
        if (bo) {
          return;
        }
        may = m;
        kenh = m
          .channel(TEN(khu), { config: { broadcast: { self: false, ack: false } } })
          .on('broadcast', { event: SU_KIEN }, (q) => nhan(q.payload))
          .subscribe((s) => {
            thong = s === 'SUBSCRIBED';
          });
      })
      .catch(() => {
        // không nối được thì chơi một mình như cũ
      });
    return {
      thong: () => thong,
      gui: (tin) => {
        // chưa nối xong mà gửi thì thư viện chuyển sang gọi HTTP từng tin, tốn và chậm: bỏ
        if (thong && kenh) {
          void kenh.send({ type: 'broadcast', event: SU_KIEN, payload: tin }).catch(() => undefined);
        }
      },
      dong: () => {
        bo = true;
        thong = false;
        if (may && kenh) {
          void may.removeChannel(kenh).catch(() => undefined);
        }
      },
    };
  };
