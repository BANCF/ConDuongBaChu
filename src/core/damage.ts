// Mọi thay đổi máu, khiên, trạng thái và phản ứng thuộc tính đi qua đây.
import { boCam } from './bo-binh';
import type { ElementId, Foe, HitOptions } from '../types';
import { boltFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { shadowGone } from '../combat/bong';
import { sealCount } from '../combat/seals';
import { GROUND_D, mixTone, playVfx } from '../combat/vfx';
import { playSound } from './audio';
import { BACH_HO_PILLAR_BONUS } from './bach-ho';
import { BODY_Y, DODGE_SAFE } from './constants';
import { chiaPhan, themThu } from './cung-san';
import { addFx, DAY_NHO, addSparks, floatText, later, manDay, shakeScreen, skillCtx } from './effects';
import { isBangHoiSinh, isHoiSinhChan, isNguyenAnhThoat, isNguyenAnhTu, tanNguyenAnh, xuLyGuc } from './hoi-sinh';
import { themSoPhu, themSoSatThuong } from './so-sat-thuong';
import { emit } from './events';
import { isNarrow } from './env';
import { foeSpriteInfo, headHeight } from './foes';
import { napKhi } from './linh-luc';
import { lcTrung } from './lien-chieu';
import { clamp, dist, rand, shortNum } from './math';
import { heTrum } from './to-doi';
import { onFoeKilled } from './loot';
import { noteCt, noteCtBiDanh } from './cong-tich';
import { noteDodge, noteFeat, noteHurt } from './nhiem-vu';
import { onCrit, onHurtPassive, onPerfectDodge, passiveDmg, passiveTakeMul } from './noi-tai';
import { chiuHuyen } from './noi-tai-huyen';
import { tpChiu, tpDmg } from './kinh-mach-luc';
import { uyAp } from './progress';
import { inSafeZone, notifyFoeDied, promoteChaserOnHit, respawnAtVillage } from './packs';
import { heldWeapon } from './rules';
import { congLen, nangTruocTrum } from './uy-trum';
import { masteryHitMul, skillDmgMul, skillLuc } from './vu-ky';
import { build, game } from './state';
import { currentRegion, world } from './world';
import { beastCrit, dodgeCd, formMul, phanDon } from './yeu-than';
import { LI_DON } from '../data/canh-gioi';
import { ELEMENTS, REACTIONS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { WEAK_BONUS } from '../data/bi-canh-moi';
import { chetBien } from './bien-di';
import { HIT_VFX_GAP } from '../data/vfx';
import { HO_THE, TINH_AN } from '../data/weapons';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { firePowers } from '../skills/than-thong';

const lastHitVfx = new WeakMap<Foe, number>();

/** Trúng theo vòng tròn. Trả về số quái trúng */
export const hitArea = (x: number, y: number, r: number, co: number, el: ElementId | null, o?: HitOptions) => {
  let n = 0;
  for (const e of game.foes) {
    if (!e.dead && Math.hypot(e.x - x, e.y - y) < r + e.r) {
      hitFoe(e, co, el, {
        a: Math.atan2(e.y - y, e.x - x),
        ...o,
      });
      n++;
    }
  }
  return n;
};

export const healHero = (v: number) => {
  if (isHoiSinhChan()) {
    return;
  }
  const p = game.p;
  const h = Math.min(v, p.max - p.hp);
  p.hp += h;
  if (h >= 2) {
    themSoPhu(game.texts, p.x + rand(-6, 6), p.y - 36, '+' + shortNum(h), '#9fe58a', 'hoi');
  }
};

/** Khiên tối đa 60% sinh lực */
export const addShield = (v: number, t: number) => {
  if (isHoiSinhChan()) {
    return;
  }
  const p = game.p;
  p.shieldHp = Math.min(Math.max(p.shieldHp, 0) + v, p.max * 0.6);
  p.shieldT = Math.max(p.shieldT, t);
};

/** Trừ máu trực tiếp, đã qua công thức */
export function applyDamage(e: Foe, d: number, c = '#fff', big?: boolean) {
  if (e.dead || (e.invulnT ?? 0) > 0) {
    return;
  }
  d /= heTrum(e);
  e.hp -= d;
  e.flash = 0.1;
  if (e.roi) {
    // con thú đồng đội đang giữ: số hiện ngay, máu thật thì gửi cho họ trừ (O07B)
    e.roi.d += d / e.max;
    e.hp = Math.max(1, e.hp);
    e.hitByPlayerT = game.t;
  } else {
    themThu(e, '', d);
  }
  game.dmgLog.push([game.t, d]);
  // vết cứa quá nhỏ thì không hiện số 0 lên đầu quái; nhiều đòn cùng nhịp thì gộp tổng, chí mạng đứng riêng (T122)
  if (d >= 0.5) {
    themSoSatThuong(game.texts, e.x + rand(-6, 6), e.y - headHeight(e), d, c, !!big);
  }
  if (e.k != 'coc' && e.hp <= 0) {
    if (e.tach !== undefined) {
      // Hỏa Linh cạn máu thì chưa chết hẳn mà tách thành đốm lửa (T28, bi-canh-trum.ts lo tiếp)
      e.hp = 1;
      e.tach = Math.max(1, e.tach);
      return;
    }
    killFoe(e);
  }
}

export function killFoe(e: Foe) {
  e.dead = true;
  const phan = chiaPhan(e);
  const b = e.k == 'boss';
  notifyFoeDied(e);
  if (phan > 0) {
    game.kills++;
    if (b) {
      game.bossKills++;
    }
    onFoeKilled(e, phan);
  }
  chetBien(e);
  const R = REGIONS[currentRegion()];
  const info = foeSpriteInfo(e);
  // quái vẽ bằng khung riêng thì tan ngay khung đó, còn lại có dáng gục
  const f = info.artN ? `${info.art}/0` : (info.art ?? `${info.prefix}${info.sprite}/${info.big ? 4 : 5}`);
  const L = game.p.x < e.x;
  const x = e.x;
  const y = e.y;
  const c = b ? ELEMENTS[R.el].c : '#ffd9a0';
  if (e.bong) {
    shadowGone(e, L);
    napKhi('ha');
    playSound('break_pot', 0.7, 0.3);
    return;
  }
  addFx({
    l: b ? 2.4 : 0.9,
    draw() {
      const k = this.t / this.l;
      drawSprite(f, x, y + (b ? 6 : 2), {
        fx: L,
        a: k < 0.5 ? 1 : 2 - 2 * k,
        lit: 1,
        s: info.scale,
        t: info.tint,
        fill: this.t < 0.08 ? '#ffffff' : undefined,
      });
    },
  });
  burstFx(x, y - BODY_Y, b ? 46 : 18, b ? R.el : 'kim');
  addSparks(x, y - BODY_Y, c, b ? 70 : 14, b ? 230 : 120);
  napKhi('ha');
  playSound(b ? 'boss_roar' : 'break_pot', b ? 0.8 : 1.2, b ? 0.7 : 0.35);
  if (b && phan > 0) {
    shakeScreen(12);
    game.stop = 0.2;
  }
}

/** Lì đòn (T55): đang vung tay thì đòn nhẹ không ngắt được, và không bị đòn nhẹ làm khựng liên miên. Chiêu nặng vẫn ngắt */
function liDon(e: Foe, stun: number): boolean {
  if (game.mode != 'world' || e.k == 'boss' || e.k == 'coc' || stun >= LI_DON.ngat) {
    return false;
  }
  if (e.st != 'go' || (e.liT ?? 0) > game.t) {
    return true;
  }
  e.liT = game.t + stun + LI_DON.nghi;
  return false;
}

/** Phần lực hất quái còn chịu (T55): đang vung tay thì trụ vững, kẻ hơn bậc thì khó xô */
function lucHat(e: Foe, stun: number): number {
  if (game.mode != 'world') {
    return 1;
  }
  return (e.st != 'go' && stun < LI_DON.ngat ? LI_DON.hat : 1) * Math.min(1, uyAp(e)[0]);
}

/** Đòn trúng: công thức sát thương, chí mạng, trạng thái, phản ứng */
export function hitFoe(e: Foe, co: number, el: ElementId | null, o: HitOptions = {}) {
  if (e.dead || e.born > 0 || e.retreat || (e.invulnT ?? 0) > 0) {
    return;
  }
  const p = game.p;
  game.lastCombatT = game.t;
  if (e.home && !inSafeZone(p, world.zone)) {
    promoteChaserOnHit(e);
  }
  const a = congLen(e) * (p.rage > 0 ? 1.35 : 1) * formMul('atk');
  const pen = Math.min(0.85, p.pen + (e.sunder > 0 ? 0.5 : 0) + (el == 'kim' ? 0.12 : 0));
  let d = (a * co * a) / (a + e.df * (1 - pen));
  if (e.loai === 'bach_ho' && (e.pillarStun ?? 0) > 0) {
    d *= BACH_HO_PILLAR_BONUS;
  }
  if ((e.yeuT ?? 0) > 0) {
    d *= WEAK_BONUS;
  }
  const cr = o.crit || rand() < p.crit + (el == 'loi' ? 0.08 : 0) + beastCrit();
  if (cr) {
    d *= 1.5;
  }
  if (o.sk) {
    d *= p.rootBonus * (1 + 0.1 * p.link);
    // cảnh giới vũ kỹ của chiêu sinh ra đòn này, công pháp tăng chiêu (T29)
    d *= skillDmgMul(skillCtx) * skillLuc(skillCtx) * (p.skillMul ?? 1);
  } else {
    d *= masteryHitMul(boCam()) * (p.comboMul ?? 1);
    if (!o.noReact && !o.phu && !skillCtx) {
      lcTrung();
    }
  }
  if (el && p.elMul?.[el]) {
    d *= 1 + p.elMul[el]!;
  }
  d *= passiveDmg(e) * tpDmg(e);
  // cảnh giới ép nhau: kẻ hơn bậc thì đòn mình như gãi ngứa (T55)
  if (e.k != 'coc') {
    const ap = uyAp(e)[0];
    d *= ap;
    if (ap < 0.7 && !e.apBao) {
      e.apBao = true;
      floatText(e.x, e.y - headHeight(e) - 22, 'Cảnh giới áp chế', '#ff9a4a', 1.4);
    }
  }
  if (heldWeapon() == 'quyen') {
    d *= 1 + 0.03 * sealCount('quyen');
  }
  const dau = game.seals.filter((q) => q.e === e).length;
  if (dau) {
    d *= 1 + TINH_AN.dau + TINH_AN.chong * (dau - 1);
  }
  applyDamage(e, d, cr ? '#ffe07a' : el ? ELEMENTS[el].c : '#fff', !!cr);
  const c = el ? ELEMENTS[el].c : '#fff';
  const hy = e.y - (e.k == 'boss' ? 24 : BODY_Y);
  addSparks(e.x, hy, c, cr ? 9 : 5, 120, {
    a: o.a,
  });
  // mỗi quái chỉ một bộ hình trúng đòn (tia, quầng, vạch chéo) trong HIT_VFX_GAP giây: chiêu nhiều
  // phát mà chồng quầng cộng sáng lên quái đang chớp sẽ thành đám mây trắng che mất quái (T23)
  const last = lastHitVfx.get(e) ?? -1;
  if ((game.t - last >= HIT_VFX_GAP || game.t < last) && !manDay(DAY_NHO)) {
    lastHitVfx.set(e, game.t);
    if (cr) {
      playVfx('bao_kich', e.x, hy, { el: el || 'trang', s: 0.42, v: 3.4, r: o.a || 0, a: 0.74, d: DEPTH_TOP + 62 });
    } else {
      playVfx('trung', e.x, hy, { el: el || 'trang', s: 0.45, v: 3.2, r: o.a || 0, a: 0.68, d: DEPTH_TOP + 62, phu: true });
    }
    addFx({
      l: 0.14,
      draw() {
        const k = this.t / 0.14;
        drawSprite('glow', e.x, hy, {
          s: 0.3 * (1 - k) + 0.1,
          t: c,
          a: 0.5 * (1 - k),
          add: 1,
          d: DEPTH_TOP + 60,
        });
        drawSprite('px', e.x, hy, {
          sx: 7 * (1 - k),
          sy: 0.6,
          r: (o.a || 0) + 0.8,
          t: '#ffffff',
          d: DEPTH_TOP + 61,
        });
        drawSprite('px', e.x, hy, {
          sx: 7 * (1 - k),
          sy: 0.6,
          r: (o.a || 0) - 0.8,
          t: '#ffffff',
          d: DEPTH_TOP + 61,
        });
      },
    });
  }
  playSound(cr ? 'crit' : 'punch', cr ? 1 : 1.15, cr ? 0.45 : 0.3);
  const ls = p.lifesteal + (p.rage > 0 ? 0.06 : 0) + (o.lifesteal || 0);
  if (ls) {
    p.hp = Math.min(p.max, p.hp + d * ls);
  }
  const heavy = e.k == 'boss' || e.k == 'coc';
  const hat = heavy ? 0 : lucHat(e, o.stun ?? 0);
  if (o.knockback && o.a !== undefined) {
    e.vx += Math.cos(o.a) * o.knockback * hat;
    e.vy += Math.sin(o.a) * o.knockback * hat;
  }
  if (o.stun && !liDon(e, o.stun)) {
    e.stun = Math.max(e.stun, o.stun * (e.k == 'boss' ? 0.35 : 1));
  }
  if (cr) {
    shakeScreen(2);
    game.stop = Math.max(game.stop, 0.035);
    onCrit(e);
    firePowers('bao', { e, x: e.x, y: e.y });
  }
  if (o.st && el && !e.dead) {
    addStack(e, el);
  }
  if (e.dead || !el || o.noReact) {
    return;
  }
  if (el == 'hoa') {
    e.burn = Math.max(e.burn, 2);
  }
  if (el == 'bang') {
    e.slow = Math.max(e.slow, 1.8);
  }
  if (el == 'phong' && o.a !== undefined) {
    e.vx += Math.cos(o.a) * 60 * hat;
    e.vy += Math.sin(o.a) * 60 * hat;
  }
  if (el == 'moc') {
    p.hp = Math.min(p.max, p.hp + p.max * 0.006);
  }
  if (el == 'thuy') {
    napKhi('trung', 0.8);
  }
  if (el == 'tho') {
    p.shieldHp = Math.min(p.shieldHp + p.max * 0.006, p.max * 0.6);
    p.shieldT = Math.max(p.shieldT, 3);
  }
  if (e.mark && e.mark.el != el && e.reactT <= 0) {
    const k = [e.mark.el, el].sort().join('+');
    if (REACTIONS[k]) {
      e.mark = null;
      e.reactT = 0.5;
      triggerReaction(e, k, a);
      return;
    }
  }
  e.mark = {
    el,
    t: 4,
  };
}

/** Đếm phản ứng nổ cùng lúc, chỉ để vẽ */
let songGame: unknown = null;
let songT = -9;
let songN = 0;

export function triggerReaction(e: Foe, k: string, a: number) {
  const p = game.p;
  const x = e.x;
  const y = e.y;
  const [eu, ev] = k.split('+');
  const u = ELEMENTS[eu].c;
  const v = ELEMENTS[ev].c;
  const R = (co, r, o = {}) =>
    hitArea(x, y, r, co, null, {
      noReact: 1,
      sk: 1,
      ...o,
    });
  if (game.t - (game.reactTextT || -9) > 0.6) {
    game.reactTextT = game.t;
    game.texts.push({
      x,
      y: y - headHeight(e) - 14,
      s: REACTIONS[k][0],
      c: u,
      z: isNarrow() ? 1 : 1.2,
      t: -0.35,
    });
  }
  game.reactions = (game.reactions || 0) + 1;
  noteFeat('phan_ung');
  noteCt('phanUng');
  shakeScreen(4);
  // hai linh căn gặp nhau: sóng chấn pha màu hai hệ dưới đất và tâm nổ chính (T23, T122).
  // nổ dây chuyền trong 0,2 giây chỉ một vụ nổ lớn, các con sau có tia nhỏ để không lóa trắng che nhân vật
  if (game !== songGame || Math.abs(game.t - songT) > 0.2) {
    songGame = game;
    songT = game.t;
    songN = 0;
  }
  const luot = ++songN;
  const chinh = luot === 1;
  if (chinh) {
    playVfx('song_chan', x, y, { tone: mixTone(eu as ElementId, ev as ElementId), rad: 48, v: 1.4, d: GROUND_D + 2 });
    if (k == 'bang+tho' || k == 'moc+phong') {
      playVfx('chop_sang', x, y - BODY_Y, { tone: mixTone(ev as ElementId, eu as ElementId), rad: 14, v: 1.8, phu: true });
    }
  }
  if (k == 'bang+thuy' && chinh) {
    playVfx('vong_bang', x, y, { tone: mixTone('bang', 'thuy'), rad: 52, v: 0.9, d: GROUND_D + 3, light: 36 });
  }
  addSparks(x, y - BODY_Y, u, 14, 170);
  addSparks(x, y - BODY_Y, v, 14, 170);
  if (k == 'hoa+loi') {
    R(1.3, 46);
    if (chinh) {
      burstFx(x, y - BODY_Y, 44, 'hoa');
      pillarFx(x, y, 'loi');
    } else {
      burstFx(x, y - BODY_Y, 14, 'hoa');
    }
    let c = e;
    let n = 0;
    for (const q of game.foes) {
      if (!q.dead && q !== e && dist(e, q) < 110 && n++ < 4) {
        boltFx(c, q, v, BODY_Y, chinh);
        q.burn = 4;
        hitFoe(q, 0.6, null, {
          noReact: 1,
        });
        c = q;
      }
    }
    e.burn = 4;
    playSound('explosion', 1.1, 0.5);
  } else if (k == 'bang+thuy') {
    R(0.6, 54);
    for (const q of game.foes) {
      if (!q.dead && dist(e, q) < 60 + q.r) {
        q.slow = 4;
        q.frozen = q.k == 'boss' ? 0.5 : 1.6;
        q.stun = Math.max(q.stun, q.frozen);
      }
    }
    for (let i = 0; i < 9; i++) {
      const q = i * 2.4;
      const r = 8 + i * 5;
      later(i * 0.03, () => spikeFx(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.62, 'bang', 0.72, 2.4, chinh));
    }
    if (chinh) {
      addFx({
        lay: 0,
        l: 3,
        draw() {
          const k = clamp((3 - this.t) * 0.8, 0, 1);
          gfx.ell(0, '#7cc7da', x, y, 56, 36, 0.11 * k);
          gfx.ring(0, '#e4fbff', x, y, 56, 36, 1.5, 0.34 * k);
        },
      });
    } else {
      burstFx(x, y - BODY_Y, 13, 'bang');
    }
    playSound('freeze', 1, 0.6);
  } else if (k == 'bang+tho') {
    addShield(p.max * 0.12, 5);
    R(0.5, 34);
    if (chinh) {
      ringFx(p.x, p.y, 30, '#cfa468', 0.4);
    }
    for (let i = 0; i < 4; i++) {
      spikeFx(x + Math.cos(i * 1.57) * 16, y + Math.sin(i * 1.57) * 10, 'tho', 0.7, 0.25, chinh);
    }
    playSound('parry', 1, 0.4);
  } else if (k == 'moc+phong') {
    healHero(p.max * 0.05);
    p.haste = Math.max(p.haste, 3);
    R(0.4, 34);
    if (chinh) {
      ringFx(p.x, p.y, 34, '#9be28a', 0.5);
    }
    playSound('level_up', 1.3, 0.3);
  } else if (k == 'bang+hoa') {
    hitFoe(e, 2.6, null, {
      noReact: 1,
      sk: 1,
    });
    if (chinh) {
      burstFx(x, y - BODY_Y, 34, 'hoa');
      spikeFx(x, y + 2, 'bang', 1, 0.25, true);
    } else {
      burstFx(x, y - BODY_Y, 14, 'hoa');
      spikeFx(x, y + 2, 'bang', 1, 0.25, false);
    }
    playSound('explosion', 1.3, 0.5);
  } else if (k == 'hoa+moc') {
    R(0.6, 56);
    if (chinh) {
      burstFx(x, y - BODY_Y, 42, 'hoa');
      for (let i = 0; i < 7; i++) {
        const q = i * 0.9;
        addFx({
          l: 1.5,
          lay: 0,
          draw() {
            drawSprite('bu/hoa/' + (1 - (Math.floor(this.t * 10) % 2)), x + Math.cos(q) * 32, y + Math.sin(q) * 20 - 3, {
              r: -1.57,
              s: 0.42 * Math.min(1, (1.5 - this.t) * 3),
              d: GROUND_D + 6,
            });
          },
        });
      }
    } else {
      burstFx(x, y - BODY_Y, 14, 'hoa');
    }
    for (const q of game.foes) {
      if (!q.dead && dist(e, q) < 62) {
        q.burn = 6;
      }
    }
    playSound('fireball', 0.9, 0.5);
  } else if (k == 'kim+loi') {
    e.sunder = 5;
    hitFoe(e, 1.1, null, {
      noReact: 1,
      sk: 1,
    });
    if (chinh) {
      pillarFx(x, y, 'loi', 1.25);
      burstFx(x, y - BODY_Y, 24, 'kim');
    } else {
      burstFx(x, y - BODY_Y, 14, 'kim');
    }
    playSound('explosion', 1.5, 0.45);
  }
}

/** Đang trong lúc lướt né hoặc vừa lướt xong, còn bất tử */
export const dodging = () => !!game.p.dash?.g || (game.p.invulnT > 0 && game.p.dodgeT > dodgeCd() - DODGE_SAFE);

/** Đòn này có chạm được người không; đang lướt mà thoát thì tính một lần né */
function canBeHurt(): boolean {
  const p = game.p;
  // đang nói chuyện, đang mở bảng hồi sinh hay đang ngưng tụ thân xác thì không bị đánh
  if (
    p.invulnT > 0 ||
    game.over ||
    game.guc ||
    isBangHoiSinh() ||
    isNguyenAnhTu() ||
    game.talk ||
    (game.mode == 'world' && inSafeZone(p, world.zone))
  ) {
    if (p.invulnT > 0 && dodging()) {
      noteDodge();
      onPerfectDodge();
    }
    return false;
  }
  return true;
}

/** d: công của đòn; nang: nhân thêm vào phần sinh lực mất */
export function hurtHero(d: number, nang = 1) {
  if (canBeHurt()) {
    if (isNguyenAnhThoat()) {
      tanNguyenAnh();
      return;
    }
    const p = game.p;
    takeHit(
      ((d * d) / (d + p.df * formMul('df') * (p.steel > 0 ? 1.8 : 1))) *
        HO_THE[heldWeapon()] *
        chiuHuyen() *
        passiveTakeMul() *
        tpChiu() *
        nangTruocTrum(d) *
        nang,
    );
  }
}

/** Sét Thiên Kiếp: mất thẳng một phần sinh lực đầy, không kể phòng thủ; khiên vẫn đỡ (T03). Trả về có trúng không. */
export function smiteHero(share: number): boolean {
  if (!canBeHurt()) {
    return false;
  }
  if (isNguyenAnhThoat()) {
    tanNguyenAnh();
    return true;
  }
  takeHit(game.p.max * share);
  return true;
}

function takeHit(d: number) {
  const p = game.p;
  game.lastCombatT = game.t;
  emit('hurt');
  noteCtBiDanh();
  phanDon();
  if (p.shieldHp > 0) {
    const u = Math.min(p.shieldHp, d);
    p.shieldHp -= u;
    d -= u;
    if (d <= 0) {
      floatText(p.x, p.y - 30, 'chặn', '#f0dc9a');
      // khiên đỡ hết vẫn là bị đánh: hộ thể sau mỗi chiêu (T85) che gần như suốt, không thì nội tại loại này nằm im
      onHurtPassive();
      firePowers('biDanh');
      p.invulnT = 0.15;
      playSound('parry', 1, 0.35);
      return;
    }
  }
  p.hp -= d;
  noteHurt();
  onHurtPassive();
  firePowers('biDanh');
  p.flash = 0.16;
  p.invulnT = 0.35;
  shakeScreen(5);
  playSound('hit_heavy', 0.9, 0.5);
  addSparks(p.x, p.y - BODY_Y, '#ff5a42', 8, 130, {
    b: 1,
  });
  themSoPhu(game.texts, p.x + rand(-6, 6), p.y - 36, '-' + shortNum(d), '#ff8b78', 'mat', 1.1);
  if (p.hp <= 0) {
    p.hp = 0;
    if (game.mode == 'world') {
      if (xuLyGuc()) {
        return;
      }
      emit('guc');
      respawnAtVillage();
    } else if (game.mode != 'fight') {
      p.hp = p.max;
    } else {
      p.dead = 1;
      p.swing = p.dash = null;
      p.form = 0;
      endGame(false);
    }
  }
}

export function endGame(win: boolean) {
  game.over = {
    win,
    t: 0,
  };
  if (win) {
    playSound('level_up', 1, 0.5);
  }
}

export function addStack(e: Foe, el: ElementId) {
  if (!e.sk || e.sk.el != el) {
    e.sk = {
      el,
      n: 0,
      t: 4,
    };
  }
  e.sk.n = Math.min(5, e.sk.n + 1);
  e.sk.t = 4;
}

export const takeStacks = (e: Foe, el: ElementId) => {
  const n = e.sk && e.sk.el == el ? e.sk.n : 0;
  if (n) {
    e.sk = null;
  }
  return n;
};
