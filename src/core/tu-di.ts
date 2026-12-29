// Tự đi (T21): bấm bản đồ, tên người hay dòng nhiệm vụ thì nhân vật tự tìm đường tới đó, qua cổng nếu ở khu khác.
import type { Point, Zone, ZoneGate, ZoneId } from '../types';
import { NPCS } from '../data/the-gioi/nguoi';
import { questWay, questWho, trackLines, tranNear, wayToHunt, wayToNpc, type TrackLine } from './chi-duong';
import { floatText } from './effects';
import { emit, on } from './events';
import { heldPads, joystick, keys, mouse } from './input';
import { dist } from './math';
import { questOf } from './nhiem-vu';
import { AGGRO_R, GATE_R, gateDeny, npcHere } from './packs';
import { game } from './state';
import { isHoiSinhChan } from './hoi-sinh';
import { isMeditating, stopThien } from './thien';
import { findPath, thong, type Shun } from './tim-duong';
import { crossDeny, nearTran } from './truyen-tong';
import { getZone, world } from './world';

/** Đứng cách người chừng này là nói chuyện được */
const NEAR_NPC = 28;
/** Tới bãi quái thì dừng ở ngoài tầm nó thấy, đánh là việc của người chơi */
const NEAR_FOE = 150;
/** Vào hẳn trong vòng Truyền Tống Trận mới dừng */
const NEAR_TRAN = 16;
/** Mỗi chừng này giây xem lại đường một lần: quái đi lại, tường vỡ */
const REPATH = 1.5;
/** Qua quá nhiều cổng mà chưa tới thì thôi */
const MAX_GATES = 14;

export interface Walk {
  /** tên nơi đến, để hiện trên nút */
  ten: string;
  zone: ZoneId;
  /** nơi đến trong khu đó; null là chỉ cần sang tới khu */
  to: Point | null;
  nguoi?: string;
  viec?: string;
  /** đang tới Truyền Tống Trận để sang khu này của đại lục khác (T44) */
  tran?: ZoneId;
  /** dừng khi còn cách chừng này */
  xa: number;
  /** đường đang đi trong khu này */
  path: Point[];
  /** khu lúc tính đường */
  at: ZoneId;
  gate: ZoneGate | null;
  t: number;
  gates: number;
  /** đo kẹt */
  px: number;
  py: number;
  still: number;
  stuck: number;
}

let walk: Walk | null = null;
/** Người vừa đi tới, để giao diện mở lời thoại; đọc xong thì xóa */
let arrived: string | null = null;

export const walking = (): Readonly<Walk> | null => walk;

export function takeArrived(): string | null {
  const a = arrived;
  arrived = null;
  return a;
}

export function stopWalk(why?: string): void {
  if (!walk) {
    return;
  }
  walk = null;
  if (why && game) {
    floatText(game.p.x, game.p.y - 56, why, '#c3b6a4', 0.9);
  }
  emit('tuDi');
}

on('hurt', () => stopWalk('Bị đánh, dừng bước'));
on('mode', () => {
  walk = null;
  arrived = null;
});

const passable = (g: ZoneGate): boolean => !g.need?.lenh && !getZone(g.to)?.instance && gateDeny(g) === null;

/** Cổng đầu tiên phải qua để sang khu kia; không có đường bộ thì null */
export function gateToward(to: ZoneId): ZoneGate | null {
  const here = world.zone;
  if (!here || here.id === to) {
    return null;
  }
  const seen = new Set([here.id]);
  const queue: { id: ZoneId; first: ZoneGate | null }[] = [{ id: here.id, first: null }];
  for (let i = 0; i < queue.length; i++) {
    for (const g of getZone(queue[i].id)?.gates ?? []) {
      if (seen.has(g.to) || !passable(g)) {
        continue;
      }
      const first = queue[i].first ?? g;
      if (g.to === to) {
        return first;
      }
      seen.add(g.to);
      queue.push({ id: g.to, first });
    }
  }
  return null;
}

