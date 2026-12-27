// Lõi bốn chúa vùng Tinh Không Cổ Chiến Trường (T97, docs/104): đa chặng (2 tới 3 chặng) và bốn luật riêng thu_kiem, song_de, nhip_tim, set_cua.
// Chỉ dùng hàm ngẫu nhiên rand() và đồng hồ game.t; vẽ báo trước bằng fx.ts và net/gfx nét dày lõi sáng, không vẽ chữ.
import { boltFx, boomFx, burstFx, pillarFx, ringFx } from '../combat/fx';
import { LORDS_HOA_THAN_SPEC, type ChuaHoaThanId } from '../data/chua-vung-hoa-than';
import type { LordKit, LordMove } from '../data/chua-vung';
import { net, gfx } from '../render/view';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { addFx, addSparks, later, shakeScreen } from './effects';
import { on } from './events';
import { TAU, angleTo, clamp, dist, rand } from './math';
import { game } from './state';
import { isPointInDangerZone, removeDanger, warnStrike } from './vung-do';
import { settle, walkTo } from './world';

interface KiemCam extends Point {
  a: number;
}

interface BossHtState {
  id: ChuaHoaThanId;
  gen: number;
  chang: number;
  /** đồng hồ chung cho luật riêng */
  cd: number;
  /** đếm nhịp tim (cot_hon) hoặc số lượt xoay/sóng (ham_linh, mon_tuong) */
  nhip: number;
  /** kiếm gãy đã cắm quanh sân (kiem_chu) */
  kiem: KiemCam[];
  /** id các vùng đỏ cần gỡ ngay khi chết hoặc rời khu */
  dz: number[];
}

const STATES = new Map<Foe, BossHtState>();

/** Số đo của bốn luật riêng; mọi thời gian báo trước đều >= 0.9 giây (> 0.7 giây) */
export const HT_BOSS_TUNING = {
  thu_kiem: { warn: 0.95, halfW: 16, dmg: 1.15, can: [3, 5] as const, datMoi: 4.5 },
  song_de: { warn: 1.0, len: 340, halfW: 24, gapHalf: 34, push: 58, dmg: 1.1, moi: [6.4, 5.4, 4.6] as const },
  nhip_tim: { warn: 0.95, moi: [2.2, 1.5] as const, innerR: 72, outerR: 220, coreR: 96, dmg: 1.2 },
  set_cua: { warn: 0.9, len: 300, halfW: 20, offset: 82, dmg: 1.15, moi: [6.0, 5.1, 4.4] as const },
} as const;

export function isLordHoaThan(e: Foe): boolean {
  return !!e.loai && e.loai in LORDS_HOA_THAN_SPEC;
}

/** Hệ số nhịp nghỉ giữa hai đòn thường theo chặng hiện tại */
export function lordHoaThanEveryMul(e: Foe): number {
  const st = STATES.get(e);
  if (!st || st.chang <= 0) {
    return 1;
  }
  return st.chang >= 2 ? 0.65 : 0.78;
}

/** Đọc trạng thái hiện tại để bài kiểm tra chặng, nhịp và số kiếm cắm */
export function lordHoaThanState(e: Foe): Readonly<BossHtState> | undefined {
  return STATES.get(e);
}

/** Gỡ sạch trạng thái và mọi vùng đỏ của một chúa vùng khi chết, bỏ trận hoặc đổi khu */
export function clearLordHoaThan(e?: Foe): void {
  if (e) {
    const st = STATES.get(e);
    if (st) {
      for (const id of st.dz) {
        removeDanger(id);
      }
      st.kiem.length = 0;
      st.dz.length = 0;
      STATES.delete(e);
    }
    return;
  }
  for (const st of STATES.values()) {
    for (const id of st.dz) {
      removeDanger(id);
    }
    st.kiem.length = 0;
    st.dz.length = 0;
  }
  STATES.clear();
}

on('zone', () => clearLordHoaThan());
on('mode', () => clearLordHoaThan());
on('guc', () => clearLordHoaThan());

