// Vẽ quái, boss và dấu trạng thái trên đầu.
import type { Foe, SpriteOptions } from '../types';
import { reducedMotion } from '../core/env';
import { foeSpriteInfo } from '../core/foes';
import { game } from '../core/state';
import { currentRegion } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { net } from './net';
import { veKhiTheQuaiNet } from './net/nhip';
import { drawMirror } from './thap';
import { REGIONS } from '../data/regions';
import { DEPTH_TOP, UNIT, drawSprite, gTop, gfx, hexToInt, toPxX, toPxY } from './view';

export function drawFoe(e: Foe) {
  const T = game.t;
  const st = e.stun > 0 || e.frozen > 0;
  // cá voi đang lao thì quay mặt theo hướng lao, còn lại quái nhìn về phía người
  const L = e.pha && e.pha !== 'ruot' && e.loai === 'cot_kinh' ? Math.cos(e.a ?? 0) < 0 : game.p.x < e.x;
  if (e.k == 'coc') {
    drawSprite('sh', e.x, e.y, {
      d: 20,
      a: 0.4,
      s: 0.6,
    });
    const w = e.flash > 0 ? Math.sin(T * 70) * 1 : 0;
    drawSprite('p/vdummy', e.x + w, e.y, {
      lit: 1,
      fill: e.flash > 0.05 ? '#ffffff' : undefined,
    });
    drawFoeMarks(e, 46);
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
  // khung linh thú b/ có bốn dáng riêng, trùm bí cảnh mượn khung này thì theo dáng đang diễn (T28)
  const B0 = info.big;
  const beast = B0 && e.fightGen !== undefined;
  const R = REGIONS[currentRegion()];
  const f = info.sprite;
  const bornDur = e.bornDur || 0.6;
  const born = e.born > 0 ? Math.max(0, Math.min(1, 1 - e.born / bornDur)) : 1;
  let i;
  let z = 0;
  if (B0 && e.k != 'boss') {
    i = e.pose == 3 ? 2 : e.pose == 2 ? 1 : 0;
  } else if (B0) {
    i = e.stun > 0 ? 3 : e.st == 'win' || e.st == 'aim' ? 1 : e.st == 'run' || e.strikeT > 0 ? 2 : 0;
  } else {
    i = st ? 4 : e.st == 'win' ? 2 : e.st == 'run' || e.strikeT > 0 ? 3 : Math.floor(e.ph * 6) % 2;
  }
  if (!st && !B0 && ((e.k == 'den' && !info.dat) || info.aim)) {
    z = 8 + Math.sin(e.ph * 3) * 3;
  }
  if (B0 && i == 0) {
    z = Math.abs(Math.sin(e.ph * 4)) * 3;
  }
  if (f == 'jiangshi' && i == 1) {
    z = 5;
  }
  // Chui lên từ tuyết/đất trong 0,8 giây: dịch nhẹ từ dưới lên kèm vòng khói đất nét cao
  if (born < 1) {
    z -= (1 - born) * 14;
    if (net.bat()) {
      const smokeCol = R.pk === 'snow' ? '#d4ecfa' : R.pk === 'ember' ? '#c89268' : '#b8b2a2';
      net.khoi(e.x, e.y + 2, (e.r + 12) * (0.65 + 0.65 * born), born, { el: smokeCol, alpha: 0.58 * (1 - born) });
      net.song(e.x, e.y + 2, (e.r + 16) * (0.55 + 0.65 * born), born, { el: smokeCol, alpha: 0.45 * (1 - born) });
    } else {
      gfx.ell(0, '#c8e4f0', e.x, e.y + 2, (e.r + 6) * (0.6 + 0.5 * born), (e.r + 4) * 0.48, 0.35 * (1 - born));
    }
  } else if (e.waitChase && !st) {
    // Con chờ ngoài nhóm 8 nhún gầm gừ
    z += Math.abs(Math.sin(e.ph * 6)) * 2.5;
  }
  // Khí thế mờ thở nhẹ dưới chân trùm và tinh anh (không giống vòng đỏ báo đòn)
  if (born >= 0.9 && (B0 || info.elite) && net.bat() && !e.dead) {
    veKhiTheQuaiNet(e, e.bong ? 'loi' : R.el, B0, T, reducedMotion);
  }
  // trùm nhảy lên cao: bóng ở lại dưới đất, nhỏ dần
  z += e.cao ?? 0;
  drawSprite('sh', e.x, e.y, {
    d: 20,
    a: 0.42 * born * mo,
    s: info.shadowS * to,
    sy: (B0 ? info.shadowS * 0.85 : info.shadowS) * to,
  });
  const o: SpriteOptions = {
    fx: info.aim ? 0 : L,
    a: born * mo,
    z,
    lit: 1,
    s: info.scale * to,
    diem: 1,
  };
  if (e.flash > 0.03) {
    // chớp sáng khi trúng đòn: làm sáng kiểu screen, giữ nét quái và tắt đèn động. Tô kín
    // màu trắng như trước thì chiêu nhiều phát biến quái thành cục mây trắng suốt chiêu (T23)
    o.t = '#4a4642';
    o.scr = 1;
    o.lit = 0;
  } else if ((e.invulnT ?? 0) > 0 && mo > 0.9) {
    o.t = Math.floor(T * 14) % 2 ? '#c8f8ff' : '#8fd8ff';
  } else if ((e.st == 'win' || e.st == 'aim') && Math.floor(e.t * 13) % 2) {
    // linh thú chớp hồng nhạt để vẫn ra màu lông màu vảy
    o.t = beast ? '#ffc4b4' : '#ff7a5c';
  } else if (e.frozen > 0) {
    o.t = '#8fd8ff';
  } else if (e.slow > 0) {
    o.t = '#b8dcff';
  } else if (e.rg) {
    o.t = beast ? '#ffe6de' : '#ffb8a0';
  } else if (info.tint) {
    o.t = info.tint;
  }
  // bóng trong Vấn Tâm Tháp: màu thật pha tím, nhìn xuyên qua được một chút (T43)
  if (e.bong && e.flash <= 0.03) {
    o.t ??= '#d2c8fa';
    o.a = (o.a ?? 1) * 0.92;
  }
  if (e.loai === 'tam_anh') {
    drawMirror(e, o);
  } else if (info.art) {
    // khung đơn: kiếm bia đứng yên; phi kiếm xoay mũi theo hướng lao, có vệt sáng bạc
    if (info.aim) {
      const ang = e.st == 'win' || e.st == 'run' ? (e.a ?? 0) : Math.atan2(game.p.y - e.y, game.p.x - e.x);
      o.r = ang;
      o.z = (o.z ?? 0) + 12;
      gfx.glow(e.x, e.y - 18 - z, 12, '#b8d0f0', 0.3 * born);
    }
    if (info.artN) {
      const f2 = !st && (e.pose ?? 0) >= 2 ? e.pose! : Math.floor(T * 2.6 + e.ph) % 2;
      drawSprite(`${info.art}/${Math.min(f2, info.artN - 1)}`, e.x, e.y + 2, o);
    } else {
      drawSprite(info.art, e.x, e.y + 2, o);
    }
  } else {
    drawSprite(info.prefix + f + '/' + i, e.x, e.y + (B0 ? 6 : 2), o);
  }
  if (e.loai === 'kiem_hon_co') {
    // năm thanh kiếm xoay quanh Kiếm Hồn cổ
    for (let j = 0; j < 5; j++) {
      const q = T * 1.6 + (j * Math.PI * 2) / 5;
      drawSprite('fly', e.x + Math.cos(q) * 30, e.y - 30 + Math.sin(q) * 12, {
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
      gfx.glow(e.x, e.y - 14, 14, glowCol, 0.24);
    } else {
      gfx.light(e.x, e.y - 14, 34, glowCol, 0.7);
    }
  }
  if (e.frozen > 0) {
    const freezeScale = e.fightGen !== undefined ? 1.25 : e.loai === 'soi_dau_dan' ? 0.92 : B0 ? 0.9 : 0.62;
    drawSprite('sp/bang/2', e.x, e.y + 2, {
      s: freezeScale,
      a: 0.75,
    });
  }
  const H = info.headH;
  if (e.stun > 0 && !(e.frozen > 0)) {
    const starR = e.fightGen !== undefined ? 16 : e.loai === 'soi_dau_dan' ? 12 : 9;
    for (let j = 0; j < 3; j++) {
      const q = T * 6 + j * 2.1;
      drawSprite('px', e.x + Math.cos(q) * starR, e.y - H + Math.sin(q) * 3, {
        s: e.fightGen !== undefined ? 0.75 : 0.5,
        t: '#ffe07a',
        d: DEPTH_TOP + 30,
      });
    }
  }
  if (e.burn > 0 && Math.floor(T * 12 + e.ph) % 2) {
    gfx.glow(e.x, e.y, 12, '#ff7a2c', 0.35, 12);
  }
  drawFoeMarks(e, H + z / UNIT);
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
