// Khí ấn Song Kiếm Ảnh của bộ Song kiếm (T111, docs/117): cặp kiếm sáng tối quanh thân, theo dõi thế Dương hoặc Âm luân phiên trong 4 giây.
import type { Seal } from '../types';
import { sealCount } from './seals';
import { floatText } from '../core/effects';
import { game } from '../core/state';

export type TheSongKiem = 'duong' | 'am';

interface SongKiemBoState {
  theTruoc: TheSongKiem | '';
  lucRa: number;
  soLuanPhien: number;
  dangLuanPhien: boolean;
}

let skGame: unknown = null;
let skSt: SongKiemBoState = { theTruoc: '', lucRa: -9, soLuanPhien: 0, dangLuanPhien: false };

function laySk(): SongKiemBoState {
  if (skGame !== game) {
    skGame = game;
    skSt = { theTruoc: '', lucRa: -9, soLuanPhien: 0, dangLuanPhien: false };
  }
  return skSt;
}

/** Số liệu theo dõi luân phiên Âm Dương của Song kiếm cho bài kiểm luật */
export function songKiemThongKe(): Readonly<SongKiemBoState & { conHan: boolean }> {
  const s = laySk();
  return { ...s, conHan: s.theTruoc !== '' && game.t - s.lucRa <= 4 };
}

/** Đặt sẵn thế vừa ra (dùng cho bài kiểm hoặc khi đồng bộ luân phiên) */
export function ghiTheSongKiem(the: TheSongKiem): void {
  const s = laySk();
  s.theTruoc = the;
  s.lucRa = game.t;
}

/**
 * Chuyển thế khi tung một chiêu Song kiếm:
 * - Thế 'duong' hoặc 'am': nếu vừa ra chiêu KHÁC thế trong 4 giây thì kích hoạt Âm Dương luân chuyển (+42..45%).
 * - Thế 'hop': hai thế nhập một; vừa ra bất kỳ thế nào trong 4 giây hoặc tiêu từ 4 ấn đều mạnh thêm (+45%).
 */
export function chuyenTheSongKiem(the: TheSongKiem | 'hop', bonus = 1.42, anTieu = 0): { he: number; luan: boolean } {
  const s = laySk();
  const conHan = s.theTruoc !== '' && game.t - s.lucRa <= 4;
  let luan = false;
  if (the === 'hop') {
    luan = conHan || anTieu >= 4;
    s.theTruoc = '';
    s.lucRa = -9;
  } else {
    luan = conHan && s.theTruoc !== the;
    s.theTruoc = the;
    s.lucRa = game.t;
  }
  s.dangLuanPhien = luan;
  if (luan) {
    s.soLuanPhien++;
    if (game.mode === 'world') {
      floatText(game.p.x, game.p.y - 48, the === 'hop' ? 'âm dương hợp' : 'luân chuyển', '#fff0a8', 1.05);
    }
  }
  return { he: luan ? bonus : 1, luan };
}

/** Có đang ở trạng thái luân chuyển hoặc sẵn nhiều ấn cho thần thông đọc */
export function songKiemSanSang(): boolean {
  const s = laySk();
  return s.dangLuanPhien || (s.theTruoc !== '' && game.t - s.lucRa <= 4) || sealCount('song_kiem') >= 3;
}

/** Bước khung hình của Song Kiếm Ảnh: xoay mượt các cặp kiếm sáng tối quanh thân */
export function anSongKiemBuoc(dt: number, l: Seal[]): void {
  laySk();
  for (const o of l) {
    o.a += dt * 3.4;
  }
}
