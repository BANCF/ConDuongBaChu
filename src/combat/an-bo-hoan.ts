// Khí ấn Hoàn Ảnh của bộ Hoàn (T111, docs/117): vòng bay ra đập nảy giữa quái hoặc mép sân rồi quay về; bước vào đường về thì bắt được vòng, thêm ấn và cường hóa chiêu kế.
import type { ElementId, Foe, Seal } from '../types';
import { burstFx, ringFx } from './fx';
import { addSeal } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addFx, floatText } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { world } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { UNIT, gfx, net, toPxX, toPxY } from '../render/view';

interface HoanBoState {
  tiepHoanDen: number;
  soNay: number;
  soBat: number;
  soHut: number;
  soChanDan: number;
}

let hoanGame: unknown = null;
let hoanSt: HoanBoState = { tiepHoanDen: -9, soNay: 0, soBat: 0, soHut: 0, soChanDan: 0 };

function layHoan(): HoanBoState {
  if (hoanGame !== game) {
    hoanGame = game;
    hoanSt = { tiepHoanDen: -9, soNay: 0, soBat: 0, soHut: 0, soChanDan: 0 };
  }
  return hoanSt;
}

/** Số liệu theo dõi của bộ Hoàn cho bài kiểm luật */
export function hoanThongKe(): Readonly<HoanBoState & { dangTiepHoan: boolean }> {
  const s = layHoan();
  return { ...s, dangTiepHoan: s.tiepHoanDen > game.t };
}

/** Ghi nhận người chơi vừa bắt được vòng bay về: mở trạng thái tiếp hoàn 4,5 giây và tặng thêm 1 Hoàn Ảnh */
export function batDuocHoan(el: ElementId): void {
  const s = layHoan();
  s.soBat++;
  s.tiepHoanDen = game.t + 4.5;
  addSeal('hoan', game.p.x, game.p.y);
  ringFx(game.p.x, game.p.y - BODY_Y, 30, ELEMENTS[el].c, 0.28);
  playSound('parry', 1.38, 0.45);
  if (game.mode === 'world') {
    floatText(game.p.x, game.p.y - 46, 'bắt hoàn', '#ffe8a4', 1.05);
  }
}

/** Kiểm tra và tiêu trạng thái tiếp hoàn khi tung chiêu kế của Hoàn */
export function dungTiepHoan(bonus = 1.42, giu = false): number {
  const s = layHoan();
  if (s.tiepHoanDen > game.t) {
    if (!giu) {
      s.tiepHoanDen = -9;
    }
    return bonus;
  }
  return 1;
}

/** Vòng lồng nhau chặn sạch đạn địch trong bán kính r quanh (x, y) */
export function chanDanHoan(x: number, y: number, r: number, el: ElementId): number {
  const s = layHoan();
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
    s.soChanDan++;
    ringFx(bx, by, 20, c, 0.22);
  }
  if (n > 0) {
    playSound('parry', 1.24, 0.45);
  }
  return n;
}

/**
 * Phóng một vòng kim loại bay ra, đập nảy giữa các quái hoặc nảy vào mép sân rồi quay về điểm hẹn gần người chơi.
 * Người chơi đứng/bước vào đúng đường vòng về (trong bán kính 32) thì bắt được vòng; bước lệch ra thì vòng rơi tắt.
 */
