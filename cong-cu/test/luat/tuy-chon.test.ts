// Luật T04: đổi phím, dọn tùy chọn đọc từ trình duyệt.
import { afterEach, describe, expect, it } from 'vitest';
import { shakeScreen } from '../../../src/core/effects';
import { datChuyenDong, mayTatDong, reducedMotion } from '../../../src/core/env';
import { game } from '../../../src/core/state';
import {
  ACTIONS,
  actionOf,
  bindKey,
  canBind,
  inChuPhim,
  keyLabel,
  keyOf,
  loadOptions,
  opts,
  resetKeys,
} from '../../../src/core/tuy-chon';
import { open } from '../san';

describe('tùy chọn của người chơi (T04)', () => {
  afterEach(() => loadOptions(null));

  it('chưa đổi gì thì phím nào làm việc nấy, phím lạ đi qua nguyên vẹn', () => {
    for (const [id] of ACTIONS) expect(actionOf(id)).toBe(id);
    expect(actionOf('Escape')).toBe('Escape');
    expect(actionOf('ArrowLeft')).toBe('ArrowLeft');
  });

  it('mức chuyển động (T59): mặc định theo máy, nhớ mức đã chọn, mã lạ về mặc định; chọn thì không theo máy nữa', () => {
    expect(opts.dong).toBe('tu');
    loadOptions({ dong: 'du' });
    expect(opts.dong).toBe('du');
    loadOptions({ dong: 'bay' });
    expect(opts.dong).toBe('tu');
    datChuyenDong('giam');
    expect(reducedMotion).toBe(true);
    datChuyenDong('du');
    expect(reducedMotion).toBe(false);
    datChuyenDong('tu');
    expect(reducedMotion).toBe(mayTatDong());
  });

  it('gán phím mới thì phím cũ thành phím trống', () => {
    expect(bindKey('KeyE', 'KeyF')).toBe(true);
    expect(actionOf('KeyF')).toBe('KeyE');
    expect(actionOf('KeyE')).toBe('');
    expect(keyLabel('KeyE')).toBe('F');
  });

  it('trùng phím thì hai việc đổi cho nhau, không việc nào mất phím', () => {
    bindKey('KeyJ', 'KeyK');
    expect([keyOf('KeyJ'), keyOf('KeyK')]).toEqual(['KeyK', 'KeyJ']);
    bindKey('KeyJ', 'Space');
    bindKey('KeyH', 'KeyJ');
    const used = ACTIONS.map(([id]) => keyOf(id));
    expect(new Set(used).size).toBe(used.length);
    for (const [id] of ACTIONS) expect(actionOf(keyOf(id))).toBe(id);
    resetKeys();
    expect(opts.phim).toEqual({});
  });

  it('không cho gán Esc, mũi tên, phím chức năng', () => {
    for (const k of ['Escape', 'ArrowUp', 'F5', 'Tab', 'Enter', 'ControlLeft']) {
      expect(canBind(k), k).toBe(false);
      expect(bindKey('KeyE', k)).toBe(false);
    }
  });

  it('chữ phím trên ô chiêu: để Tự chọn thì chỉ Luyện Khí sơ kỳ thấy, bật hay ẩn thì theo ý người chơi (T76)', () => {
    expect(inChuPhim(1, 1)).toBe(true);
    expect([inChuPhim(1, 2), inChuPhim(2, 1), inChuPhim(5, 4)]).toEqual([false, false, false]);
    loadOptions({ chuPhim: 'hien' });
    expect(inChuPhim(5, 4)).toBe(true);
    loadOptions({ chuPhim: 'an' });
    expect(inChuPhim(1, 1)).toBe(false);
    loadOptions({ chuPhim: 'gì đó' });
    expect(opts.chuPhim).toBe('tu');
  });

  it('phím người chơi đã gán trúng phím của việc thêm sau thì giữ phím của họ, việc mới lấy phím trống (T59)', () => {
    loadOptions({ phim: { KeyB: 'KeyX', KeyE: 'KeyF' } });
    expect(opts.phim).toEqual({ KeyB: 'KeyX', KeyE: 'KeyF', KeyX: 'KeyB' });
    expect([actionOf('KeyX'), actionOf('KeyB')]).toEqual(['KeyB', 'KeyX']);
  });

  it('dữ liệu hỏng hay trùng phím thì về mặc định', () => {
    loadOptions({ am: 7, rung: 'x', khi: 'la', nut: 0.1, phim: { KeyE: 'KeyJ', la: 'KeyF' } });
    expect([opts.am, opts.rung, opts.khi, opts.nut]).toEqual([1, 1, 'gon', 0.88]);
    expect(opts.phim).toEqual({});
    loadOptions('hỏng');
    expect(opts.am).toBe(1);
  });

  it('chọn không rung thì màn hình đứng yên', () => {
    open({}, 'train');
    game.shake = 0;
    opts.rung = 0;
    shakeScreen(8);
    expect(game.shake).toBe(0);
    opts.rung = 0.5;
    shakeScreen(8);
    expect(game.shake).toBe(4);
  });
});
