// T99: kiểm dựng đoạn góp ý nhanh, giới hạn 500 ký tự, che đạo hiệu và email bằng luật của report.ts.
import { describe, expect, it } from 'vitest';
import { detectDevice, feedbackText, GOP_Y_CAU, MAX_GOP_Y_CHU } from '../../../src/net/gop-y';

describe('câu hỏi góp ý nhanh', () => {
  it('có đúng bốn câu chọn nhanh, mỗi câu 3 tới 4 lựa chọn', () => {
    expect(GOP_Y_CAU).toHaveLength(4);
    expect(GOP_Y_CAU.map((q) => q.id)).toEqual(['doKho', 'chieuThuc', 'doMuot', 'choChan']);
    for (const q of GOP_Y_CAU) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.length).toBeLessThanOrEqual(4);
    }
  });
});

describe('nhận diện loại máy', () => {
  it('phân loại gọn điện thoại và máy tính', () => {
    expect(detectDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', true)).toBe(
      'iPhone',
    );
    expect(detectDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile', true)).toBe(
      'Android',
    );
    expect(detectDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0', false)).toBe('Máy tính Windows');
    expect(detectDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15', false)).toBe('Máy tính Mac');
    expect(detectDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari/605.1.15', true)).toBe('iPad');
  });
});

describe('ghép chữ góp ý', () => {
  it('kèm số bản, cảnh giới, vũ khí, loại máy và các lựa chọn đã bấm', () => {
    const out = feedbackText({
      ban: '0.5.0 (abc1234, 27/12/2026)',
      realm: 'Luyện Khí Trung kỳ',
      weapon: 'Kiếm, Thương',
      device: 'Android',
      answers: { doKho: 'Vừa tay', doMuot: 'Mượt' },
      note: 'Đánh trùm khá vui.',
    });
    expect(out).toContain('Bản: 0.5.0 (abc1234, 27/12/2026)');
    expect(out).toContain('Cảnh giới: Luyện Khí Trung kỳ');
    expect(out).toContain('Vũ khí: Kiếm, Thương');
    expect(out).toContain('Máy: Android');
    expect(out).toContain('Độ khó: Vừa tay');
    expect(out).toContain('Độ mượt: Mượt');
    expect(out).not.toContain('Chiêu thức:');
    expect(out).toContain('Lời nhắn: Đánh trùm khá vui.');
  });

  it('cắt lời nhắn ở 500 ký tự và che đạo hiệu, tên tài khoản, email, mã đăng nhập', () => {
    const longText = 'A'.repeat(MAX_GOP_Y_CHU + 120);
    const trimmed = feedbackText({
      ban: '0.5.0',
      realm: 'Chưa vào trận',
      weapon: 'Chưa chọn',
      device: 'Máy tính Windows',
      answers: {},
      note: longText,
    });
    const noteLine = trimmed.split('\n').find((l) => l.startsWith('Lời nhắn: '))!;
    expect(noteLine.slice('Lời nhắn: '.length)).toHaveLength(MAX_GOP_Y_CHU);

    const scrubbed = feedbackText({
      ban: '0.5.0',
      realm: 'Luyện Khí Sơ kỳ',
      weapon: 'Kiếm',
      device: 'Android',
      answers: { choChan: 'Chưa thấy chán' },
      note: 'Mình là Vân Hạc (Lâm Phong), gửi về ban.thu@gmail.com với mã eyJhbGciOiJI.eyJzdWIiOiIx.sig và https://a.co/x?token=bi-mat',
      hide: ['Vân Hạc', 'Lâm Phong', 'An'],
    });
    for (const secret of ['Vân Hạc', 'Lâm Phong', 'ban.thu@gmail.com', 'eyJhbGciOiJI', 'bi-mat']) {
      expect(scrubbed).not.toContain(secret);
    }
    expect(scrubbed).toContain('[email]');
    expect(scrubbed).toContain('[tên]');
    // tên ngắn "An" không được làm hỏng dòng tên máy "Android"
    expect(scrubbed).toContain('Máy: Android');
  });
});
