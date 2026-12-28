// Bể xác quái chết 24 ô, hiệu ứng hiện ra theo vùng, khí thế tinh anh/trùm và trạng thái nét cao (T70).
// Chỉ ở lớp vẽ, không dùng bộ ngẫu nhiên của lõi, tái sử dụng bộ nhớ không cấp phát mỗi khung.
import type { ElementId, Foe, Point, SpriteOptions } from '../types';
import { foeSpriteInfo } from '../core/foes';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { world } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { BIEN_DI } from '../data/linh-trieu';
import { KieuDenLua, LoaiHat, net, netRand } from './net';
import { DEPTH_TOP, UNIT, drawSprite, gfx } from './view';
import type { BienDoiQuai, KieuHienRa, QuaiDongState } from './quai-dong';
import { layTrangThaiHienCo, phaMauTrang } from './quai-dong';

export const MAX_XAC_QUAI = 24;
export const XAC_THUONG_DUR = 0.52;
export const XAC_TRUM_DUR = 1.25;

/** Một ô xác quái đang tan trong bể 24 ô tái sử dụng */
export interface XacQuai {
  active: boolean;
  x: number;
  y: number;
  yOff: number;
  frame: string;
  fx: boolean;
  scale: number;
  big: boolean;
  boss: boolean;
  tint: string | undefined;
  el: ElementId;
  r: number;
  t: number;
  dur: number;
  dirX: number;
  dirY: number;
  fallDir: number;
  phase: number;
  boomDone: boolean;
}

const daChet = new WeakSet<Foe>();
const xacPool: XacQuai[] = Array.from({ length: MAX_XAC_QUAI }, () => ({
  active: false,
  x: 0,
  y: 0,
  yOff: 2,
  frame: 'px',
  fx: false,
  scale: 1,
  big: false,
  boss: false,
  tint: undefined,
  el: 'bang',
  r: 12,
  t: 0,
  dur: XAC_THUONG_DUR,
  dirX: 1,
  dirY: 0,
  fallDir: 1,
  phase: 0,
  boomDone: false,
}));

// Mảng theo dõi quái khung trước (chỉ ghi đè phần tử và chỉnh length, không cấp phát mới)
const quaiTruoc: Foe[] = [];
let theoGame: unknown = null;
let theoZone = '';
let theoMode = '';

const XAC_OPT: SpriteOptions = { lit: 1, diem: 1 };

