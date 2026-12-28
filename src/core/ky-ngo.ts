// Kỳ ngộ theo giờ (T41, docs/47): Linh Triều, Thú Triều, Mưa Sao Sa, Thú Vương. Lịch ở ky-ngo-lich.ts, phần vẽ ở render/ky-ngo.ts.
import { burstFx, ringFx } from '../combat/fx';
import { ELEMENTS } from '../data/elements';
import { KN_HIEU, KN_LINH, KN_NGOC, KN_QUA, KN_SAO, KN_THU, KN_VUONG, KY_NGO, type KnId } from '../data/ky-ngo';
import { QUAI } from '../data/quai';
import { REGIONS } from '../data/regions';
import type { Foe, MinimapMarker, Pack, Point, Zone } from '../types';
import { playSound } from './audio';
import { daChet } from './cung-san';
import { smiteHero } from './damage';
import { addSparks, floatText, shakeScreen } from './effects';
import { emit, on } from './events';
import { spawnFoe } from './foes';
import { clockText, now } from './gio';
import {
  isOpen,
  isTaken,
  knPacks,
  knRoll,
  knRun,
  knZoneOf,
  luotAt,
  luotNow,
  setKnRun,
  type KnRun,
  type Luot,
} from './ky-ngo-lich';
import { syncLe } from './le-hoi';
import { dist, rand } from './math';
import { ownNt } from './ngoai-trang';
import { noteDay, syncDay } from './nhat-khoa';
import { freeSpot, keepOutOfSanctuaries, nearAnyGate } from './packs';
import { giveQua } from './phuc-loi';
import { addLinhKhi, danDienCap, gainExp, killExp, prog } from './progress';
import { chestLoot, dropCoin, dropMat } from './roi';
import { build, game } from './state';
import { pushNews } from './tin';
import { walkDeny, walkToPoint, walkToZone, walking } from './tu-di';
import { warnStrike } from './vung-do';
import { currentRegion, getZone, world } from './world';

const PACK = 'kn';
/** Lượt đã báo trên bảng tin, để mỗi lượt chỉ báo một lần */
let told = 0;
/** Mỗi giây một lần: sang ngày mới thì mở sổ mới, lễ mở hay đóng thì đổi sổ lễ */
let synced = -9;
on('mode', () => {
  setKnRun(null);
  told = 0;
  synced = -9;
});

const anyLeft = (): boolean => game.foes.some((e) => e.packId == PACK && !e.dead);

/** Bãi thứ i của lượt này: xáo theo lượt, bỏ bãi sát cổng */
function sites(z: Zone, l: Luot): Pack[] {
  const far = knPacks(z).filter((p) => !nearAnyGate(p, z, 230));
  const list = far.length > 3 ? far : knPacks(z);
  return list
    .map((p, i) => ({ p, k: knRoll(l.luot, z.region, i + 11) }))
    .sort((a, b) => a.k - b.k)
    .map((q) => q.p);
}

function start(z: Zone, l: Luot): KnRun {
  const s = sites(z, l);
  // Thú Vương lấy từ loài tinh anh của khu nếu có
  const at = l.id == 'vuong' ? (s.find((p) => p.loai && QUAI[p.loai]?.elite) ?? s[0]) : s[0];
  const r: KnRun = {
    luot: l.luot,
    id: l.id,
    zone: z.id,
    x: at.x,
    y: at.y,
    at: 0,
    can: l.id == 'linh' ? KN_LINH.can : l.id == 'thu' ? KN_THU.dot.length : l.id == 'sao' ? KN_SAO.so : 1,
    t: 0,
    nghi: 0.6,
    dom: [],
    da: [],
    vua: null,
    don: 3,
    goi: false,
  };
  if (l.id == 'sao') {
    r.da = s.slice(0, KN_SAO.so).map((p, i) => {
      const q = freeSpot(p, 20, 80) ?? p;
      return { x: q.x, y: q.y, roi: 2 + i * KN_SAO.cach, dao: 0, lay: false };
    });
    r.can = r.da.length;
  }
  game.zoneBanner = { name: KY_NGO[l.id].n, sub: KY_NGO[l.id].bao, t: 2.6 };
  playSound(l.id == 'vuong' ? 'boss_roar' : 'magic_cast', 0.8, 0.45);
  return r;
}

