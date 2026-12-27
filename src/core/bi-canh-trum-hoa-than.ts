// Bộ đòn cho bốn trùm bí cảnh Tinh Không Cổ Chiến Trường (T100): lo_kiem_linh, khoang_chu, han_tuy_vuong, kiep_anh_chu.
// Mỗi trùm có bốn đòn khác hẳn nhau, đổi nhịp ở nửa máu sau và có đòn ăn khớp trực tiếp với luật riêng của bí cảnh đó.
import { boltFx, boomFx, burstFx, dustFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { TRUM_HAN_TUY, TRUM_KHOANG_CHU, TRUM_KIEP_ANH, TRUM_LO_KIEM } from '../data/bi-canh-trum-hoa-than';
import type { ElementId, Foe, Point } from '../types';
import { playSound } from './audio';
import { hold, low, pose, secretRun, type SecretRun } from './bi-canh-goi';
import { htRuleState } from './bi-canh-luat-hoa-than';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { on } from './events';
import { TAU, angleTo, clamp, dist, rand } from './math';
import { game } from './state';
import { isPointInDangerZone, warnStrike } from './vung-do';
import { settle, walkTo, world } from './world';

/** Giữ tập trùm đang hoạt động để hủy sạch đòn hẹn giờ khi rời khu hoặc gục */
const ACTIVE_HT_BOSSES = new Set<Foe>();

/** Dọn sạch mọi nhịp hẹn giờ của bốn trùm Hóa Thần khi đổi khu, đổi chế độ hay gục */
export function donTrumHoaThan(): void {
  for (const e of ACTIVE_HT_BOSSES) {
    e.fightGen = (e.fightGen ?? 0) + 1;
  }
  ACTIVE_HT_BOSSES.clear();
}

on('zone', donTrumHoaThan);
on('mode', donTrumHoaThan);
on('guc', donTrumHoaThan);

function keepInArena(x: number, y: number): Point {
  const w = world.w || 960;
  const h = world.h || 640;
  return { x: clamp(x, 115, w - 115), y: clamp(y, 130, h - 95) };
}

function soon(e: Foe, r: SecretRun, delay: number, fn: () => void): void {
  const gen = e.fightGen ?? 0;
  const runIfAlive = () => {
    if (!e.dead && secretRun() === r && (e.fightGen ?? 0) === gen) {
      fn();
    }
  };
  if (delay <= 0) {
    runIfAlive();
  } else {
    later(delay, runIfAlive);
  }
}

/** Kiểm tra và báo hiệu bước vào nửa máu sau (chỉ kích hoạt một lần mỗi trùm) */
function checkRage(e: Foe, text: string, col: string, el: ElementId): boolean {
  const rage = low(e);
  if (rage && !e.rg) {
    e.rg = 1;
    ringFx(e.x, e.y, 115, col, 0.75, 0);
    burstFx(e.x, e.y - 22, 52, el);
    addSparks(e.x, e.y - 14, col, 18, 170, { up: 55 });
    floatText(e.x, e.y - 84, text, col, 1.35);
    shakeScreen(9);
    playSound('boss_roar', 0.9, 0.6);
  }
  return rage;
}

/** 0 hoặc 1, đổi mỗi vòng bốn đòn: để một đòn lần này ra bên trái thì lần sau ra bên phải */
const luotDon = (e: Foe): number => (((e.n ?? 1) - 1) >> 2) % 2;

/** Khóa đòn cơ bản không vùng đỏ của stepFoe và đếm nhịp chiêu cho bốn trùm mới */
function beginBossTick(e: Foe, dt: number, every: readonly [number, number], rage: boolean): number | null {
  ACTIVE_HT_BOSSES.add(e);
  e.t = 9;
  e.st = 'go';
  if (e.born > 0) {
    return null;
  }
  e.slamT = (e.slamT ?? every[0]) - dt;
  if (e.slamT > 0) {
    return null;
  }
  const idx = (e.n ?? 0) % 4;
  e.n = (e.n ?? 0) + 1;
  e.slamT = every[rage ? 1 : 0];
  return idx;
}

// ================================================================
// 1. Xích Lô Kiếm Khôi (lo_kiem_linh, Đoạn Kiếm Tàn Lô, luật nam_cham)
// ================================================================

function loKiemTuDaoCuc(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_LO_KIEM.tuDaoCuc;
  const warn = q.warn[rage ? 1 : 0];
  const st = htRuleState();
  const rule = r.def.luat?.k === 'nam_cham' ? r.def.luat : undefined;
  const cuc = st?.k === 'nam_cham' ? st.cuc : 1;
  const cx = e.x;
  const cy = e.y;
  hold(e, warn + (rage ? q.stagger + 0.4 : 0.35));
  pose(e, 2, warn);

  const flipPolarity = () => {
    const cur = htRuleState();
    if (cur?.k === 'nam_cham' && rule && !cur.bao) {
      cur.cuc = cur.cuc === 1 ? -1 : 1;
      cur.t = rule.doi;
      const col = cur.cuc === 1 ? '#e8d090' : '#ff8a4a';
      floatText(cx, cy - 76, cur.cuc === 1 ? 'Kim Cực hút' : 'Hỏa Cực đẩy', col, 1.15);
    }
  };

  const castCore = (w: number, doFlip: boolean) => {
    warnStrike(e, { kind: 'circle', x: cx, y: cy, r: q.coreR }, w, q.dmg, () => {
      pose(e, 3, 0.35);
      boomFx(cx, cy, q.coreR, 'hoa');
      ringFx(cx, cy, q.coreR * 1.15, '#ff9c6e', 0.5, 0);
      shakeScreen(8);
      playSound('explosion', 0.85, 0.5);
      if (doFlip) flipPolarity();
    });
  };

  const castBand = (w: number, doFlip: boolean) => {
    warnStrike(e, { kind: 'vanh', x: cx, y: cy, r: q.bandOuterR, innerR: q.bandInnerR }, w, q.dmg, () => {
      pose(e, 3, 0.35);
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10;
        spikeFx(cx + Math.cos(a) * 145, cy + Math.sin(a) * 108, 'kim', 0.85);
      }
      ringFx(cx, cy, q.bandOuterR, '#e8d090', 0.5, 0);
      shakeScreen(7);
      playSound('hit_heavy', 0.85, 0.5);
      if (doFlip) flipPolarity();
    });
  };

  if (!rage) {
    if (cuc === 1) castCore(warn, true);
    else castBand(warn, true);
    return;
  }
  // Nửa máu sau: hai nhịp nối nhau (lõi -> vành khăn, hoặc vành khăn -> lõi theo cực hiện tại) rồi đảo cực
  if (cuc === 1) {
    castCore(warn, false);
    soon(e, r, q.stagger, () => castBand(q.warnNhip2, true));
  } else {
    castBand(warn, false);
    soon(e, r, q.stagger, () => castCore(q.warnNhip2, true));
  }
}

