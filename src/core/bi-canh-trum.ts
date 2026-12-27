// Trùm bí cảnh của U Nguyên, Hoàng Sa, Hải Châu (T28, docs/32): mỗi trùm một lối đánh, đòn nào cũng có vùng đỏ báo trước.
// Hai trùm của Băng Thiên ở bi-canh-trum-tuyet.ts.
import {
  EMBERS,
  EMBER_BACK,
  EMBER_SEC,
  FLAME_EVERY,
  KING_CALL,
  KING_EVERY,
  KING_LEAP,
  KING_MINIONS,
  KING_R,
  SHADE_HALF,
  SHADE_LEN,
  SHADE_MO,
  SHADE_THAT,
  SHADE_WARN,
  VINE_EVERY,
  VINE_HALF,
  VINE_LEN,
  VINE_RING,
  VINE_WARN,
  WHALE_BITE,
  WHALE_CHASE,
  WHALE_HALF,
  WHALE_SPEED,
  WHALE_STUN,
  WHALE_WARN,
} from '../data/bi-canh-moi';
import { boomFx, burstFx, ringFx, spikeFx } from '../combat/fx';
import { drawSprite } from '../render/view';
import type { Foe } from '../types';
import { playSound } from './audio';
import { hold, low, pose, secretFoes, spawnGroup, type SecretRun } from './bi-canh-goi';
import { BUOC_TRUM_HOA_THAN } from './bi-canh-trum-hoa-than';
import { stepGuard, stepLord } from './bi-canh-trum-tuyet';
import { killFoe } from './damage';
import { addFx, addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, clamp, dist } from './math';
import { game } from './state';
import { world } from './world';
import { danTrum, registerDanger, removeDanger, warnStrike } from './vung-do';

/** Đằng Yêu: mọc rễ giữa sân, không đi đâu được. Rễ trồi thành hàng, quất vòng quanh gốc, đâm lên dưới chân người đứng xa. */
function stepVine(e: Foe, dt: number) {
  e.t = 9;
  hold(e, 0.1, { x: e.holdX ?? e.x, y: e.holdY ?? e.y });
  e.slamT = (e.slamT ?? 2) - dt;
  const p = game.p;
  const d = dist(e, p);
  if (e.slamT > 0) {
    return;
  }
  if (d > VINE_LEN + 20) {
    e.slamT = 0.4;
    return;
  }
  const rage = low(e);
  if (rage && !e.goiT) {
    // vào nửa máu sau thì gọi rết ra một lần
    e.goiT = 1;
    const def = { spawnPts: [[e.x, e.y]] } as unknown as SecretRun['def'];
    spawnGroup(def, { k: 'da', loai: 'bich_ngo', n: 3, realm: e.realm ?? 1, stage: 2 }, false, e);
    floatText(e.x, e.y - 80, 'rễ rung lên', '#c8f08a', 1.2);
    playSound('boss_roar', 0.7, 0.5);
  }
  e.n = (e.n ?? 0) + 1;
  e.slamT = VINE_EVERY * (rage ? 0.75 : 1);
  pose(e, 2, VINE_WARN);
  if (d < VINE_RING + 14 && e.n % 2 == 1) {
    warnStrike(e, { kind: 'circle', x: e.x, y: e.y, r: VINE_RING }, VINE_WARN, 1.9, () => {
      pose(e, 3, 0.4);
      for (let i = 0; i < 10; i++) {
        const q = (i * TAU) / 10;
        spikeFx(e.x + Math.cos(q) * VINE_RING * 0.72, e.y + Math.sin(q) * VINE_RING * 0.54, 'moc', 0.8);
      }
      ringFx(e.x, e.y, VINE_RING, '#9be28a', 0.5, 0);
      shakeScreen(7);
      playSound('hit_heavy', 0.8, 0.5);
    });
    return;
  }
  if (e.n % 3 == 0) {
    // đâm lên dưới chân, mỗi nhịp một chỗ người vừa đứng
    for (let i = 0; i < (rage ? 3 : 2); i++) {
      later(i * 0.5, () => {
        if (e.dead) {
          return;
        }
        const x = p.x;
        const y = p.y;
        warnStrike(e, { kind: 'circle', x, y, r: 36 }, 0.85, 1.6, () => {
          pose(e, 3, 0.3);
          spikeFx(x, y, 'moc', 1.15);
          spikeFx(x - 15, y + 5, 'moc', 0.75);
          spikeFx(x + 15, y + 4, 'moc', 0.75);
          playSound('punch', 0.7, 0.4);
        });
      });
    }
    return;
  }
  const a = angleTo(e, p);
  for (const b of rage ? [a - 0.5, a, a + 0.5] : [a]) {
    warnStrike(e, { kind: 'line', x: e.x, y: e.y, r: VINE_HALF, a: b, len: VINE_LEN, halfW: VINE_HALF }, VINE_WARN, 1.8, () => {
      pose(e, 3, 0.4);
      for (let i = 0; i < 9; i++) {
        const q = 40 + i * 33;
        later(i * 0.025, () => spikeFx(e.x + Math.cos(b) * q, e.y + Math.sin(b) * q, 'moc', 0.85));
      }
      shakeScreen(5);
      playSound('slash', 0.7, 0.45);
    });
  }
}

