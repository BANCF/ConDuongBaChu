// Chọn cổng đăng nhập lúc khởi động (thật, giả lập, hoặc tắt) và kênh gặp người khác đi theo trạng thái đăng nhập (O02, O07A).
import { createOffAuth, createSupabaseAuth, type AuthPort, type AuthState } from './auth';
import { isInAppBrowser, readNetConfig } from './config';
import { moKenhMay } from './kenh-khu';
import { dungKenh } from './noi-khu';

export async function createAuth(): Promise<{ port: AuthPort; isInApp: () => boolean }> {
  if (import.meta.env.VITE_GIA_LAP === '1') {
    const fake = await import('./fake-auth');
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

let kenhDang = '';

/** Đăng nhập rồi thì gặp người chơi trên mạng; chơi thử thì gặp các cửa sổ khác trên cùng máy (O07A) */
export function syncKenh(state: AuthState, port: AuthPort | null): void {
  const kenh = state.status === 'in' ? port?.kenh : undefined;
  const muon = kenh ? 'mang' : 'may';
  if (muon !== kenhDang) {
    kenhDang = muon;
    dungKenh(kenh ?? moKenhMay);
  }
}