/** Vẽ hiệu ứng hiện ra theo từng loại vùng + bóng đáp đất cho trùm */
export function veHienRaQuai(
  e: Foe,
  st: QuaiDongState,
  born: number,
  isBig: boolean,
  kieu: KieuHienRa,
  regionEl: ElementId,
  reducedMotion: boolean,
): void {
  if (born >= 1) {
    st.bornBurst = false;
    return;
  }
  const netOn = net.bat();
  if (isBig) {
    if (born >= 0.68 && !st.bornBurst) {
      st.bornBurst = true;
      if (netOn && !reducedMotion) {
        net.hat({
          x: e.x,
          y: e.y + 2,
          el: kieu === 'bang' ? 'bang' : kieu === 'nuoc' ? 'thuy' : 'tho',
          loai: kieu === 'bang' ? LoaiHat.MANH_BANG : kieu === 'nuoc' ? LoaiHat.GIOT_NUOC : LoaiHat.BUI_DA,
          soLuong: 20,
          tocDo: 120,
          co: 4.5,
          doi: 0.55,
          bayLen: 65,
        });
      }
    }
    if (netOn) {
      const col = ELEMENTS[regionEl]?.c ?? '#8fd8ff';
      net.tran(e.x, e.y + 2, (e.r + 22) * (0.65 + 0.45 * born), born * 0.7, {
        el: col,
        alpha: 0.52 * (1 - born * 0.4),
        det: 0.68,
      });
      if (born > 0.62) {
        const lk = (born - 0.62) / 0.38;
        net.song(e.x, e.y + 2, (e.r + 36) * (0.5 + 0.8 * lk), lk, { el: col, alpha: 0.8 * (1 - lk) });
        net.khoi(e.x, e.y + 2, (e.r + 24) * (0.7 + 0.5 * lk), lk, { el: '#c8bfb0', alpha: 0.45 * (1 - lk) });
      }
    } else {
      gfx.ring(
        0,
        ELEMENTS[regionEl]?.c ?? '#c8e4f0',
        e.x,
        e.y + 2,
        e.r + 20 * born,
        (e.r + 20 * born) * 0.68,
        2,
        0.55 * (1 - born),
      );
    }
    return;
  }

  if (!st.bornBurst && born > 0.12 && netOn && !reducedMotion) {
    st.bornBurst = true;
    const hatLoai =
      kieu === 'bang'
        ? LoaiHat.MANH_BANG
        : kieu === 'nuoc'
          ? LoaiHat.GIOT_NUOC
          : kieu === 'trieu_hoi'
            ? LoaiHat.DOM
            : LoaiHat.BUI_DA;
    const hatEl = kieu === 'bang' ? 'bang' : kieu === 'nuoc' ? 'thuy' : kieu === 'trieu_hoi' ? 'loi' : 'tho';
    net.hat({
      x: e.x,
      y: e.y + 2,
      el: hatEl,
      loai: hatLoai,
      soLuong: 7,
      tocDo: 58,
      co: 3.1,
      doi: 0.45,
      bayLen: 52,
    });
  }

  if (netOn) {
    if (kieu === 'bang') {
      net.tran(e.x, e.y + 2, (e.r + 14) * (0.65 + 0.45 * born), born, { el: 'bang', alpha: 0.68 * (1 - born * 0.6), det: 0.68 });
      net.no(e.x, e.y - 2, (e.r + 12) * (0.6 + 0.5 * born), born, { el: 'bang', alpha: 0.62 * (1 - born), manh: 0.95 });
      net.khoi(e.x, e.y + 2, (e.r + 14) * (0.6 + 0.6 * born), born, { el: '#c8e8ff', alpha: 0.52 * (1 - born) });
    } else if (kieu === 'nuoc') {
      net.song(e.x, e.y + 2, (e.r + 22) * (0.45 + 0.85 * born), born, { el: 'thuy', alpha: 0.82 * (1 - born) });
      net.song(e.x, e.y + 2, (e.r + 13) * (0.35 + 0.7 * born), clamp(born * 1.2 - 0.15, 0, 1), {
        el: '#d4f6ff',
        alpha: 0.66 * (1 - born),
      });
    } else if (kieu === 'trieu_hoi') {
      const col = e.bong ? 'loi' : e.loai === 'chieu_hon' ? '#c78cf0' : '#58c8ff';
      net.tran(e.x, e.y + 2, (e.r + 16) * (0.7 + 0.4 * born), born * 0.85, {
        el: col,
        alpha: 0.86 * (1 - born * 0.35),
        det: 0.68,
      });
      net.cot(e.x, e.y + 2, e.r * 0.95, 50 * (1 - born * 0.25), born, { el: col, alpha: 0.54 * (1 - born) });
    } else {
      const col = regionEl === 'hoa' ? '#e29854' : regionEl === 'moc' ? '#7fd672' : '#c4b48e';
      net.tran(e.x, e.y + 2, (e.r + 14) * (0.6 + 0.5 * born), born, { el: col, alpha: 0.62 * (1 - born * 0.6), det: 0.68 });
      net.khoi(e.x, e.y + 2, (e.r + 15) * (0.6 + 0.6 * born), born, { el: col, alpha: 0.6 * (1 - born) });
      net.song(e.x, e.y + 2, (e.r + 16) * (0.5 + 0.65 * born), born, { el: col, alpha: 0.52 * (1 - born) });
    }
  } else {
    const col = kieu === 'bang' ? '#c8e8fa' : kieu === 'nuoc' ? '#8ce0ff' : kieu === 'trieu_hoi' ? '#c69cff' : '#c8bba0';
    gfx.ell(0, col, e.x, e.y + 2, (e.r + 6) * (0.6 + 0.5 * born), (e.r + 4) * 0.48, 0.36 * (1 - born));
  }
}

