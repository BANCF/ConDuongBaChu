// Chỉ đường cho nhiệm vụ (T08, docs/26): mục tiêu ở đâu, khu khác thì đi cổng nào, dấu trên đầu người và trên bản đồ.
import { NPCS } from '../data/the-gioi/nguoi';
import { REGIONS } from '../data/regions';
import type { Goal, MinimapMarker, Point, Quest, RegionId, Zone, ZoneId, ZoneNpc } from '../types';
import { foeDisplayName, foeQuestCountKey } from './foes';
import { dist } from './math';
import {
  activeQuests,
  canOffer,
  goalCount,
  goalNeed,
  goalText,
  goalsOf,
  isReady,
  itemWanted,
  mainId,
  openQuests,
  questOf,
  questStep,
  turnInNpc,
  weaponOpen,
} from './nhiem-vu';
import { GATE_R, gateDeny, npcHere } from './packs';
import { prog, waitingBreakthrough } from './progress';
import { huntPacks, huntSpot } from './san-o';
import { build, game } from './state';
import { kiepDeny } from './thien-kiep';
import { keeperOf } from './vai-tro';
import { currentRegion, getZone, world } from './world';
import { CONTINENTS, LANDS, ZONES } from '../data/the-gioi/dai-luc';

export interface Way extends Point {
  /** khu có mục tiêu; khác khu đang đứng thì x, y là cổng phải đi */
  zone: ZoneId;
  /** mục tiêu ở đại lục khác, chưa có đường bộ (T44): x, y dẫn tới Truyền Tống Trận gần nhất, còn đây là trận nên chọn */
  tran?: ZoneId;
}

/** Khu đi bộ tới được từ khu đang đứng, gần trước. Bỏ qua bí cảnh, tháp, đài, và cổng sang đại lục khác khi chưa qua được. */
function zonesNear(): { id: ZoneId; gate: Point | null }[] {
  const here = world.zone;
  if (!here) {
    return [];
  }
  const out: { id: ZoneId; gate: Point | null }[] = [{ id: here.id, gate: null }];
  const seen = new Set([here.id]);
  for (let i = 0; i < out.length; i++) {
    const z = getZone(out[i].id);
    for (const g of z?.gates ?? []) {
      const sang = getZone(g.to);
      if (!seen.has(g.to) && !sang?.instance && (sang?.region == z!.region || !gateDeny(g))) {
        seen.add(g.to);
        out.push({ id: g.to, gate: out[i].gate ?? { x: g.x, y: g.y } });
      }
    }
  }
  return out;
}

const nearest = <P extends Point>(at: Point, list: P[]): P | null =>
  list.reduce<P | null>((a, b) => (!a || dist(at, b) < dist(at, a) ? b : a), null);

/** Chỗ gần nhất thỏa điều kiện; khu khác thì trả cổng phải đi */
function find(spots: (z: Zone, here: boolean) => Point[]): Way | null {
  const near = zonesNear();
  for (const { id, gate } of near) {
    const s = nearest(game.p, spots(getZone(id)!, !gate));
    if (s) {
      return { zone: id, x: (gate ?? s).x, y: (gate ?? s).y };
    }
  }
  const xa = Object.values(ZONES).find(
    (z) =>
      !z.instance && z.region != world.zone?.region && !near.some((n) => n.id == z.id) && spots(getZone(z.id)!, false).length,
  );
  const home = xa && LANDS.find((c) => c.region == xa.region)?.home;
  const day = home && tranNear(near);
  return day ? { ...day, zone: xa.id, tran: prog.tran.includes(xa.id) ? xa.id : home } : null;
}

/** Truyền Tống Trận đi bộ tới được gần nhất; ở khu khác thì x, y là cổng phải đi */
export function tranNear(near = zonesNear()): Way | null {
  const n = near.find((q) => getZone(q.id)!.tran);
  const at = n && (n.gate ?? getZone(n.id)!.tran!);
  return at ? { zone: n.id, x: at.x, y: at.y } : null;
}

