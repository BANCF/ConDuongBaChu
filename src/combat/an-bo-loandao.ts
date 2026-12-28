// Khí ấn Phong Đao Ảnh của bộ Loan đao (T111, docs/117): lưỡi đao cong mờ quay quanh thân, càng nhiều quay càng nhanh và tự cứa nhẹ con áp sát; theo dõi chạy liên tục từ 0,6 giây.
import type { ElementId, Seal } from '../types';
import { noTrung } from './fx';
import { hitFoe } from '../core/damage';
import { dist } from '../core/math';
import { rootAt } from '../core/rules';
import { game } from '../core/state';

interface LoanDaoBoState {
  chayT: number;
  dungT: number;
  cuX: number;
  cuY: number;
  cuaLuc: number;
  soCuaAn: number;
}

let ldGame: unknown = null;
let ldSt: LoanDaoBoState = { chayT: 0, dungT: 0, cuX: -999, cuY: -999, cuaLuc: -9, soCuaAn: 0 };

function layLd(): LoanDaoBoState {
  if (ldGame !== game) {
    ldGame = game;
    ldSt = { chayT: 0, dungT: 0, cuX: game.p.x, cuY: game.p.y, cuaLuc: -9, soCuaAn: 0 };
  }
  return ldSt;
}

/** Số liệu theo dõi của bộ Loan đao cho bài kiểm luật */
export function loanDaoBoThongKe(): Readonly<LoanDaoBoState & { dangChayDu: boolean }> {
  const s = layLd();
  return { ...s, dangChayDu: dangChayLoanDao() };
}

/** Người chơi có đang chạy liên tục từ 0,6 giây trở lên không (ngược với Nỏ đứng yên) */
export function dangChayLoanDao(): boolean {
  return layLd().chayT >= 0.6;
}

/** Bước khung hình của Phong Đao Ảnh: đo thời gian chạy liên tục, quay nhanh hơn theo số ấn và tự cứa gộp nhịp con áp sát */
export function anLoanDaoBuoc(dt: number, l: Seal[]): void {
  const s = layLd();
  const p = game.p;
  const di = p.moving || Math.hypot(p.x - s.cuX, p.y - s.cuY) > 0.45;
  s.cuX = p.x;
  s.cuY = p.y;
  if (di) {
    s.chayT = Math.min(5, s.chayT + dt);
    s.dungT = 0;
  } else {
    s.dungT += dt;
    if (s.dungT > 0.08) {
      s.chayT = 0;
    }
  }
  const n = l.length;
  const tocQuay = 2.4 + n * 0.9 + (s.chayT >= 0.6 ? 1.4 : 0);
  for (const o of l) {
    o.a += dt * tocQuay;
  }
  // Gộp nhịp cứa mỗi 0,72 giây để không thả số li ti bay kín màn hình
  if (n && game.t - s.cuaLuc >= 0.72) {
    const el: ElementId = rootAt(0);
    const co = 0.035 + 0.01 * n;
    let daCua = false;
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      if (dist(p, e) < 42 + e.r) {
        hitFoe(e, co, el, { sk: 1, noReact: 1 });
        noTrung(e, 10, el, 0.72);
        daCua = true;
      }
    }
    if (daCua) {
      s.cuaLuc = game.t;
      s.soCuaAn++;
    }
  }
}