function loKiemBuaRenKep(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_LO_KIEM.buaRenKep;
  const warn = q.warn[rage ? 1 : 0];
  const p = game.p;
  const px = p.x;
  const py = p.y;
  const a = angleTo(e, p);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  for (const side of [-1, 1] as const) {
    const ox = px - ca * 90 - sa * side * q.offset;
    const oy = py - sa * 90 + ca * side * q.offset;
    const ang = a - side * 0.62;
    warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.halfW, a: ang, len: q.len, halfW: q.halfW }, warn, q.dmg, () => {
      pose(e, 3, 0.35);
      for (let i = 0; i < 6; i++) {
        const u = 35 + i * 42;
        spikeFx(ox + Math.cos(ang) * u, oy + Math.sin(ang) * u, 'kim', 0.8);
      }
      if (side > 0) {
        boomFx(px, py, 36, 'hoa');
        shakeScreen(7);
        playSound('hit_heavy', 0.75, 0.55);
      }
    });
  }

  if (rage) {
    soon(e, r, q.stagger, () => {
      const perp = a + Math.PI / 2;
      const ox = px - Math.cos(perp) * (q.crossLen * 0.5);
      const oy = py - Math.sin(perp) * (q.crossLen * 0.5);
      warnStrike(
        e,
        { kind: 'line', x: ox, y: oy, r: q.halfW, a: perp, len: q.crossLen, halfW: q.halfW },
        q.warnNgang,
        q.dmg,
        () => {
          for (let i = 0; i < 6; i++) {
            const u = 28 + i * 42;
            burstFx(ox + Math.cos(perp) * u, oy + Math.sin(perp) * u - 8, 22, 'hoa');
          }
          shakeScreen(6);
          playSound('slash', 0.7, 0.5);
        },
      );
    });
  }
}