export const wayToNpc = (id: string): Way | null => find((z) => z.npcs.filter((n) => n.id == id && npcHere(n)));

/** Chỗ săn hợp sức gần nhất; khắp nơi đã quá yếu thì null (T44) */
export function wayToHunt(): Way | null {
  const noi = huntSpot();
  if (noi == 'het') {
    return null;
  }
  return find((z, here) => {
    if (noi ? z.id != noi : !here) {
      return [];
    }
    const bai = huntPacks(z);
    const song = here ? game.foes.filter((e) => !e.dead && !e.secret && bai.some((p) => p.id == e.packId)) : [];
    return song.length ? song : bai;
  });
}

/** Việc "đạt cảnh giới" (T44): tu vi đầy thì tới trước Vấn Kiếp Đài, chưa đầy thì tới chỗ săn */
function wayToRealm(): Way | null {
  if (!waitingBreakthrough()) {
    return wayToHunt();
  }
  if (kiepDeny()) {
    return null;
  }
  return find((z) =>
    z.kiep ? z.spots : z.gates.filter((g) => getZone(g.to)?.kiep).map((g) => ({ x: g.x, y: g.y + GATE_R + 14 })),
  );
}

function wayToGoal(q: Quest, g: Goal): Way | null {
  const land = (z: Zone) => !q.vung || z.region == q.vung;
  switch (g.t) {
    case 'talk':
      return wayToNpc(g.npc);
    case 'reach':
      return find((z) => z.spots.filter((s) => s.id == g.spot));
    case 'collect':
      return find((z, here) => (here ? (game.nhat ?? []).filter((k) => k.t <= 0) : z.pickups).filter((k) => k.item == g.item));
    case 'boss':
      return find((z) => (z.region == g.region ? z.packs.filter((p) => p.k == 'boss') : []));
    case 'kill':
    case 'drop':
      return find((z, here) => {
        if (!land(z)) {
          return [];
        }
        const alive = here ? game.foes.filter((e) => !e.dead && !e.secret && foeQuestCountKey(e) == g.la) : [];
        return alive.length ? alive : z.packs.filter((p) => foeQuestCountKey(p) == g.la);
      });
    case 'realm':
      return wayToRealm();
    default:
      return null;
  }
}

/** Nơi cần tới cho việc này lúc này */
export function questWay(id: string): Way | null {
  const q = questOf(id);
  if (!q) {
    return null;
  }
  // chưa nhận thì tới người giao; đã trả xong thì không còn chỗ nào phải tới
  if (!(id in prog.nv.active)) {
    return q.giao && !prog.nv.done.includes(id) ? wayToNpc(q.giao) : null;
  }
  if (isReady(id)) {
    const who = turnInNpc(q);
    return who ? wayToNpc(who) : null;
  }
  const g = goalsOf(q)[questStep(id)];
  return g ? wayToGoal(q, g) : null;
}

/** Việc này lúc này là đi gặp ai */
export function questWho(id: string): string | null {
  const q = questOf(id);
  if (!q) {
    return null;
  }
  if (!(id in prog.nv.active)) {
    return q.giao ?? null;
  }
  if (isReady(id)) {
    return turnInNpc(q) ?? null;
  }
  const g = goalsOf(q)[questStep(id)];
  return g?.t == 'talk' ? g.npc : null;
}

/** Tên quái theo mã đếm của một đại lục */
export const foeNameOf = (la: string, r: RegionId = currentRegion()): string =>
  la in REGIONS[r].foe || la == 'boss' ? foeDisplayName({ k: la as 'da' }, r) : foeDisplayName({ k: 'da', loai: la }, r);

export interface TrackLine {
  id: string;
  ten: string;
  chu: string;
  /** đã xong hết, chờ trả */
  xong: boolean;
  way: Way | null;
  /** nơi phải tới là một người: tự đi tới nơi thì nói chuyện luôn (T21) */
  nguoi?: string;
}

