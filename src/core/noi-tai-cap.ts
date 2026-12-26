// 17 khuôn nội tại của trang bị Địa, Thiên, Linh cấp (T56, docs/63 mục 2): phần đánh, trạng thái và vẽ.
// Chỉ dùng rand() và game.t của ván chơi; không để lại ấn và không kích phản ứng (NT).
import { QUAI } from '../data/quai';
import { PASSIVES, type KhuonNoiTai, type KhuonTrangThai, type PassiveWhen } from '../data/trang-bi';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { ElementId, Foe, Point } from '../types';
import { playSound } from './audio';
import { BODY_Y } from './constants';
import { addShield, healHero, hitArea, hitFoe } from './damage';
import { addFx, addSparks, later, shakeScreen } from './effects';
import { nearestFoe } from './foes';
import { TAU, clamp, dist, rand } from './math';
import {
  banHatCap,
  mauHe,
  tiengHe,
  veBuffCap,
  veNoCap,
  veSongCap,
  veTiaXich,
  veVat,
  veVongBaoCap,
  veVungCap,
} from './noi-tai-cap-ve';
import { NT, VE_LAI, dich, lay, quanh, ra, song } from './noi-tai-chung';
import { game, napLinh } from './state';
import { walkTo } from './world';

interface SoCap {
  of: unknown;
  tang: Map<string, { n: number; v: number; t: number }>;
  nhanh: Map<string, { v: number; t: number }>;
  an: WeakMap<Foe, { id: string; v: number; t: number }[]>;
}

const taoSo = (of: unknown): SoCap => ({ of, tang: new Map(), nhanh: new Map(), an: new WeakMap() });
let soCap = taoSo(null);
const so = (): SoCap => (soCap.of === game ? soCap : (soCap = taoSo(game)));

/** Như `later`, nhưng 0 giây thì chạy ngay: việc hẹn 0 giây do một việc hẹn khác gọi ra sẽ bị bỏ mất ở cuối nhịp (nhịp sau của kỳ trân) */
const henSau = (d: number, f: () => void): void => void (d > 0 ? later(d, f) : f());

/** Áp trạng thái phụ (choáng, chậm, đốt, đẩy) và đánh một con quái theo khuôn */
function danhCon(e: Foe, v: number, tt?: KhuonTrangThai, a?: number): void {
  if (!song(e)) return;
  if (tt?.cham) e.slow = Math.max(e.slow, tt.cham);
  if (tt?.dot) e.burn = Math.max(e.burn, tt.dot);
  const dir = a ?? Math.atan2(e.y - game.p.y, e.x - game.p.x);
  hitFoe(e, v, null, { ...NT, stun: tt?.choang, a: tt?.day ? dir : undefined, knockback: tt?.day });
}

/** Đánh vùng bán kính r quanh (x, y) và áp đủ trạng thái phụ `tt` */
function danhVung(x: number, y: number, r: number, v: number, tt?: KhuonTrangThai): void {
  if (tt?.cham || tt?.dot) {
    for (const e of quanh({ x, y }, r)) {
      if (tt.cham) e.slow = Math.max(e.slow, tt.cham);
      if (tt.dot) e.burn = Math.max(e.burn, tt.dot);
    }
  }
  if (tt?.day) {
    for (const e of quanh({ x, y }, r)) {
      hitFoe(e, v, null, { ...NT, stun: tt.choang, a: Math.atan2(e.y - y, e.x - x), knockback: tt.day });
    }
    return;
  }
  hitArea(x, y, r, v, null, tt?.choang ? { ...NT, stun: tt.choang } : NT);
}