function loKiemLoNhamPhun(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_LO_KIEM.loNhamPhun;
  const warn = q.warn[rage ? 1 : 0];
  const p = game.p;
  const rule = r.def.luat?.k === 'nam_cham' ? r.def.luat : undefined;
  const pits: readonly [number, number, number][] = rule
    ? rule.loNong
    : [
        [e.x - 160, e.y - 90, q.pitR],
        [e.x + 160, e.y - 90, q.pitR],
        [e.x - 160, e.y + 90, q.pitR],
        [e.x + 160, e.y + 90, q.pitR],
      ];
  const ordered = [...pits].sort((u, v) => Math.hypot(u[0] - p.x, u[1] - p.y) - Math.hypot(v[0] - p.x, v[1] - p.y));
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  const firePair = (pair: readonly [number, number, number][]) => {
    const tx = game.p.x;
    const ty = game.p.y;
    pair.forEach(([lx, ly, lr], idx) => {
      const ang = Math.atan2(ty - ly, tx - lx);
      const len = Math.min(520, Math.max(q.len, Math.hypot(tx - lx, ty - ly) + 30));
      warnStrike(e, { kind: 'line', x: lx, y: ly, r: q.halfW, a: ang, len, halfW: q.halfW }, warn, q.dmg, () => {
        pose(e, 3, 0.3);
        for (let i = 0; i < 6; i++) {
          const u = 40 + i * 52;
          burstFx(lx + Math.cos(ang) * u, ly + Math.sin(ang) * u - 8, 20, 'hoa');
        }
        boomFx(lx, ly, Math.min(lr, q.pitR), 'hoa');
        if (idx === 0) {
          shakeScreen(6);
          playSound('fireball', 0.85, 0.5);
        }
      });
    });
  };

  firePair(ordered.slice(0, 2));
  if (rage && ordered.length >= 4) {
    soon(e, r, q.stagger, () => firePair(ordered.slice(2, 4)));
  }
}

function loKiemHoanh(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_LO_KIEM.kiemLoHoanh;
  const warn = q.warn[rage ? 1 : 0];
  const a = angleTo(e, game.p);
  const side = luotDon(e) ? 1 : -1;
  const gap1 = a + side * 1.18;
  hold(e, warn + (rage ? q.stagger + 0.35 : 0.35));
  pose(e, 2, warn);

  const cleave = (gapA: number) => {
    warnStrike(
      e,
      { kind: 'ring_gap', x: e.x, y: e.y, r: q.r, innerR: q.innerR, a: gapA, arc: rage ? q.arcP2 : q.arc },
      warn,
      q.dmg,
      () => {
        pose(e, 3, 0.35);
        ringFx(e.x, e.y, q.r, '#ff9c6e', 0.45, 0);
        for (let i = 0; i < 8; i++) {
          const b = gapA + 0.85 + (i * (TAU - 1.7)) / 7;
          burstFx(e.x + Math.cos(b) * (q.r * 0.65), e.y + Math.sin(b) * (q.r * 0.48) - 8, 22, 'kim');
        }
        shakeScreen(7);
        playSound('slash', 0.65, 0.55);
      },
    );
  };

  cleave(gap1);
  if (rage) {
    soon(e, r, q.stagger, () => cleave(gap1 + Math.PI * 0.78));
  }
}

function stepLoKiemLinh(e: Foe, r: SecretRun, dt: number): void {
  const rage = checkRage(e, TRUM_LO_KIEM.rageText, '#ff9c6e', 'hoa');
  const idx = beginBossTick(e, dt, TRUM_LO_KIEM.every, rage);
  if (idx === null) return;
  if (idx === 0) loKiemTuDaoCuc(e, r, rage);
  else if (idx === 1) loKiemBuaRenKep(e, r, rage);
  else if (idx === 2) loKiemLoNhamPhun(e, r, rage);
  else loKiemHoanh(e, r, rage);
}

// ================================================================
// 2. Trầm Khoang Cơ Tướng (khoang_chu, Tinh Vụ Trầm Khoang, luật nghieng_khoang)
// ================================================================