const minions = (loai: string) => game.foes.filter((e) => e.secret && !e.dead && e.loai === loai);

/** Thi Vương: nhảy lên cao rồi đập xuống chỗ người đang đứng, cứ tám giây dựng dậy hai xác khô */
function stepCorpseKing(e: Foe, r: SecretRun, dt: number) {
  const p = game.p;
  e.goiT = (e.goiT ?? KING_CALL * 0.6) - dt;
  if (e.goiT <= 0) {
    e.goiT = KING_CALL;
    const room = KING_MINIONS - minions('sa_thi').length;
    if (room > 0) {
      for (const m of spawnGroup(r.def, { k: 'truc', loai: 'sa_thi', n: Math.min(2, room), realm: e.realm ?? 1, stage: 2 })) {
        ringFx(m.x, m.y, 26, '#ffdf9a', 0.6, 0);
      }
      floatText(e.x, e.y - 70, 'dậy đi', '#ffdf9a', 1.1);
      playSound('portal', 0.6, 0.4);
    }
  }
  if (e.pha === 'nhay') {
    e.phaT = (e.phaT ?? 0) + dt;
    const k = clamp(e.phaT / KING_LEAP, 0, 1);
    e.cao = Math.sin(k * Math.PI) * 74;
    e.t = 0.8;
    return;
  }
  e.cao = 0;
  e.slamT = (e.slamT ?? KING_EVERY) - dt;
  if (e.slamT > 0) {
    return;
  }
  const twice = low(e) && (e.n ?? 0) % 2 == 0;
  e.n = (e.n ?? 0) + 1;
  e.slamT = KING_EVERY * (low(e) ? 0.85 : 1);
  e.pha = 'nhay';
  e.phaT = 0;
  const from = { x: e.x, y: e.y };
  const to = { x: p.x, y: p.y };
  playSound('swing', 0.5, 0.5);
  addFx({
    l: KING_LEAP,
    up() {
      const k = clamp(this.t / KING_LEAP, 0, 1);
      hold(e, 0.1, { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
    },
  });
  warnStrike(e, { kind: 'circle', x: to.x, y: to.y, r: KING_R }, KING_LEAP, 2.7, () => {
    e.pha = undefined;
    e.cao = 0;
    e.strikeT = 0.35;
    hold(e, 0.55, to);
    boomFx(to.x, to.y, KING_R, 'tho');
    ringFx(to.x, to.y, KING_R, '#ffdf9a', 0.5, 0);
    shakeScreen(9);
    playSound('explosion', 0.7, 0.55);
    if (twice) {
      e.slamT = 0.6;
    }
  });
}

/** Hỏa Linh: bắn cầu lửa như Đăng Linh, thêm ba vòng lửa đuổi theo chân. Cạn máu thì tách ba đốm lửa. */
function stepFlame(e: Foe, r: SecretRun, dt: number) {
  const p = game.p;
  e.tach ??= 0;
  if (e.tach === 1) {
    e.tach = 2;
    e.phaT = EMBER_SEC;
    const at = { x: e.x, y: e.y };
    const so = e.conDom ?? EMBERS;
    hold(e, 0.1, at);
    spawnGroup(r.def, { k: 'den', loai: 'dom_lua', n: so, realm: e.realm ?? 1, stage: e.stage ?? 4 }, false, at);
    burstFx(e.x, e.y - 24, 60, 'hoa');
    shakeScreen(9);
    playSound('explosion', 1, 0.6);
    game.zoneBanner = { name: 'Hỏa Linh tách lửa', sub: `Dập ${so} đốm lửa trong ${EMBER_SEC} giây`, t: 1.8 };
  }
  if (e.tach === 2) {
    // đang tan: không ai đánh trúng, không tính là mục tiêu
    e.born = 9;
    e.mo = 0;
    e.t = 2;
    hold(e, 0.1, { x: e.holdX!, y: e.holdY! });
    e.phaT = (e.phaT ?? 0) - dt;
    const left = minions('dom_lua');
    if (!left.length) {
      e.born = 0;
      e.mo = 1;
      e.hp = 0;
      killFoe(e);
      return;
    }
    if (e.phaT <= 0) {
      e.conDom = left.length;
      for (const m of left) {
        m.dead = true;
        addSparks(m.x, m.y - 10, '#ff9a4e', 10, 120, { up: 60 });
      }
      const n = e.n ?? 0;
      e.n = n + 1;
      e.hp = Math.round(e.max * EMBER_BACK[Math.min(n, EMBER_BACK.length - 1)]);
      e.tach = 0;
      e.born = 0.6;
      e.bornDur = 0.6;
      e.mo = 1;
      e.slamT = 2;
      ringFx(e.x, e.y, 90, '#ff9a4e', 0.6, 0);
      playSound('boss_roar', 1.1, 0.5);
      floatText(e.x, e.y - 80, 'hợp lại', '#ffb35c', 1.3);
    }
    return;
  }
  if (e.st == 'win') {
    pose(e, 2, 0.1);
  } else if (e.strikeT > 0) {
    pose(e, 3, 0.1);
  }
  e.slamT = (e.slamT ?? FLAME_EVERY) - dt;
  if (e.slamT > 0) {
    return;
  }
  e.slamT = FLAME_EVERY * (low(e) ? 0.8 : 1);
  pose(e, 2, 0.9);
  for (let i = 0; i < 3; i++) {
    later(i * 0.42, () => {
      if (e.dead || e.tach) {
        return;
      }
      const x = p.x;
      const y = p.y;
      warnStrike(e, { kind: 'circle', x, y, r: 38 }, 0.85, 2.2, () => {
        pose(e, 3, 0.3);
        boomFx(x, y, 40, 'hoa');
        playSound('fireball', 0.8, 0.45);
      });
    });
  }
}

/** Ảnh Long: lúc mờ không đánh trúng được, lao theo vạch; lúc hiện rõ thì đứng phun quạt nước, đó là lúc đánh */
function stepShade(e: Foe, r: SecretRun, dt: number) {
  const p = game.p;
  e.t = 9;
  const rule = r.def.luat?.k === 'trieu' ? r.def.luat : undefined;
  e.pha ??= 'mo';
  e.phaT = (e.phaT ?? SHADE_MO) - dt;
  if (e.phaT <= 0) {
    e.pha = e.pha === 'mo' ? 'that' : 'mo';
    e.phaT = e.pha === 'mo' ? SHADE_MO : SHADE_THAT;
    e.slamT = e.pha === 'mo' ? 0.6 : 0.8;
    if (e.pha === 'that') {
      ringFx(e.x, e.y, 70, '#c9a8ff', 0.6, 0);
      floatText(e.x, e.y - 74, 'hiện rõ', '#e0ccff', 1.3);
      playSound('parry', 0.7, 0.5);
    }
  }
  const faint = e.pha === 'mo';
  e.mo = (e.mo ?? 1) + ((faint ? 0.3 : 1) - (e.mo ?? 1)) * Math.min(1, dt * 6);
  e.invulnT = faint ? 0.2 : 0;
  hold(e, 0.1, { x: e.holdX ?? e.x, y: e.holdY ?? e.y });
  e.slamT = (e.slamT ?? 1) - dt;
  if (e.slamT > 0) {
    return;
  }
  const a = angleTo(e, p);
  if (faint) {
    if (e.phaT < SHADE_WARN + 0.4) {
      e.slamT = 9;
      return;
    }
    e.slamT = 1.75;
    pose(e, 2, SHADE_WARN);
    const from = { x: e.x, y: e.y };
    // chỗ dừng nằm trong sân ngọc
    let len = SHADE_LEN;
    if (rule) {
      while (len > 60 && Math.hypot(from.x + Math.cos(a) * len - rule.x, (from.y + Math.sin(a) * len - rule.y) / 0.72) > 250) {
        len -= 20;
      }
    }
    warnStrike(e, { kind: 'line', ...from, r: SHADE_HALF, a, len: len + 30, halfW: SHADE_HALF }, SHADE_WARN, 1.7, () => {
      pose(e, 3, 0.35);
      playSound('swing', 0.7, 0.5);
      addFx({
        l: 0.26,
        up() {
          const k = clamp(this.t / 0.26, 0, 1);
          hold(e, 0.1, { x: from.x + Math.cos(a) * len * k, y: from.y + Math.sin(a) * len * k });
        },
      });
    });
    return;
  }
  // hiện rõ: quạt nước, dưới nửa máu thêm một vòng sóng
  e.slamT = 2.3;
  pose(e, 2, 1.1);
  warnStrike(e, { kind: 'fan', x: e.x, y: e.y, r: 190, a, arc: 0.55 }, 1.1, 1.8, () => {
    pose(e, 3, 0.4);
    for (let i = 0; i < 3; i++) {
      const q = 60 + i * 50;
      ringFx(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q, 34 + i * 8, '#8ad8ff', 0.4, 0);
    }
    addSparks(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60 - 8, '#8ad8ff', 26, 190, { a });
    shakeScreen(5);
    playSound('magic_hit', 0.7, 0.5);
  });
  if (low(e)) {
    later(0.7, () => {
      if (!e.dead && e.pha === 'that') {
        warnStrike(e, { kind: 'vanh', x: e.x, y: e.y, r: 230, innerR: 96 }, 1.1, 1.6, () => {
          ringFx(e.x, e.y, 230, '#8ad8ff', 0.6, 0);
          playSound('magic_hit', 0.5, 0.5);
        });
      }
    });
  }
}

/** Cốt Kình Hồn: rượt theo cắn và phun nước, rồi chọn làn lao tới cuối hang và choáng ở đó */
function stepWhale(e: Foe, r: SecretRun, dt: number) {
  const rule = r.def.luat;
  if (rule?.k !== 'xuong') {
    return;
  }
  const p = game.p;
  e.pha ??= 'ruot';
  e.phaT = (e.phaT ?? WHALE_CHASE) - dt;
  if (e.pha === 'ruot') {
    // quay mặt về phía người, không húc kiểu thường
    e.st = 'go';
    e.t = 9;
    e.slamT = (e.slamT ?? 1.4) - dt;
    if (e.slamT <= 0) {
      e.slamT = 1.8;
      const a = angleTo(e, p);
      e.n = (e.n ?? 0) + 1;
      if (dist(e, p) < WHALE_BITE.r && e.n % 2 == 1) {
        // người đứng sát: há miệng quét một quạt trước mặt (T78)
        pose(e, 2, WHALE_BITE.warn);
        hold(e, WHALE_BITE.warn + 0.1);
        warnStrike(
          e,
          { kind: 'fan', x: e.x, y: e.y, r: WHALE_BITE.r, a, arc: WHALE_BITE.arc },
          WHALE_BITE.warn,
          WHALE_BITE.dmg,
          () => {
            pose(e, 3, 0.35);
            ringFx(e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70, 60, '#bfe8f8', 0.45, 0);
            shakeScreen(5);
            playSound('hit_heavy', 0.7, 0.45);
          },
        );
        return;
      }
      pose(e, 3, 0.35);
      const n = low(e) ? 2 : 1;
      for (let i = -n; i <= n; i++) {
        game.shots.push({
          foe: 1,
          x: e.x + Math.cos(a) * 30,
          y: e.y - 14 + Math.sin(a) * 14,
          vx: Math.cos(a + i * 0.24) * 120,
          vy: Math.sin(a + i * 0.24) * 120,
          t: 0,
          l: 3,
          r: 5,
          at: Math.round(e.at * 0.5),
          k: 'stone',
        } as any);
      }
      playSound('fireball', 0.8, 0.3);
    }
    if (e.phaT > 0) {
      return;
    }
    let dir = p.x >= e.x ? 1 : -1;
    const room = (d: number) => Math.abs((d > 0 ? rule.cuoi : rule.dau) - e.x);
    if (room(dir) < 240) {
      dir = -dir;
    }
    const end = dir > 0 ? rule.cuoi : rule.dau;
    const lanes = [...rule.lan].sort((a, b) => Math.abs(a - p.y) - Math.abs(b - p.y)).slice(0, low(e) ? 2 : 1);
    e.pha = 'ngam';
    e.phaT = 9;
    e.a = dir > 0 ? 0 : Math.PI;
    pose(e, 2, WHALE_WARN);
    const from = { x: e.x, y: e.y };
    addFx({
      l: 0.5,
      up() {
        hold(e, 0.6, { x: from.x, y: from.y + (lanes[0] - from.y) * clamp(this.t / 0.5, 0, 1) });
      },
    });
    hold(e, WHALE_WARN);
    playSound('boss_roar', 0.6, 0.6);
    lanes.forEach((y, i) => {
      warnStrike(
        e,
        {
          kind: 'line',
          x: from.x,
          y,
          r: WHALE_HALF,
          a: dir > 0 ? 0 : Math.PI,
          len: Math.abs(end - from.x) + 20,
          halfW: WHALE_HALF,
        },
        WHALE_WARN,
        0,
        () => {
          if (i) {
            return;
          }
          e.pha = 'lao';
          charge(e, from.x, end, lanes);
        },
      );
    });
    return;
  }
  e.t = 9;
  if (e.pha === 'choang') {
    e.stun = Math.max(e.stun, 0.1);
    e.yeuT = 0.1;
    hold(e, 0.1, { x: e.holdX!, y: e.holdY! });
    if (e.phaT <= 0) {
      e.pha = 'ruot';
      e.phaT = WHALE_CHASE * (low(e) ? 0.75 : 1);
      e.stun = 0;
    }
  }
}

/** Cú lao: bóng cá lướt dọc làn, đi qua ai thì người đó trúng một lần */
function charge(e: Foe, x0: number, x1: number, lanes: number[]) {
  const l = Math.max(0.2, Math.abs(x1 - x0) / WHALE_SPEED);
  const dir = Math.sign(x1 - x0);
  let hit = false;
  pose(e, 3, l);
  shakeScreen(6);
  playSound('swing', 0.45, 0.6);
  // làn còn báo cho bot né tới khi cá qua hẳn; tính tiếp từ lúc ngắm, không phải vùng mới hiện
  const zs = lanes.map((y) =>
    registerDanger({
      kind: 'line',
      x: x0,
      y,
      r: WHALE_HALF,
      a: dir > 0 ? 0 : Math.PI,
      len: Math.abs(x1 - x0),
      halfW: WHALE_HALF,
      createdAt: game.t - WHALE_WARN,
      endAt: game.t + l,
    }),
  );
  addFx({
    l,
    up() {
      const k = clamp(this.t / l, 0, 1);
      const x = x0 + (x1 - x0) * k;
      hold(e, 0.1, { x, y: lanes[0] });
      const p = game.p;
      if (!e.dead && !hit && Math.abs(p.x - x) < 52 && lanes.some((y) => Math.abs(p.y - y) < WHALE_HALF)) {
        hit = true;
        danTrum(e, e.at * 3);
      }
      addSparks(x - dir * 40, lanes[0] - 10, '#bfe8f8', 2, 60);
    },
    draw() {
      if (lanes.length < 2 || e.dead) {
        return;
      }
      // bóng đôi ở làn thứ hai
      const x = x0 + (x1 - x0) * clamp(this.t / l, 0, 1);
      drawSprite('bc/cot_kinh/3', x, lanes[1], { fx: dir < 0, a: 0.55, t: '#9fd0f0' });
    },
    end() {
      zs.forEach((z) => removeDanger(z.id));
      if (e.dead) {
        return;
      }
      e.pha = 'choang';
      e.phaT = WHALE_STUN;
      hold(e, 0.1, { x: x1, y: lanes[0] });
      shakeScreen(10);
      ringFx(x1, lanes[0], 60, '#bfe8f8', 0.5, 0);
      floatText(x1, lanes[0] - 84, 'choáng', '#ffe07a', 1.3);
      playSound('explosion', 0.6, 0.6);
    },
  });
}

const TRUM: Record<string, (e: Foe, r: SecretRun, dt: number) => void> = {
  bang_tinh_thu_ve: (e, _r, dt) => stepGuard(e, dt),
  kiem_hon_co: (e, _r, dt) => stepLord(e, dt),
  dang_yeu: (e, _r, dt) => stepVine(e, dt),
  thi_vuong: stepCorpseKing,
  hoa_linh: stepFlame,
  anh_long: stepShade,
  cot_kinh: stepWhale,
  ...BUOC_TRUM_HOA_THAN,
};

/** Mỗi bước: trùm ra chiêu, rồi giữ yên con nào đang phải đứng yên */
export function stepSecretFoes(r: SecretRun, dt: number) {
  for (const e of secretFoes()) {
    if (e.loai && TRUM[e.loai]) {
      TRUM[e.loai](e, r, dt);
    }
    if (e.dead) {
      continue;
    }
    if ((e.holdT ?? 0) > 0) {
      e.holdT! -= dt;
      e.x = e.holdX!;
      e.y = e.holdY!;
      e.vx = 0;
      e.vy = 0;
    } else if (!world.block || !world.wet(e.x, e.y + 2)) {
      e.dat = { x: e.x, y: e.y };
    } else if (e.dat) {
      // bị chen lấn hay đánh bật vào vách thì đứng lại chỗ đất vừa rồi, không kẹt luôn trong vách
      e.x = e.dat.x;
      e.y = e.dat.y;
    }
    if ((e.yeuT ?? 0) > 0) {
      e.yeuT! -= dt;
    }
    if ((e.poseT ?? 0) > 0 && (e.poseT! -= dt) <= 0) {
      e.pose = 0;
    }
  }
}