/** Khí thế dưới chân tinh anh và trùm (tách biệt hẳn màu đỏ báo đòn, đổi sắc & mạnh lên khi sang giai đoạn sau) */
export function veKhiTheQuai(
  e: Foe,
  st: QuaiDongState,
  el: ElementId,
  isBoss: boolean,
  isElite: boolean,
  dt: number,
  rt: number,
  reducedMotion: boolean,
): void {
  if (!net.bat() || e.dead) {
    return;
  }
  const enraged = !!e.rg || (e.phase ?? 1) >= 2;
  const phase3 = (e.phase ?? 1) >= 3;
  const pulse = reducedMotion ? 0.85 : 0.74 + 0.26 * Math.sin(rt * (enraged ? 3.4 : 2.1) + e.ph);
  // thủ lĩnh biến dị mang màu tính nết của nó (T96)
  const baseCol = e.bien ? BIEN_DI[e.bien.id].c : el === 'hoa' ? '#ffae42' : ELEMENTS[el].c;
  const col2 = phase3 ? '#fff0a8' : enraged ? '#ffd26e' : undefined;

  if (isBoss) {
    const r = e.r + (phase3 ? 28 : enraged ? 24 : 20);
    const spinK = (rt * (enraged ? 0.16 : 0.08) + e.ph * 0.1) % 1;
    net.tran(e.x, e.y + 2, r, 0.35 + spinK * 0.3, {
      el: baseCol,
      el2: col2,
      alpha: (phase3 ? 0.68 : enraged ? 0.58 : 0.46) * pulse,
      kieu: phase3 ? 1.3 : enraged ? 0.95 : 0.65,
      det: 0.68,
    });
    if (enraged) {
      net.song(e.x, e.y + 2, r * 1.12, (rt * 0.55 + e.ph) % 1, {
        el: col2 ?? baseCol,
        det: 0.68,
        alpha: 0.34 * pulse,
        manh: 0.75,
      });
    }
    net.khoi(e.x, e.y + 4, r * 0.88, (rt * 0.25 + e.ph) % 1, {
      el: baseCol,
      alpha: (enraged ? 0.22 : 0.15) * pulse,
    });
    net.denLua(
      KieuDenLua.MAN_CONG,
      e.x,
      e.y - 16,
      0,
      r * 0.8,
      enraged ? 32 : 22,
      e.ph,
      enraged ? 0.88 : 0.56,
      enraged ? 0.9 : 0.3,
      col2 ?? baseCol,
      (enraged ? 0.42 : 0.26) * pulse,
    );
  } else if (isElite) {
    const r = e.r + 13;
    if (e.bien) {
      net.denLua(KieuDenLua.MAN_CONG, e.x, e.y - 16, 0, r * 1.05, 34, e.ph, 1, 0.8, baseCol, 0.85 * pulse);
      net.song(e.x, e.y + 2, r * 1.25, (rt * 0.5 + e.ph) % 1, { el: baseCol, det: 0.68, alpha: 0.55 * pulse });
      net.khoi(e.x, e.y + 3, r * 0.95, (rt * 0.3 + e.ph) % 1, { el: baseCol, alpha: 0.45 * pulse });
    }
    net.tran(e.x, e.y + 1, r, 0.42, {
      el: baseCol,
      alpha: 0.36 * pulse,
      kieu: 0.52,
      det: 0.68,
    });
  }

  if (!reducedMotion) {
    st.auraT -= dt;
    if (st.auraT <= 0) {
      st.auraT = isBoss ? (enraged ? 0.22 : 0.34) : 0.48;
      const ang = netRand() * Math.PI * 2;
      const rad = e.r * (0.65 + netRand() * 0.55);
      net.hat({
        x: e.x + Math.cos(ang) * rad,
        y: e.y + Math.sin(ang) * rad * 0.62,
        el: col2 ?? baseCol,
        loai: LoaiHat.DOM,
        soLuong: isBoss ? (enraged ? 3 : 2) : 1,
        tocDo: isBoss ? 28 : 20,
        co: isBoss ? 3.4 : 2.6,
        doi: 0.78,
        bayLen: isBoss ? 68 : 48,
        trongLuc: -18,
        alpha: 0.78,
      });
    }
  }
}