function stateOf(e: Foe): BossHtState {
  const id = e.loai as ChuaHoaThanId;
  let st = STATES.get(e);
  const gen = e.fightGen ?? 0;
  if (!st || st.id !== id || st.gen !== gen) {
    if (st) {
      clearLordHoaThan(e);
    }
    const initCd =
      id === 'kiem_chu'
        ? HT_BOSS_TUNING.thu_kiem.datMoi
        : id === 'ham_linh'
          ? 3.2
          : id === 'cot_hon'
            ? HT_BOSS_TUNING.nhip_tim.moi[0]
            : 3.0;
    st = { id, gen, chang: 0, cd: initCd, nhip: 0, kiem: [], dz: [] };
    STATES.set(e, st);
  }
  return st;
}

/** Vẽ một đoạn tia báo trước nét dày, viền sáng màu hệ, lõi trắng sáng hơn viền (<= 2 lệnh vẽ) */
function drawGlowLine(x0: number, y0: number, x1: number, y1: number, col: string, w: number, alpha: number): void {
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, w * 0.6, { el: col, alpha });
    return;
  }
  gfx.line(1, col, x0, y0, x1, y1, w, alpha * 0.85);
  gfx.line(1, '#ffffff', x0, y0, x1, y1, Math.max(1.5, w * 0.36), alpha);
}

/** Vẽ vòng tròn nét dày viền sáng + lõi sáng hơn viền (<= 2 lệnh vẽ) */
function drawGlowRing(x: number, y: number, r: number, col: string, w: number, alpha: number): void {
  if (net.bat()) {
    net.song(x, y, r, 0.35, { el: col, det: 0.75, alpha, manh: 1.1 });
    return;
  }
  gfx.ring(0, col, x, y, r, r * 0.75, w, alpha * 0.85);
  gfx.ring(0, '#ffffff', x, y, r * 0.96, r * 0.72, Math.max(1.5, w * 0.38), alpha);
}

function alive(e: Foe, gen: number): boolean {
  return !e.dead && !e.retreat && (e.fightGen ?? 0) === gen;
}

/** Hẹn việc cho luật riêng; delay <= 0 chạy ngay, tự hủy khi chết hoặc rời trận */
function soonHt(e: Foe, gen: number, delay: number, fn: () => void): void {
  if (delay <= 0) {
    if (alive(e, gen)) {
      fn();
    }
    return;
  }
  later(delay, () => {
    if (alive(e, gen)) {
      fn();
    }
  });
}

// ===== 1. Đoạn Nhẫn Kiếm Chủ: Thu kiếm chôn =====

function plantSword(e: Foe, st: BossHtState, k: LordKit, ang: number, d: number): void {
  const maxSwords = HT_BOSS_TUNING.thu_kiem.can[Math.min(1, st.chang)];
  if (st.kiem.length >= maxSwords) {
    return;
  }
  const s: KiemCam = {
    x: e.x + Math.cos(ang) * d,
    y: e.y + Math.sin(ang) * d * 0.82,
    a: ang,
  };
  st.kiem.push(s);
  const gen = st.gen;
  ringFx(s.x, s.y, 24, k.c, 0.35, 0);
  // vẽ lưỡi kiếm cắm trên đất tới khi thu về hoặc chúa gục
  addFx({
    lay: 1,
    l: 60,
    up() {
      if (!alive(e, gen)) {
        clearLordHoaThan(e);
        this.t = 99;
      } else if (!st.kiem.includes(s)) {
        this.t = 99;
      }
    },
    draw() {
      if (!alive(e, gen) || !st.kiem.includes(s)) {
        return;
      }
      drawGlowLine(s.x, s.y - 26, s.x, s.y + 4, k.c, 5.5, 0.9);
      drawGlowRing(s.x, s.y, 12, k.c, 2.6, 0.65);
    },
  });
}