/** 1. roi: n vật rơi từ trời xuống quanh mục tiêu, mỗi vật gây v công trong bán kính r */
function kRoi(k: KhuonNoiTai, v: number, e?: Foe): boolean | void {
  const tam = e && song(e) ? e : nearestFoe(game.p, 240);
  if (!tam) {
    return false;
  }
  const n = clamp(k.n ?? 3, 1, 9);
  const r = k.r ?? 30;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const cx = tam.x;
  const cy = tam.y;
  const goc0 = rand(TAU);
  const spread = n === 1 ? 0 : Math.min(34, r * 0.8);

  for (let i = 0; i < n; i++) {
    const a = goc0 + (i * TAU) / n;
    const d = spread * (0.55 + 0.45 * (i % 2));
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d * 0.72;
    const cho = i * 0.08;
    const roiT = 0.28;
    const duAm = 0.26;
    const mainLight = i === 0;
    addFx({
      l: cho + roiT + duAm,
      up() {
        if (!this.xong && this.t >= cho + roiT) {
          this.xong = 1;
          danhVung(x, y, r, v, tt);
          banHatCap(he, x, y - 6, n > 4 ? 4 : 8);
          addSparks(x, y - 6, col, n > 4 ? 4 : 8, 100);
          if (mainLight) {
            shakeScreen(n >= 5 ? 4 : 3);
            playSound(tiengHe(he), 1.15, 0.34);
          }
        }
      },
      draw() {
        const dt = this.t - cho;
        if (dt < 0) {
          return;
        }
        if (dt < roiT) {
          const u = dt / roiT;
          const X = x + (1 - u) * 34;
          const Y = y - 10 - (1 - u * u) * 145;
          const rot = Math.atan2(y - Y, x - X);
          veVongBaoCap(he, x, y, r, u);
          veVat(h, he, X, Y, rot, Math.min(30, Math.max(18, r * 0.62)), 0.95, this.t);
          if (mainLight) {
            gfx.light(X, Y, 96, col, 0.65);
          }
          return;
        }
        const u2 = clamp((dt - roiT) / duAm, 0, 1);
        veNoCap(h, he, x, y, r, u2, 0.9);
      },
    });
  }
  playSound('magic_cast', 1.35, 0.28);
}

/** 2. xich: chuyền qua n quái gần, mỗi bước xa nhất r, mỗi con chịu v công */
function kXich(k: KhuonNoiTai, v: number, when: PassiveWhen, e?: Foe): boolean | void {
  const p = game.p;
  const n = clamp(k.n ?? 3, 1, 9);
  const r = k.r ?? 150;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const da = new Set<Foe>();
  const chain: { from: Point; to: Foe }[] = [];
  let tu: Point = { x: p.x, y: p.y - BODY_Y };

  if (when === 'bao' && e && song(e)) {
    da.add(e);
    chain.push({ from: tu, to: e });
    tu = { x: e.x, y: e.y - BODY_Y };
  }
  while (chain.length < n) {
    let best: Foe | null = null;
    let bestD = Infinity;
    for (const q of game.foes) {
      if (!song(q) || da.has(q)) {
        continue;
      }
      const d = dist(q, tu);
      if (d <= r + q.r && d < bestD) {
        best = q;
        bestD = d;
      }
    }
    if (!best) {
      break;
    }
    da.add(best);
    chain.push({ from: tu, to: best });
    tu = { x: best.x, y: best.y - BODY_Y };
  }
  if (!chain.length) {
    return false;
  }

  for (let i = 0; i < chain.length; i++) {
    const seg = chain[i];
    henSau(i * 0.07, () => {
      const x0 = seg.from.x;
      const y0 = seg.from.y;
      const x1 = seg.to.x;
      const y1 = seg.to.y - BODY_Y;
      danhCon(seg.to, v, tt, Math.atan2(y1 - y0, x1 - x0));
      banHatCap(he, x1, y1, 6);
      addFx({
        l: 0.34,
        draw() {
          const u = this.t / 0.34;
          veTiaXich(h, he, x0, y0, x1, y1, u);
          veNoCap(h, he, seg.to.x, seg.to.y, 20, u, 0.78);
        },
      });
    });
  }
  addFx({
    l: 0.3,
    draw() {
      gfx.light(p.x, p.y - 10, 96, col, 0.55 * (1 - this.t / 0.3));
    },
  });
  playSound(tiengHe(he), 1.3, 0.34);
}

