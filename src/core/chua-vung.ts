// Chúa vùng (T35, docs/42): mỗi đại lục hai con, bốn khu Hiểm Địa Tứ Lục và bốn khu Thượng Không Phù Châu mỗi khu một con. Đòn nào cũng hiện vùng đỏ trước rồi mới tính trúng, như linh thú (docs/40).
// Trình tự và số đo ở src/data/chua-vung.ts.
import { boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { LORDS, LORD_HIT, type LordKit, type LordMove } from '../data/chua-vung';
import { LORDS_DI, type DiId } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { VFX_SPIKE } from '../data/vfx';
import type { Foe } from '../types';
import { playSound } from './audio';
import { addFire, addTrap } from './bay';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, dist, rand } from './math';
import { LEASH_R } from './packs';
import { build, game } from './state';
import { isLordHoaThan, lordHoaThanEveryMul, onLordHoaThanMove, stepLordHoaThan } from './chua-vung-hoa-than';
import { warnStrike } from './vung-do';
import { settle, walkTo } from './world';
import { gfx } from '../render/view';

const rage = (e: Foe) => e.hp < e.max * 0.5;

/** Bộ đòn của một chúa vùng; Tâm Ảnh trong tháp thì mang hệ của chính người chơi (T43) */
let anh: LordKit | null = null;
export function kitOf(e: Foe): LordKit {
  if (e.loai != 'tam_anh') {
    return LORDS[e.loai!] ?? LORDS_DI[e.loai as DiId];
  }
  const el = build.root[0];
  return anh?.el == el ? anh : (anh = { ...LORDS.tam_anh, el, c: ELEMENTS[el].c });
}

/** Một chùm vật chất trồi lên: gai hoặc cột tùy hệ có hình nào */
function erupt(k: LordKit, x: number, y: number, s: number) {
  if (VFX_SPIKE[k.el]) {
    spikeFx(x, y, k.el, s, 0.2);
  } else {
    pillarFx(x, y, k.el, s);
  }
}

/** Đứng yên ra đòn bấy lâu */
function busy(e: Foe, t: number) {
  e.st = 'win';
  e.t = t;
}

/** Hẹn việc cho chúa vùng: nó gục hoặc đã bỏ trận thì thôi */
function soon(e: Foe, t: number, f: () => void) {
  const gen = e.fightGen ?? 0;
  later(t, () => {
    if (!e.dead && !e.retreat && !e.chu && (e.fightGen ?? 0) === gen) {
      f();
    }
  });
}