function recallSwords(e: Foe, st: BossHtState, k: LordKit): void {
  const q = HT_BOSS_TUNING.thu_kiem;
  const list = st.kiem.splice(0, st.kiem.length);
  if (!list.length) {
    return;
  }
  const gen = st.gen;
  const wave2At = st.chang >= 1 ? 3 : list.length;
  list.forEach((s, idx) => {
    const delay = idx >= wave2At ? 0.35 : 0;
    soonHt(e, gen, delay, () => {
      const tx = e.x;
      const ty = e.y;
      const a = angleTo(s, { x: tx, y: ty });
      const len = dist(s, { x: tx, y: ty }) + 22;
      addFx({
        lay: 1,
        l: q.warn,
        draw() {
          if (!alive(e, gen)) {
            this.t = 99;
            return;
          }
          const u = clamp(this.t / q.warn, 0, 1);
          drawGlowLine(s.x, s.y - 8, tx, ty - 8, k.c, 4 + 3 * u, 0.55 + 0.45 * u);
        },
      });
      warnStrike(e, { kind: 'line', x: s.x, y: s.y, r: q.halfW, a, len, halfW: q.halfW }, q.warn, q.dmg, () => {
        boltFx(s, { x: tx, y: ty }, k.c, 8);
        burstFx(tx, ty - 12, 24, k.el);
        if (idx === 0) {
          shakeScreen(6);
          playSound('slash', 0.85, 0.5);
        }
      });
    });
  });
}

// ===== 2. Trầm Uyên Hạm Linh: Sóng đè một phía =====

function castWavePush(e: Foe, st: BossHtState, k: LordKit, dir: number, gapSign: number): void {
  const q = HT_BOSS_TUNING.song_de;
  const gen = st.gen;
  const ca = Math.cos(dir);
  const sa = Math.sin(dir);
  // mặt sóng cắt vuông góc với hướng đẩy `dir`, quét qua thân chúa vùng, chừa khe rộng 2 * gapHalf
  const perp = dir + Math.PI / 2;
  const px = Math.cos(perp);
  const py = Math.sin(perp);
  const gapShift = gapSign * 26;
  const mx = e.x + px * gapShift;
  const my = e.y + py * gapShift;
  const segLen = q.len * 0.5 - q.gapHalf;
  for (const side of [-1, 1]) {
    const ox = mx + px * side * q.gapHalf;
    const oy = my + py * side * q.gapHalf;
    const ang = side > 0 ? perp : perp + Math.PI;
    const ex = ox + Math.cos(ang) * segLen;
    const ey = oy + Math.sin(ang) * segLen;
    addFx({
      lay: 1,
      l: q.warn,
      draw() {
        if (!alive(e, gen)) {
          this.t = 99;
          return;
        }
        const u = clamp(this.t / q.warn, 0, 1);
        drawGlowLine(ox, oy, ex, ey, k.c, 6 + 4 * u, 0.5 + 0.45 * u);
      },
    });
    warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.halfW, a: ang, len: segLen, halfW: q.halfW }, q.warn, q.dmg, (dz) => {
      if (isPointInDangerZone(game.p, dz)) {
        // đẩy mượt trong 0,16 giây để warnStrike kịp tính sát thương tại thời điểm sóng chạm trước khi đẩy ra khỏi vùng
        addFx({
          l: 0.16,
          up(dt) {
            if (!game.p.dash) {
              walkTo(game.p, game.p.x + (ca * q.push * dt) / 0.16, game.p.y + (sa * q.push * dt) / 0.16);
              settle(game.p, 10);
            }
          },
          draw() {},
        });
      }
      burstFx((ox + ex) * 0.5, (oy + ey) * 0.5 - 6, 30, k.el);
      ringFx((ox + ex) * 0.5, (oy + ey) * 0.5, 42, k.c, 0.4, 0);
      if (side > 0) {
        shakeScreen(6);
        playSound('magic_hit', 0.75, 0.5);
      }
    });
  }
}

function triggerSongDe(e: Foe, st: BossHtState, k: LordKit): void {
  st.nhip++;
  const baseDir = st.chang === 0 ? 0 : ((st.nhip * Math.PI) / 2) % TAU;
  const sign = st.nhip % 2 ? 1 : -1;
  castWavePush(e, st, k, baseDir, sign);
  if (st.chang >= 2) {
    // chặng ba: sóng thứ hai ngược chiều, khe lệch bên kia
    soonHt(e, st.gen, 0.9, () => castWavePush(e, st, k, baseDir + Math.PI, -sign));
  }
}

// ===== 3. Cự Cốt Đạo Hồn: Nhịp tim cự cốt =====