/** Vì sao không đi bộ tới khu kia được; null là đi được */
export function walkDeny(to: ZoneId): string | null {
  const z = getZone(to);
  if (!game || game.mode !== 'world' || !world.zone || !z) {
    return 'Chưa đi được lúc này';
  }
  if (world.zone.id === to) {
    return null;
  }
  if (world.zone.instance) {
    return 'Đang ở trong bí cảnh, ra ngoài rồi hãy đi';
  }
  if (z.instance) {
    return 'Bí cảnh phải tự bước vào';
  }
  if (gateToward(to)) {
    return null;
  }
  return z.region === world.zone.region ? 'Đường tới đó còn bị chặn' : 'Khác đại lục, phải dùng Truyền Tống Trận';
}

type Aim = Pick<Walk, 'ten' | 'zone' | 'to' | 'xa' | 'nguoi' | 'viec' | 'tran'>;

function begin(aim: Aim): boolean {
  const why = walkDeny(aim.zone);
  if (why) {
    if (game) {
      game.zoneNotice = { ten: 'Không đi bộ được', text: why, t: 2.2 };
    }
    return false;
  }
  if (game.over || game.guc || isHoiSinhChan() || game.talk || game.travel?.loading || game.travel?.fade?.phase === 'out') {
    return false;
  }
  if (isMeditating()) {
    stopThien();
  }
  arrived = null;
  const p = game.p;
  walk = { ...aim, path: [], at: '', gate: null, t: 0, gates: 0, px: p.x, py: p.y, still: 0, stuck: 0 };
  if (!route()) {
    walk = null;
    game.zoneNotice = { ten: 'Không đi bộ được', text: 'Không có đường tới chỗ đó', t: 2.2 };
    return false;
  }
  emit('tuDi');
  return true;
}

/** Đi tới một điểm trong khu đang đứng */
export const walkToPoint = (to: Point, ten = 'chỗ đã chọn', xa = 5): boolean =>
  !!world.zone && begin({ ten, zone: world.zone.id, to: { x: to.x, y: to.y }, xa });

/** Đi bộ sang một khu khác */
export const walkToZone = (id: ZoneId): boolean => begin({ ten: getZone(id)?.name ?? id, zone: id, to: null, xa: 5 });

/** Đi tới trước một cổng của khu kia, dừng ngoài vòng cổng để người chơi tự bước vào */
export function walkToGate(id: ZoneId, gate: string, ten: string): boolean {
  const g = getZone(id)?.gates.find((q) => q.id === gate);
  return !!g && begin({ ten, zone: id, to: { x: g.x, y: g.y + 48 }, xa: 8 });
}

const npcIn = (z: Zone | undefined, id: string) => z?.npcs.find((n) => n.id === id && npcHere(n));

const lac = (text: string): false => {
  if (game) {
    game.zoneNotice = { ten: 'Không đi bộ được', text, t: 2.2 };
  }
  return false;
};

const TRAN_TEN = 'Truyền Tống Trận';
const moTran = (dich: ZoneId) => {
  game.zoneNotice = { ten: TRAN_TEN, text: `Mở trận rồi chọn ${getZone(dich)?.name ?? ''}`, t: 3 };
};

/** Nơi cần tới ở đại lục khác (T44): đi tới Truyền Tống Trận gần nhất, tới nơi thì nhắc chọn khu nào */
function walkToTran(dich: ZoneId, viec?: string): boolean {
  const way = tranNear();
  const why = crossDeny() ?? (way ? null : 'Quanh đây không có Truyền Tống Trận');
  if (why || !way) {
    return lac(why ?? '');
  }
  if (nearTran()) {
    moTran(dich);
    return false;
  }
  const to = way.zone === world.zone?.id ? { x: way.x, y: way.y } : null;
  return begin({ ten: TRAN_TEN, zone: way.zone, to, xa: NEAR_TRAN, viec, tran: dich });
}