function khoangChuNghiengPhao(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KHOANG_CHU.nghiengPhao;
  const warn = q.warn[rage ? 1 : 0];
  const st = htRuleState();
  const rule = r.def.luat?.k === 'nghieng_khoang' ? r.def.luat : undefined;
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  // Thúc boong sắp nghiêng để người chơi phải chọn cọc xích trống mà bám
  if (st?.k === 'nghieng_khoang' && st.pha === 'yen' && st.t > 1.4) {
    st.t = 1.2;
    floatText(e.x, e.y - 76, 'boong sắp nghiêng', '#78d0ff', 1.1);
  }
  const posts: readonly [number, number][] = rule
    ? rule.coc
    : [
        [300, 260],
        [660, 260],
        [300, 440],
        [660, 440],
      ];
  // Chỉ bắn chéo 2 cọc, luôn chừa 2 cọc còn lại hoàn toàn an toàn
  const pair = luotDon(e) === 0 ? [posts[0], posts[3]] : [posts[1], posts[2]];
  pair.forEach(([cx, cy], idx) => {
    warnStrike(e, { kind: 'circle', x: cx, y: cy, r: q.shellR }, warn, q.dmg, () => {
      pose(e, 3, 0.3);
      boomFx(cx, cy, q.shellR, 'thuy');
      dustFx(cx, cy, 8);
      if (idx === 0) {
        shakeScreen(7);
        playSound('explosion', 0.8, 0.5);
      }
    });
  });

  // Thêm một vạch sóng pháo dọc trục giữa boong theo hướng nghiêng, không chạm 4 cọc
  const huong = st?.k === 'nghieng_khoang' ? st.huong : 0;
  const ang = huong % 2 === 0 ? 0 : Math.PI / 2;
  const ox = 480 - Math.cos(ang) * (q.lineLen * 0.5);
  const oy = 350 - Math.sin(ang) * (q.lineLen * 0.5);
  warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.lineHalfW, a: ang, len: q.lineLen, halfW: q.lineHalfW }, warn, q.dmg, () => {
    for (let i = 0; i < 6; i++) {
      const u = 30 + i * 56;
      ringFx(ox + Math.cos(ang) * u, oy + Math.sin(ang) * u, 28, '#6ec8f0', 0.4, 0);
    }
    playSound('magic_hit', 0.8, 0.45);
  });

  if (rage) {
    soon(e, r, q.stagger, () => {
      const pt = keepInArena(game.p.x, game.p.y);
      warnStrike(e, { kind: 'circle', x: pt.x, y: pt.y, r: q.shellP2R }, q.warnP2, q.dmg, () => {
        boomFx(pt.x, pt.y, q.shellP2R, 'kim');
        shakeScreen(6);
        playSound('explosion', 0.95, 0.45);
      });
    });
  }
}

function khoangChuMocXich(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KHOANG_CHU.mocXich;
  const warn = q.warn[rage ? 1 : 0];
  const a = angleTo(e, game.p);
  const ox = e.x;
  const oy = e.y;
  hold(e, warn + 0.45);
  pose(e, 2, warn);

  const fireChain = (ang: number, main: boolean) => {
    warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.halfW, a: ang, len: q.len, halfW: q.halfW }, warn, q.dmgHook, (dz) => {
      pose(e, 3, 0.35);
      boltFx({ x: ox, y: oy }, { x: ox + Math.cos(ang) * q.len, y: oy + Math.sin(ang) * q.len }, '#78d0ff', 10);
      if (main) {
        shakeScreen(5);
        playSound('swing', 0.65, 0.5);
      }
      if (main && isPointInDangerZone(game.p, dz)) {
        // Kéo nhẹ về phía trùm trong 0,16 giây (không khóa cứng, đang lướt thì thoát) rồi mới báo quạt chém 0,85 giây
        const pa = angleTo(game.p, e);
        addFx({
          l: q.pullDur,
          up(dt) {
            if (!game.p.dash) {
              const step = (q.pullDist * dt) / q.pullDur;
              walkTo(game.p, game.p.x + Math.cos(pa) * step, game.p.y + Math.sin(pa) * step);
              settle(game.p, 10);
            }
          },
          draw() {},
        });
        soon(e, r, q.pullDur, () => {
          const fa = angleTo(e, game.p);
          hold(e, q.fanWarn + 0.2);
          warnStrike(e, { kind: 'fan', x: e.x, y: e.y, r: q.fanR, a: fa, arc: q.fanArc }, q.fanWarn, q.dmgFan, () => {
            pose(e, 3, 0.35);
            burstFx(e.x + Math.cos(fa) * 75, e.y + Math.sin(fa) * 58 - 8, 34, 'kim');
            ringFx(e.x, e.y, q.fanR, '#6ec8f0', 0.4, 0);
            shakeScreen(7);
            playSound('slash', 0.75, 0.55);
          });
        });
      }
    });
  };

  fireChain(a, true);
  if (rage) {
    soon(e, r, 0.45, () => {
      fireChain(a - q.spreadP2, false);
      fireChain(a + q.spreadP2, false);
    });
  }
}

function khoangChuQuatSuong(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KHOANG_CHU.quatSuong;
  const warn = q.warn[rage ? 1 : 0];
  const count = q.count[rage ? 1 : 0];
  const stagger = q.stagger[rage ? 1 : 0];
  const dir = luotDon(e) ? 1 : -1;
  const a0 = angleTo(e, game.p) - dir * q.stepAng;
  hold(e, (count - 1) * stagger + warn + 0.25);
  pose(e, 2, warn);

  for (let i = 0; i < count; i++) {
    soon(e, r, i * stagger, () => {
      const stepIdx = rage && i === count - 1 ? count - 3 : i;
      const ang = a0 + dir * stepIdx * q.stepAng;
      warnStrike(e, { kind: 'fan', x: e.x, y: e.y, r: q.r, a: ang, arc: q.arc }, warn, q.dmg, () => {
        pose(e, 3, 0.28);
        for (let j = 0; j < 3; j++) {
          const u = 65 + j * 58;
          ringFx(e.x + Math.cos(ang) * u, e.y + Math.sin(ang) * u, 28 + j * 8, '#78d0ff', 0.4, 0);
        }
        addSparks(e.x + Math.cos(ang) * 70, e.y + Math.sin(ang) * 56 - 8, '#78d0ff', 14, 160, { a: ang });
        shakeScreen(4);
        playSound('magic_hit', 0.9 + i * 0.08, 0.42);
      });
    });
  }
}