/** Số của Thú Vương trong lượt; bầy nó gọi thêm là 'g-…', quái mỗi đợt là '<đợt>-…' */
const SO_VUONG = 'v-0';

/** Thả một con của kỳ ngộ quanh chỗ đang diễn ra. so: con thứ mấy của lượt, để các máy trong tổ gọi cùng một con bằng cùng một mã (O07B). */
function drop(p: Pack, r: Point & { luot: number }, at: Point, so: string): Foe {
  const ma = `${PACK}${r.luot}.${so}:${p.id}`;
  const cu = game.foes.find((q) => !q.dead && q.ma == ma);
  if (cu) {
    // đồng đội đã thả con này trước
    return cu;
  }
  const e = spawnFoe(p.k, at.x, at.y, p.loai, [p.realm, p.stage]);
  e.ma = ma;
  e.born = 0.8;
  e.bornDur = 0.8;
  e.packId = PACK;
  e.packR = KN_THU.tam;
  e.nep = 'dao';
  e.home = { x: r.x, y: r.y };
  e.aggro = false;
  keepOutOfSanctuaries(e);
  if (so == SO_VUONG) {
    e.hp = Math.round(e.hp * KN_VUONG.hp);
    e.max = e.hp;
    e.at = Math.round(e.at * KN_VUONG.at);
    e.r *= 1.25;
    e.to = KN_VUONG.to;
    e.them = 'Vương';
    e.scale = 3;
    e.nep = 'canh';
  } else if (daChet(ma)) {
    // đồng đội vừa hạ con này rồi, đợt này coi như đã qua nó
    e.dead = true;
    e.hp = 1;
  }
  return e;
}

/** Đồng đội báo một con của kỳ ngộ mà máy mình chưa thả: lượt của mình có thể ở khu khác, hoặc đã xong, vẫn đánh giúp được (O07B) */
export function thuKyNgo(ma: string, at: Point): Foe | null {
  const z = world.zone;
  const m = /^kn(\d+)\.((?:\d|g|v)-\d+):(.+)$/.exec(ma);
  const l = now() ? luotAt(now()) : null;
  if (!z || !m || !l || +m[1] !== l.luot || !isOpen(l)) {
    return null;
  }
  const p = knPacks(z).find((q) => q.id === m[3]);
  const r = knRun();
  return p ? drop(p, { luot: l.luot, x: r?.x ?? at.x, y: r?.y ?? at.y }, at, m[2]) : null;
}

/** Tan đi, không tính là bị hạ */
function clearFoes(): void {
  for (const e of game.foes) {
    if (e.packId == PACK) {
      e.dead = true;
    }
  }
}

function finish(r: KnRun): void {
  const K = KY_NGO[r.id];
  const p = game.p;
  const pl = prog.pl;
  syncDay();
  pl.kn = r.luot;
  pl.knTong++;
  if (r.id == 'vuong') {
    pl.vuong++;
  }
  noteDay('kn');
  const ngoc = pl.knNgay < KN_NGOC.lan ? KN_NGOC.n : 0;
  pl.knNgay++;
  giveQua({ ...KN_QUA, ngoc, ...(r.id == 'vuong' ? { hoPhu: 1 } : {}) }, K.n);
  // hai việc phải đánh thì có thêm rương trang bị
  if (r.id == 'vuong' || r.id == 'thu') {
    chestLoot(p.x, p.y);
  }
  if (pl.knTong >= KN_HIEU.tong) {
    ownNt('hieu_hung_sao');
  }
  if (pl.vuong >= KN_HIEU.vuong) {
    ownNt('hieu_thu_vuong');
  }
  game.zoneBanner = { name: `Xong ${K.n}`, sub: 'Quà đã vào túi', t: 2.6 };
  ringFx(p.x, p.y, 60, K.c, 0.8, 0);
  addSparks(p.x, p.y - 20, K.c, 30, 160, { up: 60 });
  playSound('level_up', 1, 0.6);
  setKnRun(null);
  emit('phucLoi');
}