/** Đi tới gặp một người: ở khu này trước, rồi chỗ gần nhất người đó đang đứng. Người của nhiệm vụ có lúc không ở nhà. */
export function walkToNpc(id: string, viec?: string): boolean {
  const way = npcIn(world.zone, id) ? null : wayToNpc(id);
  if (way?.tran) {
    return walkToTran(way.tran, viec);
  }
  const zone = npcIn(world.zone, id) ? world.zone!.id : (way?.zone ?? NPCS[id]?.zone);
  const n = npcIn(getZone(zone), id);
  if (!zone || !n) {
    return lac('Chưa rõ người này đang ở đâu');
  }
  return begin({ ten: n.name ?? NPCS[id].name, zone, to: { x: n.x, y: n.y }, xa: NEAR_NPC, nguoi: id, viec });
}

/** Đi tới chỗ phải tới của một dòng nhiệm vụ (mã trống là việc nhận vũ khí) */
export function walkToQuest(id: string): boolean {
  const line = trackLines().find((l) => l.id === id);
  const who = line ? line.nguoi : questWho(id);
  if (who) {
    return walkToNpc(who, id);
  }
  const way = questWay(id);
  if (!way || !world.zone) {
    return lac('Việc này không có chỗ nào phải tới');
  }
  if (way.tran) {
    return walkToTran(way.tran, id);
  }
  return begin({
    ten: questOf(id)?.ten ?? '',
    zone: way.zone,
    to: way.zone === world.zone.id ? { x: way.x, y: way.y } : null,
    xa: stopAt(id),
    viec: id,
  });
}

/** Đi tới chỗ săn hợp sức nhất (T44) */
export function walkToHunt(): boolean {
  const way = wayToHunt();
  if (!way) {
    return lac('Chưa có chỗ săn nào hợp sức');
  }
  const day = way.zone === world.zone?.id;
  return begin({ ten: getZone(way.zone)!.name, zone: way.zone, to: day ? { x: way.x, y: way.y } : null, xa: NEAR_FOE });
}

/** Việc hạ quái thì dừng ngoài tầm nó thấy, việc khác thì tới tận nơi */
function stopAt(id: string): number {
  const way = questWay(id);
  const foe = way && game.foes.some((e) => !e.dead && dist(e, way) < 1);
  const pack = way && world.zone?.packs.some((p) => dist(p, way) < 1);
  return foe || pack ? NEAR_FOE : 6;
}

/** Dòng đầu trên màn hình, cho phím G */
export const firstLine = (): TrackLine | null => trackLines().find((l) => l.way || l.nguoi) ?? null;

/** Quái còn sống và cổng không định qua: nên đi vòng */
function shunned(): Shun[] {
  const out: Shun[] = [];
  for (const e of game.foes) {
    if (!e.dead && e.k !== 'coc') {
      out.push({ x: e.x, y: e.y, r: AGGRO_R + 10, nang: 3 });
    }
  }
  for (const g of world.zone!.gates) {
    if (g !== walk!.gate) {
      out.push({ x: g.x, y: g.y, r: GATE_R + 8, nang: 12 });
    }
  }
  return out;
}

const gateShut = (): boolean => !!walk?.gate && game.travel?.lockGateId === walk.gate.id;

/** Chỗ ngay ngoài vòng cổng, về phía giữa khu */
function outOf(g: Point): Point {
  const z = world.zone!;
  const d = Math.max(1, Math.hypot(z.w / 2 - g.x, z.h / 2 - g.y));
  const k = (GATE_R + 20) / d;
  return { x: g.x + (z.w / 2 - g.x) * k, y: g.y + (z.h / 2 - g.y) * k };
}