function khoangChuNeoChim(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KHOANG_CHU.neoChim;
  const warn = q.warn[rage ? 1 : 0];
  const waveWarn = q.waveWarn[rage ? 1 : 0];
  const p = game.p;
  const pt1 = keepInArena(p.x, p.y);
  const a = angleTo(e, p) + Math.PI / 2;
  const pts: Point[] = rage
    ? [pt1, keepInArena(pt1.x + Math.cos(a) * q.mirrorDist, pt1.y + Math.sin(a) * q.mirrorDist * 0.8)]
    : [pt1];
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  pts.forEach((pt, idx) => {
    warnStrike(e, { kind: 'circle', x: pt.x, y: pt.y, r: q.coreR }, warn, q.dmgCore, () => {
      pose(e, 3, 0.35);
      pillarFx(pt.x, pt.y, 'kim', 1.15);
      boomFx(pt.x, pt.y, q.coreR, 'thuy');
      if (idx === 0) {
        shakeScreen(8);
        playSound('hit_heavy', 0.7, 0.55);
      }
    });
    soon(e, r, q.stagger, () => {
      warnStrike(e, { kind: 'vanh', x: pt.x, y: pt.y, r: q.bandOuterR, innerR: q.bandInnerR }, waveWarn, q.dmgWave, () => {
        ringFx(pt.x, pt.y, q.bandOuterR, '#6ec8f0', 0.5, 0);
        dustFx(pt.x, pt.y, 10);
        if (idx === 0) {
          shakeScreen(5);
          playSound('magic_hit', 0.7, 0.45);
        }
      });
    });
  });
}

function stepKhoangChu(e: Foe, r: SecretRun, dt: number): void {
  const rage = checkRage(e, TRUM_KHOANG_CHU.rageText, '#6ec8f0', 'thuy');
  const idx = beginBossTick(e, dt, TRUM_KHOANG_CHU.every, rage);
  if (idx === null) return;
  if (idx === 0) khoangChuNghiengPhao(e, r, rage);
  else if (idx === 1) khoangChuMocXich(e, r, rage);
  else if (idx === 2) khoangChuQuatSuong(e, r, rage);
  else khoangChuNeoChim(e, r, rage);
}

// ================================================================
// 3. Hàn Tủy Cốt Mẫu (han_tuy_vuong, Cự Tủy Hàn Cung, luật den_tuy)
// ================================================================

function hanTuyTatDen(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_HAN_TUY.tatDenTuy;
  const warn = q.warn[rage ? 1 : 0];
  const st = htRuleState();
  const rule = r.def.luat?.k === 'den_tuy' ? r.def.luat : undefined;
  const [lx, ly] = st?.k === 'den_tuy' && rule ? rule.den[st.dang] : [e.x, e.y];
  const a = Math.atan2(game.p.y - ly, game.p.x - lx);
  hold(e, warn + 0.3);
  pose(e, 2, warn);

  // Làm đèn tủy mau tới lúc đổi trụ hơn mà vẫn chừa đủ cửa sổ 2,5 giây báo trước
  if (st?.k === 'den_tuy' && st.t > q.minLeftSec) {
    st.t = Math.max(q.minLeftSec, st.t - q.trimSec);
    floatText(lx, ly - 56, 'hàn khí ép đèn', '#9cefd4', 1.05);
  }

  const slices = rage ? [a, a + Math.PI] : [a];
  const arc = rage ? q.arcP2 : q.arcP1;
  slices.forEach((ang, idx) => {
    warnStrike(e, { kind: 'fan', x: lx, y: ly, r: q.r, a: ang, arc }, warn, q.dmg, () => {
      pose(e, 3, 0.35);
      for (let j = -1; j <= 1; j++) {
        const b = ang + j * 0.42;
        spikeFx(lx + Math.cos(b) * 90, ly + Math.sin(b) * 66, 'bang', 0.95);
      }
      if (idx === 0) {
        ringFx(lx, ly, q.r, '#9cefd4', 0.5, 0);
        shakeScreen(7);
        playSound('freeze', 0.85, 0.5);
      }
    });
  });

  if (rage && st?.k === 'den_tuy' && rule) {
    const [nx, ny] = rule.den[st.sap];
    warnStrike(e, { kind: 'circle', x: nx, y: ny, r: q.nextLampR }, warn, q.dmg, () => {
      boomFx(nx, ny, q.nextLampR, 'bang');
      playSound('freeze', 1.15, 0.4);
    });
  }
}