/** Vẽ các hiệu ứng trạng thái nét cao: sao choáng, khối băng trong có ánh, cháy/độc/chậm, quầng lấy đà, viền trúng đòn */
export function veTrangThaiQuai(
  e: Foe,
  st: QuaiDongState,
  bd: BienDoiQuai,
  H: number,
  z: number,
  isBig: boolean,
  isBeast: boolean,
  regionEl: ElementId,
  dt: number,
  rt: number,
  reducedMotion: boolean,
): void {
  const netOn = net.bat();

  if (netOn && bd.winProg > 0.1) {
    const col = ELEMENTS[regionEl]?.c ?? '#ffd27a';
    net.denLua(
      KieuDenLua.DEN,
      e.x + bd.ox,
      e.y + bd.oy - H * 0.5,
      z,
      (isBig ? 30 : 19) * (0.65 + 0.55 * bd.winProg),
      (isBig ? 30 : 19) * (0.65 + 0.55 * bd.winProg),
      e.ph,
      0.6 + 0.85 * bd.winProg,
      0.5 + 0.75 * bd.winProg,
      col,
      (isBig ? 0.42 : 0.54) * bd.winProg,
    );
    // Điểm lóe sáng sắc ở vùng đầu/mắt lúc sát thời điểm ra đòn
    if (bd.winProg > 0.52) {
      const glint = (bd.winProg - 0.52) / 0.48;
      net.denLua(
        KieuDenLua.DEN,
        e.x + bd.ox,
        e.y + bd.oy - H * 0.78,
        z,
        (isBig ? 14 : 9) * (0.7 + 0.5 * glint),
        (isBig ? 14 : 9) * (0.7 + 0.5 * glint),
        e.ph + 1.3,
        1.15,
        1.45,
        '#fff6d8',
        0.72 * glint,
      );
    }
    // Vòng khí tụ thu vào quanh chân lúc gần ra đòn
    if (bd.winProg > 0.35) {
      const k = (bd.winProg - 0.35) / 0.65;
      net.song(e.x + bd.ox, e.y + bd.oy + 1, (e.r + 14) * (1.25 - 0.65 * k), 0.25 + k * 0.35, {
        el: col,
        det: 0.68,
        alpha: 0.52 * k,
        manh: 0.8,
      });
    }
  }

  if (netOn && bd.hitProg > 0.08) {
    const col = ELEMENTS[bd.hitEl]?.c ?? '#ffffff';
    net.song(e.x + bd.ox, e.y + bd.oy - H * 0.38, (e.r + 8) * (1.15 - 0.25 * bd.hitProg), 1 - bd.hitProg, {
      el: col,
      det: 0.85,
      alpha: 0.55 * bd.hitProg,
      manh: 0.75,
    });
  }

  if (e.frozen > 0) {
    const freezeScale = isBeast ? 1.25 : e.loai === 'soi_dau_dan' ? 0.92 : isBig ? 0.92 : 0.64;
    drawSprite('sp/bang/2', e.x + bd.ox, e.y + bd.oy + 2, {
      s: freezeScale,
      a: netOn ? 0.62 : 0.76,
      t: '#dff6ff',
      z,
    });
    if (netOn) {
      net.denLua(
        KieuDenLua.DEN,
        e.x + bd.ox - e.r * 0.2,
        e.y + bd.oy - H * 0.55,
        z,
        e.r * 1.15,
        e.r * 1.15,
        e.ph,
        0.72,
        0.95,
        '#c4f2ff',
        0.48,
      );
    }
  }

  if (e.stun > 0 && e.frozen <= 0) {
    // Một dấu sao choáng gọn, sắc nét sát đầu quái (thay cho 3 đốm đèn mờ to trước T121)
    const r = isBeast ? 5.2 : 3.8;
    const sx = e.x + bd.ox;
    const sy = e.y + bd.oy - H - z / UNIT + 2;
    const q = rt * 4.5 + e.ph;
    const c = Math.cos(q) * r;
    const s = Math.sin(q) * r;
    gfx.ring(1, '#1c1408', sx, sy, r + 1.4, (r + 1.4) * 0.45, 2.2, 0.78);
    gfx.ring(1, '#f4c84a', sx, sy, r + 1.2, (r + 1.2) * 0.45, 1.1, 0.92);
    gfx.line(1, '#1c1408', sx - c, sy - s, sx + c, sy + s, 2.4, 0.85);
    gfx.line(1, '#1c1408', sx + s, sy - c, sx - s, sy + c, 2.4, 0.85);
    gfx.line(1, '#ffe878', sx - c, sy - s, sx + c, sy + s, 1.2, 0.96);
    gfx.line(1, '#ffe878', sx + s, sy - c, sx - s, sy + c, 1.2, 0.96);
  }

  const hasPoison = (e.doc?.t ?? 0) > 0;
  if (e.burn > 0 || hasPoison || e.slow > 0) {
    st.fxT -= dt;
    if (netOn) {
      if (e.burn > 0) {
        net.denLua(
          KieuDenLua.LUA_TRAI,
          e.x + bd.ox,
          e.y + bd.oy - H * 0.35,
          z,
          e.r * 0.85,
          e.r * 1.05,
          e.ph,
          0.62,
          0.3,
          '#ff7828',
          0.46,
        );
      }
      if (e.slow > 0 && e.frozen <= 0) {
        net.khoi(e.x + bd.ox, e.y + bd.oy + 1, e.r + 7, (rt * 0.6 + e.ph) % 1, {
          el: '#9ce0ff',
          alpha: 0.24,
        });
      }
      if (!reducedMotion && st.fxT <= 0) {
        st.fxT = 0.22;
        if (e.burn > 0) {
          net.hat({
            x: e.x + (netRand() - 0.5) * e.r,
            y: e.y - H * 0.35,
            el: 'hoa',
            loai: LoaiHat.DOM,
            soLuong: 2,
            tocDo: 26,
            co: 2.8,
            doi: 0.45,
            bayLen: 55,
            trongLuc: -20,
            alpha: 0.85,
          });
        }
        if (hasPoison) {
          net.hat({
            x: e.x + (netRand() - 0.5) * e.r * 1.2,
            y: e.y - H * 0.25,
            el: '#66f062',
            loai: LoaiHat.GIOT_NUOC,
            soLuong: 2,
            tocDo: 22,
            co: 3.0,
            doi: 0.5,
            bayLen: 46,
            trongLuc: -14,
            alpha: 0.84,
          });
        }
      }
    } else if (e.burn > 0 && Math.floor(rt * 12 + e.ph) % 2) {
      gfx.glow(e.x, e.y, 12, '#ff7a2c', 0.35, 12);
    }
  }
}