/** 3. vung: vùng dưới đất bán kính r tồn tại l giây, n nhịp chia đều, mỗi nhịp v công */
function kVung(k: KhuonNoiTai, v: number, e?: Foe): void {
  const tam = e && song(e) ? { x: e.x, y: e.y } : dich(210);
  const { x, y } = tam;
  const n = clamp(k.n ?? 4, 1, 12);
  const r = k.r ?? 44;
  const L = k.l ?? 3;
  const step = L / n;
  const { he, h, tt } = k;
  let tick = 0;

  addFx({
    lay: 0,
    l: L,
    up() {
      while (tick < n && this.t >= tick * step + 0.08) {
        tick++;
        danhVung(x, y, r, v, tt);
        banHatCap(he, x, y - 6, 5);
      }
    },
    draw() {
      const kFade = ra(this.t, L, 6, 2.5);
      veVungCap(h, he, x, y, r, this.t, L, kFade);
      if (h && h !== 'lua' && h !== 'set' && h !== 'nuoc' && h !== 'bang') {
        veVat(h, he, x, y - 16 - Math.sin(this.t * 3) * 4, this.t * 1.4, Math.min(28, r * 0.55), 0.78 * kFade, this.t);
      }
    },
  });
  playSound(tiengHe(he), 1.05, 0.34);
}

/** 4. song: n vòng sóng lan từ người (lúc bao từ mục tiêu) tới r, mỗi vòng v công, mỗi con 1 lần/vòng */
function kSong(k: KhuonNoiTai, v: number, when: PassiveWhen, e?: Foe): void {
  const goc = when === 'bao' && e && song(e) ? { x: e.x, y: e.y } : { x: game.p.x, y: game.p.y };
  const n = clamp(k.n ?? 1, 1, 5);
  const R = k.r ?? 64;
  const { he, h, tt } = k;
  const col = mauHe(he);

  for (let i = 0; i < n; i++) {
    henSau(i * 0.17, () => {
      const da = new Set<Foe>();
      const dur = 0.44;
      playSound(tiengHe(he), 0.95 + i * 0.16, 0.32);
      addFx({
        l: dur,
        up() {
          const curR = R * Math.min(1, this.t / (dur * 0.85));
          for (const q of quanh(goc, curR)) {
            if (!da.has(q)) {
              da.add(q);
              danhCon(q, v, tt, Math.atan2(q.y - goc.y, q.x - goc.x));
            }
          }
        },
        draw() {
          const u = Math.min(1, this.t / dur);
          const fade = clamp((1 - u) * 2.4, 0, 1);
          veSongCap(h, he, goc.x, goc.y, R, u, fade);
          if (i === 0) {
            gfx.light(goc.x, goc.y - 6, R * 1.6, col, 0.6 * fade);
          }
        },
      });
    });
  }
}

/** 5. lao: n vật lao thẳng tới r, xòe đều trong góc goc độ quanh hướng nhìn, mỗi con tối đa 2 lần/lượt */
function kLao(k: KhuonNoiTai, v: number): void {
  const p = game.p;
  const n = clamp(k.n ?? 1, 1, 9);
  const R = k.r ?? 180;
  const deg = k.goc ?? 0;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const x0 = p.x;
  const y0 = p.y - 10;
  const aim = p.aim;
  const hits = new Map<Foe, number>();
  const L = clamp(0.32 + R / 420, 0.35, 0.65);

  for (let i = 0; i < n; i++) {
    let a = aim;
    if (n > 1) {
      if (deg >= 360) {
        a = aim + (i * TAU) / n;
      } else {
        const span = (deg * Math.PI) / 180;
        a = aim - span * 0.5 + (span * i) / (n - 1);
      }
    }
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const daV = new Set<Foe>();
    const mainLight = i === 0;
    addFx({
      l: L,
      up() {
        const d = Math.min(1, this.t / L) * R;
        const px = x0 + ca * d;
        const py = y0 + sa * d;
        for (const q of quanh({ x: px, y: py + 10 }, 20)) {
          if (daV.has(q)) {
            continue;
          }
          const cnt = hits.get(q) ?? 0;
          if (cnt >= 2) {
            continue;
          }
          daV.add(q);
          hits.set(q, cnt + 1);
          danhCon(q, v, tt, a);
          banHatCap(he, q.x, q.y - BODY_Y, 5);
        }
      },
      draw() {
        const u = Math.min(1, this.t / L);
        const fade = ra(this.t, L, 12, 5);
        const d = u * R;
        const X = x0 + ca * d;
        const Y = y0 + sa * d;
        veVat(h, he, X, Y, a, n === 1 ? 30 : 20, fade, this.t);
        if (mainLight) {
          gfx.light(X, Y, 108, col, 0.62 * fade);
        }
      },
    });
  }
  playSound(tiengHe(he), 1.15, 0.35);
}