function triggerHeartbeat(e: Foe, st: BossHtState, k: LordKit): void {
  const q = HT_BOSS_TUNING.nhip_tim;
  st.nhip++;
  const beat = st.nhip % 3;
  if (beat !== 0) {
    // nhịp 1 và 2: báo hiệu tim đập lan vòng, chưa gây sát thương
    ringFx(e.x, e.y, 64 + beat * 26, k.c, 0.45, 0);
    shakeScreen(3);
    playSound('hit_heavy', 0.55 + beat * 0.08, 0.35);
    return;
  }
  const gen = st.gen;
  const bx = e.x;
  const by = e.y;
  // chặng 1 lượt lẻ nổ lõi giữa, còn lại nổ vành ngoài (đứng sát thân thoát)
  const coreHit = st.chang >= 1 && Math.floor(st.nhip / 3) % 2 === 0;
  addFx({
    lay: 0,
    l: q.warn,
    draw() {
      if (!alive(e, gen)) {
        this.t = 99;
        return;
      }
      const u = clamp(this.t / q.warn, 0, 1);
      const rad = coreHit ? q.coreR * (0.45 + 0.55 * u) : q.innerR + (q.outerR - q.innerR) * u;
      drawGlowRing(bx, by, rad, k.c, 5.5, 0.55 + 0.45 * u);
    },
  });
  const spec = coreHit
    ? { kind: 'circle' as const, x: bx, y: by, r: q.coreR }
    : { kind: 'vanh' as const, x: bx, y: by, r: q.outerR, innerR: q.innerR };
  warnStrike(e, spec, q.warn, q.dmg, () => {
    boomFx(bx, by, coreHit ? q.coreR : q.outerR * 0.72, k.el);
    ringFx(bx, by, coreHit ? q.coreR : q.outerR, k.c, 0.5, 0);
    shakeScreen(9);
    playSound('explosion', 0.65, 0.55);
  });
}

// ===== 4. Kiếp Lôi Môn Tướng: Sét giữ cửa trời =====

function castGateBeam(e: Foe, st: BossHtState, k: LordKit, x0: number, y0: number, ang: number, len: number): void {
  const q = HT_BOSS_TUNING.set_cua;
  const gen = st.gen;
  const x1 = x0 + Math.cos(ang) * len;
  const y1 = y0 + Math.sin(ang) * len;
  addFx({
    lay: 1,
    l: q.warn,
    draw() {
      if (!alive(e, gen)) {
        this.t = 99;
        return;
      }
      const u = clamp(this.t / q.warn, 0, 1);
      drawGlowLine(x0, y0, x1, y1, k.c, 5.5 + 3.5 * u, 0.5 + 0.5 * u);
      drawGlowRing(x0, y0, 14, k.c, 3, 0.8);
      drawGlowRing(x1, y1, 14, k.c, 3, 0.8);
    },
  });
  warnStrike(e, { kind: 'line', x: x0, y: y0, r: q.halfW, a: ang, len, halfW: q.halfW }, q.warn, q.dmg, () => {
    boltFx({ x: x0, y: y0 }, { x: x1, y: y1 }, k.c, 6);
    pillarFx(x0, y0, k.el, 0.85);
    pillarFx(x1, y1, k.el, 0.85);
    shakeScreen(6);
    playSound('magic_hit', 1.25, 0.48);
  });
}

function triggerSetCua(e: Foe, st: BossHtState, k: LordKit): void {
  const q = HT_BOSS_TUNING.set_cua;
  st.nhip++;
  const ang = st.chang === 0 ? Math.PI / 2 : (Math.PI / 2 + st.nhip * (Math.PI / 4)) % TAU;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  if (st.chang < 2) {
    // một vạch sét chia đôi sân qua thân chúa vùng
    const x0 = e.x - ca * (q.len * 0.5);
    const y0 = e.y - sa * (q.len * 0.5);
    castGateBeam(e, st, k, x0, y0, ang, q.len);
    return;
  }
  // chặng ba: hai cánh cổng sét song song hai bên thân, chừa hành lang ở giữa
  const px = -sa;
  const py = ca;
  for (const side of [-1, 1]) {
    const cx = e.x + px * side * q.offset;
    const cy = e.y + py * side * q.offset;
    castGateBeam(e, st, k, cx - ca * (q.len * 0.5), cy - sa * (q.len * 0.5), ang, q.len);
  }
}

