// Hai trùm bí cảnh cuối của Tinh Không (T100): Hàn Tủy Cốt Mẫu và Kiếp Ảnh Thiên Vệ.
import { boltFx, boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { TRUM_HAN_TUY, TRUM_KIEP_ANH } from '../data/bi-canh-trum-hoa-than';
import type { Foe, Point } from '../types';
import { playSound } from './audio';
import { hold, pose, type SecretRun } from './bi-canh-goi';
import { htRuleState } from './bi-canh-luat-hoa-than';
import { floatText, shakeScreen } from './effects';
import { TAU, angleTo, dist, rand } from './math';
import { game } from './state';
import { warnStrike } from './vung-do';
import { settle, walkTo } from './world';
import { keepInArena, soon, checkRage, beginBossTick, luotDon } from './bi-canh-trum-hoa-than-chung';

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

export function stepHanTuyVuong(e: Foe, r: SecretRun, dt: number): void {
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

export function stepKiepAnhChu(e: Foe, r: SecretRun, dt: number): void {
  const rage = checkRage(e, TRUM_KIEP_ANH.rageText, '#c48cff', 'loi');
  const idx = beginBossTick(e, dt, TRUM_KIEP_ANH.every, rage);
  if (idx === null) return;
  if (idx === 0) kiepAnhGieoDuAnh(e, r, rage);
  else if (idx === 1) kiepAnhBuocLoi(e, r, rage);
  else if (idx === 2) kiepAnhKhucXa(e, r, rage);
  else kiepAnhVongKiep(e, r, rage);
}