/** 6. bay: n vật tự tìm quái gần, v công mỗi vật */
function kBay(k: KhuonNoiTai, v: number): boolean | void {
  const p = game.p;
  const muc = quanh(p, 260);
  if (!muc.length) {
    return false;
  }
  const n = clamp(k.n ?? 2, 1, 9);
  const { he, h, tt } = k;
  const col = mauHe(he);

  for (let i = 0; i < n; i++) {
    let target = muc[i % muc.length];
    const startA = p.aim + (i - (n - 1) * 0.5) * 0.65;
    let x = p.x + Math.cos(startA) * 14;
    let y = p.y - 12 + Math.sin(startA) * 10;
    let vx = Math.cos(startA) * 160;
    let vy = Math.sin(startA) * 160;
    const L = 0.72;
    const mainLight = i === 0;
    addFx({
      l: L,
      up(dt: number) {
        if (this.xong) {
          return;
        }
        if (!song(target)) {
          const khac = nearestFoe({ x, y }, 260);
          if (khac) target = khac;
        }
        if (song(target)) {
          const tx = target.x;
          const ty = target.y - BODY_Y;
          const ang = Math.atan2(ty - y, tx - x);
          const spd = 360;
          vx += (Math.cos(ang) * spd - vx) * Math.min(1, dt * 11);
          vy += (Math.sin(ang) * spd - vy) * Math.min(1, dt * 11);
        }
        x += vx * dt;
        y += vy * dt;
        if (song(target) && (dist({ x, y: y + BODY_Y }, target) < target.r + 16 || this.t >= L - 0.04)) {
          this.xong = 1;
          danhCon(target, v, tt, Math.atan2(vy, vx));
          banHatCap(he, target.x, target.y - BODY_Y, 6);
          addFx({
            l: 0.26,
            draw() {
              veNoCap(h, he, target.x, target.y, 22, this.t / 0.26, 0.85);
            },
          });
          this.t = this.l;
        }
      },
      draw() {
        const a = Math.atan2(vy, vx);
        veVat(h, he, x, y, a, 20, ra(this.t, L, 10, 5), this.t);
        if (mainLight) {
          gfx.light(x, y, 88, col, 0.55);
        }
      },
    });
  }
  playSound('magic_cast', 1.4, 0.3);
}