function hanTuyThuongCot(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_HAN_TUY.thuongCot;
  const warn = q.warn[rage ? 1 : 0];
  const coreWarn = q.coreWarn[rage ? 1 : 0];
  const stagger = q.stagger[rage ? 1 : 0];
  const apothem = q.apothem[rage ? 1 : 0];
  const coreR = q.coreR[rage ? 1 : 0];
  const pt = keepInArena(game.p.x, game.p.y);
  const a0 = angleTo(e, pt);
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  // Ba thương băng dựng tam giác bao quanh điểm người đứng, bên trong và ngoài tam giác đều thoáng
  for (let i = 0; i < 3; i++) {
    const th = a0 + (i * TAU) / 3;
    const mx = pt.x + Math.cos(th) * apothem;
    const my = pt.y + Math.sin(th) * apothem;
    const dir = th + Math.PI / 2;
    const ox = mx - Math.cos(dir) * (q.len * 0.5);
    const oy = my - Math.sin(dir) * (q.len * 0.5);
    warnStrike(e, { kind: 'line', x: ox, y: oy, r: q.halfW, a: dir, len: q.len, halfW: q.halfW }, warn, q.dmgWall, () => {
      for (let j = 0; j < 5; j++) {
        const u = 25 + j * 50;
        spikeFx(ox + Math.cos(dir) * u, oy + Math.sin(dir) * u, 'bang', 0.85);
      }
      if (i === 0) {
        pose(e, 3, 0.3);
        shakeScreen(6);
        playSound('freeze', 1.0, 0.45);
      }
    });
  }

  // Nhịp hai: nổ lõi giữa tam giác, buộc bước qua tường thương vừa tan
  soon(e, r, stagger, () => {
    warnStrike(e, { kind: 'circle', x: pt.x, y: pt.y, r: coreR }, coreWarn, q.dmgCore, () => {
      boomFx(pt.x, pt.y, coreR, 'bang');
      ringFx(pt.x, pt.y, coreR * 1.15, '#9cefd4', 0.45, 0);
      shakeScreen(7);
      playSound('explosion', 0.9, 0.45);
    });
  });
}

function hanTuyCotTram(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_HAN_TUY.cotTram;
  const warn = q.warn[rage ? 1 : 0];
  const a = angleTo(e, game.p);
  hold(e, warn + (rage ? q.stagger + 0.35 : 0.3));
  pose(e, 2, warn);

  warnStrike(e, { kind: 'fan', x: e.x, y: e.y, r: q.fanR, a, arc: q.fanArc }, warn, q.dmgFan, () => {
    pose(e, 3, 0.35);
    for (let i = -2; i <= 2; i++) {
      const b = a + i * 0.35;
      spikeFx(e.x + Math.cos(b) * 105, e.y + Math.sin(b) * 78, 'bang', 0.95);
    }
    shakeScreen(6);
    playSound('slash', 0.7, 0.5);
  });

  if (rage) {
    // Đòn nối: ring_gap mở khe đúng phía trước mặt vừa chém xong
    soon(e, r, q.stagger, () => {
      warnStrike(
        e,
        { kind: 'ring_gap', x: e.x, y: e.y, r: q.ringR, innerR: q.ringInnerR, a, arc: q.ringArc },
        q.backWarn,
        q.dmgRing,
        () => {
          pose(e, 3, 0.35);
          ringFx(e.x, e.y, q.ringR, '#9cefd4', 0.5, 0);
          burstFx(e.x - Math.cos(a) * 85, e.y - Math.sin(a) * 64, 34, 'bang');
          shakeScreen(7);
          playSound('hit_heavy', 0.8, 0.5);
        },
      );
    });
  }
}

function hanTuyTuyNo(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_HAN_TUY.tuyNo;
  const warn = q.warn[rage ? 1 : 0];
  const stagger = q.stagger[rage ? 1 : 0];
  const a = angleTo(e, game.p);
  const branches = rage ? [a - q.forkAng, a + q.forkAng] : [a];
  const ox = e.x;
  const oy = e.y;
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  for (let i = 0; i < q.count; i++) {
    soon(e, r, i * stagger, () => {
      const d = q.startDist + i * q.stepDist;
      branches.forEach((b, bi) => {
        const pt = keepInArena(ox + Math.cos(b) * d, oy + Math.sin(b) * d);
        warnStrike(e, { kind: 'circle', x: pt.x, y: pt.y, r: q.r }, warn, q.dmg, () => {
          spikeFx(pt.x, pt.y, 'bang', 1.1);
          ringFx(pt.x, pt.y, q.r, '#9cefd4', 0.4, 0);
          if (bi === 0) {
            playSound('punch', 0.8 + i * 0.08, 0.38);
          }
        });
      });
    });
  }
}