const DO: Record<LordMove, (e: Foe, k: LordKit) => void> = {
  lao(e, k) {
    const q = LORD_HIT.lao;
    const n = q.nhip + (rage(e) ? 1 : 0);
    const beat = q.warn + 0.4;
    busy(e, n * beat + q.tho);
    for (let i = 0; i < n; i++) {
      soon(e, i * beat, () => {
        const a = angleTo(e, game.p);
        e.a = a;
        warnStrike(e, { kind: 'line', x: e.x, y: e.y, r: q.half, a, len: q.len, halfW: q.half }, q.warn, q.dmg, () => {
          const x = e.x;
          const y = e.y;
          e.strikeT = 0.35;
          playSound('swing', 0.7, 0.5);
          addFx({
            l: 0.24,
            up() {
              const u = Math.min(1, this.t / 0.24);
              const to = { x: x + Math.cos(a) * q.len * 0.85 * u, y: y + Math.sin(a) * q.len * 0.85 * u };
              // lao tới mép bãi thì dừng, kẻo bị kéo về tổ rồi hồi đầy máu
              if (e.home && dist(to, e.home) > LEASH_R - 50 && dist(to, e.home) > dist(e, e.home)) {
                return;
              }
              e.x = to.x;
              e.y = to.y;
              settle(e, e.r);
              addSparks(e.x, e.y, k.c, 2, 40, { up: 24 });
            },
            draw() {},
          });
        });
      });
    }
  },

  theo(e, k) {
    const q = LORD_HIT.theo;
    const n = q.nhip + (rage(e) ? 2 : 0);
    busy(e, n * q.cach + 0.5);
    for (let i = 0; i < n; i++) {
      soon(e, i * q.cach, () => {
        const { x, y } = game.p;
        warnStrike(e, { kind: 'circle', x, y, r: q.r }, q.warn, q.dmg, () => {
          erupt(k, x, y, 1.1);
          boomFx(x, y, q.r, k.el);
          if (k.lua) {
            addFire(x, y, q.r * 0.7, 3);
          }
          playSound('hit_heavy', 1, 0.35);
        });
      });
    }
  },

  hoa(e, k) {
    const q = LORD_HIT.hoa;
    busy(e, q.warn + 0.4);
    const a0 = angleTo(e, game.p);
    const rings = rage(e) ? 2 : 1;
    for (let j = 0; j < rings; j++) {
      soon(e, j * 0.55, () => {
        for (let i = 0; i < q.so; i++) {
          const a = a0 + ((i + j * 0.5) * TAU) / q.so;
          const x = e.x + Math.cos(a) * q.xa * (1 + j * 0.5);
          const y = e.y + Math.sin(a) * q.xa * (1 + j * 0.5) * 0.75;
          warnStrike(e, { kind: 'circle', x, y, r: q.r }, q.warn, q.dmg, () => {
            erupt(k, x, y, 1);
            burstFx(x, y - 10, 26, k.el);
          });
        }
        playSound('magic_cast', 0.8, 0.4);
      });
    }
  },

  quet(e, k) {
    const q = LORD_HIT.quet;
    busy(e, q.warn * 2 + 0.5);
    const a = angleTo(e, game.p);
    [0, Math.PI].forEach((turn, i) =>
      soon(e, i * (q.warn + 0.15), () => {
        warnStrike(
          e,
          { kind: 'fan', x: e.x, y: e.y, r: q.r, a: a + turn, arc: q.arc * (rage(e) ? 1.25 : 1) },
          q.warn,
          q.dmg,
          () => {
            e.strikeT = 0.35;
            for (let j = -2; j <= 2; j++) {
              const b = a + turn + j * 0.36;
              burstFx(e.x + Math.cos(b) * 92, e.y + Math.sin(b) * 70 - 8, 26, k.el);
            }
            addSparks(e.x + Math.cos(a + turn) * 60, e.y + Math.sin(a + turn) * 46, k.c, 14, 170);
            shakeScreen(5);
            playSound('slash', 0.6, 0.5);
          },
        );
      }),
    );
  },

  dam(e, k) {
    const q = LORD_HIT.dam;
    busy(e, q.warn * 2 + 0.4);
    const { x, y } = e;
    warnStrike(e, { kind: 'circle', x, y, r: q.r }, q.warn, q.dmg, () => {
      e.strikeT = 0.4;
      ringFx(x, y, q.r, k.c, 0.5, 0);
      boomFx(x, y, q.r * 0.8, k.el);
      shakeScreen(8);
      playSound('explosion', 0.7, 0.5);
    });
    // đất nứt lan ra ngoài: ai lùi ra thì phải bước trở vào
    soon(e, q.warn * 0.75, () =>
      warnStrike(e, { kind: 'vanh', x, y, r: q.ngoai, innerR: q.r }, q.warn, q.dmg * 0.9, () => {
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12;
          erupt(k, x + Math.cos(a) * 118, y + Math.sin(a) * 88, 0.85);
        }
        ringFx(x, y, q.ngoai, k.c, 0.5, 0);
        shakeScreen(6);
        playSound('hit_heavy', 0.7, 0.5);
      }),
    );
  },

  luoi(e, k) {
    const q = LORD_HIT.luoi;
    const n = rage(e) ? 3 : 2;
    busy(e, n * (q.warn * 0.8) + 0.5);
    const a0 = angleTo(e, game.p);
    for (let j = 0; j < n; j++) {
      soon(e, j * q.warn * 0.8, () => {
        const a = a0 + (j * Math.PI) / 2 + (j == 2 ? Math.PI / 4 : 0);
        const { x: px, y: py } = game.p;
        for (const s of [-1, 0, 1]) {
          const x = px - Math.cos(a) * (q.len / 2) - Math.sin(a) * s * q.cach;
          const y = py - Math.sin(a) * (q.len / 2) + Math.cos(a) * s * q.cach;
          warnStrike(e, { kind: 'line', x, y, r: q.half, a, len: q.len, halfW: q.half }, q.warn, q.dmg, () => {
            for (let i = 0; i < 6; i++) {
              const u = 30 + i * 56;
              later(i * 0.02, () => burstFx(x + Math.cos(a) * u, y + Math.sin(a) * u - 6, 17, k.el));
            }
            if (!s) {
              shakeScreen(5);
              playSound('magic_hit', 1.2, 0.4);
            }
          });
        }
      });
    }
  },

  xoay(e, k) {
    const q = LORD_HIT.xoay;
    const n = q.nhip + (rage(e) ? 1 : 0);
    busy(e, (n - 1) * q.cach + q.warn + 0.5);
    const a0 = angleTo(e, game.p);
    // lần này xoay thuận thì lần sau xoay ngược
    const turn = (e.n ?? 0) % 2 ? 1 : -1;
    const { x, y } = e;
    for (let j = 0; j < n; j++) {
      soon(e, j * q.cach, () => {
        const a = a0 + j * q.goc * turn;
        const arm = (b: number, from: number, len: number, lead: boolean) => {
          const ox = x + Math.cos(b) * from;
          const oy = y + Math.sin(b) * from;
          warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.half, a: b, len, halfW: q.half }, q.warn, q.dmg, () => {
            for (let u = Math.max(0, -from) + 34; u < len; u += 52) {
              burstFx(ox + Math.cos(b) * u, oy + Math.sin(b) * u - 6, 18, k.el);
            }
            if (lead) {
              e.strikeT = 0.3;
              shakeScreen(4);
              playSound('slash', 0.8, 0.4);
            }
          });
        };
        // một vệt xuyên qua thân, hai vệt ngang bắt đầu ngoài thân nên đứng đâu cũng chỉ trúng một lần mỗi nhịp
        arm(a, -q.len, q.len * 2, true);
        arm(a + Math.PI / 2, q.trong, q.len - q.trong, false);
        arm(a - Math.PI / 2, q.trong, q.len - q.trong, false);
      });
    }
  },

  gom(e, k) {
    const q = LORD_HIT.gom;
    const n = q.vanh.length;
    busy(e, (n - 1) * q.cach + q.warn + 0.4);
    const { x, y } = e;
    q.vanh.forEach((r, i) =>
      soon(e, i * q.cach, () => {
        const trong = q.vanh[i + 1] ?? 0;
        const giua = (r + trong) / 2;
        warnStrike(e, trong ? { kind: 'vanh', x, y, r, innerR: trong } : { kind: 'circle', x, y, r }, q.warn, q.dmg, () => {
          const so = trong ? 12 - i * 3 : 1;
          for (let j = 0; j < so; j++) {
            const a = (j * TAU) / so + i * 0.3;
            erupt(k, x + Math.cos(a) * (trong ? giua : 0), y + Math.sin(a) * (trong ? giua : 0) * 0.78, trong ? 0.8 : 1.3);
          }
          ringFx(x, y, r, k.c, 0.4, 0);
          shakeScreen(4 + i * 2);
          playSound('hit_heavy', 0.7 + i * 0.12, 0.45);
        });
      }),
    );
  },

  tu(e, k) {
    const q = LORD_HIT.tu;
    // nổi giận thì thêm một nhịp chéo góc
    const n = rage(e) ? 3 : 2;
    busy(e, (n - 1) * q.cach + q.warn + 0.4);
    const a0 = angleTo(e, game.p);
    const { x, y } = e;
    for (let j = 0; j < n; j++) {
      soon(e, j * q.cach, () => {
        const a = a0 + (j == 1 ? Math.PI / 2 : j == 2 ? Math.PI / 4 : 0);
        for (const turn of [0, Math.PI]) {
          warnStrike(e, { kind: 'fan', x, y, r: q.r, a: a + turn, arc: q.arc }, q.warn, q.dmg, () => {
            for (let i = -1; i <= 1; i++) {
              const b = a + turn + i * 0.4;
              burstFx(x + Math.cos(b) * 100, y + Math.sin(b) * 76 - 8, 28, k.el);
            }
            if (!turn) {
              e.strikeT = 0.3;
              shakeScreen(5);
              playSound('slash', 0.7, 0.5);
            }
          });
        }
      });
    }
  },

  mua(e, k) {
    const q = LORD_HIT.mua;
    busy(e, q.warn + 0.6);
    // một chỗ rơi ngay người, còn lại rải quanh; cách nhau đủ rộng nên luôn có khe để đứng
    const at = [{ x: game.p.x, y: game.p.y }];
    const so = q.so + (rage(e) ? 3 : 0);
    for (let i = 0; i < so * 8 && at.length < so; i++) {
      const a = rand(TAU);
      const d = 40 + rand(q.xa - 40);
      const o = { x: game.p.x + Math.cos(a) * d, y: game.p.y + Math.sin(a) * d * 0.8 };
      if (at.every((u) => dist(u, o) > q.giua)) {
        at.push(o);
      }
    }
    playSound('magic_cast', 0.7, 0.4);
    at.forEach((o, i) =>
      soon(e, i * 0.05, () =>
        warnStrike(e, { kind: 'circle', x: o.x, y: o.y, r: q.r }, q.warn, q.dmg, () => {
          burstFx(o.x, o.y - 8, 26, k.el);
          addSparks(o.x, o.y - 6, k.c, 5, 90, { up: 50 });
          if (k.rot) {
            addTrap(k.rot, o.x, o.y, q.r * 0.8, q.de);
          }
          if (!i) {
            shakeScreen(5);
            playSound('magic_hit', 0.8, 0.45);
          }
        }),
      ),
    );
  },

  giat(e, k) {
    const q = LORD_HIT.giat;
    const n = q.so + (rage(e) ? 2 : 0);
    busy(e, (n - 1) * q.nhip + q.warn + 0.4);
    const a = angleTo(e, game.p);
    const { x, y } = e;
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    // khe đầu tiên ngay trước mặt người chơi hoặc lệch một bên, rồi đổi bên từng dải
    const ben = (e.n ?? 0) % 2 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      soon(e, i * q.nhip, () => {
        const xa = q.dau + i * q.cach;
        const lech = (i % 2 ? -1 : 1) * ben * q.lech * (i ? 1 : 0);
        const [mx, my] = [x + ca * xa, y + sa * xa];
        for (const s of [-1, 1]) {
          // mỗi dải là hai nửa, bắt đầu từ mép khe rồi kéo ra ngoài
          const ox = mx - sa * (lech + s * (q.khe + 12));
          const oy = my + ca * (lech + s * (q.khe + 12));
          const b = a + (s * Math.PI) / 2;
          const len = q.dai - s * lech;
          warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.half, a: b, len, halfW: q.half }, q.warn, q.dmg, () => {
            for (let u = 10; u < len; u += 40) {
              burstFx(ox + Math.cos(b) * u, oy + Math.sin(b) * u - 6, 15, k.el);
            }
            addSparks(ox + (Math.cos(b) * len) / 2, oy + (Math.sin(b) * len) / 2, k.c, 6, 150);
            if (s > 0) {
              e.strikeT = 0.3;
              shakeScreen(4);
              playSound('slash', 1.1 + i * 0.06, 0.4);
            }
          });
        }
      });
    }
  },

  sao(e, k) {
    const q = LORD_HIT.sao;
    const n = q.so + (rage(e) ? 2 : 0);
    busy(e, (n - 1) * q.nhip + q.warn + 0.5);
    const p = game.p;
    // đang chạy thì đuổi theo hướng chạy, đứng yên thì rơi dọc theo hướng chúa vùng nhìn
    const a = p.moving ? p.ma : angleTo(e, p);
    const { x, y } = p;
    playSound('magic_cast', 1.3, 0.4);
    for (let i = 0; i < n; i++) {
      soon(e, i * q.nhip, () => {
        const X = x + Math.cos(a) * q.cach * i;
        const Y = y + Math.sin(a) * q.cach * i * 0.85;
        warnStrike(e, { kind: 'circle', x: X, y: Y, r: q.r }, q.warn, q.dmg, () => {
          starFall(X, Y, k.c);
          burstFx(X, Y - 8, 26, k.el);
          addSparks(X, Y - 4, k.c, 6, 110, { up: 60 });
          playSound('magic_hit', 1.1 + i * 0.05, 0.3);
          if (!(i % 3)) {
            shakeScreen(4);
          }
        });
      });
    }
  },
};

