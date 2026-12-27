// T99: kiểm đếm giờ chơi theo ngày, không đếm khi ẩn tab, giữ 7 ngày gần nhất, và nhắc nghỉ mỗi 30 phút.
import { describe, expect, it } from 'vitest';
import { GIU_SO_NGAY, KHOA_GIO_CHOI, NGHI_DU_GIAY, NHAC_NGHI_GIAY } from '../../../src/data/nghi-tay';
import { createPlayClock, dayKey, formatGioChoi, pruneDays, type PlayStorage } from '../../../src/net/gio-choi';

function makeStorage(initial: Record<string, string> = {}): PlayStorage & { data: Record<string, string> } {
  const data: Record<string, string> = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

const MIN = 60_000;
const BASE = new Date(2026, 11, 27, 10, 0, 0).getTime();

describe('định dạng giờ chơi', () => {
  it('hiển thị gọn bằng phút và giờ', () => {
    expect(formatGioChoi(0)).toBe('0 phút');
    expect(formatGioChoi(59)).toBe('0 phút');
    expect(formatGioChoi(60)).toBe('1 phút');
    expect(formatGioChoi(30 * 60)).toBe('30 phút');
    expect(formatGioChoi(60 * 60)).toBe('1 giờ');
    expect(formatGioChoi(80 * 60)).toBe('1 giờ 20 phút');
  });
});

describe('đếm giờ chơi theo ngày', () => {
  it('chỉ đếm lúc đang chơi và tab hiện, tab ẩn thì không đếm', () => {
    const st = makeStorage();
    const c = createPlayClock(st);
    c.tick(BASE, { visible: true, playing: true });
    c.tick(BASE + 10 * MIN, { visible: true, playing: true });
    expect(c.todaySeconds(BASE + 10 * MIN)).toBe(600);

    // chuyển sang ẩn tab sau 2 phút chơi thêm: tính 2 phút đó rồi dừng
    c.tick(BASE + 12 * MIN, { visible: false, playing: true });
    expect(c.todaySeconds(BASE + 12 * MIN)).toBe(720);

    // ẩn tab suốt 40 phút không được cộng thêm
    c.tick(BASE + 52 * MIN, { visible: false, playing: true });
    c.tick(BASE + 52 * MIN, { visible: true, playing: true });
    expect(c.todaySeconds(BASE + 52 * MIN)).toBe(720);

    // quay lại chơi thêm 68 phút -> tổng 80 phút = 1 giờ 20 phút
    c.tick(BASE + 120 * MIN, { visible: true, playing: true });
    expect(c.todaySeconds(BASE + 120 * MIN)).toBe(80 * 60);
    expect(c.todayLine(BASE + 120 * MIN)).toBe('Hôm nay đã chơi: 1 giờ 20 phút');

    const saved = JSON.parse(st.data[KHOA_GIO_CHOI]);
    expect(saved[dayKey(BASE)]).toBe(80 * 60);
  });

  it('tách đúng khi chơi xuyên qua nửa đêm', () => {
    const st = makeStorage();
    const c = createPlayClock(st);
    const t0 = new Date(2026, 11, 26, 23, 50, 0).getTime();
    const t1 = new Date(2026, 11, 27, 0, 10, 0).getTime();
    c.tick(t0, { visible: true, playing: true });
    c.tick(t1, { visible: true, playing: true });
    c.flush(t1);
    const snap = c.snapshot(t1);
    expect(Math.round(snap['2026-12-26'])).toBe(600);
    expect(Math.round(snap['2026-12-27'])).toBe(600);
  });

  it('chỉ giữ 7 ngày gần nhất trong localStorage', () => {
    const old: Record<string, number> = {};
    for (let i = 0; i < 12; i++) {
      const ms = new Date(2026, 11, 27 - i, 12, 0, 0).getTime();
      old[dayKey(ms)] = (i + 1) * 60;
    }
    const pruned = pruneDays(old, BASE);
    expect(Object.keys(pruned)).toHaveLength(GIU_SO_NGAY);
    expect(pruned['2026-12-27']).toBe(60);
    expect(pruned['2026-12-21']).toBe(7 * 60);
    expect(pruned['2026-12-20']).toBeUndefined();

    const st = makeStorage({ [KHOA_GIO_CHOI]: JSON.stringify(old) });
    const c = createPlayClock(st);
    c.tick(BASE, { visible: true, playing: true });
    c.tick(BASE + MIN, { visible: true, playing: true });
    c.flush(BASE + MIN);
    const saved = JSON.parse(st.data[KHOA_GIO_CHOI]);
    expect(Object.keys(saved)).toHaveLength(GIU_SO_NGAY);
    expect(saved['2026-12-20']).toBeUndefined();
    expect(saved['2026-12-27']).toBe(120);
  });

  it('dữ liệu localStorage hỏng không làm lỗi đồng hồ', () => {
    const st = makeStorage({ [KHOA_GIO_CHOI]: '{hỏng json' });
    const c = createPlayClock(st);
    expect(c.todaySeconds(BASE)).toBe(0);
    c.tick(BASE, { visible: true, playing: true });
    c.tick(BASE + 2 * MIN, { visible: true, playing: true });
    expect(c.todaySeconds(BASE + 2 * MIN)).toBe(120);
  });
});

describe('nhắc nghỉ mỗi 30 phút', () => {
  it('nhắc sau 30 phút liên tục, hoãn khi đang đánh trùm hoặc độ kiếp rồi nhắc ngay khi xong', () => {
    const c = createPlayClock(makeStorage());
    c.tick(BASE, { visible: true, playing: true });
    c.tick(BASE + 29 * MIN, { visible: true, playing: true });
    expect(c.takeReminder(false)).toBeNull();

    // chạm 30 phút nhưng đang đánh trùm -> chưa nhắc
    c.tick(BASE + 30 * MIN, { visible: true, playing: true });
    expect(c.takeReminder(true)).toBeNull();

    // 4 phút sau đánh xong trùm -> nhắc ngay
    c.tick(BASE + 34 * MIN, { visible: true, playing: true });
    const first = c.takeReminder(false);
    expect(first).not.toBeNull();
    expect(first!.minutes).toBe(34);
    expect(first!.message).toContain('34 phút');
    expect(c.takeReminder(false)).toBeNull();

    // thêm 29 phút nữa chưa nhắc lại; đủ 30 phút từ lần nhắc trước mới nhắc tiếp
    c.tick(BASE + 63 * MIN, { visible: true, playing: true });
    expect(c.takeReminder(false)).toBeNull();
    c.tick(BASE + 64 * MIN, { visible: true, playing: true });
    const second = c.takeReminder(false);
    expect(second).not.toBeNull();
    expect(second!.count).toBe(2);
    expect(second!.message).toContain('1 giờ 4 phút');
  });

  it('ẩn tab đủ lâu thì tính lại chuỗi 30 phút nhưng vẫn giữ tổng giờ trong ngày', () => {
    const c = createPlayClock(makeStorage());
    c.tick(BASE, { visible: true, playing: true });
    c.tick(BASE + 20 * MIN, { visible: true, playing: true });
    expect(c.streakSeconds()).toBe(20 * 60);

    // nghỉ đúng NGHI_DU_GIAY giây
    c.tick(BASE + 20 * MIN, { visible: false, playing: true });
    const back = BASE + 20 * MIN + NGHI_DU_GIAY * 1000;
    c.tick(back, { visible: true, playing: true });
    expect(c.streakSeconds()).toBe(0);

    // chơi thêm 20 phút nữa: tổng hôm nay 40 phút nhưng chuỗi liên tục mới 20 phút nên chưa nhắc
    c.tick(back + 20 * MIN, { visible: true, playing: true });
    expect(c.todaySeconds(back + 20 * MIN)).toBe(40 * 60);
    expect(c.takeReminder(false)).toBeNull();

    // chơi thêm 10 phút nữa đủ 30 phút liên tục -> nhắc
    c.tick(back + NHAC_NGHI_GIAY * 1000, { visible: true, playing: true });
    expect(c.takeReminder(false)).not.toBeNull();
  });
});