const STEP: Record<KnId, (r: KnRun, dt: number, z: Zone) => void> = {
  linh(r, dt) {
    const p = game.p;
    r.nghi -= dt;
    if (r.nghi <= 0 && r.dom.length < KN_LINH.cungLuc && r.at + r.dom.length < r.can) {
      r.nghi = KN_LINH.moi;
      const q = freeSpot(p, KN_LINH.gan, KN_LINH.xa);
      if (q) {
        r.dom.push({ ...q, t: 0 });
      }
    }
    for (let i = r.dom.length - 1; i >= 0; i--) {
      const m = r.dom[i];
      m.t += dt;
      if (dist(p, m) < KN_LINH.tam) {
        r.dom.splice(i, 1);
        r.at++;
        addLinhKhi(danDienCap() * KN_LINH.khi);
        const exp =
          killExp({ realm: prog.realm, stage: prog.stage, cls: 'thuong' }, { org: build.org, roots: build.root.length }) *
          KN_LINH.tu;
        gainExp(exp);
        floatText(m.x, m.y - 20, `+${Math.max(1, Math.round(exp))} tu vi`, KY_NGO.linh.c, 0.7);
        addSparks(m.x, m.y - 8, KY_NGO.linh.c, 8, 70, { up: 40 });
        playSound('unlock', 1.5 + r.at * 0.02, 0.18);
      } else if (dist(p, m) > 620) {
        // đi xa rồi thì đốm cũ tan, đốm mới mọc gần chỗ đang đứng
        r.dom.splice(i, 1);
      }
    }
    if (r.at >= r.can) {
      finish(r);
    }
  },

  thu(r, dt, z) {
    if (anyLeft()) {
      return;
    }
    if (r.vua) {
      // đợt vừa rồi đã sạch
      r.vua = null;
      r.at++;
      r.nghi = KN_THU.nghi;
      if (r.at >= r.can) {
        finish(r);
        return;
      }
    }
    if (dist(game.p, r) > KN_THU.tam) {
      return;
    }
    r.nghi -= dt;
    if (r.nghi > 0) {
      return;
    }
    const kinds = [...knPacks(z)].sort((a, b) => dist(a, r) - dist(b, r)).slice(0, 4);
    const elite = knPacks(z).find((p) => p.loai && QUAI[p.loai]?.elite);
    const n = KN_THU.dot[r.at];
    for (let i = 0; i < n; i++) {
      const q = freeSpot(r, 110, KN_THU.tam - 40, 18) ?? r;
      r.vua = drop(kinds[i % kinds.length], r, q, `${r.at}-${i}`);
      r.vua.aggro = true;
    }
    if (elite && r.at == r.can - 1) {
      r.vua = drop(elite, r, freeSpot(r, 110, KN_THU.tam - 40, 18) ?? r, `${r.at}-${n}`);
      r.vua.aggro = true;
    }
    game.zoneBanner = { name: `Đợt ${r.at + 1} / ${r.can}`, sub: KY_NGO.thu.n, t: 1.4 };
    playSound('boss_roar', 1.2, 0.3);
  },

  sao(r, dt) {
    const p = game.p;
    for (const m of r.da) {
      if (m.lay) {
        continue;
      }
      if (m.roi > 0) {
        m.roi -= dt;
        if (m.roi <= 0) {
          burstFx(m.x, m.y - 6, 34, 'hoa');
          addSparks(m.x, m.y - 8, KY_NGO.sao.c, 22, 170, { up: 70 });
          if (dist(p, m) < 520) {
            shakeScreen(5);
            playSound('hit_heavy', 0.7, 0.45);
          }
          if (dist(p, m) < KN_SAO.r) {
            smiteHero(KN_SAO.dau);
          }
        }
        continue;
      }
      if (dist(p, m) < KN_SAO.tam) {
        m.dao += dt;
        if (m.dao >= KN_SAO.dao) {
          m.lay = true;
          r.at++;
          const el = build.root[Math.floor(rand(build.root.length)) % build.root.length];
          dropMat(m.x + 10, m.y + 8, el);
          dropCoin(m.x - 10, m.y + 10, Math.round(rand(14, 24)) * 2 ** (prog.realm - 1));
          ringFx(m.x, m.y, 36, ELEMENTS[el].c, 0.5, 0);
          playSound('unlock', 1, 0.4);
        }
      } else {
        m.dao = Math.max(0, m.dao - dt * 2);
      }
    }
    if (r.at >= r.can) {
      finish(r);
    }
  },

  vuong(r, dt, z) {
    const e = r.vua;
    if (!e) {
      const s = sites(z, luotAt(now()));
      const p = s.find((q) => q.x == r.x && q.y == r.y) ?? s[0];
      r.vua = drop(p, r, r, SO_VUONG);
      return;
    }
    if (e.dead) {
      if (e.hp <= 0) {
        finish(r);
      } else {
        r.vua = null;
      }
      return;
    }
    if (e.chu) {
      // đồng đội đang giữ nó: máy họ gọi bầy và ra đòn
      r.goi ||= e.hp < e.max * 0.5;
      return;
    }
    if (!e.aggro || e.born > 0 || e.stun > 0 || e.frozen > 0) {
      return;
    }
    if (!r.goi && e.hp < e.max * 0.5) {
      r.goi = true;
      const kin = knPacks(z).find((p) => !(p.loai && QUAI[p.loai]?.elite)) ?? knPacks(z)[0];
      for (let i = 0; i < KN_VUONG.goi; i++) {
        drop(kin, r, freeSpot(e, 50, 120, 18) ?? e, `g-${i}`).aggro = true;
      }
      floatText(e.x, e.y - 70, 'Gọi bầy', KY_NGO.vuong.c, 1.1);
      playSound('boss_roar', 0.9, 0.5);
    }
    r.don -= dt;
    if (r.don <= 0) {
      r.don = KN_VUONG.nhip * (e.hp < e.max * 0.5 ? 0.75 : 1);
      const { x, y } = game.p;
      warnStrike(e, { kind: 'circle', x, y, r: KN_VUONG.r }, KN_VUONG.bao, KN_VUONG.dau, () => {
        burstFx(x, y - 6, KN_VUONG.r * 0.8, REGIONS[z.region].el);
        shakeScreen(5);
        playSound('hit_heavy', 0.8, 0.4);
      });
    }
  },
};