/** 7. quay: n vật xoay quanh người ở bán kính r trong l giây, chạm quái gây v công (cùng con cách 0,5s) */
function kQuay(k: KhuonNoiTai, v: number): void {
  const p = game.p;
  const n = clamp(k.n ?? 3, 1, 9);
  const r = k.r ?? 34;
  const L = k.l ?? 4;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const lastHit = new WeakMap<Foe, number>();

  addFx({
    l: L,
    up() {
      for (let i = 0; i < n; i++) {
        const a = this.t * 3.8 + (i * TAU) / n;
        const ox = p.x + Math.cos(a) * r;
        const oy = p.y + Math.sin(a) * r * 0.72;
        for (const q of game.foes) {
          if (!song(q)) continue;
          if (dist({ x: ox, y: oy }, q) < 14 + q.r) {
            const prev = lastHit.get(q) ?? -9;
            if (game.t - prev >= 0.5) {
              lastHit.set(q, game.t);
              danhCon(q, v, tt, a + Math.PI * 0.5);
              banHatCap(he, q.x, q.y - BODY_Y, 4);
            }
          }
        }
      }
    },
    draw() {
      const fade = ra(this.t, L, 7, 3);
      // Nửa sau vẽ trước (mờ và dưới nhân vật), nửa trước vẽ sau (rõ và trên nhân vật)
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < n; i++) {
          const a = this.t * 3.8 + (i * TAU) / n;
          const sau = Math.sin(a) < 0;
          if ((pass === 0) !== sau) {
            continue;
          }
          const ox = p.x + Math.cos(a) * r;
          const oy = p.y - 10 + Math.sin(a) * r * 0.65;
          veVat(h, he, ox, oy, a + Math.PI * 0.5, 19, fade, this.t, sau);
        }
      }
      gfx.light(p.x, p.y - 10, r * 2.2, col, 0.45 * fade);
    },
  });
  playSound('magic_cast', 1.2, 0.28);
}

/** 8. no: nổ bán kính r, v công; cho là số giây chờ trước khi nổ tại chỗ cũ */
function kNo(k: KhuonNoiTai, v: number, when: PassiveWhen, e?: Foe): void {
  const tam = e && song(e) ? { x: e.x, y: e.y } : when === 'luot' || when === 'biDanh' ? { x: game.p.x, y: game.p.y } : dich(210);
  const { x, y } = tam;
  const r = k.r ?? 44;
  const cho = k.cho ?? 0;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const boomDur = 0.42;

  addFx({
    l: cho + boomDur,
    up() {
      if (!this.xong && this.t >= cho) {
        this.xong = 1;
        danhVung(x, y, r, v, tt);
        banHatCap(he, x, y - 8, 10);
        addSparks(x, y - 8, col, 10, 120);
        shakeScreen(r >= 55 ? 5 : 3);
        playSound(tiengHe(he), 1.0, 0.38);
      }
    },
    draw() {
      if (this.t < cho) {
        const u = this.t / cho;
        veVongBaoCap(he, x, y, r, u);
        veVat(h, he, x, y - 14, this.t * 4, 22, 0.85, this.t);
        return;
      }
      const u = clamp((this.t - cho) / boomDur, 0, 1);
      veNoCap(h, he, x, y, r, u, 0.94);
      gfx.light(x, y - 6, r * 2.2, col, 0.75 * (1 - u));
    },
  });
}

/** 9. hut: kéo quái thường và tinh anh trong r về giữa trong 0,5 giây rồi nổ v công; trùm không kéo, vẫn chịu nổ */
function kHut(k: KhuonNoiTai, v: number, e?: Foe): boolean | void {
  const tam = e && song(e) ? { x: e.x, y: e.y } : nearestFoe(game.p, 240);
  if (!tam) {
    return false;
  }
  const { x, y } = tam;
  const r = k.r ?? 76;
  const { he, h, tt } = k;
  const col = mauHe(he);
  const PULL = 0.5;
  const BOOM = 0.4;

  playSound('portal', 1.15, 0.35);
  addFx({
    l: PULL + BOOM,
    up(dt: number) {
      if (this.t < PULL) {
        const step = Math.min(1, dt * 4.5);
        for (const q of quanh({ x, y }, r)) {
          if (q.k === 'boss' || q.k === 'coc') {
            continue;
          }
          walkTo(q, q.x + (x - q.x) * step, q.y + (y - q.y) * step);
        }
        return;
      }
      if (!this.xong) {
        this.xong = 1;
        danhVung(x, y, r, v, tt);
        banHatCap(he, x, y - 8, 12);
        addSparks(x, y - 8, col, 12, 140);
        shakeScreen(6);
        playSound(tiengHe(he), 0.9, 0.44);
      }
    },
    draw() {
      if (this.t < PULL) {
        const u = this.t / PULL;
        const cur = r * (1 - u * 0.65);
        veVungCap(h, he, x, y, cur, this.t * 2.2, PULL, 0.85);
        gfx.ring(0, col, x, y, cur, cur * 0.68, 2.2, 0.8);
        gfx.light(x, y - 6, r * 1.8, col, 0.55);
        return;
      }
      const u = clamp((this.t - PULL) / BOOM, 0, 1);
      veNoCap(h, he, x, y, r, u, 0.95);
    },
  });
}

