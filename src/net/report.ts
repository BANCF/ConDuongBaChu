// Báo lỗi (O03): giữ 20 lỗi gần nhất trong bộ nhớ, người chơi bấm mới chép ra để tự gửi. Không tự gửi đi đâu.
export const MAX_ERRORS = 20;
const MAX_LINE = 300;

const lines: string[] = [];

/** Bỏ email, mã đăng nhập, phần sau dấu ? của địa chỉ, và những chữ cần giấu (đạo hiệu, tên tài khoản) */
export function scrub(text: string, hide: string[] = []): string {
  let out = text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .replace(/\beyJ[\w-]+(?:\.[\w-]+)*/g, '[mã]')
    .replace(/\bsb_[a-z]+_[\w-]+/g, '[khóa]')
    .replace(/\b(access_token|refresh_token|code|token|apikey)=[^&\s"']+/gi, '$1=[mã]')
    .replace(/(https?:\/\/[^\s?#"')]+)[?#][^\s"')]*/g, '$1');
  for (const h of hide.filter((x) => x.trim().length > 1)) {
    out = out.split(h).join('[tên]');
  }
  return out;
}

const describe = (e: unknown): string => {
  if (e instanceof Error) {
    const at = (e.stack ?? '')
      .split('\n')
      .map((l) => l.trim())
      .find((l) => /^at |@/.test(l) && /:\d+:\d+/.test(l));
    return `${e.name}: ${e.message}${at ? ` (${at.replace(/^at /, '')})` : ''}`;
  }
  return typeof e === 'string' ? e : String((e as { message?: unknown } | null)?.message ?? e);
};

export function noteError(e: unknown, now = new Date()) {
  const line = `${now.toISOString().slice(11, 19)} ${describe(e)}`.replace(/\s+/g, ' ').slice(0, MAX_LINE);
  // lỗi lặp mỗi khung hình thì đếm, không đẩy lỗi khác ra ngoài
  const last = lines.at(-1);
  const body = (l: string) => l.slice(9).replace(/ ×\d+$/, '');
  if (last && body(last) === body(line)) {
    const n = Number(/ ×(\d+)$/.exec(last)?.[1] ?? 1) + 1;
    lines[lines.length - 1] = `${last.replace(/ ×\d+$/, '')} ×${n}`;
    return;
  }
  lines.push(line);
  if (lines.length > MAX_ERRORS) {
    lines.shift();
  }
}

export const clearErrors = () => lines.splice(0);

let lanBao = -9999;
/** Chạy một nhịp của game. Hỏng thì vẫn báo lỗi như thường (mỗi giây một lần) nhưng vòng lặp chạy tiếp, người chơi không bị đứng hình */
export function chayAn(f: () => void): void {
  try {
    f();
  } catch (e) {
    const luc = performance.now();
    if (luc - lanBao > 1000) {
      lanBao = luc;
      setTimeout(() => {
        throw e;
      });
    }
  }
}

export interface ReportInfo {
  ban: string;
  agent: string;
  /** rộng x cao, mật độ điểm ảnh, cảm ứng hay chuột */
  screen: string;
  /** cách vẽ: WebGL hay Canvas */
  draw: string;
  /** đang ở khu nào, chế độ nào */
  place: string;
  /** chữ không được lọt vào báo lỗi */
  hide: string[];
}

export function reportText(i: ReportInfo, now = new Date()): string {
  return [
    `Con Đường Bá Chủ, bản ${i.ban}`,
    `Lúc: ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `Máy: ${i.agent}`,
    `Màn hình: ${i.screen}`,
    `Vẽ bằng: ${i.draw}`,
    `Đang ở: ${i.place}`,
    lines.length ? `Lỗi gần nhất (${lines.length}):` : 'Chưa ghi nhận lỗi nào.',
    // tên ngắn như "An" có thể trùng chữ trong tên máy, nên chỉ giấu ở phần lỗi
    ...lines.map((l) => scrub(l, i.hide)),
  ].join('\n');
}

/** Nghe lỗi của trang. Vẫn để lỗi hiện trong Console như cũ. */
export function watchErrors(target: Window = window) {
  target.addEventListener('error', (e) => noteError((e as ErrorEvent).error ?? (e as ErrorEvent).message));
  target.addEventListener('unhandledrejection', (e) => noteError((e as PromiseRejectionEvent).reason));
  const old = console.error;
  console.error = (...a: unknown[]) => {
    noteError(a.map(describe).join(' '));
    old(...a);
  };
}