/** Tính lại đường trong khu đang đứng */
function route(): boolean {
  const w = walk!;
  const z = world.zone!;
  if (w.at !== z.id) {
    w.at = z.id;
    // sang tới khu có việc rồi mới biết mục tiêu nằm đâu
    if (z.id === w.zone && w.tran) {
      w.to = { x: z.tran!.x, y: z.tran!.y };
    } else if (z.id === w.zone && !w.to && w.viec) {
      const way = questWay(w.viec);
      w.to = way && way.zone === z.id ? { x: way.x, y: way.y } : null;
      w.xa = stopAt(w.viec);
    }
  }
  if (z.id === w.zone) {
    w.gate = null;
    if (!w.to) {
      return true;
    }
  } else {
    w.gate = gateToward(w.zone);
    if (!w.gate) {
      return false;
    }
  }
  // vừa ra khỏi cổng này mà lại phải quay vào: bước ra khỏi vòng cổng cho nó mở lại đã
  const path = findPath(game.p, gateShut() ? outOf(w.gate!) : (w.gate ?? w.to!), shunned());
  if (!path) {
    return false;
  }
  w.path = path;
  w.t = REPATH;
  return true;
}

/** Người chơi tự cầm lái: phím đi, cần ảo, đánh, lướt */
function takesOver(): boolean {
  return (
    !!joystick ||
    mouse.down ||
    !!mouse.r ||
    !!heldPads.atk ||
    !!heldPads.hv ||
    ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyJ', 'KeyK', 'Space'].some(
      (k) => keys[k],
    )
  );
}

function finish(): void {
  const who = walk?.nguoi ?? null;
  if (walk?.tran) {
    moTran(walk.tran);
  }
  walk = null;
  arrived = who;
  emit('tuDi');
}

/** Hướng đi của bước này, hoặc null khi không tự đi */
export function stepWalk(dt: number): Point | null {
  if (!walk) {
    return null;
  }
  if (takesOver() || game.talk || game.over || game.guc || isHoiSinhChan() || game.mode !== 'world' || isMeditating()) {
    stopWalk();
    return null;
  }
  const w = walk;
  const z = world.zone!;
  const p = game.p;
  if (w.at !== z.id) {
    if (++w.gates > MAX_GATES || !route()) {
      stopWalk('Hết đường, dừng bước');
      return null;
    }
    w.px = p.x;
    w.py = p.y;
  }
  if (z.id === w.zone && !w.to) {
    // chỉ cần sang tới khu: bước ra khỏi vòng cổng là xong
    finish();
    return { x: 0, y: 0 };
  }
  const goal = w.gate ?? w.to!;
  // tới bãi quái thì phải có lối thẳng vào mới dừng, đứng cách một vách đá hay con suối thì đi vòng tiếp
  if (!w.gate && dist(p, goal) <= w.xa && (w.xa < NEAR_FOE || thong(p, goal))) {
    finish();
    return { x: 0, y: 0 };
  }
  if (w.gate && !gateShut() && dist(p, goal) <= 8) {
    return { x: 0, y: 0 };
  }
  w.t -= dt;
  // gần tới điểm này là rẽ sang điểm sau, trừ khi rẽ sớm thì quệt vào mép nước hay góc đá
  for (let q = w.path[0]; q && dist(p, q) < 6; q = w.path[0]) {
    if (w.path[1] && dist(p, q) > 2.5 && !thong(p, w.path[1])) {
      break;
    }
    w.path.shift();
  }
  if (w.t <= 0 || !w.path.length) {
    const last = !w.path.length;
    if (!route()) {
      stopWalk('Hết đường, dừng bước');
      return null;
    }
    // hết đường mà đã sát chỗ đứng được gần nhất thì coi như tới
    if (last && w.path.length === 1 && dist(p, w.path[0]) < 6) {
      finish();
      return { x: 0, y: 0 };
    }
  }
  w.still += dt;
  if (w.still >= 1) {
    if (Math.hypot(p.x - w.px, p.y - w.py) < 6 && ++w.stuck >= 3) {
      stopWalk('Vướng đường, dừng bước');
      return null;
    }
    w.still = 0;
    w.px = p.x;
    w.py = p.y;
  }
  const next = w.path[0] ?? goal;
  const d = Math.max(0.01, dist(p, next));
  return { x: (next.x - p.x) / d, y: (next.y - p.y) / d };
}
