// Đo máy để tự giảm tải (T103, docs/110): không hạ oan lúc còn nạp hình, hai lượt liền chậm mới hạ, hạ tối đa hai lần.
import { beforeEach, describe, expect, it } from 'vitest';
import { doLai, meterFrame } from '../../../src/combat/vfx';
import { game } from '../../../src/core/state';
import { open } from '../san';

/** Chạy bấy nhiêu giây ở một nhịp khung, trả về các lần báo chậm */
function chay(khungMoiGiay: number, giay: number): number[] {
  const bao: number[] = [];
  for (let i = 0; i < khungMoiGiay * giay; i++) {
    const n = meterFrame(1 / khungMoiGiay);
    if (n) bao.push(n);
  }
  return bao;
}

beforeEach(() => {
  open({}, 'world');
  game.travel = undefined;
  doLai();
});

describe('đo máy', () => {
  it('năm giây đầu giật vì nạp hình thì không tính; sau đó mượt thì giữ Đầy đủ mãi', () => {
    expect(chay(20, 5)).toEqual([]);
    expect(chay(60, 14)).toEqual([]);
    expect(chay(20, 60)).toEqual([]);
  });

  it('một lượt chậm lẻ loi, như lúc trận đông, thì chưa hạ', () => {
    chay(60, 5);
    expect(chay(30, 6.1)).toEqual([]);
    expect(chay(60, 20)).toEqual([]);
  });

  it('chậm đều thì hạ lần một sau chừng 17 giây, vẫn chậm thì hạ lần hai, rồi thôi', () => {
    expect(chay(30, 16)).toEqual([]);
    expect(chay(30, 2)).toEqual([1]);
    expect(chay(30, 13)).toEqual([2]);
    expect(chay(30, 60)).toEqual([]);
  });

  it('máy 45 khung mỗi giây không bị tắt hiệu ứng: lớp nét cao tự bớt độ phân giải là đủ', () => {
    expect(chay(45, 60)).toEqual([]);
  });

  it('đang qua cổng thì đo lại từ đầu', () => {
    chay(30, 10);
    game.travel = { loading: true } as never;
    chay(5, 3);
    game.travel = undefined;
    expect(chay(30, 16)).toEqual([]);
    expect(chay(30, 2)).toEqual([1]);
  });
});
