// Thần thông của công pháp đang vận (T33, docs/39): lúc nào chạy, hồi bao lâu, hình bay quanh người.
// Chỉ chạy trong thế giới; sân luyện công và bài đo cân bằng không tính.
import { burstFx, ringFx } from '../combat/fx';
import { castCircle, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { boCam } from '../core/bo-binh';
import { activeArts, powerValue } from '../core/cong-phap';
import { BODY_Y } from '../core/constants';
import { addFx, addSparks, floatText, later, setSkillCtx } from '../core/effects';
import { traThan, xetPhanPhe } from '../core/linh-luc';
import { TAU, clamp } from '../core/math';
import { heldWeapon, rootAt } from '../core/rules';
import { game } from '../core/state';
import { thapRun } from '../core/thap';
import { ARTS } from '../data/cong-phap';
import { POWERS, type PowerWhen } from '../data/than-thong';
import { DEPTH_TOP, OAnh, drawSprite, gfx, net } from '../render/view';
import { color, type PowerCtx } from './than-thong-chung';
import { FIVE, POWER_RUN } from './than-thong-hinh';
import { thapPower } from './than-thong-thap';

interface PowerState {
  of: unknown;
  /** giờ trong game mà thần thông chạy lại được */
  ready: Record<string, number>;
  /** số đòn thường đã đếm */
  n: Record<string, number>;
  /** công pháp đang vận ở bước trước, để biết vừa lắp quyển nào */
  on: string | null;
  /** đang có hình bay quanh người */
  orbit: Record<string, boolean>;
  /** số lần đã chạy trong ván, cho bài kiểm */
  fired: Record<string, number>;
  /** quyển vừa vận thì lần đầu ra thần thông hiện tên */
  hello: Set<string>;
  busy: boolean;
}
const fresh = (): PowerState => ({ of: game, ready: {}, n: {}, on: null, orbit: {}, fired: {}, hello: new Set(), busy: false });
let st: PowerState = { of: null, ready: {}, n: {}, on: null, orbit: {}, fired: {}, hello: new Set(), busy: false };

export function powerState(): PowerState {
  if (st.of !== game) {
    st = fresh();
  }
  return st;
}

/** Còn mấy giây thần thông chạy lại được, 0 là sẵn sàng */
export const powerWait = (id: string) => Math.max(0, (powerState().ready[id] ?? 0) - game.t);

/** Số đòn thường đã đếm trên số cần có, cho loại 'danh' */
export function powerCount(id: string): [number, number] | null {
  const every = POWERS[id].every;
  return every ? [(powerState().n[id] ?? 0) % every, every] : null;
}

/** Công pháp theo binh khí chỉ vận khi đang cầm đúng dạng ấy (T111) */
const hopBo = (id: string) => !ARTS[id].bo || boCam() == ARTS[id].bo;

const running = (id: string) => hopBo(id) && activeArts().some(([k]) => k == id);
/** Vật bay quanh người chừng nào công pháp còn được vận. f vẽ một vật theo góc. */
function orbiting(
  id: string,
  n: number,
  f: (i: number, x: number, y: number, front: boolean, k: number) => void,
  R = 27,
  w = 2.2,
) {
  const s = powerState();
  if (s.orbit[id]) {
    return;
  }
  s.orbit[id] = true;
  const own = game;
  let k = 0;
  addFx({
    l: 1e9,
    up(dt: number) {
      if (game !== own || !running(id)) {
        s.orbit[id] = false;
        this.l = 0;
      }
      // đang hồi thì vật thu vào, hồi xong thì hiện lại dần
      const want = powerWait(id) > 0 && POWERS[id].when != 'nhip' ? 0 : 1;
      k += clamp(want - k, -dt * 8, dt * 1.6);
    },
    draw() {
      const p = game.p;
      for (let i = 0; i < n && k > 0.02; i++) {
        const z = game.t * w + (i * TAU) / n;
        f(i, p.x + Math.cos(z) * R * k, p.y - BODY_Y + Math.sin(z) * R * 0.42 * k, Math.sin(z) > 0, k);
      }
    },
  });
}

/** Chạy các thần thông gắn với một chuyện vừa xảy ra */
export function firePowers(when: PowerWhen, q: Partial<PowerCtx> = {}) {
  if (!game || game.mode != 'world' || game.over) {
    return;
  }
  const s = powerState();
  if (s.busy) {
    return;
  }
  const p = game.p;
  const at: PowerCtx = { x: p.x, y: p.y, a: p.aim, n: 0, ...q };
  if (thapRun()) {
    s.busy = true;
    const was = setSkillCtx(null);
    thapPower(when, at);
    setSkillCtx(was);
    s.busy = false;
  }
  for (const [id, slot] of activeArts()) {
    const d = POWERS[id];
    if (!d || d.when != when || !hopBo(id)) {
      continue;
    }
    if (d.every) {
      s.n[id] = (s.n[id] ?? 0) + 1;
      if (s.n[id] % d.every) {
        continue;
      }
    }
    if ((s.ready[id] ?? -1) > game.t) {
      continue;
    }
    // khí hải còn dày thì công pháp mới tự vận, mỗi lần đều tốn linh lực (T85)
    const mp = p.mp;
    if (!d.nap && !traThan(ARTS[id].g, d.cd, slot !== 'chu')) {
      continue;
    }
    s.busy = true;
    const was = setSkillCtx(null);
    try {
      at.n = s.fired[id] ?? 0;
      if (POWER_RUN[id](powerValue(id, slot), at) === false) {
        p.mp = mp;
        continue;
      }
    } finally {
      s.busy = false;
      setSkillCtx(was);
    }
    s.ready[id] = game.t + d.cd;
    s.fired[id] = (s.fired[id] ?? 0) + 1;
    if (s.hello.delete(id)) {
      floatText(p.x, p.y - 34, d.n, ARTS[id].el ? color(ARTS[id].el!) : '#ffe6a0', 1.15);
    }
    xetPhanPhe();
  }
}

/** Vừa vận công pháp mới: vòng phù văn và luồng khí theo hệ, để biết là đã ăn */
function flourish(id: string, i: number) {
  later(0.15 + i * 0.35, () => {
    const p = game.p;
    const el = ARTS[id].el;
    const c = el ? color(el) : '#ffe6a0';
    castCircle(p, el ?? rootAt(0), undefined, true);
    ringFx(p.x, p.y, 46, c, 0.6, 0);
    if (el) {
      burstFx(p.x, p.y - BODY_Y, 30, el);
    } else {
      playVfx('chop_sang', p.x, p.y - BODY_Y, { tone: c, rad: 34, v: 1.2, glow: 34 });
    }
    addSparks(p.x, p.y - 4, c, 22, 90, { up: 90, l: 1.6 });
    floatText(p.x, p.y - 64, `Vận ${ARTS[id].n}`, c, 1.15);
    playSound('level_up', 1.5, 0.3);
  });
}

/** Mỗi bước: nhận ra quyển vừa lắp, chạy loại theo nhịp, giữ hình bay quanh người */
export function stepPowers() {
  if (!game || game.mode != 'world') {
    return;
  }
  const s = powerState();
  const ids = activeArts().map(([id]) => id);
  const sig = ids.join();
  if (s.on !== sig) {
    // lần đầu vào thế giới thì không múa, chỉ ghi lại
    if (s.on !== null) {
      const old = s.on.split(',');
      ids
        .filter((id) => !old.includes(id))
        .forEach((id, i) => {
          s.hello.add(id);
          flourish(id, i);
        });
    }
    s.on = sig;
  }
  if (!ids.length) {
    return;
  }
  if (ids.includes('huyen_bang')) {
    orbiting('huyen_bang', 3, (i, x, y, front, k) => {
      drawSprite('sp/bang/2', x, y + 8, { s: 0.4 * k, r: 0.2 * (i - 1), a: 0.95, d: front ? DEPTH_TOP + 4 : undefined });
      gfx.glow(x, y, 11, color('bang'), 0.55 * k);
    });
  }
  if (ids.includes('hon_nguyen')) {
    orbiting('hon_nguyen', 5, (i, x, y, front) => {
      const c = color(FIVE[i]);
      gfx.glow(x, y, 10, c, 0.95);
      drawSprite('px', x, y, { s: 1.5, r: game.t * 5, t: '#ffffff', d: front ? DEPTH_TOP + 4 : undefined });
      gfx.light(x, y, 18, c, 0.6);
    });
  }
  if (ids.includes('nhat_nguyet')) {
    orbiting(
      'nhat_nguyet',
      2,
      (i, x, y, _front, k) => {
        const c = i == 0 ? '#ffc84a' : '#bfe8ff';
        if (net.bat()) {
          net.toiNen(x, y, 16 * k, 0.34, 0.38 * k);
          net.anh(i == 0 ? OAnh.NHAT : OAnh.TRANG, x, y, (i == 0 ? 15 : 14) * k, 0.34, {
            el: i == 0 ? 'hoa' : 'bang',
            alpha: 0.94 * k,
            nhuom: 0.06,
            sang: 1.24,
            rot: i == 0 ? game.t * 1.4 : 0,
          });
        } else {
          gfx.ell(1, c, x, y, 5.5 * k, 5.5 * k, 0.95 * k);
          gfx.glow(x, y, 12, c, 0.6 * k);
        }
        gfx.light(x, y, 28, c, 0.62 * k);
      },
      32,
      1.9,
    );
  }
  if (ids.includes('tinh_ha')) {
    orbiting(
      'tinh_ha',
      7,
      (i, x, y, _front, k) => {
        const c = i % 2 ? '#ffe6a0' : '#c6d8ff';
        if (net.bat()) {
          if (i == 0) {
            const p = game.p;
            net.toiNen(p.x, p.y - BODY_Y, 40 * k, 0.34, 0.26 * k);
            net.anh(OAnh.TINH_VAN, p.x, p.y - BODY_Y, 36 * k, 0.34, {
              el: 'loi',
              det: 0.5,
              alpha: 0.42 * k,
              nhuom: 0.1,
              sang: 1.2,
              rot: game.t * 0.7,
            });
          }
          net.cau(x, y, 5.8 * k, game.t * 2.4 + i, { el: i % 2 ? 'kim' : 'trang', alpha: 0.92 * k, duoi: 1.4 });
        } else {
          gfx.glow(x, y, 8, c, 0.85 * k);
          gfx.ell(1, '#ffffff', x, y, 2.5 * k, 2.5 * k, 0.95 * k);
        }
        gfx.light(x, y, 18, c, 0.45 * k);
      },
      35,
      1.5,
    );
  }
  // đang ngồi thiền, đứng trong thôn thì loại theo nhịp chỉ hồi sinh lực mới chạy
  firePowers('nhip');
}

/** Đang cầm vũ khí thì đòn thường mới tính: tay không chưa dẫn được khí */
export const onAttackPower = (a: number) => heldWeapon() != 'tay' && firePowers('danh', { a });
