// Vẽ quái, boss và gọi chuyển động, hiện ra, khí thế, trạng thái (T70).
import type { Foe, SpriteOptions } from '../types';
import { reducedMotion } from '../core/env';
import { nguoiBiDuoi } from '../core/cung-san';
import { foeSpriteInfo } from '../core/foes';
import { build, game } from '../core/state';
import { currentRegion, world } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { BIEN_DI } from '../data/linh-trieu';
import { REGIONS } from '../data/regions';
import {
  capNhatVaTinhQuai,
  kieuHienRaCua,
  luuKhungQuai,
  taoBienDoiRong,
  veBongMoLao,
  veHienRaQuai,
  veKhiTheQuai,
  veTrangThaiQuai,
} from './quai-dong';
import { drawMirror } from './thap';
import { DEPTH_TOP, drawSprite, gTop, gfx, hexToInt, toPxX, toPxY } from './view';
import { textCtx } from './text';

// Đối tượng tái sử dụng mỗi khung để không tạo rác trong vòng lặp 30+ quái
const BD = taoBienDoiRong();
const SH_OPT: SpriteOptions = { d: 20, a: 0.42, sx: 1, sy: 1 };
const BODY_OPT: SpriteOptions = { lit: 1, diem: 1 };

export function drawFoe(e: Foe, dt = 1 / 60, rt = game.t) {
  const T = game.t;
  const st = e.stun > 0 || e.frozen > 0;
  // cá voi đang lao thì quay mặt theo hướng lao, còn lại quái nhìn về phía người nó đang đuổi
  const ai = nguoiBiDuoi(e);
  const L = e.pha && e.pha !== 'ruot' && e.loai === 'cot_kinh' ? Math.cos(e.a ?? 0) < 0 : ai.x < e.x;
  if (e.k == 'coc') {
    SH_OPT.a = 0.4;
    SH_OPT.sx = 0.6;
    SH_OPT.sy = 0.6;
    drawSprite('sh', e.x, e.y, SH_OPT);
    const w = e.flash > 0 && !reducedMotion ? Math.sin(T * 70) * 1.6 : 0;
    BODY_OPT.fx = false;
    BODY_OPT.sx = e.flash > 0 && !reducedMotion ? 1.07 : 1;
    BODY_OPT.sy = e.flash > 0 && !reducedMotion ? 0.94 : 1;
    BODY_OPT.r = w * 0.04;
    BODY_OPT.z = 0;
    BODY_OPT.a = 1;
    BODY_OPT.lit = 1;
    BODY_OPT.t = undefined;
    BODY_OPT.scr = 0;
    BODY_OPT.fill = e.flash > 0.05 ? '#ffffff' : undefined;
    drawSprite('p/vdummy', e.x + w, e.y, BODY_OPT);
    if (!textCtx) {
      drawFoeMarks(e, 46);
    }
    return;
  }
  if ((e.hideT ?? 0) > 0) {
    // linh thú đang lặn: chỉ thấy vòng nước loang trên chỗ vừa mất dạng
    const k = (T * 1.8) % 1;
    gfx.ring(0, '#a8f0e0', e.x, e.y, 20 + 46 * k, (20 + 46 * k) * 0.68, 2, 0.6 * (1 - k));
    return;
  }
  const mo = e.mo ?? 1;
  if (mo < 0.02) {
    return;
  }
  const info = foeSpriteInfo(e);
  // Thú Vương của kỳ ngộ to hơn đồng loại (T41)
  const to = e.to ?? 1;
  const B0 = info.big;
  const beast = B0 && e.fightGen !== undefined;
  const R = REGIONS[currentRegion()];
  const f = info.sprite;
  const bornDur = e.bornDur || 0.6;
  const born = e.born > 0 ? Math.max(0, Math.min(1, 1 - e.born / bornDur)) : 1;
  const el = e.bong ? 'loi' : R.el;
  const heroEl = build.root[0] ?? 'kim';

  // Cập nhật trạng thái chuyển động và tính biến đổi (co giãn, nhún, lùi, giật, bóng mờ)
  const qst = capNhatVaTinhQuai(e, dt, rt, game.p.x, game.p.y, info, el, R.pk, heroEl, reducedMotion, BD);

  let i;
  if (B0 && e.k != 'boss') {
    i = e.pose == 3 ? 2 : e.pose == 2 ? 1 : 0;
  } else if (B0) {
    i = e.stun > 0 ? 3 : e.st == 'win' || e.st == 'aim' ? 1 : e.st == 'run' || e.strikeT > 0 ? 2 : 0;
  } else {
    i = st ? 4 : e.st == 'win' ? 2 : e.st == 'run' || e.strikeT > 0 ? 3 : Math.floor(e.ph * 6) % 2;
  }

  let z = BD.z + (e.cao ?? 0);
  if (f == 'jiangshi' && i == 1 && born >= 1 && !st) {
    z += 5;
  }

  // Hiệu ứng hiện ra theo vùng (tuyết trồi băng, đất nứt, nước loang, trận triệu hồi; trùm bóng đổ đáp đất)
  if (born < 1) {
    const isWater = !!world.wet?.(e.x, e.y) || (world.zone?.id ?? '').startsWith('hc_');
    const kieu = kieuHienRaCua(e, R.pk, info.dat, isWater);
    veHienRaQuai(e, qst, born, B0, kieu, el, reducedMotion);
  }

  // Khí thế tinh anh và trùm (tách biệt hẳn màu đỏ báo đòn, mạnh hơn ở giai đoạn sau)
  const thuLinh = info.elite || !!e.bien;
  if (born >= 0.9 && (B0 || thuLinh) && !e.dead) {
    veKhiTheQuai(e, qst, el, B0, thuLinh, dt, rt, reducedMotion);
  }

  // Bóng dưới chân (co giãn nhẹ theo độ cao nhảy/bay; trùm hiện ra thì bóng to đổ xuống trước)
  const shAir = Math.max(0.45, 1 - Math.max(0, z) * 0.0045);
  const shScale = info.shadowS * to * shAir * (born < 1 && B0 ? BD.bossDropShadow : 1);
  SH_OPT.a = (born < 1 && B0 ? 0.52 * BD.bossDropShadow : 0.4 * born) * mo;
  SH_OPT.sx = shScale;
  SH_OPT.sy = (B0 ? shScale * 0.85 : shScale) * 0.95;
  drawSprite('sh', e.x + BD.ox * 0.65, e.y + BD.oy * 0.65, SH_OPT);

  const baseScale = info.scale * to;
  const drawX = e.x + BD.ox;
  const drawY = e.y + BD.oy;
  const yOff = info.art ? 2 : B0 ? 6 : 2;
  const frameKey = info.art
    ? info.artN
      ? `${info.art}/${Math.min(!st && (e.pose ?? 0) >= 2 ? e.pose! : Math.floor(T * 2.6 + e.ph) % 2, info.artN - 1)}`
      : info.art
    : info.prefix + f + '/' + i;

  BODY_OPT.fx = info.aim ? false : L;
  BODY_OPT.a = born * mo;
  BODY_OPT.z = z;
  BODY_OPT.lit = 1;
  BODY_OPT.s = undefined;
  BODY_OPT.sx = baseScale * BD.sx;
  BODY_OPT.sy = baseScale * BD.sy;
  BODY_OPT.r = BD.rot;
  BODY_OPT.t = undefined;
  BODY_OPT.scr = 0;
  BODY_OPT.fill = undefined;

  if (e.flash > 0.03) {
    // Chớp sáng trúng đòn kiểu screen, giữ rõ dáng quái
    BODY_OPT.t = '#4a4642';
    BODY_OPT.scr = 1;
    BODY_OPT.lit = 0;
  } else if ((e.invulnT ?? 0) > 0 && mo > 0.9) {
    BODY_OPT.t = Math.floor(T * 14) % 2 ? '#c8f8ff' : '#8fd8ff';
  } else if (BD.winTint) {
    // Lấy đà: sáng chuyển mượt theo màu hệ (đã bỏ chớp hồng 13Hz)
    BODY_OPT.t = BD.winTint;
  } else if (e.frozen > 0) {
    BODY_OPT.t = '#8fd8ff';
  } else if (e.slow > 0) {
    BODY_OPT.t = '#b8dcff';
  } else if (e.rg) {
    BODY_OPT.t = beast ? '#ffe6de' : '#ffb8a0';
  } else if (e.bien) {
    BODY_OPT.t = BIEN_DI[e.bien.id].than;
  } else if (info.tint) {
    BODY_OPT.t = info.tint;
  }

  // Bóng trong Vấn Tâm Tháp: màu pha tím, hơi trong suốt (T43)
  if (e.bong && e.flash <= 0.03) {
    BODY_OPT.t ??= '#d2c8fa';
    BODY_OPT.a = (BODY_OPT.a ?? 1) * 0.92;
  }

  // Lưu thông tin khung hiện tại để lúc chết tạo xác ngã khớp 100%
  luuKhungQuai(qst, frameKey, !!BODY_OPT.fx, baseScale, B0, e.k === 'boss', yOff, info.tint, el, e.r, info.aim, BD.rot);

  if (e.loai === 'tam_anh') {
    drawMirror(e, BODY_OPT);
  } else if (info.art) {
    if (info.aim) {
      const ang = e.st == 'win' || e.st == 'run' ? (e.a ?? 0) : Math.atan2(ai.y - e.y, ai.x - e.x);
      BODY_OPT.r = ang;
      BODY_OPT.z = (BODY_OPT.z ?? 0) + 12;
      gfx.glow(drawX, drawY - 18 - z, 12, '#b8d0f0', 0.3 * born);
    }
    if (BD.ghostN > 0) {
      veBongMoLao(frameKey, drawX, drawY + yOff, BODY_OPT.z ?? 0, BODY_OPT, BD, el);
    }
    drawSprite(frameKey, drawX, drawY + yOff, BODY_OPT);
  } else {
    if (BD.ghostN > 0) {
      veBongMoLao(frameKey, drawX, drawY + yOff, BODY_OPT.z ?? 0, BODY_OPT, BD, el);
    }
    drawSprite(frameKey, drawX, drawY + yOff, BODY_OPT);
  }

  if (e.loai === 'kiem_hon_co') {
    for (let j = 0; j < 5; j++) {
      const q = T * 1.6 + (j * Math.PI * 2) / 5;
      drawSprite('fly', drawX + Math.cos(q) * 30, drawY - 30 + Math.sin(q) * 12, {
        r: q + Math.PI / 2,
        s: 1.1,
        a: 0.85 * born,
        diem: 1,
        d: (Math.sin(q) > 0 ? 102 : 99) + toPxY(e.y),
      });
    }
    gfx.light(e.x, e.y - 30, 90, '#b4c4ec', 0.8);
  }
  if ((e.invulnT ?? 0) > 0 && mo > 0.9) {
    gfx.ring(0, '#b2eef6', e.x, e.y, e.r + 14, (e.r + 14) * 0.72, 2.5, 0.75);
  }
  if (B0) {
    gfx.light(e.x, e.y - 20, beast ? 112 : 86, ELEMENTS[R.el].c, e.rg ? 1.1 : 0.6);
  }
  if (e.k == 'den') {
    const glowCol = e.loai === 'u_hon' ? '#7fd8ff' : e.loai === 'chieu_hon' ? '#c78cf0' : '#ff9a4e';
    if (game.mode === 'world') {
      gfx.glow(drawX, drawY - 14, 14, glowCol, 0.24);
    } else {
      gfx.light(drawX, drawY - 14, 34, glowCol, 0.7);
    }
  }

  const H = info.headH;
  veTrangThaiQuai(e, qst, BD, H, z, B0, beast, el, dt, rt, reducedMotion);

  // Fallback khi chưa có canvas độ phân giải thật #tx (môi trường test không DOM)
  if (!textCtx) {
    drawFoeMarks(e, H + z / 1.6);
    if (e.k != 'boss' && (e.hp < e.max || info.elite)) {
      const barW = info.elite ? 38 : 26;
      const half = Math.round(barW / 2);
      gTop.fillStyle(0x140f1e, 0.9);
      const a = Math.round(toPxX(e.x)) - half;
      const b = Math.round(toPxY(e.y)) + (info.elite ? 8 : 6);
      gTop.fillRect(a, b, barW, info.elite ? 5 : 4);
      gTop.fillStyle(info.elite ? 0xff7b42 : 0xe0452e, 1);
      gTop.fillRect(a + 1, b + 1, Math.max(0, Math.round(((barW - 2) * e.hp) / e.max)), info.elite ? 3 : 2);
    }
  }
}