// ===== Vòng đời gọi từ src/core/chua-vung.ts =====

/** Đổi chặng theo ngưỡng sinh lực trong LORDS_HOA_THAN_SPEC và chạy nhịp luật riêng */
export function stepLordHoaThan(e: Foe, k: LordKit, dt: number): void {
  if (!isLordHoaThan(e)) {
    return;
  }
  if (e.dead || e.retreat) {
    clearLordHoaThan(e);
    return;
  }
  const st = stateOf(e);
  const spec = LORDS_HOA_THAN_SPEC[st.id];
  const ratio = e.hp / Math.max(1, e.max);
  let target = 0;
  for (let i = 1; i < spec.chang.length; i++) {
    if (ratio <= spec.chang[i].tuHp) {
      target = i;
    }
  }
  if (target > st.chang) {
    st.chang = target;
    e.rg = Math.max(e.rg ?? 0, target);
    ringFx(e.x, e.y, 115, k.c, 0.8);
    burstFx(e.x, e.y - 24, 54, k.el);
    addSparks(e.x, e.y - 16, k.c, 18, 160, { up: 60 });
    shakeScreen(9);
    playSound('boss_roar', 0.9 + target * 0.08, 0.6);
  }
  st.cd -= dt;
  if (st.cd > 0) {
    return;
  }
  if (st.id === 'kiem_chu') {
    const a = angleTo(e, game.p) + (rand() - 0.5) * 0.9;
    plantSword(e, st, k, a, 92 + rand() * 48);
    const need = HT_BOSS_TUNING.thu_kiem.can[Math.min(1, st.chang)];
    if (st.kiem.length >= need) {
      recallSwords(e, st, k);
    }
    st.cd = HT_BOSS_TUNING.thu_kiem.datMoi * (st.chang >= 1 ? 0.72 : 1);
  } else if (st.id === 'ham_linh') {
    triggerSongDe(e, st, k);
    st.cd = HT_BOSS_TUNING.song_de.moi[Math.min(2, st.chang)];
  } else if (st.id === 'cot_hon') {
    triggerHeartbeat(e, st, k);
    st.cd = HT_BOSS_TUNING.nhip_tim.moi[Math.min(1, st.chang)];
  } else if (st.id === 'mon_tuong') {
    triggerSetCua(e, st, k);
    st.cd = HT_BOSS_TUNING.set_cua.moi[Math.min(2, st.chang)];
  }
}

/** Gọi sau khi chúa vùng tung một đòn thường: Kiếm Chủ cắm thêm kiếm khi lao hoặc quét */
export function onLordHoaThanMove(e: Foe, move: LordMove, k: LordKit): void {
  if (e.loai !== 'kiem_chu' || (move !== 'lao' && move !== 'quet')) {
    return;
  }
  const st = stateOf(e);
  const a = angleTo(e, game.p) + (rand() - 0.5) * 0.7;
  plantSword(e, st, k, a, 96 + rand() * 44);
  const need = HT_BOSS_TUNING.thu_kiem.can[Math.min(1, st.chang)];
  if (st.kiem.length >= need) {
    recallSwords(e, st, k);
  }
}

/** Cho bài kiểm chủ động kích hoạt một nhịp luật riêng không cần chờ hết đồng hồ */
export function fireLordHoaThanNow(e: Foe, k: LordKit): void {
  if (!isLordHoaThan(e)) {
    return;
  }
  const st = stateOf(e);
  if (st.id === 'kiem_chu') {
    const need = HT_BOSS_TUNING.thu_kiem.can[Math.min(1, st.chang)];
    const a0 = angleTo(e, game.p);
    while (st.kiem.length < need) {
      plantSword(e, st, k, a0 + (st.kiem.length - 1) * 0.45, 118);
    }
    recallSwords(e, st, k);
  } else if (st.id === 'ham_linh') {
    triggerSongDe(e, st, k);
  } else if (st.id === 'cot_hon') {
    st.nhip = 2;
    triggerHeartbeat(e, st, k);
  } else if (st.id === 'mon_tuong') {
    triggerSetCua(e, st, k);
  }
}