export function phongVongNay(
  x0: number,
  y0: number,
  a: number,
  el: ElementId,
  co: number,
  o: {
    soNay?: number;
    toc?: number;
    r?: number;
    tam?: number;
    chanDan?: boolean;
    noReact?: boolean;
    lechVe?: number;
  } = {},
): void {
  const st = layHoan();
  const c = ELEMENTS[el].c;
  const maxNay = o.soNay ?? 2;
  const toc = o.toc ?? 320;
  const r = o.r ?? 20;
  const tam = o.tam ?? 165;
  let vx = Math.cos(a) * toc;
  let vy = Math.sin(a) * toc;
  let x = x0;
  let y = y0;
  let dangVe = false;
  let daNay = 0;
  const gocP = { x: game.p.x, y: game.p.y };
  let dichX = gocP.x;
  let dichY = gocP.y;
  let daDung = 0;
  let daBat = false;
  const daTrung = new Set<Foe>();
  const L = 1.95;

  const chuyenVe = () => {
    if (dangVe) {
      return;
    }
    dangVe = true;
    daTrung.clear();
    const goc = angleTo({ x, y }, gocP);
    const lech = o.lechVe ?? 0;
    dichX = gocP.x - Math.sin(goc) * lech;
    dichY = gocP.y + Math.cos(goc) * lech;
    const d = Math.max(12, Math.hypot(dichX - x, dichY - y));
    vx = ((dichX - x) / d) * (toc * 0.92);
    vy = ((dichY - y) / d) * (toc * 0.92);
  };

  addFx({
    l: L,
    up(dt: number) {
      if (daBat) {
        this.t = this.l;
        return;
      }
      x += vx * dt;
      y += vy * dt;
      daDung += dt;
      if (o.chanDan) {
        chanDanHoan(x, y, r + 14, el);
      }
      // Chặn mép sân: nảy ngược vào sân và tính 1 lần nảy
      const bienX = 48;
      const bienY1 = 78;
      const bienY2 = world.h - 44;
      if (!dangVe && (x < bienX || x > world.w - bienX || y < bienY1 || y > bienY2)) {
        x = clamp(x, bienX, world.w - bienX);
        y = clamp(y, bienY1, bienY2);
        daNay++;
        st.soNay++;
        ringFx(x, y, 22, c, 0.22);
        chuyenVe();
      }
      // Va chạm quái trên đường bay
      for (const e of game.foes) {
        if (e.dead || e.born > 0 || daTrung.has(e)) {
          continue;
        }
        if (dist({ x, y }, e) <= r + e.r) {
          daTrung.add(e);
          const dmgCo = dangVe ? co * 0.72 : co;
          hitFoe(e, dmgCo, el, o.noReact ? { noReact: 1, a: Math.atan2(vy, vx) } : { sk: 1, a: Math.atan2(vy, vx) });
          burstFx(e.x, e.y - BODY_Y, 14, el, 0.85);
          if (!dangVe) {
            if (daNay < maxNay) {
              const ke = game.foes
                .filter((f) => !f.dead && f.born <= 0 && !daTrung.has(f) && dist({ x, y }, f) <= tam)
                .sort((u, v) => dist({ x, y }, u) - dist({ x, y }, v))[0];
              daNay++;
              st.soNay++;
              ringFx(x, y, 20, '#ffffff', 0.2);
              if (ke) {
                const dir = angleTo({ x, y }, ke);
                vx = Math.cos(dir) * (toc * 1.06);
                vy = Math.sin(dir) * (toc * 1.06);
              } else {
                chuyenVe();
              }
            } else {
              chuyenVe();
            }
          }
          break;
        }
      }
      if (!dangVe && (daDung >= 0.44 || dist({ x: x0, y: y0 }, { x, y }) >= tam)) {
        chuyenVe();
      }
      if (dangVe) {
        // Người chơi bước vào đúng đường vòng về thì BẮT được vòng!
        if (dist({ x, y }, game.p) <= 32) {
          daBat = true;
          batDuocHoan(el);
          this.t = this.l;
          return;
        }
        // Bay tới cuối điểm hẹn mà không gặp người chơi -> rơi tắt (bắt hụt)
        if (Math.hypot(dichX - x, dichY - y) <= 18 || daDung >= 1.35) {
          st.soHut++;
          ringFx(x, y, 16, '#8a92a4', 0.22, 0);
          this.t = this.l;
        }
      }
    },
    draw() {
      const k = clamp((L - this.t) * 3, 0, 1);
      const rot = this.t * 16;
      const by = y - BODY_Y;
      if (dangVe) {
        // Vẽ đường dẫn mờ về điểm đón để người chơi thấy đường bước vào bắt vòng
        gfx.line(0, c, x, y, dichX, dichY, 1.4, 0.42 * k);
        gfx.ring(0, '#ffffff', dichX, dichY, 14, 10, 1.4, 0.55 * k);
      }
      if (!net.hinh('hoan', toPxX(x), toPxY(by), r * 2.2 * UNIT, rot, { el, alpha: 0.94 * k, quang: 1 })) {
        gfx.ring(1, c, x, by, r, r * 0.82, 2.4, 0.9 * k);
      }
      gfx.ring(1, '#ffffff', x, by, r * 0.84, r * 0.7, 1.1, 0.9 * k);
      for (let i = 0; i < 4; i++) {
        const z = rot + (i * TAU) / 4;
        const gx = Math.cos(z) * r;
        const gy = Math.sin(z) * r * 0.82;
        gfx.line(1, c, x + gx * 0.65, by + gy * 0.65, x + gx, by + gy, 1.5, 0.85 * k);
      }
    },
  });
}

/** Bước khung hình của Hoàn Ảnh: xoay các vòng sáng nhỏ quanh thân người chơi */
export function anHoanBuoc(dt: number, l: Seal[]): void {
  layHoan();
  for (const o of l) {
    o.a += dt * 3.1;
  }
}