/** 10..15: các khuôn hỗ trợ bản thân (khien, giam, hoi, linh, tang, nhanh) */
function kBuff(id: string, k: KhuonNoiTai, v: number): void {
  const p = game.p;
  const { he } = k;
  const L = k.l ?? 4;
  const s = so();

  if (k.k === 'khien') {
    addShield(p.max * v, L);
    playSound('parry', 1.2, 0.3);
  } else if (k.k === 'giam') {
    // Dùng chung sổ với Kim Giáp Hộ (noi-tai-chung.ts), giữ mức giảm cao nhất đang còn hạn
    const chung = lay();
    chung.giamCap = chung.giamCap.filter((q) => q.t > game.t);
    chung.giamCap.push({ t: game.t + L, v });
    playSound('parry', 1.05, 0.32);
  } else if (k.k === 'hoi') {
    const rate = (p.max * v) / Math.max(0.1, L);
    addFx({
      l: L,
      up(dt: number) {
        if (!p.dead) {
          healHero(rate * dt);
        }
      },
      draw() {
        veBuffCap('hoi', he, p.x, p.y, this.t, ra(this.t, L, 6, 2.5));
      },
    });
    banHatCap(he, p.x, p.y - 8, 8);
    playSound('magic_cast', 1.35, 0.25);
    return;
  } else if (k.k === 'linh') {
    napLinh(p.mpMax * v);
    playSound('magic_cast', 1.5, 0.28);
  } else if (k.k === 'tang') {
    const maxN = clamp(k.n ?? 1, 1, 9);
    const cu = s.tang.get(id);
    const n = cu && cu.t > game.t ? Math.min(maxN, cu.n + 1) : 1;
    s.tang.set(id, { n, v, t: game.t + L });
  } else if (k.k === 'nhanh') {
    s.nhanh.set(id, { v, t: game.t + L });
  }

  const visL = Math.min(L, k.k === 'linh' ? 0.65 : 1.6);
  const loai = k.k as 'khien' | 'giam' | 'linh' | 'tang' | 'nhanh';
  addFx({
    l: visL,
    draw() {
      veBuffCap(loai, he, p.x, p.y, this.t, ra(this.t, visL, 8, 3));
    },
  });
  banHatCap(he, p.x, p.y - 10, 6);
}

/** 16. an: dấu trên quái l giây, nhận thêm v sát thương; nhiều dấu lấy dấu mạnh nhất */
function kAn(id: string, k: KhuonNoiTai, v: number, e?: Foe): boolean | void {
  const q = e && song(e) ? e : nearestFoe(game.p, 240);
  if (!q) {
    return false;
  }
  const L = k.l ?? 4;
  const s = so();
  const list = (s.an.get(q) ?? []).filter((m) => m.t > game.t);
  const old = list.find((m) => m.id === id);
  const hadVis = list.length > 0;
  if (old) {
    old.t = game.t + L;
    old.v = Math.max(old.v, v);
  } else {
    list.push({ id, v, t: game.t + L });
  }
  s.an.set(q, list);
  if (hadVis) {
    return;
  }
  const { he, h } = k;
  const col = mauHe(he);
  addFx({
    l: L + 8,
    up() {
      const cur = s.an.get(q);
      if (q.dead || !cur || !cur.some((m) => m.t > game.t)) {
        this.t = this.l;
      }
    },
    draw() {
      const y = q.y - (q.k === 'boss' ? 32 : BODY_Y + 8);
      veVat(h ?? 'mat', he, q.x, y, this.t * 2, 16, 0.85, this.t);
      gfx.ring(0, col, q.x, q.y, q.r + 10, (q.r + 10) * 0.68, 1.6, 0.65);
    },
  });
  playSound('magic_cast', 1.45, 0.25);
}