function chonOTrongXac(): XacQuai {
  let oldest = xacPool[0];
  for (let i = 0; i < MAX_XAC_QUAI; i++) {
    const slot = xacPool[i];
    if (!slot.active) {
      return slot;
    }
    if (slot.t / slot.dur > oldest.t / oldest.dur) {
      oldest = slot;
    }
  }
  return oldest;
}

/** Nạp một con quái vừa chết vào bể xác chết 24 ô (không cấp phát mới) */
export function dangKyXacQuai(e: Foe, heroX: number, heroY: number, regionEl: ElementId, reducedMotion: boolean): XacQuai | null {
  if (e.k === 'coc' || e.bong || daChet.has(e)) {
    return null;
  }
  daChet.add(e);
  const st = layTrangThaiHienCo(e);
  const info = foeSpriteInfo(e);
  const isBig = st ? st.lastBig : info.big;
  const isBoss = st ? st.lastBoss : e.k === 'boss';
  const el = st ? st.lastEl : regionEl;
  const fallbackFrame = info.artN ? `${info.art}/0` : (info.art ?? `${info.prefix}${info.sprite}/${info.big ? 4 : 5}`);
  const dx = e.x - heroX;
  const dy = e.y - heroY;
  const d = Math.hypot(dx, dy);

  const slot = chonOTrongXac();
  slot.active = true;
  slot.x = e.x;
  slot.y = e.y;
  slot.yOff = st ? st.lastYOff : isBoss ? 6 : 2;
  slot.frame = st && st.lastFrame !== 'px' ? st.lastFrame : fallbackFrame;
  slot.fx = st ? st.lastFx : heroX < e.x;
  slot.scale = st ? st.lastScale : info.scale * (e.to ?? 1);
  slot.big = isBig;
  slot.boss = isBoss;
  slot.tint = st ? st.lastTint : info.tint;
  slot.el = el;
  slot.r = e.r;
  slot.t = 0;
  slot.dur = isBoss ? XAC_TRUM_DUR : XAC_THUONG_DUR;
  slot.dirX = d > 0.5 ? dx / d : 1;
  slot.dirY = d > 0.5 ? dy / d : 0;
  slot.fallDir = slot.dirX >= 0 ? 1 : -1;
  slot.phase = e.ph;
  slot.boomDone = false;

  if (net.bat() && !reducedMotion) {
    net.hat({
      x: e.x,
      y: e.y - 10,
      el,
      loai: LoaiHat.DOM,
      soLuong: isBoss ? 30 : 12,
      tocDo: isBoss ? 92 : 54,
      co: isBoss ? 4.8 : 3.5,
      doi: isBoss ? 1.15 : 0.76,
      bayLen: isBoss ? 120 : 78,
      trongLuc: -34,
      alpha: 0.94,
    });
  }
  return slot;
}