function stepHanTuyVuong(e: Foe, r: SecretRun, dt: number): void {
  const rage = checkRage(e, TRUM_HAN_TUY.rageText, '#9cefd4', 'bang');
  const idx = beginBossTick(e, dt, TRUM_HAN_TUY.every, rage);
  if (idx === null) return;
  if (idx === 0) hanTuyTatDen(e, r, rage);
  else if (idx === 1) hanTuyThuongCot(e, r, rage);
  else if (idx === 2) hanTuyCotTram(e, r, rage);
  else hanTuyTuyNo(e, r, rage);
}

// ================================================================
// 4. Kiếp Ảnh Thiên Vệ (kiep_anh_chu, Đoạn Môn Kiếp Cảnh, luật du_anh_loi)
// ================================================================

function kiepAnhGieoDuAnh(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KIEP_ANH.gieoDuAnh;
  const warn = q.warn[rage ? 1 : 0];
  const count = q.count[rage ? 1 : 0];
  const p = game.p;
  const a0 = angleTo(e, p) + (rand() - 0.5) * 0.4;
  const pts: Point[] = [keepInArena(p.x, p.y)];
  for (let i = 1; i < count; i++) {
    const b = a0 + ((i - 1) * TAU) / (count - 1);
    pts.push(keepInArena(p.x + Math.cos(b) * q.spreadDist, p.y + Math.sin(b) * q.spreadDist * 0.8));
  }
  hold(e, warn + 0.35);
  pose(e, 2, warn);

  pts.forEach((pt, idx) => {
    const delay = rage ? idx * q.stagger : 0;
    soon(e, r, delay, () => {
      warnStrike(e, { kind: 'circle', x: pt.x, y: pt.y, r: q.r }, warn, q.dmg, () => {
        pose(e, 3, 0.3);
        boltFx({ x: pt.x, y: pt.y - 110 }, pt, '#c48cff', 0);
        boomFx(pt.x, pt.y, q.r, 'loi');
        // Ghi thẳng vào hàng đợi dư ảnh của luật du_anh_loi để lặp lại sau 10 giây nếu chưa phá trụ thu lôi
        const st = htRuleState();
        if (st?.k === 'du_anh_loi') {
          if (st.ghi.length >= 8) st.ghi.shift();
          st.ghi.push({ x: pt.x, y: pt.y, at: game.t });
        }
        if (idx === 0) {
          shakeScreen(6);
          playSound('magic_hit', 1.15, 0.48);
        }
      });
    });
  });
}

function kiepAnhBuocLoi(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KIEP_ANH.anhBuocLoi;
  const warn = q.warn[rage ? 1 : 0];
  const sx = e.x;
  const sy = e.y;
  const a = angleTo(e, game.p);
  const dest = keepInArena(sx + Math.cos(a) * q.len, sy + Math.sin(a) * q.len);
  const len = Math.max(80, dist({ x: sx, y: sy }, dest));
  const ang = Math.atan2(dest.y - sy, dest.x - sx);
  hold(e, warn + 0.4);
  pose(e, 2, warn);

  warnStrike(e, { kind: 'line', x: sx, y: sy, r: q.halfW, a: ang, len, halfW: q.halfW }, warn, q.dmg, () => {
    pose(e, 3, 0.35);
    walkTo(e, dest.x, dest.y);
    settle(e, e.r);
    hold(e, 0.35);
    boltFx({ x: sx, y: sy }, { x: e.x, y: e.y }, '#c48cff', 12);
    burstFx(e.x, e.y - 12, 28, 'loi');
    shakeScreen(7);
    playSound('swing', 0.85, 0.55);

    if (rage) {
      // Dư ảnh ở điểm xuất phát chém phản hồi theo góc lệch về phía người chơi
      soon(e, r, q.stagger, () => {
        const ea = angleTo({ x: sx, y: sy }, game.p);
        warnStrike(
          e,
          { kind: 'line', x: sx, y: sy, r: q.halfW, a: ea, len: q.len, halfW: q.halfW },
          q.echoWarn,
          q.dmgEcho,
          () => {
            boltFx({ x: sx, y: sy }, { x: sx + Math.cos(ea) * q.len, y: sy + Math.sin(ea) * q.len }, '#d8b4ff', 10);
            ringFx(sx, sy, 36, '#c48cff', 0.4, 0);
            shakeScreen(5);
            playSound('magic_hit', 1.3, 0.45);
          },
        );
      });
    }
  });
}

