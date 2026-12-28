// Nội tại của trang bị từ Thượng phẩm (T31, docs/37): chạy khi bạo kích, hạ quái, bị đánh, lướt, tung chiêu hợp.
// Chỉ chạy trong thế giới; sân luyện công và bài đo cân bằng không tính.
import { boltFx, burstFx, ringFx } from '../combat/fx';
import { PASSIVES, type PassiveId, type PassiveWhen } from '../data/trang-bi';
import { HOP_TRA_LINH } from '../data/trang-bi-huyen';
import type { Foe } from '../types';
import { BODY_Y } from './constants';
import { addShield, healHero, hitFoe } from './damage';
import { addSparks, later } from './effects';
import { dist } from './math';
import { chayKhuonCap, damCap, tocCap } from './noi-tai-cap';
import {
  chayKhuonMoi,
  danhRaMoi,
  chiuThem,
  damThem,
  noteDoiVuKhiThem,
  noteLuotThem,
  noteNeDungThem,
  stepPassiveThem,
  tocThem,
} from './noi-tai-them';
import { NOI_TAI_HUYEN, damHuyen } from './noi-tai-huyen';
import { congHuong } from './ky-tran';
import { diDung, diSuc } from './di-vat-luc';
import { setPassives } from './do-bo';
import { tpBao, tpChieu, tpCuoi, tpHa, tpLuot, tpToc, tpTrungDon } from './kinh-mach-luc';
import { traNoiTai } from './linh-luc';
import { game, napLinh } from './state';
import { activeGear, gearDef, passiveAwake, passivePower } from './trang-bi';

/** Giờ trong game mà nội tại chạy lại được, tầng Sát Ý, hạn của các buff ngắn. Reset theo ván. */
interface PassiveState {
  of: unknown;
  ready: Record<string, number>;
  satY: number;
  satYT: number;
  anhT: number;
  phongT: number;
  busy: boolean;
}
let st: PassiveState = { of: null, ready: {}, satY: 0, satYT: 0, anhT: 0, phongT: 0, busy: false };

function state(): PassiveState {
  if (st.of !== game) {
    st = { of: game, ready: {}, satY: 0, satYT: 0, anhT: 0, phongT: 0, busy: false };
  }
  return st;
}

/** Hai món cùng nội tại thì lấy món mạnh hơn, không cộng dồn */
export function activePassives(): Map<PassiveId, number> {
  const out = new Map<PassiveId, number>();
  for (const i of activeGear()) {
    if (passiveAwake(i)) {
      const p = gearDef(i).p;
      out.set(p, Math.max(out.get(p) ?? 0, passivePower(i)));
    }
  }
  // dị vật đã luyện hóa cũng là một nội tại (T58)
  const di = diDung();
  if (di) {
    out.set(di, diSuc(di));
  }
  // thưởng đủ 5 món của bộ trang bị (T83)
  for (const [id, v] of setPassives()) {
    out.set(id, Math.max(out.get(id) ?? 0, v));
  }
  return out;
}

/** Khuôn nội tại đánh ra ngoài, phải tốn linh lực; khuôn giữ mình (khiên, hồi, nạp) thì không */
const DANH_RA = new Set(['roi', 'xich', 'vung', 'song', 'lao', 'bay', 'quay', 'no', 'hut']);
/** Bậc của món đang cho nội tại này; dị vật thì không tốn */
const bacCua = (id: PassiveId): number => activeGear().reduce((g, i) => (gearDef(i).p == id ? Math.max(g, i.g) : g), 0);

/** Nội tại của bộ Huyền cấp tự lo phần đánh và vẽ (T46); f là phần của các nội tại còn lại. e là con quái vừa trúng hay vừa ngã. */
function run(when: PassiveWhen, f: (id: PassiveId, v: number) => void, e?: Foe) {
  if (!game || game.mode != 'world') {
    return;
  }
  const s = state();
  for (const [id, v] of activePassives()) {
    const d = PASSIVES[id];
    if (d.when != when || (s.ready[id] ?? -1) > game.t) {
      continue;
    }
    if (d.cd) {
      s.ready[id] = game.t + d.cd;
    }
    if (d.moi) {
      // khuôn mới cũng theo luật T85: phần đánh ra từ Địa cấp trở lên phải trả linh lực
      const mp = game.p.mp;
      if (danhRaMoi(d.moi) && !traNoiTai(bacCua(id), d.cd ?? 0)) {
        s.ready[id] = -1;
      } else if (chayKhuonMoi(id, d.moi, v, when, e) === false) {
        s.ready[id] = -1;
        game.p.mp = mp;
      }
      continue;
    }
    if (d.khuon) {
      // nội tại đánh ra từ Địa cấp trở lên cũng rút linh lực; cạn khí thì nằm yên (T85)
      const mp = game.p.mp;
      if (DANH_RA.has(d.khuon.k) && !traNoiTai(bacCua(id), d.cd ?? 0)) {
        s.ready[id] = -1;
        continue;
      }
      if (chayKhuonCap(id, d.khuon, v, when, e) === false) {
        // chưa có mục tiêu thì lần này không tính giây nghỉ, trả lại linh lực
        s.ready[id] = -1;
        game.p.mp = mp;
      } else if (d.phu) {
        // nhịp thứ hai của kỳ trân: cùng tỉ lệ tương hợp, cấp với nhịp đầu
        const { phu } = d;
        const w = d.v ? (phu.v * v) / d.v : 0;
        const danh = () => void chayKhuonCap(id + '+', phu.khuon, w, when, e);
        if (phu.cho) {
          later(phu.cho, danh);
        } else {
          danh();
        }
      }
      continue;
    }
    napLinh(game.p.mpMax * v * (HOP_TRA_LINH[id] ?? 0));
    const rieng = NOI_TAI_HUYEN[id as keyof typeof NOI_TAI_HUYEN];
    if (!rieng) {
      f(id, v);
    } else if (rieng(v, e) === false) {
      // không có mục tiêu thì lần này không tính giây nghỉ
      s.ready[id] = -1;
    }
  }
}

