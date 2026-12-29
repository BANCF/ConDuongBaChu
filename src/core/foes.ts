// Sinh quái, chọn mục tiêu, AI quái và boss.
import type { Foe, FoeKind, Point, RegionId } from '../types';
import { boomFx, burstFx, clawFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { playSound } from './audio';
import { stepBien } from './bien-di';
import { stepLordOfZone } from './chua-vung';
import { keepBeastInArena, stepBeast } from './linh-thu';
import { keepBachHoInArena, stepBachHo } from './bach-ho';
import { applyDamage, hurtHero } from './damage';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { on } from './events';
import { TAU, angleTo, dist, rand } from './math';
import { keepOutOfSanctuaries } from './packs';
import { prog, realmFactor, uyAp } from './progress';
import { stepRoi } from './roi-thu';
import { isBangHoiSinh } from './hoi-sinh';
import { game } from './state';
import { currentRegion, settle, walkTo } from './world';
import { stepPoison } from './yeu-than';
import { SUC_QUAI } from '../data/canh-gioi';
import { LORDS } from '../data/chua-vung';
import { LORDS_DI, type DiId } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { FOES } from '../data/foes';
import { BEASTS } from '../data/linh-thu';
import { BIEN_DI } from '../data/linh-trieu';
import { QUAI } from '../data/quai';
import { REGIONS } from '../data/regions';
import { veDuong, veVung } from '../render/bao-don';
import { gfx } from '../render/view';

/** Tra mã loại dùng khi đếm nhiệm vụ (vd: Sương Nha Lang Vương đếm là 'da' = Sương Nha Lang). */
export function foeQuestCountKey(e: { k: FoeKind; loai?: string }): string {
  if (e.loai && QUAI[e.loai]) {
    return QUAI[e.loai].countAs;
  }
  return e.k;
}

/** Lấy tên hiển thị của quái (ưu tiên dữ liệu loai trong src/data/quai.ts, sau mới theo vùng). */
export function foeDisplayName(
  e: { k: FoeKind; loai?: string; them?: string; bien?: Foe['bien'] },
  regionId: RegionId = currentRegion(),
): string {
  if (e.bien) {
    return `${BIEN_DI[e.bien.id].n} ${foeDisplayName({ k: e.k, loai: e.loai }, regionId)}`;
  }
  if (e.them) {
    return `${foeDisplayName({ k: e.k, loai: e.loai }, regionId)} ${e.them}`;
  }
  if (e.loai && QUAI[e.loai]) {
    return QUAI[e.loai].name;
  }
  const r = REGIONS[regionId];
  if (e.k === 'boss') {
    return r.boss[1];
  }
  if (e.k === 'truc' || e.k === 'den' || e.k === 'da') {
    return r.foe[e.k][1];
  }
  return FOES[e.k].n;
}

/** Lấy thông tin hình, bóng và chiều cao đầu của quái (ưu tiên loai trước, vùng sau). */
export function foeSpriteInfo(e: { k: FoeKind; loai?: string }, regionId: RegionId = currentRegion()) {
  const isBoss = e.k === 'boss';
  if (e.loai && QUAI[e.loai]) {
    const q = QUAI[e.loai];
    return {
      prefix: (isBoss || q.khungB ? 'b/' : 'm/') as 'b/' | 'm/',
      sprite: q.sprite,
      shadowS: q.shadowS,
      headH: q.headH,
      elite: !!q.elite,
      tint: q.tint,
      scale: q.scale ?? 1,
      art: q.art,
      artN: q.artN ?? 0,
      big: isBoss || !!q.khungB,
      aim: !!q.aim,
      dat: !!q.dat,
    };
  }
  const r = REGIONS[regionId];
  const sp = isBoss ? r.boss[0] : e.k === 'coc' ? 'vdummy' : r.foe[e.k][0];
  return {
    prefix: (isBoss ? 'b/' : 'm/') as 'b/' | 'm/',
    sprite: sp,
    shadowS: isBoss ? 1.75 : 0.8,
    headH: isBoss ? 64 : sp === 'jiangshi' || sp === 'demon' ? 30 : 33,
    elite: isBoss,
    tint: undefined as string | undefined,
    scale: 1,
    art: undefined as string | undefined,
    artN: 0,
    big: isBoss,
    aim: false,
    dat: false,
  };
}

export const foeClass = (e: { k: FoeKind; loai?: string; bien?: Foe['bien'] }): 'thuong' | 'tinhAnh' | 'trum' =>
  e.k == 'boss' ? 'trum' : e.bien || (e.loai && QUAI[e.loai]?.elite) ? 'tinhAnh' : 'thuong';

/** Nhân uy áp cảnh giới vào công của quái (T55); người lên kỳ thì tính lại cho cả bầy đang sống */
function theoUyAp(e: Foe): void {
  const ap = uyAp(e)[1];
  e.at = (e.at / (e.ap ?? 1)) * ap;
  e.ap = ap;
}
on('levelup', () => game?.foes.forEach((e) => e.k != 'coc' && theoUyAp(e)));

/** rs: cảnh giới và kỳ của quái; bỏ trống thì theo người chơi (chế độ đánh đợt cũ) */
export function spawnFoe(k: FoeKind, x: number, y: number, loai?: string, rs?: [number, number]): Foe {
  const spec = loai ? QUAI[loai] : undefined;
  const baseK: FoeKind = spec ? spec.base : k;
  const f = FOES[baseK];
  const [realm, stage] = rs ?? [prog.realm, prog.stage];
  // cọc gỗ không theo cảnh giới
  const rf = baseK == 'coc' ? 1 : realmFactor(realm, stage);
  // ngoài thế giới thì quái khỏe hơn bảng gốc (T55); sân đấu cũ giữ bảng gốc để so vũ khí
  const suc = SUC_QUAI[foeClass({ k: baseK, loai })];
  const [sHp, sAt, nhip] =
    game.mode == 'world' && baseK != 'coc' ? suc[Math.min(suc.length, (realm - 1) * 4 + stage) - 1] : [1, 1, 1];
  const maxHp = Math.round((spec ? (spec.hp ?? Math.round(f.hp * spec.hpMul)) : f.hp) * rf * sHp);
  const atk = Math.round((spec ? (spec.at ?? Math.round(f.at * spec.atMul)) : f.at) * rf * sAt);
  const sp = spec ? f.sp * spec.spMul : f.sp;
  const rad = spec ? spec.r : f.r;
  const e: Foe = {
    k: baseK,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: maxHp,
    max: maxHp,
    at: atk,
    df: f.df * rf,
    realm,
    stage,
    r: rad,
    sp,
    t: rand(1, 2),
    st: 'go',
    flash: 0,
    mark: null,
    burn: 0,
    slow: 0,
    stun: 0,
    frozen: 0,
    sunder: 0,
    strikeT: 0,
    ph: rand(9),
    born: baseK == 'coc' ? 0 : 0.6,
    reactT: 0,
    nhip,
  };
  if (loai && spec) {
    e.loai = loai;
    if (spec.base === 'boss') {
      e.phase = 1;
      e.fightGen = 0;
    }
  }
  if (baseK != 'coc') {
    theoUyAp(e);
  }
  game.foes.push(e);
  return e;
}

export const nearestFoe = (o: Point, r = 1e9, ex?: Foe) => {
  let b = null;
  let bd = r;
  const isWorld = game.mode === 'world';
  for (const e of game.foes) {
    if (!e.dead && !e.retreat && !(isWorld && e.born > 0) && e !== ex) {
      const d = dist(o, e) - e.r;
      if (d < bd) {
        bd = d;
        b = e;
      }
    }
  }
  return b;
};

export const headHeight = (e: Foe) => {
  if (e.loai && QUAI[e.loai]) {
    return QUAI[e.loai].headH;
  }
  return e.k == 'boss' ? 62 : 32;
};

export const pickTarget = (r = 175) =>
  nearestFoe(game.p, r) || {
    x: game.p.x + Math.cos(game.p.aim) * 80,
    y: game.p.y + Math.sin(game.p.aim) * 80,
    r: 0,
    none: 1,
  };

/** Đường đỏ báo trước cú lao thẳng */
export function vachLao(e: Foe): void {
  const { x, y } = e;
  addFx({
    lay: 0,
    l: 0.8,
    draw() {
      if (!e.dead) {
        veDuong(x, y, e.a, 138, 11, Math.min(1, this.t / 0.8), 12);
      }
    },
  });
}

/** Chạy về tới bãi: lành hẳn, lại đi dạo như chưa có gì */
export function veBai(e: Foe): void {
  e.hp = e.max;
  e.retreat = false;
  e.retreatT = 0;
  e.aggro = false;
  e.waitChase = false;
  e.st = 'go';
  e.t = rand(1, 2);
}

export function stepFoe(e: Foe, dt: number) {
  const p = game.p;
  if (e.dead) {
    return;
  }
  if (e.born > 0) {
    e.born -= dt;
    return;
  }
  e.flash -= dt;
  e.reactT -= dt;
  e.strikeT -= dt;
  if (e.sk && (e.sk.t -= dt) <= 0) {
    e.sk = null;
  }
  for (const k of ['slow', 'sunder', 'frozen']) {
    if (e[k] > 0) {
      e[k] -= dt;
    }
  }
  if (e.mark && (e.mark.t -= dt) <= 0) {
    e.mark = null;
  }
  stepPoison(e, dt);
  if (e.dead) {
    return;
  }
  if (e.burn > 0) {
    e.burn -= dt;
    e.burnTick = (e.burnTick || 0) + dt;
    if (rand() < 0.3) {
      addSparks(e.x + rand(-8, 8), e.y - rand(4, 20), '#ff8142', 1, 12, {
        up: 50,
      });
    }
    if (e.burnTick > 0.5) {
      e.burnTick = 0;
      applyDamage(e, p.atk * 0.12 * uyAp(e)[0], '#ff9a5e');
      if (e.dead) {
        return;
      }
    }
  }
  if (e.bien && !e.chu) {
    stepBien(e, dt);
  }
  if (e.k == 'coc') {
    e.hp = e.max;
    e.stun = Math.max(0, e.stun - dt);
    return;
  }
  // đồng đội đang giữ con này: máy mình chỉ dựng lại theo tin (O07B)
  if (e.chu) {
    stepRoi(e, dt);
    return;
  }
  // Đang mở bảng hồi sinh ba lựa chọn: giữ nguyên vị trí và máu quái/trùm để Hồi Hồn Đan đánh tiếp đúng chỗ
  if (isBangHoiSinh() && e.aggro) {
    e.ph += dt * 0.4;
    return;
  }
  if (e.home) {
    // Quái ở xa người chơi khi chưa vào trận thì tính thưa mỗi 4 bước để giữ khung hình cao khi khu có 60 con
    if (!e.aggro && !e.retreat && e.k !== 'boss' && e.burn <= 0 && e.stun <= 0) {
      const ddx = e.x - p.x;
      const ddy = e.y - p.y;
      if (ddx * ddx + ddy * ddy > 460 * 460) {
        e.farTick = ((e.farTick ?? 0) + 1) & 3;
        if (e.farTick !== 0) {
          return;
        }
        dt *= 4;
      }
    }
    if (e.retreat) {
      const ha = angleTo(e, e.home);
      walkTo(e, e.x + Math.cos(ha) * e.sp * 1.6 * dt, e.y + Math.sin(ha) * e.sp * 1.6 * dt);
      e.vx *= 0.88;
      e.vy *= 0.88;
      e.ph += dt * 1.4;
      e.retreatT = (e.retreatT ?? 0) + dt;
      e.hp = Math.min(e.max, e.hp + e.max * 0.5 * dt);
      settle(e, e.r);
      keepOutOfSanctuaries(e);
      if (dist(e, e.home) <= 18 || e.retreatT >= 5) {
        if (dist(e, e.home) > 18) {
          e.x = e.home.x;
          e.y = e.home.y;
        }
        veBai(e);
      }
      return;
    }
    if (!e.aggro) {
      walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
      e.vx *= 0.88;
      e.vy *= 0.88;
      if (e.stun > 0) {
        e.stun -= dt;
      } else if (e.k !== 'boss') {
        const habit = e.nep ?? 'dao';
        if (habit === 'ngu') {
          e.ph += dt * 0.22;
        } else if (habit === 'canh') {
          e.ph += dt * 0.45;
          const dh = dist(e, e.home);
          const guardR = Math.min(34, (e.packR ?? 50) * 0.6);
          if (dh > guardR) {
            const ha = angleTo(e, e.home);
            walkTo(e, e.x + Math.cos(ha) * e.sp * 0.35 * dt, e.y + Math.sin(ha) * e.sp * 0.35 * dt);
          }
        } else {
          // Nếp 'dao': đi vòng quanh trong bãi, thỉnh thoảng dừng
          if ((e.patrolWait ?? 0) > 0) {
            e.patrolWait = (e.patrolWait ?? 0) - dt;
            e.ph += dt * 0.35;
          } else {
            const pr = Math.max(24, (e.packR ?? 55) * 0.85);
            if (!e.patrolPt || dist(e, e.patrolPt) < 12) {
              const ang = rand(TAU);
              const rr = Math.sqrt(rand()) * pr;
              e.patrolPt = { x: e.home.x + Math.cos(ang) * rr, y: e.home.y + Math.sin(ang) * rr };
              e.patrolWait = rand(1.2, 3.0);
            } else {
              const pa = angleTo(e, e.patrolPt);
              const spd = e.sp * 0.36;
              walkTo(e, e.x + Math.cos(pa) * spd * dt, e.y + Math.sin(pa) * spd * dt);
              e.ph += dt * 0.85;
            }
          }
        }
        // Tách nhẹ các quái trong bãi không chồng đúng lên nhau
        for (const o of game.foes) {
          if (o !== e && !o.dead && o.k !== 'boss') {
            const dx = e.x - o.x;
            const dy = e.y - o.y;
            const k = e.r + o.r + 3;
            const d2 = dx * dx + dy * dy;
            if (d2 < k * k && d2 > 0.01) {
              const q = Math.sqrt(d2);
              e.x += (dx / q) * (k - q) * 0.25;
              e.y += (dy / q) * (k - q) * 0.25;
            }
          }
        }
      } else {
        e.ph += dt * 0.4;
      }
      settle(e, e.r);
      keepOutOfSanctuaries(e);
      return;
    }
    // Con thứ 9 trở đi đang chờ chỗ vào nhóm 8: đứng gầm gừ quanh mép, không đứng im như tượng
    if (e.waitChase && e.k !== 'boss') {
      walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
      e.vx *= 0.88;
      e.vy *= 0.88;
      if (e.stun > 0) {
        e.stun -= dt;
      } else {
        const s = e.slow > 0 ? 0.5 : 1;
        const d = dist(e, p);
        const a = angleTo(e, p);
        e.st = 'go';
        e.ph += dt * s * 1.35;
        const ringMin = 108;
        const ringMax = 148;
        let ma = a + (Math.PI / 2) * (Math.sin(e.ph * 0.9) >= 0 ? 1 : -1);
        let mv = e.sp * 0.55;
        if (d < ringMin) {
          ma = a + Math.PI;
          mv = e.sp * 0.72;
        } else if (d > ringMax) {
          ma = a;
          mv = e.sp * 0.68;
        }
        walkTo(e, e.x + Math.cos(ma) * mv * s * dt, e.y + Math.sin(ma) * mv * s * dt);
      }
      for (const o of game.foes) {
        if (o !== e && !o.dead && o.k !== 'boss') {
          const dx = e.x - o.x;
          const dy = e.y - o.y;
          const k = e.r + o.r + 4;
          const d2 = dx * dx + dy * dy;
          if (d2 < k * k && d2 > 0.01) {
            const q = Math.sqrt(d2);
            e.x += (dx / q) * (k - q) * 0.32;
            e.y += (dy / q) * (k - q) * 0.32;
          }
        }
      }
      settle(e, e.r);
      keepOutOfSanctuaries(e);
      return;
    }
  }
  // Hàn Uyên Bạch Hổ (thế giới) tách riêng sang src/core/bach-ho.ts; trùm của fight giữ nguyên 100%
  if (e.loai === 'bach_ho') {
    stepBachHo(e, dt);
    keepBachHoInArena(e);
    if (e.home) {
      keepOutOfSanctuaries(e);
    }
    return;
  }
  // ba linh thú còn lại (T24) dùng chung một bộ đòn ở src/core/linh-thu.ts
  if (e.loai && BEASTS[e.loai]) {
    stepBeast(e, dt);
    keepBeastInArena(e);
    keepOutOfSanctuaries(e);
    return;
  }
  // chúa vùng của khu Trúc Cơ (T35) có bộ đòn riêng ở src/core/chua-vung.ts
  if (e.loai && (LORDS[e.loai] || LORDS_DI[e.loai as DiId])) {
    stepLordOfZone(e, dt);
    keepOutOfSanctuaries(e);
    return;
  }
  walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
  e.vx *= 0.88;
  e.vy *= 0.88;
  if (e.pull && (e.pull.t -= dt) > 0) {
    e.x += (e.pull.x - e.x) * dt * 8;
    e.y += (e.pull.y - e.y) * dt * 8;
  }
  if (e.stun > 0) {
    e.stun -= dt;
    if (e.k != 'boss' && e.st != 'go') {
      e.st = 'go';
      e.t = 1;
    }
    settle(e, e.r);
    return;
  }
  const s = e.slow > 0 ? 0.5 : 1;
  const nghi = e.nhip ?? 1;
  const d = dist(e, p);
  const a = angleTo(e, p);
  e.t -= dt * s;
  e.ph += dt * s;
  const go = (q, v) => walkTo(e, e.x + Math.cos(q) * v * s * dt, e.y + Math.sin(q) * v * s * dt);
  for (const o of game.foes) {
    if (o !== e && !o.dead) {
      const q = dist(e, o);
      const k = e.r + o.r + 2;
      if (q < k && q > 0.1 && e.k != 'boss') {
        e.x += ((e.x - o.x) / q) * (k - q) * 0.3;
        e.y += ((e.y - o.y) / q) * (k - q) * 0.3;
      }
    }
  }
  const warn = (x, y, r, l, f) =>
    addFx({
      lay: 0,
      l,
      draw() {
        const k = this.t / l;
        veVung(x, y, r, k);
      },
      end() {
        if (!e.dead) {
          f();
        }
      },
    });
  if (e.k == 'truc') {
    if (e.st == 'go') {
      if (d > 26) {
        go(a + Math.sin(e.ph * 2) * 0.3, e.sp);
      } else if (e.t <= 0) {
        e.st = 'win';
        e.t = 0.45;
        e.a = a;
      }
    } else if (e.st == 'win') {
      if (e.t <= 0) {
        e.st = 'go';
        e.t = nghi;
        e.strikeT = 0.25;
        e.vx += Math.cos(e.a) * 150;
        e.vy += Math.sin(e.a) * 150;
        if (d < 38) {
          hurtHero(e.at);
        }
        clawFx(e.a, 1, '#ffb0a0', e, 16);
      }
    }
  } else if (e.k == 'den') {
    if (e.st == 'go') {
      if (d < 95) {
        go(a + Math.PI, e.sp);
      } else if (d > 150) {
        go(a, e.sp);
      } else {
        go(a + Math.PI / 2, e.sp * 0.6);
      }
      if (e.t <= 0) {
        e.st = 'win';
        e.t = 0.6;
      }
    } else if (e.t <= 0) {
      e.st = 'go';
      e.t = 2.4 * nghi;
      e.strikeT = 0.3;
      for (let i = -1; i < 2; i++) {
        game.shots.push({
          foe: 1,
          x: e.x,
          y: e.y - 14,
          vx: Math.cos(a + i * 0.28) * 105,
          vy: Math.sin(a + i * 0.28) * 105,
          t: 0,
          l: 3,
          r: 4,
          at: e.at,
          k: 'fire',
          cua: e,
          cong: 1,
        });
      }
      playSound('fireball', 1.4, 0.25);
    }
  } else if (e.k == 'da') {
    if (e.st == 'go') {
      if (d > 34) {
        go(a, e.sp);
      }
      if (e.t <= 0 && d < 170) {
        e.st = 'win';
        e.t = 0.8;
        e.a = a;
        vachLao(e);
      }
    } else if (e.st == 'win') {
      if (e.t <= 0) {
        e.st = 'run';
        e.t = 0.5;
        e.hit = 0;
        playSound('swing', 0.6, 0.3);
      }
    } else {
      go(e.a, 260);
      addSparks(e.x, e.y + 4, '#b8a98c', 2, 36, {
        up: 20,
        b: 1,
      });
      if (!e.hit && d < e.r + 12) {
        e.hit = 1;
        hurtHero(e.at);
      }
      if (e.t <= 0) {
        e.st = 'go';
        e.t = 2.6 * nghi;
      }
    }
  } else if (e.k == 'boss') {
    const rg = e.hp < e.max / 2;
    const el = REGIONS[currentRegion()].el;
    const ec = ELEMENTS[el].c;
    if (rg && !e.rg) {
      e.rg = 1;
      ringFx(e.x, e.y, 100, ec, 0.8);
      burstFx(e.x, e.y - 24, 60, el);
      shakeScreen(10);
      playSound('boss_roar', 0.8, 0.7);
      floatText(e.x, e.y - 76, 'nổi giận', '#ffb35c', 1.4);
    }
    if (e.st == 'go') {
      if (d > 58) {
        go(a, e.sp * (rg ? 1.5 : 1));
      }
      if (e.t <= 0) {
        e.n = (e.n || 0) + 1;
        const k = e.n % 3;
        e.st = 'win';
        e.t = 1;
        e.a = a;
        if (k == 1) {
          const n = rg ? 3 : 1;
          for (let i = 0; i < n; i++) {
            later(i * 0.35, () => {
              if (e.dead) {
                return;
              }
              const x = p.x;
              const y = p.y;
              warn(x, y, 42, 0.85, () => {
                for (let j = 0; j < 7; j++) {
                  const q = (j * TAU) / 6;
                  const R = j ? 26 : 0;
                  if (['bang', 'tho', 'thuy'].includes(el)) {
                    spikeFx(x + Math.cos(q) * R, y + Math.sin(q) * R * 0.7, el, j ? 0.75 : 1.1);
                  } else if (j < 1) {
                    pillarFx(x, y, el, 1.4);
                  }
                }
                boomFx(x, y, 46, el);
                addSparks(x, y, ec, 18, 160, {
                  up: 60,
                  g: 260,
                });
                shakeScreen(8);
                playSound('explosion', 0.8, 0.5);
                if (Math.hypot(p.x - x, (p.y - y) / 0.75) < 44) {
                  hurtHero(e.at);
                }
              });
            });
          }
          e.t = 1 + n * 0.35;
        } else if (k == 2) {
          warn(e.x, e.y, 34, 0.85, () => {
            const n = rg ? 20 : 14;
            e.strikeT = 0.5;
            for (let j = 0; j < (rg ? 2 : 1); j++) {
              later(j * 0.4, () => {
                for (let i = 0; i < n; i++) {
                  const q = (i * TAU) / n + j * 0.16;
                  game.shots.push({
                    foe: 1,
                    x: e.x,
                    y: e.y - 20,
                    vx: Math.cos(q) * 92,
                    vy: Math.sin(q) * 92,
                    t: 0,
                    l: 4,
                    r: 5,
                    at: 22,
                    k: 'stone',
                  });
                }
                burstFx(e.x, e.y - 20, 34, el);
                playSound('fireball', 0.7, 0.5);
              });
            }
          });
          e.t = 1.4;
        } else {
          const x = e.x;
          const y = e.y;
          e.t = 0.95;
          e.st = 'aim';
          addFx({
            lay: 0,
            l: 0.95,
            draw() {
              veDuong(x, y, e.a, 246, 20, Math.min(1, this.t / 0.95), 20);
            },
          });
        }
      }
    } else if (e.st == 'aim') {
      if (e.t <= 0) {
        e.st = 'run';
        e.t = 0.62;
        e.hit = 0;
        playSound('boss_roar', 1.3, 0.5);
      }
    } else if (e.st == 'run') {
      go(e.a, 340);
      shakeScreen(3);
      addSparks(e.x, e.y + 6, ec, 3, 80, {
        up: 40,
      });
      if (!e.hit && d < e.r + 14) {
        e.hit = 1;
        hurtHero(e.at);
      }
      if (e.t <= 0) {
        e.st = 'go';
        e.t = rg ? 1.1 : 1.8;
      }
    } else if (e.t <= 0) {
      e.st = 'go';
      e.t = rg ? 1 : 1.7;
    }
  }
  settle(e, e.r);
  if (e.home) {
    keepOutOfSanctuaries(e);
  }
}