/** Gọi từ burstFx (combat/fx.ts): nhận xác từ killFoe và tắt xác đứng im cũ trong game.fx */
export function thuBatXacTuBurst(x: number, y: number, bodyY: number, regionEl: ElementId, reducedMotion: boolean): boolean {
  const foes = game?.foes;
  if (!foes) {
    return false;
  }
  const wy = y + bodyY;
  for (let i = foes.length - 1; i >= 0; i--) {
    const e = foes[i];
    if (e.dead && !daChet.has(e) && Math.abs(e.x - x) < 2 && Math.abs(e.y - wy) < 2) {
      dangKyXacQuai(e, game.p.x, game.p.y, regionEl, reducedMotion);
      const fxList = game.fx;
      if (fxList.length > 0) {
        // addFx đặt mặc định lay: 1 nên tìm phần tử xác tĩnh của killFoe ở cuối mảng game.fx
        for (let j = fxList.length - 1; j >= Math.max(0, fxList.length - 4); j--) {
          const item = fxList[j];
          if (item && item.lay === 1 && !item.end && (item.l === 0.9 || item.l === 2.4)) {
            item.draw = undefined;
            item.l = 0;
            break;
          }
        }
      }
      return true;
    }
  }
  return false;
}

export function xoaBeXacQuai(): void {
  quaiTruoc.length = 0;
  for (let i = 0; i < MAX_XAC_QUAI; i++) {
    xacPool[i].active = false;
  }
}

export function danhSachXacQuai(): readonly XacQuai[] {
  return xacPool;
}