function kiepAnhKhucXa(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KIEP_ANH.khucXaLoi;
  const warn = q.warn[rage ? 1 : 0];
  const segs = q.segs[rage ? 1 : 0];
  const side = luotDon(e) ? 1 : -1;
  const nodes: Point[] = [{ x: e.x, y: e.y }];
  let ang = angleTo(e, game.p);
  for (let i = 0; i < segs; i++) {
    const prev = nodes[i];
    const next = keepInArena(prev.x + Math.cos(ang) * q.segLen, prev.y + Math.sin(ang) * q.segLen);
    nodes.push(next);
    ang += (i % 2 === 0 ? side : -side) * q.bendAng;
  }
  hold(e, warn + (segs - 1) * q.stagger + 0.25);
  pose(e, 2, warn);

  for (let i = 0; i < segs; i++) {
    const u = nodes[i];
    const v = nodes[i + 1];
    const segLen = Math.max(60, dist(u, v));
    const segAng = angleTo(u, v);
    soon(e, r, i * q.stagger, () => {
      warnStrike(e, { kind: 'line', x: u.x, y: u.y, r: q.halfW, a: segAng, len: segLen, halfW: q.halfW }, warn, q.dmg, () => {
        pose(e, 3, 0.25);
        boltFx(u, v, '#c48cff', 8);
        pillarFx(v.x, v.y, 'loi', 0.9);
        shakeScreen(5);
        playSound('magic_hit', 1.1 + i * 0.1, 0.45);
      });
    });
  }
}

function kiepAnhVongKiep(e: Foe, r: SecretRun, rage: boolean): void {
  const q = TRUM_KIEP_ANH.vongKiepKhai;
  const warn = q.warn[rage ? 1 : 0];
  const st = htRuleState();
  const cx = e.x;
  const cy = e.y;
  // Hướng khe hở về phía Trụ Thu Lôi còn nguyên gần nhất để gợi lối phá trụ
  let gapA = angleTo(e, game.p) + (luotDon(e) ? 1.25 : -1.25);
  if (st?.k === 'du_anh_loi') {
    const ready = st.tru.filter((t) => t.hoi <= 0 && dist(e, t) > 55);
    if (ready.length) {
      ready.sort((u, v) => dist(e, u) - dist(e, v));
      gapA = angleTo(e, ready[0]);
    }
  }
  hold(e, warn + 0.4);
  pose(e, 2, warn);

  warnStrike(e, { kind: 'ring_gap', x: cx, y: cy, r: q.r, innerR: q.innerR, a: gapA, arc: q.arc }, warn, q.dmg, () => {
    pose(e, 3, 0.35);
    ringFx(cx, cy, q.r, '#c48cff', 0.55, 0);
    for (let i = 0; i < 6; i++) {
      const b = gapA + 0.9 + (i * (TAU - 1.8)) / 5;
      pillarFx(cx + Math.cos(b) * (q.r * 0.68), cy + Math.sin(b) * (q.r * 0.5), 'loi', 0.85);
    }
    shakeScreen(8);
    playSound('explosion', 0.95, 0.55);
  });

  if (rage) {
    soon(e, r, q.stagger, () => {
      warnStrike(e, { kind: 'vanh', x: cx, y: cy, r: q.outerR, innerR: q.outerInnerR }, q.outerWarn, q.dmgOuter, () => {
        ringFx(cx, cy, q.outerR, '#d8b4ff', 0.55, 0);
        shakeScreen(6);
        playSound('magic_hit', 1.25, 0.48);
      });
    });
  }
}

function stepKiepAnhChu(e: Foe, r: SecretRun, dt: number): void {
  const rage = checkRage(e, TRUM_KIEP_ANH.rageText, '#c48cff', 'loi');
  const idx = beginBossTick(e, dt, TRUM_KIEP_ANH.every, rage);
  if (idx === null) return;
  if (idx === 0) kiepAnhGieoDuAnh(e, r, rage);
  else if (idx === 1) kiepAnhBuocLoi(e, r, rage);
  else if (idx === 2) kiepAnhKhucXa(e, r, rage);
  else kiepAnhVongKiep(e, r, rage);
}

/** Bảng bước của bốn trùm bí cảnh Tinh Không Cổ Chiến Trường, rải vào TRUM trong src/core/bi-canh-trum.ts */
export const BUOC_TRUM_HOA_THAN: Record<string, (e: Foe, r: SecretRun, dt: number) => void> = {
  lo_kiem_linh: stepLoKiemLinh,
  khoang_chu: stepKhoangChu,
  han_tuy_vuong: stepHanTuyVuong,
  kiep_anh_chu: stepKiepAnhChu,
};