/** Tên người và cách nói "về gặp" */
const goBack = (q: Quest) => `Về gặp ${NPCS[turnInNpc(q) ?? '']?.name ?? 'người giao'}`;

/** Các dòng theo dõi trên màn hình. Chưa có việc thì chỉ người đang có việc cho mình. */
export function trackLines(): TrackLine[] {
  const out: TrackLine[] = [];
  if (!build.wp.length && weaponOpen()) {
    const who = keeperOf('ren');
    out.push({ id: '', ten: 'Nhận vũ khí', chu: `Tìm thợ rèn ${who.name}`, xong: true, way: wayToNpc(who.id), nguoi: who.id });
  }
  for (const id of prog.nv.theo) {
    const q = questOf(id);
    if (!q || !(id in prog.nv.active)) {
      continue;
    }
    const xong = isReady(id);
    const gs = goalsOf(q);
    const i = questStep(id);
    const g = gs[i];
    const n = g ? goalNeed(g) : 1;
    out.push({
      id,
      ten: q.ten,
      chu: xong ? goBack(q) : goalText(q, g, foeNameOf) + (n > 1 ? ` ${goalCount(id, i)}/${n}` : ''),
      xong,
      way: questWay(id),
      nguoi: questWho(id) ?? undefined,
    });
  }
  if (!activeQuests().some((q) => q.loai == 'chinh') && (build.wp.length || !weaponOpen())) {
    const q = openQuests()[0];
    if (q?.loai == 'chinh') {
      out.unshift({ id: q.id, ten: q.ten, chu: `Gặp ${NPCS[q.giao!].name}`, xong: false, way: wayToNpc(q.giao!), nguoi: q.giao });
    }
  }
  return out;
}

/** Dấu trên đầu một người: '?' trả được, '!' có việc hoặc có điều muốn nói */
function signOf(n: ZoneNpc, smith: string | null): string | null {
  const act = activeQuests();
  if (act.some((q) => isReady(q.id) && turnInNpc(q) == n.id)) {
    return '?';
  }
  if (n.id == smith) {
    return '!';
  }
  const talk = act.some((q) =>
    goalsOf(q).some((g, i) => g.t == 'talk' && g.npc == n.id && !goalCount(q.id, i) && (!q.lanLuot || questStep(q.id) == i)),
  );
  return talk || openQuests().some((q) => q.giao == n.id) ? '!' : null;
}

/** Dấu của nhiệm vụ trong khu đang đứng, thay cho lượt trước */
export function syncMarkers() {
  const z = world.zone;
  const out: MinimapMarker[] = [];
  if (z) {
    const smith = !build.wp.length && weaponOpen() ? keeperOf('ren').id : null;
    for (const n of z.npcs) {
      const chu = npcHere(n) ? signOf(n, smith) : null;
      if (chu) {
        out.push({ x: n.x, y: n.y, kind: 'quest', chu, nv: true });
      }
    }
    // chỗ phải tới của các việc đang theo dõi: vòng nhỏ trên bản đồ
    for (const id of prog.nv.theo) {
      const w = isReady(id) ? null : questWay(id);
      if (w && w.zone == z.id && !out.some((m) => dist(m, w) < 30)) {
        out.push({ x: w.x, y: w.y, kind: 'spot', color: '#7dff8a', nv: true });
      }
    }
  }
  game.markers = [...(game.markers ?? []).filter((m) => !m.nv), ...out];
}

let clock = 0;

/** Tính lại dấu mỗi 0,2 giây */
export function stepGuide(dt: number) {
  clock -= dt;
  if (clock <= 0) {
    clock = 0.2;
    syncMarkers();
  }
}

/** Đại lục có chương mới để làm sau khi xong chương của mình: chưa xong việc 1 */
export const nextLands = (): RegionId[] =>
  CONTINENTS.map((c) => c.region).filter((r) => r != build.reg && canOffer(questOf(mainId(1, r))!));

/** Các món nhiệm vụ đang hiện trên đất */
export const shownPickups = () => (game.nhat ?? []).filter((k) => k.t <= 0 && itemWanted(k.item));