/** Đồng bộ quái vừa chết giữa 2 khung và vẽ mọi xác đang tan trong bể 24 ô */
export function buocVaVeXacQuai(
  dt: number,
  see: (o: Point, m?: number) => boolean,
  heroX: number,
  heroY: number,
  regionEl: ElementId,
  reducedMotion: boolean,
): void {
  const zoneId = game.mode === 'world' ? (world.zone?.id ?? '') : '';
  if (theoGame !== game || theoZone !== zoneId || theoMode !== game.mode) {
    theoGame = game;
    theoZone = zoneId;
    theoMode = game.mode;
    xoaBeXacQuai();
  }

  for (let i = 0; i < quaiTruoc.length; i++) {
    const prev = quaiTruoc[i];
    if (prev.dead && !daChet.has(prev)) {
      dangKyXacQuai(prev, heroX, heroY, regionEl, reducedMotion);
    }
  }
  const foes = game.foes;
  quaiTruoc.length = foes.length;
  for (let i = 0; i < foes.length; i++) {
    quaiTruoc[i] = foes[i];
  }

  const netOn = net.bat();
  const safeDt = clamp(dt, 0, 0.05);

  for (let i = 0; i < MAX_XAC_QUAI; i++) {
    const s = xacPool[i];
    if (!s.active) {
      continue;
    }
    s.t += safeDt;
    if (s.t >= s.dur) {
      s.active = false;
      continue;
    }
    if (!see(s, 140)) {
      continue;
    }
    const k = clamp(s.t / s.dur, 0, 1);
    const elCol = ELEMENTS[s.el]?.c ?? '#ffd9a0';

    if (s.boss) {
      // Giữ nguyên đường nét lông/vảy trùm khi chết: chỉ dùng TINT_SCREEN với màu xám tối ở 0,1s đầu, sau đó dùng tint màu hệ mượt
      const shake = !reducedMotion && k < 0.65 ? Math.sin(s.t * 68 + s.phase) * 3.2 * (1 - k) : 0;
      const tilt = k > 0.42 ? s.fallDir * ((k - 0.42) / 0.58) * 0.58 : 0;
      const alpha = k < 0.46 ? 1 : clamp(1 - (k - 0.46) / 0.54, 0, 1);
      const flashStart = s.t < 0.09;
      XAC_OPT.fx = s.fx;
      XAC_OPT.sx = s.scale * (1 + k * 0.08);
      XAC_OPT.sy = s.scale * (1 - Math.max(0, k - 0.48) * 0.76);
      XAC_OPT.r = tilt;
      XAC_OPT.z = Math.max(0, k - 0.44) * 16;
      XAC_OPT.a = alpha;
      XAC_OPT.t = flashStart ? '#484440' : phaMauTrang(elCol, clamp(0.25 + k * 0.7, 0, 0.92));
      XAC_OPT.scr = flashStart ? 1 : 0;
      XAC_OPT.lit = flashStart ? 0 : 1;
      XAC_OPT.fill = undefined;
      drawSprite(s.frame, s.x + shake, s.y + s.yOff, XAC_OPT);

      if (netOn) {
        if (k < 0.68) {
          const crackA = Math.sin((k / 0.68) * Math.PI);
          net.set(s.x - s.r * 0.75, s.y - s.r * 1.45, s.x + s.r * 0.75, s.y - 6, k / 0.68, {
            el: s.el,
            alpha: 0.85 * crackA,
            day: 0.75,
          });
          net.set(s.x + s.r * 0.55, s.y - s.r * 1.55, s.x - s.r * 0.65, s.y - 8, k / 0.68, {
            el: 'trang',
            alpha: 0.72 * crackA,
            day: 0.55,
          });
          net.set(s.x, s.y - s.r * 1.75, s.x + s.r * 0.15, s.y - 2, k / 0.68, {
            el: s.el,
            alpha: 0.65 * crackA,
            day: 0.5,
          });
        }
        if (k >= 0.38) {
          const bk = (k - 0.38) / 0.62;
          if (!s.boomDone && !reducedMotion) {
            s.boomDone = true;
            net.hat({
              x: s.x,
              y: s.y - 18,
              el: s.el,
              loai: LoaiHat.TIA_LUA,
              soLuong: 26,
              tocDo: 175,
              co: 4.5,
              doi: 0.68,
              bayLen: 95,
            });
          }
          net.cot(s.x, s.y + 4, s.r * 0.85, 160, bk, { el: s.el, alpha: 0.68 * (1 - bk), manh: 1.0 });
          net.song(s.x, s.y + 2, (s.r + 64) * (0.4 + 0.95 * bk), bk, { el: s.el, alpha: 0.88 * (1 - bk) });
        }
      }
      gfx.light(s.x, s.y - 18, 120, elCol, 1.15 * (1 - k));
    } else {
      const slide = (1 - (1 - k) * (1 - k)) * (reducedMotion ? 2 : 10);
      const tilt = s.fallDir * k * 1.18;
      const alpha = Math.pow(1 - k, 1.28);
      const flashStart = s.t < 0.07;
      XAC_OPT.fx = s.fx;
      XAC_OPT.sx = s.scale * (1 + k * 0.15);
      XAC_OPT.sy = s.scale * Math.max(0.2, 1 - k * 0.8);
      XAC_OPT.r = tilt;
      XAC_OPT.z = k * 10;
      XAC_OPT.a = alpha;
      XAC_OPT.t = flashStart ? '#484440' : phaMauTrang(elCol, clamp(0.2 + k * 0.72, 0, 0.9));
      XAC_OPT.scr = flashStart ? 1 : 0;
      XAC_OPT.lit = flashStart ? 0 : 1;
      XAC_OPT.fill = undefined;
      drawSprite(s.frame, s.x + s.dirX * slide, s.y + s.yOff + s.dirY * slide * 0.6, XAC_OPT);

      if (netOn) {
        net.no(s.x + s.dirX * slide * 0.6, s.y - 8, (s.r + 13) * (0.65 + 0.55 * k), k, {
          el: s.el,
          alpha: 0.56 * (1 - k),
          manh: 0.86,
        });
      }
    }
  }
}