/** Vệt sao vừa rơi xuống: một vạch sáng chéo từ trên trời, tắt nhanh */
function starFall(x: number, y: number, c: string): void {
  addFx({
    l: 0.32,
    draw() {
      const u = 1 - this.t / 0.32;
      const d = 26 + 90 * u;
      gfx.line(1, c, x + d * 0.42, y - d, x, y - 4, 7 * u, 0.5 * u);
      gfx.line(1, '#ffffff', x + d * 0.42, y - d, x, y - 4, 2.5 * u, 0.95 * u);
      gfx.glow(x, y - 6, 26 * u + 6, c, 0.7 * u);
    },
  });
}

/** Một nhịp của chúa vùng khi đang giao chiến: đi tới, chọn đòn kế tiếp, còn nửa máu thì nhanh hơn */
export function stepLordOfZone(e: Foe, dt: number) {
  const k = kitOf(e);
  const p = game.p;
  walkTo(e, e.x + e.vx * dt, e.y + e.vy * dt);
  e.vx *= 0.8;
  e.vy *= 0.8;
  if (e.stun > 0) {
    // choáng tan nhanh gấp ba, đòn đã báo thì vẫn rơi
    e.stun -= dt * 3;
    settle(e, e.r);
    return;
  }
  const ht = isLordHoaThan(e);
  if (ht) {
    stepLordHoaThan(e, k, dt);
  } else if (rage(e) && !e.rg) {
    e.rg = 1;
    ringFx(e.x, e.y, 110, k.c, 0.8);
    burstFx(e.x, e.y - 24, 54, k.el);
    floatText(e.x, e.y - 84, k.gian, k.c, 1.6);
    shakeScreen(9);
    playSound('boss_roar', 0.9, 0.6);
  }
  const s = e.slow > 0 ? 0.65 : 1;
  const d = dist(e, p);
  const a = angleTo(e, p);
  e.t -= dt * s;
  e.ph += dt * s;
  if (e.st == 'win') {
    if (e.t <= 0) {
      e.st = 'go';
      e.t = k.every * (ht ? lordHoaThanEveryMul(e) : rage(e) ? 0.75 : 1) * (e.nhip ?? 1);
    }
  } else {
    if (d > 62) {
      walkTo(e, e.x + Math.cos(a) * e.sp * s * dt, e.y + Math.sin(a) * e.sp * s * dt);
    }
    if (e.t <= 0 && d < 260) {
      const m = k.moves[(e.n ?? 0) % k.moves.length];
      e.n = (e.n ?? 0) + 1;
      e.a = a;
      DO[m](e, k);
      if (ht) {
        onLordHoaThanMove(e, m, k);
      }
    }
  }
  settle(e, e.r);
}
