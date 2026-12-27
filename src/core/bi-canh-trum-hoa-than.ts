// Bộ đòn cho bốn trùm bí cảnh Tinh Không Cổ Chiến Trường (T100). File này có hai trùm đầu, hai trùm sau ở bi-canh-trum-hoa-than-b.ts.
// Mỗi trùm có bốn đòn khác hẳn nhau, đổi nhịp ở nửa máu sau và có đòn ăn khớp trực tiếp với luật riêng của bí cảnh đó.
import { boltFx, boomFx, burstFx, dustFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { TRUM_KHOANG_CHU, TRUM_LO_KIEM } from '../data/bi-canh-trum-hoa-than';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { hold, pose, type SecretRun } from './bi-canh-goi';
import { htRuleState } from './bi-canh-luat-hoa-than';
import { addFx, addSparks, floatText, shakeScreen } from './effects';
import { TAU, angleTo } from './math';
import { game } from './state';
import { isPointInDangerZone, warnStrike } from './vung-do';
import { settle, walkTo } from './world';
import { keepInArena, soon, checkRage, beginBossTick, luotDon } from './bi-canh-trum-hoa-than-chung';
import { stepHanTuyVuong, stepKiepAnhChu } from './bi-canh-trum-hoa-than-b';

export { donTrumHoaThan } from './bi-canh-trum-hoa-than-chung';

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

/** Bảng bước của bốn trùm bí cảnh Tinh Không Cổ Chiến Trường, rải vào TRUM trong src/core/bi-canh-trum.ts */
export const BUOC_TRUM_HOA_THAN: Record<string, (e: Foe, r: SecretRun, dt: number) => void> = {
  lo_kiem_linh: stepLoKiemLinh,
  khoang_chu: stepKhoangChu,
  han_tuy_vuong: stepHanTuyVuong,
  kiep_anh_chu: stepKiepAnhChu,
};