/** Gọi mỗi bước, sau khi quái đã đi */
export function stepKyNgo(dt: number): void {
  const z = world.zone;
  if (!now() || !z || game.mode != 'world' || game.travel?.fade || game.over) {
    return;
  }
  if (game.t - synced > 1 || game.t < synced) {
    synced = game.t;
    syncDay();
    syncLe();
  }
  const l = luotAt(now());
  const r = knRun();
  if (!isOpen(l) || isTaken(l)) {
    if (r) {
      clearFoes();
      setKnRun(null);
      if (z.id == r.zone) {
        game.zoneNotice = { ten: KY_NGO[r.id].n, text: 'Đã qua giờ, hẹn lượt sau', t: 2.2 };
      }
    }
    return;
  }
  if (z.instance || z.kiep) {
    return;
  }
  const at = knZoneOf(l.luot);
  if (told != l.luot && at && game.t > 4) {
    told = l.luot;
    const K = KY_NGO[l.id];
    pushNews(`${K.n} ở ${getZone(at)!.name}: ${K.bao}, còn ${clockText(l.den - now())}`, K.c, 'i/compass');
  }
  if (z.id != at) {
    if (r) {
      // rời khu giữa chừng: quái không theo, quay lại thì làm tiếp đợt đang dở
      r.vua = null;
      r.dom = [];
    }
    return;
  }
  let cur = r;
  if (!cur || cur.luot != l.luot) {
    cur = start(z, l);
    setKnRun(cur);
  }
  cur.t += dt;
  STEP[cur.id](cur, dt, z);
}

// ===== Cho giao diện =====