export function drawFoeMarks(e: Foe, h: number) {
  if (e.sk) {
    const c = ELEMENTS[e.sk.el].c;
    const n = e.sk.n;
    const X = Math.round(toPxX(e.x)) - n * 2.5;
    const Y = Math.round(toPxY(e.y - h)) + 1;
    for (let i = 0; i < n; i++) {
      gTop.fillStyle(0x140f1e, 1);
      gTop.fillRect(X + i * 5 - 1, Y - 1, 5, 5);
      gTop.fillStyle(hexToInt(c), 1);
      gTop.fillRect(X + i * 5, Y, 3, 3);
    }
  }
  if (!e.mark) {
    return;
  }
  const c = ELEMENTS[e.mark.el];
  const y = e.y - h - 4 + Math.sin(game.t * 4) * 1;
  gfx.glow(e.x, y, 8, c.c, 0.5);
  drawSprite('px', e.x, y, {
    s: 1.75,
    r: 0.785,
    t: '#140f1e',
    d: DEPTH_TOP + 31,
  });
  drawSprite('px', e.x, y, {
    s: 1.25,
    r: 0.785,
    t: c.c,
    d: DEPTH_TOP + 32,
  });
  drawSprite('px', e.x - 0.6, y - 0.8, {
    s: 0.5,
    t: '#ffffff',
    d: DEPTH_TOP + 33,
  });
}