/** Gọi khuôn phù hợp cho một nội tại Địa, Thiên, Linh cấp */
export function chayKhuonCap(id: string, k: KhuonNoiTai, v: number, when: PassiveWhen, e?: Foe): boolean | void {
  if (k.k === 'roi') return kRoi(k, v, e);
  if (k.k === 'xich') return kXich(k, v, when, e);
  if (k.k === 'vung') return kVung(k, v, e);
  if (k.k === 'song') return kSong(k, v, when, e);
  if (k.k === 'lao') return kLao(k, v);
  if (k.k === 'bay') return kBay(k, v);
  if (k.k === 'quay') return kQuay(k, v);
  if (k.k === 'no') return kNo(k, v, when, e);
  if (k.k === 'hut') return kHut(k, v, e);
  if (k.k === 'an') return kAn(id, k, v, e);
  if (k.k === 'neu') return;
  kBuff(id, k, v);
}

/** 17. neu + tang + an: phần sát thương cộng thêm vào passiveDmg(e) */
export function damCap(e: Foe, on: Map<string, number>): number {
  const s = so();
  const p = game.p;
  let add = 0;

  // Phần tăng theo tầng (tang)
  for (const [id, slot] of s.tang) {
    if (slot.t > game.t) {
      add += slot.n * slot.v;
    } else {
      s.tang.delete(id);
    }
  }

  // Phần dấu trên quái (an): nhiều dấu thì lấy dấu mạnh nhất, không cộng
  const list = s.an.get(e);
  if (list && list.length) {
    let best = 0;
    for (let i = 0; i < list.length; i++) {
      if (list[i].t > game.t && list[i].v > best) {
        best = list[i].v;
      }
    }
    add += best;
  }

  // Phần điều kiện (neu)
  const hp = e.max > 0 ? e.hp / e.max : 1;
  const myHp = p.max > 0 ? p.hp / p.max : 1;
  const d = dist(e, p);
  const eliteOrBoss = e.k === 'boss' || !!QUAI[e.loai ?? '']?.elite;
  let veHe: ElementId | null = null;

  for (const [id, v] of on) {
    const k = PASSIVES[id]?.khuon;
    if (!k || k.k !== 'neu') {
      continue;
    }
    const ok =
      (k.neu === 'xa' && d > 96) ||
      (k.neu === 'gan' && d < 40) ||
      (k.neu === 'dayMau' && hp > 0.8) ||
      (k.neu === 'yeuMau' && hp < 0.3) ||
      (k.neu === 'minhYeu' && myHp < 0.4) ||
      (k.neu === 'trum' && eliteOrBoss) ||
      (k.neu === 'dot' && e.burn > 0);
    if (ok) {
      add += v;
      veHe ??= k.he;
    }
  }

  if (veHe) {
    const chung = lay();
    const prev = chung.lanVe.get(e) ?? -9;
    if (game.t - prev >= VE_LAI || game.t < prev) {
      chung.lanVe.set(e, game.t);
      const col = mauHe(veHe);
      const he = veHe;
      addFx({
        l: 0.32,
        draw() {
          const u = this.t / 0.32;
          const y = e.y - (e.k === 'boss' ? 24 : BODY_Y);
          veNoCap('sao', he, e.x, y, 22, u, 0.72);
          drawSprite('px', e.x, y, { s: 1.4, r: Math.PI / 4, t: col, a: 1 - u, d: DEPTH_TOP + 6 });
        },
      });
    }
  }

  return add;
}

/** Tốc chạy cộng thêm từ khuôn `nhanh` */
export function tocCap(): number {
  const s = so();
  let add = 0;
  for (const [id, slot] of s.nhanh) {
    if (slot.t > game.t) {
      add += slot.v;
    } else {
      s.nhanh.delete(id);
    }
  }
  return add;
}
