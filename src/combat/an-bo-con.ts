// Khí ấn Côn Ảnh Hộ Thân của bộ Côn (T111, docs/117): các khúc côn ảnh dựng quanh thân như hàng rào, đỡ đạn hay đòn thì vỡ một khúc; đếm chuỗi nhịp ba không ngắt quá 5 giây.
import type { ElementId, Seal } from '../types';
import { ringFx } from './fx';
import { sealCount, sealsOf } from './seals';
import { playSound } from '../core/audio';
import { boCam } from '../core/bo-binh';
import { addShield } from '../core/damage';
import { floatText } from '../core/effects';
import { on } from '../core/events';
import { dist } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';

interface ConBoState {
  nhip: number;
  lucRa: number;
  vuaNhipBa: boolean;
  soNhipBa: number;
  soVoDoDan: number;
  soVoDoDon: number;
  soGatDan: number;
}

let conGame: unknown = null;
let conSt: ConBoState = {
  nhip: 0,
  lucRa: -9,
  vuaNhipBa: false,
  soNhipBa: 0,
  soVoDoDan: 0,
  soVoDoDon: 0,
  soGatDan: 0,
};

function layCon(): ConBoState {
  if (conGame !== game) {
    conGame = game;
    conSt = {
      nhip: 0,
      lucRa: -9,
      vuaNhipBa: false,
      soNhipBa: 0,
      soVoDoDan: 0,
      soVoDoDon: 0,
      soGatDan: 0,
    };
  }
  return conSt;
}

// Khi bị đánh lúc cầm Côn và còn Côn Ảnh quanh thân: vỡ 1 khúc côn ảnh để đỡ một phần đòn bằng lớp khiên gọn 5%
on('hurt', () => {
  if (!game || boCam() !== 'con') {
    return;
  }
  const l = sealsOf('con');
  if (!l.length) {
    return;
  }
  const st = layCon();
  l[0].t = 0;
  st.soVoDoDon++;
  addShield(game.p.max * 0.05, 3);
  const el = rootAt(0);
  ringFx(game.p.x, game.p.y - 8, 34, ELEMENTS[el].c, 0.26, 0);
  playSound('parry', 1.28, 0.44);
  if (game.mode === 'world') {
    floatText(game.p.x, game.p.y - 44, 'côn ảnh đỡ', '#d8f4ff', 0.95);
  }
});

/** Số liệu theo dõi của bộ Côn cho bài kiểm luật */
export function conThongKe(): Readonly<ConBoState & { conHan: boolean; choNhipBa: boolean }> {
  const s = layCon();
  const conHan = s.lucRa >= 0 && game.t >= s.lucRa && game.t - s.lucRa <= 5;
  return { ...s, conHan, choNhipBa: conHan && s.nhip === 2 };
}

/** Đặt sẵn bộ đếm nhịp của chuỗi chiêu Côn (dùng cho bài kiểm) */
export function datNhipCon(n: number): void {
  const s = layCon();
  s.nhip = Math.max(0, Math.min(2, n));
  s.lucRa = game.t;
  s.vuaNhipBa = false;
}

/**
 * Ghi nhận một chiêu Côn vừa tung ra:
 * Quá 5 giây kể từ chiêu Côn trước thì nhịp đứt về 0.
 * Mỗi chiêu thứ BA liên tiếp (nhip: 1 -> 2 -> 3) mạnh thêm 42 tới 45%, rồi đặt lại về 0 cho chuỗi mới.
 */
export function chuyenNhipCon(bonus = 1.42, anTieu = 0): { he: number; laNhipBa: boolean } {
  const s = layCon();
  const conHan = s.lucRa >= 0 && game.t >= s.lucRa && game.t - s.lucRa <= 5;
  const ke = conHan ? s.nhip + 1 : 1;
  s.lucRa = game.t;
  let laNhipBa = false;
  if (ke >= 3) {
    laNhipBa = true;
    s.nhip = 0;
    s.soNhipBa++;
    if (game.mode === 'world') {
      floatText(game.p.x, game.p.y - 48, 'nhịp ba', '#ffeaa0', 1.1);
    }
  } else {
    s.nhip = ke;
  }
  s.vuaNhipBa = laNhipBa;
  return { he: laNhipBa || anTieu >= 4 ? bonus : 1, laNhipBa };
}

/** Trạng thái sẵn sàng cho thần thông Côn (vừa đánh nhịp ba hoặc đang chờ nhịp ba hoặc đủ ấn) */
export function conDangNhipBa(): boolean {
  const s = layCon();
  const conHan = s.lucRa >= 0 && game.t >= s.lucRa && game.t - s.lucRa <= 5;
  return s.vuaNhipBa || (conHan && s.nhip === 2);
}

/** Kiểm tra đủ ấn Côn Ảnh */
export const conDuAn = (n = 3): boolean => sealCount('con') >= n;

/** Đĩa côn hoa gạt sạch đạn địch trong bán kính r quanh (x, y) mà không làm vỡ Côn Ảnh */
export function gatDanCon(x: number, y: number, r: number, el: ElementId): number {
  const s = layCon();
  const c = ELEMENTS[el].c;
  let n = 0;
  for (let i = game.shots.length - 1; i >= 0; i--) {
    const o = game.shots[i];
    if (!o.foe || dist({ x, y }, o) > r + o.r) {
      continue;
    }
    const bx = o.x;
    const by = o.y;
    game.shots.splice(i, 1);
    n++;
    s.soGatDan++;
    ringFx(bx, by, 18, c, 0.22);
  }
  if (n > 0) {
    playSound('parry', 1.32, 0.42);
  }
  return n;
}

/** Bước khung hình của Côn Ảnh Hộ Thân: giữ hạn chuỗi 5 giây và tự vỡ 1 khúc côn ảnh khi đỡ đạn địch bay sát thân */
export function anConBuoc(dt: number, l: Seal[]): void {
  const s = layCon();
  if (s.lucRa >= 0 && game.t - s.lucRa > 5) {
    s.nhip = 0;
    s.vuaNhipBa = false;
  }
  const p = game.p;
  if (l.length > 0) {
    const el: ElementId = rootAt(0);
    const c = ELEMENTS[el].c;
    let conLai = l.length;
    for (let i = game.shots.length - 1; i >= 0 && conLai > 0; i--) {
      const o = game.shots[i];
      if (!o.foe || dist(p, o) > 34 + o.r) {
        continue;
      }
      const bx = o.x;
      const by = o.y;
      game.shots.splice(i, 1);
      // Vỡ 1 khúc côn ảnh chắn viên đạn địch
      const an = l[l.length - conLai];
      if (an) {
        an.t = 0;
      }
      conLai--;
      s.soVoDoDan++;
      ringFx(bx, by, 24, c, 0.26);
      playSound('parry', 1.35, 0.45);
    }
  }
  for (const o of l) {
    o.a += dt * 2.6;
  }
}
