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
import { npcHere } from './packs';
import { prog } from './progress';
import { build, game } from './state';
import { keeperOf } from './vai-tro';
import { currentRegion, getZone, world } from './world';
import { CONTINENTS } from '../data/the-gioi/dai-luc';

export interface Way extends Point {
  /** khu có mục tiêu; khác khu đang đứng thì x, y là cổng phải đi */
  zone: ZoneId;
}

/** Khu đi bộ tới được từ khu đang đứng, gần trước. Cổng cần lệnh thì bỏ qua. */
function zonesNear(): { id: ZoneId; gate: Point | null }[] {
  const here = world.zone;
  if (!here) {
    return [];
  }
  const out: { id: ZoneId; gate: Point | null }[] = [{ id: here.id, gate: null }];
  const seen = new Set([here.id]);
  for (let i = 0; i < out.length; i++) {
    for (const g of getZone(out[i].id)?.gates ?? []) {
      if (!seen.has(g.to) && !g.need?.lenh) {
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
  for (const { id, gate } of zonesNear()) {
    const s = nearest(game.p, spots(getZone(id)!, !gate));
    if (s) {
      return { zone: id, x: (gate ?? s).x, y: (gate ?? s).y };
    }
  }
  return null;
}

export const wayToNpc = (id: string): Way | null => find((z) => z.npcs.filter((n) => n.id == id && npcHere(n)));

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
