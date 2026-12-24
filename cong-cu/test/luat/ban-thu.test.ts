// O03: báo lỗi không mang theo thông tin riêng, dò bản mới không làm phiền và không tự tải lại.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHECK_EVERY, watchVersion } from '../../../src/net/ban-moi';
import { MAX_ERRORS, clearErrors, noteError, reportText, scrub, watchErrors, type ReportInfo } from '../../../src/net/report';

const info = (over: Partial<ReportInfo> = {}): ReportInfo => ({
  ban: '0.5.0 (abc1234, 24/12/2026)',
  agent: 'Mozilla/5.0 (Linux; Android 14)',
  screen: '844x390, mật độ 3, cảm ứng',
  draw: 'WebGL',
  place: 'Bạch Thạch Thôn (12, 30)',
  hide: [],
  ...over,
});
const NOW = new Date('2026-12-24T15:00:00Z');

beforeEach(() => void clearErrors());

describe('báo lỗi', () => {
  it('ghi số bản, máy, màn hình, chỗ đang đứng và lỗi', () => {
    noteError(new TypeError('x is not a function'), NOW);
    const t = reportText(info(), NOW);
    for (const s of [
      '0.5.0 (abc1234',
      'Android 14',
      '844x390',
      'WebGL',
      'Bạch Thạch Thôn',
      '15:00:00 TypeError: x is not a function',
    ])
      expect(t).toContain(s);
  });

  it('chỉ giữ 20 lỗi gần nhất, lỗi lặp thì đếm chứ không đẩy lỗi khác ra', () => {
    for (let i = 0; i < 30; i++) noteError(`lỗi số ${i}`, NOW);
    let t = reportText(info(), NOW);
    expect(t.match(/lỗi số/g)).toHaveLength(MAX_ERRORS);
    expect(t).not.toContain('lỗi số 9\n');
    expect(t).toContain('lỗi số 29');
    for (let i = 0; i < 500; i++) noteError('lỗi mỗi khung hình', NOW);
    t = reportText(info(), NOW);
    expect(t).toContain('lỗi mỗi khung hình ×500');
    expect(t).toContain('lỗi số 29');
  });

  it('giấu email, mã đăng nhập, khóa, phần sau dấu ? của địa chỉ, đạo hiệu và tên tài khoản', () => {
    const jwt = 'eyJhbGciOiJI.eyJzdWIiOiIx.c2lnbmF0dXJl';
    noteError(`Vân Hạc ai.do+1@gmail.com ${jwt} https://a.supabase.co/auth/v1/callback?code=mat-ma-1#access_token=mat-ma-2`, NOW);
    noteError('access_token=mat-ma-3&x=1 sb_publishable_khoa123 Phạm Thử', NOW);
    const t = reportText(info({ hide: ['Vân Hạc', 'Phạm Thử', ''] }), NOW);
    for (const s of ['Vân Hạc', 'Phạm Thử', 'gmail', jwt, 'mat-ma-1', 'mat-ma-2', 'mat-ma-3', 'khoa123'])
      expect(t).not.toContain(s);
    expect(t).toContain('https://a.supabase.co/auth/v1/callback');
  });

  it('tên ngắn không làm hỏng dòng tên máy, chữ thường không bị đụng', () => {
    expect(reportText(info({ hide: ['An'] }), NOW)).toContain('Android 14');
    expect(scrub('Không tải được nen/bt_thon.webp, mã 404')).toBe('Không tải được nen/bt_thon.webp, mã 404');
  });

  it('nghe lỗi của trang mà Console vẫn hiện như cũ', () => {
    const target = new EventTarget();
    const seen = vi.fn();
    const old = console.error;
    console.error = seen;
    try {
      watchErrors(target as unknown as Window);
      target.dispatchEvent(Object.assign(new Event('error'), { error: new Error('hỏng vẽ') }));
      target.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: { message: 'hỏng nạp' } }));
      console.error('hỏng in', new Error('kèm'));
      expect(seen).toHaveBeenCalledTimes(1);
    } finally {
      console.error = old;
    }
    const t = reportText(info(), NOW);
    for (const s of ['hỏng vẽ', 'hỏng nạp', 'hỏng in', 'kèm']) expect(t).toContain(s);
  });
});

describe('dò bản mới', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('cùng số bản, không đọc được, hay trống thì im lặng', async () => {
    const onNew = vi.fn();
    for (const read of [async () => 'A', async () => '', () => Promise.reject(new Error('mất mạng'))]) {
      const w = watchVersion(onNew, read, 'A');
      await w.check();
      w.stop();
    }
    expect(onNew).not.toHaveBeenCalled();
  });

  it('có bản mới thì báo đúng một lần, thôi không dò nữa', async () => {
    const onNew = vi.fn();
    const read = vi.fn(async () => 'B');
    const w = watchVersion(onNew, read, 'A');
    await Promise.all([w.check(), w.check()]);
    await w.check();
    await vi.advanceTimersByTimeAsync(CHECK_EVERY * 3);
    w.stop();
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('chơi lâu thì 10 phút mới dò một lần', async () => {
    const read = vi.fn(async () => 'A');
    const w = watchVersion(vi.fn(), read, 'A');
    await vi.advanceTimersByTimeAsync(CHECK_EVERY - 60_000);
    expect(read).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(CHECK_EVERY * 2);
    w.stop();
    expect(read).toHaveBeenCalledTimes(2);
  });
});