const nearest = (e: Foe, r: number): Foe | null => {
  let best: Foe | null = null;
  for (const q of game.foes) {
    if (q !== e && !q.dead && q.born <= 0 && dist(q, e) < r && (!best || dist(q, e) < dist(best, e))) {
      best = q;
    }
  }
  return best;
};

export function onCrit(e: Foe) {
  tpBao(e);
  const s = state();
  if (s.busy) {
    return;
  }
  s.busy = true;
  try {
    run(
      'bao',
      (id, v) => {
        if (id == 'suong_ngan') {
          for (const q of game.foes) {
            if (!q.dead && dist(q, e) < 46 + q.r) {
              q.slow = Math.max(q.slow, 1.8);
              hitFoe(q, v, null, { noReact: 1 });
            }
          }
          burstFx(e.x, e.y - BODY_Y, 26, 'bang');
        } else if (id == 'dan_loi') {
          const q = nearest(e, 150);
          if (q) {
            boltFx(e, q, '#cfa8ff');
            hitFoe(q, v, null, { noReact: 1 });
          }
        } else if (id == 'liet_hoa') {
          e.burn = Math.max(e.burn, 4);
          burstFx(e.x, e.y - BODY_Y, 18, 'hoa');
          hitFoe(e, v, null, { noReact: 1 });
        }
      },
      e,
    );
  } finally {
    s.busy = false;
  }
}

export function onKillPassive(e?: Foe) {
  tpHa();
  const s = state();
  const p = game.p;
  run(
    'ha',
    (id, v) => {
      if (id == 'hap_huyet') {
        healHero(p.max * v);
      } else if (id == 'tu_khi') {
        napLinh(p.mpMax * v);
      } else if (id == 'sat_y') {
        s.satY = s.satYT > game.t ? Math.min(3, s.satY + 1) : 1;
        s.satYT = game.t + 5;
      }
    },
    e,
  );
}

export function onHurtPassive() {
  tpTrungDon();
  const p = game.p;
  run('biDanh', (id, v) => {
    if (id == 'ho_the') {
      addShield(p.max * v, 5);
      ringFx(p.x, p.y, 24, '#8fd0ff', 0.4);
    } else if (id == 'phan_chan') {
      ringFx(p.x, p.y, 62, '#cfa468', 0.4);
      for (const q of game.foes) {
        if (!q.dead && dist(q, p) < 62 + q.r) {
          hitFoe(q, v, null, { noReact: 1, a: Math.atan2(q.y - p.y, q.x - p.x), knockback: 150 });
        }
      }
    }
  });
}

export function onDodgePassive() {
  tpLuot();
  const s = state();
  run('luot', (id) => {
    if (id == 'phong_hanh') {
      s.phongT = game.t + 2;
      addSparks(game.p.x, game.p.y - 6, '#c4f2cc', 8, 60);
    } else if (id == 'tan_anh') {
      s.anhT = game.t + 2;
    }
  });
  noteLuotThem();
}

/** Né đúng lúc tránh đòn địch khi đang lướt (T92) */
export function onPerfectDodge() {
  if (!noteNeDungThem()) {
    return;
  }
  run('neDung', () => {});
}

/** Đổi sang vũ khí khác trong chiến đấu (T92) */
export function onSwapPassive() {
  noteDoiVuKhiThem();
  run('doiVuKhi', () => {});
}

/** Cập nhật trạng thái chiến thuật của nội tại T92 mỗi khung mô phỏng */
export function stepPassives(dt: number) {
  if (!game || game.mode != 'world') {
    return;
  }
  stepPassiveThem(dt, activePassives());
}

/** Phần sát thương còn chịu thêm từ khuôn giảm thương mới */
export const passiveTakeMul = (): number => (game && game.mode == 'world' ? chiuThem() : 1);

/** Tung một chiêu bất kỳ, kể cả chiêu hợp (T46) */
export function onCastPassive() {
  tpChieu();
  run('chieu', () => {});
}

export function onUltPassive() {
  tpCuoi();
  const p = game.p;
  run('hop', (id, v) => {
    if (id == 'hoi_nguyen') {
      napLinh(p.mpMax * v);
    } else if (id == 'tran_hon') {
      addShield(p.max * v, 6);
    }
  });
}

/** Tốc chạy thêm sau khi lướt (Phong Hành và các nội tại khuôn nhanh) */
export function passiveSpeed(): number {
  if (!game || game.mode != 'world') {
    return 1;
  }
  const phong = state().phongT > game.t ? (activePassives().get('phong_hanh') ?? 0) : 0;
  return 1 + phong + tocCap() + tocThem() + tpToc();
}

/** Nhân sát thương của đòn vào quái e */
export function passiveDmg(e: Foe): number {
  if (!game || game.mode != 'world') {
    return 1;
  }
  const s = state();
  const on = activePassives();
  if (!on.size) {
    return 1;
  }
  let k = 1 + congHuong();
  const hp = e.max > 0 ? e.hp / e.max : 1;
  if (hp > 0.7) {
    k += on.get('khai_phong') ?? 0;
  } else if (hp < 0.3) {
    k += on.get('truy_menh') ?? 0;
  }
  if (s.satYT > game.t) {
    k += s.satY * (on.get('sat_y') ?? 0);
  }
  if (s.anhT > game.t) {
    k += on.get('tan_anh') ?? 0;
  }
  return k + damHuyen(e, on) + damCap(e, on) + damThem(e, on);
}