export interface KnTin {
  luot: Luot;
  ten: string;
  ic: string;
  c: string;
  /** câu ngắn: khu nào, hoặc làm tới đâu */
  chu: string;
  mo: boolean;
  /** đang ở trong khu mà dự */
  dang: boolean;
  /** mili giây còn lại tới lúc đóng, hoặc tới lúc mở */
  con: number;
  /** chỗ cần tới khi đã ở trong khu */
  way: Point | null;
}

/** Chỗ gần nhất cần tới lúc này */
export function knGoal(r: KnRun): Point | null {
  if (r.id == 'linh') {
    return null;
  }
  if (r.id == 'sao') {
    const l = r.da.filter((m) => !m.lay);
    return l.sort((a, b) => dist(a, game.p) - dist(b, game.p))[0] ?? null;
  }
  return r.vua && !r.vua.dead ? r.vua : { x: r.x, y: r.y };
}

function progressText(r: KnRun): string {
  if (r.id == 'linh') {
    return `Hứng ${r.at}/${r.can}`;
  }
  if (r.id == 'thu') {
    return dist(game.p, r) > KN_THU.tam ? 'Tới giữ bãi' : `Đợt ${Math.min(r.at + 1, r.can)}/${r.can}`;
  }
  if (r.id == 'sao') {
    return `Lấy ${r.at}/${r.can} khối`;
  }
  return r.vua ? `Sinh lực ${Math.ceil((r.vua.hp / r.vua.max) * 100)}%` : 'Sắp ra';
}

/** Dòng báo dưới bản đồ nhỏ; không có gì đáng báo thì null */
export function knTin(): KnTin | null {
  if (!game || game.mode != 'world' || !world.zone || world.zone.instance || world.zone.kiep) {
    return null;
  }
  const l = luotNow();
  const at = l && knZoneOf(l.luot);
  if (!l || !at) {
    return null;
  }
  const t = now();
  const mo = isOpen(l, t);
  const r = knRun();
  const here = mo && r?.luot == l.luot && world.zone.id == at;
  return {
    luot: l,
    ten: KY_NGO[l.id].n,
    ic: KY_NGO[l.id].ic,
    c: KY_NGO[l.id].c,
    chu: here ? progressText(r!) : getZone(at)!.name,
    mo,
    dang: here,
    con: mo ? l.den - t : l.tu - t,
    way: here ? knGoal(r!) : null,
  };
}

/** Vì sao chưa tới được; null là đi được */
export const knDeny = (l: Luot): string | null => {
  const at = knZoneOf(l.luot);
  return at ? walkDeny(at) : 'Đại lục này chưa có kỳ ngộ';
};

/** Bấm "Đi tới": sang khu đang mở, hoặc lại gần chỗ cần tới */
export function goKyNgo(l: Luot): boolean {
  const at = knZoneOf(l.luot);
  if (!at) {
    return false;
  }
  if (walking()?.ten == KY_NGO[l.id].n) {
    return false;
  }
  if (world.zone?.id != at) {
    return walkToZone(at);
  }
  const r = knRun();
  const g = r && knGoal(r);
  return g ? walkToPoint(g, KY_NGO[l.id].n, l.id == 'vuong' ? 150 : 20) : false;
}

/** Vòng đánh dấu trên hai bản đồ */
export function knDots(): MinimapMarker[] {
  const r = knRun();
  if (!r || world.zone?.id != r.zone) {
    return [];
  }
  const dot = (m: Point): MinimapMarker => ({ kind: 'spot', label: KY_NGO[r.id].n, x: m.x, y: m.y, color: KY_NGO[r.id].c });
  if (r.id == 'linh') {
    return r.dom.map(dot);
  }
  if (r.id == 'sao') {
    return r.da.filter((m) => !m.lay).map(dot);
  }
  const g = knGoal(r);
  return g ? [dot(g)] : [];
}

/** Khu mở kỳ ngộ ở đại lục đang đứng, để trang Phúc lợi ghi tên */
export const knPlaceName = (l: Luot): string => {
  const at = knZoneOf(l.luot);
  return at ? getZone(at)!.name : REGIONS[currentRegion()].dl;
};
