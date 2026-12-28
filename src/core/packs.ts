// Bãi quái thế giới mở, bỏ cuộc, hồi bãi, vùng an toàn, qua cổng và tỉnh lại ở thôn (docs/23, docs/24).
import type { Foe, Need, Pack, Point, Zone, ZoneGate, ZoneId, ZoneNpc } from '../types';
import { HOI_MAU } from '../data/canh-gioi';
import { LORDS } from '../data/chua-vung';
import { REGIONS } from '../data/regions';
import { MONG } from '../data/tu-vi';
import { realmName } from './char-sheet';
import { prog } from './progress';
import { playSound } from './audio';
import { initIcePillars, resetBachHoFight, stepIcePillars } from './bach-ho';
import { stepTerrain } from './bay';
import { secretRun } from './bi-canh-goi';
import { thuBien } from './bien-di';
import { nhuongThu } from './cung-san';
import { emit } from './events';
import { WILD_CLOSED, wildClosed } from './giang-ho';
import { spawnFoe } from './foes';
import { TAU, clamp, dist, rand } from './math';
import { inSpan, initPickups, isActive, isDone, potionCap, questOf } from './nhiem-vu';
import { phucThu } from './phuc-thu';
import { build, game } from './state';
import { khiBaoKhu } from './linh-khi';
import { kiepDeny, kiepRunning } from './thien-kiep';
import { stepTran } from './truyen-tong';
import { GATE_SAFE_R, inSafeZone, keepOutOfSanctuaries, nearAnyGate } from './vung-lanh';
import { buildMap, continentOf, currentRegion, getZone, landRegion, mapObstacles, world } from './world';

export { GATE_SAFE_R, inSafeZone, keepOutOfSanctuaries, nearAnyGate };

export const AGGRO_R = 130;
export const SLEEP_AGGRO_R = 70;
export const LEASH_R = 260;
/** Chúa vùng ra ngoài mép bãi thêm chừng này vẫn đánh tiếp, miễn người chơi còn trong bãi hoặc còn đứng cạnh mà đánh */
const LO_DA = 160;
const CON_DANH = 200;
/** Con này đã ra quá xa tổ, phải bỏ về và hồi máu. Chúa vùng đang đánh dở thì không tính, kẻo đang gần gục lại đầy máu (T98) */
function quaXaTo(e: Foe, p: Point): boolean {
  const xa = dist(e, e.home!);
  const danhDo = !!e.loai && e.loai in LORDS && (dist(p, e.home!) <= LEASH_R || dist(p, e) <= CON_DANH);
  return xa > LEASH_R + (danhDo ? LO_DA : 0);
}
/** Người bị đuổi đã đi xa chừng này thì thôi đuổi: con kẹt sau tảng đá không bao giờ ra khỏi vòng 260 */
const BO_XA = 640;
export const RESPAWN_EACH_T = 15;
export const RESPAWN_MIN_DIST = 160;
export const RESPAWN_BORN_T = 0.8;
/** Quái ở khu hiểm dai hơn, đánh đau hơn, bù lại cho nhiều tu vi hơn (T35 bước 2) */
export const HIEM = { hp: 1.25, at: 1.8, exp: 1.3 } as const;
export const MAX_CHASERS = 8;
export const GATE_R = 34;
export const GATE_STAND_T = 0.4;
/** Đang đánh dở trong bí cảnh thì phải đứng lâu hơn ở cổng ra, khỏi lỡ chân mất lượt (T28) */
export const GATE_QUIT_T = 1.6;
/** và phải ngơi tay bấy lâu thì cổng ra mới bắt đầu tính giờ (T43) */
export const GATE_CALM_T = 1.2;
export const GATE_FADE_T = 0.25;
export const ZONE_BANNER_T = 2.0;
export const PREFETCH_R = 300;
export const BOSS_OUT_RESET_T = 5.0;
export const HOME_ZONE_ID: ZoneId = 'bt_thon';

/** Phải đứng trong vòng cổng bao lâu thì qua */
export function gateStandT(): number {
  const r = secretRun();
  return world.zone?.thap || (r && r.phase !== 'thang' && r.phase !== 'thua') ? GATE_QUIT_T : GATE_STAND_T;
}

/** Kiểm điều kiện need của cổng. Trả về câu thông báo nếu chưa đạt, hoặc null nếu đi qua được. */
export function checkGateNeed(need?: Need): string | null {
  if (!need) {
    return null;
  }
  if (need.realm) {
    const [reqR, reqS] = need.realm;
    // cảnh giới thật của nhân vật (T02)
    const curR = prog.realm;
    const curS = prog.stage;
    if (curR < reqR || (curR === reqR && curS < reqS)) {
      return `Cần đạt ${realmName(build.path[0], reqR, reqS)} để qua cổng này.`;
    }
  }
  if (need.kiep) {
    const why = kiepDeny();
    if (why) {
      return why;
    }
  }
  if (need.lenh && (prog.lenh[need.lenh] ?? 0) < 1) {
    return `Cần 1 Bí cảnh lệnh ${REGIONS[need.lenh].dl.replace(' Đại Lục', '')} để vào. Tinh anh và trùm có thể rơi lệnh.`;
  }
  if (need.done && !isDone(need.done)) {
    return `Cần hoàn thành nhiệm vụ ${questOf(need.done)?.ten ?? need.done} để qua cổng này.`;
  }
  if (need.quest && !isActive(need.quest) && !isDone(need.quest)) {
    return `Cần nhận nhiệm vụ ${questOf(need.quest)?.ten ?? need.quest} để qua cổng này.`;
  }
  if (need.luc && !inSpan(need.luc)) {
    return 'Chưa tới lúc.';
  }
  return null;
}

/** Lý do cổng này chưa cho qua: điều kiện của cổng, hoặc Hiểm Địa Tứ Lục đang bị chiếm (T35 bước 3) */
export function gateDeny(g: Pick<ZoneGate, 'to' | 'need'>): string | null {
  if (wildClosed() && getZone(g.to)?.region == 'giua' && currentRegion() != 'giua') {
    return WILD_CLOSED;
  }
  return checkGateNeed(g.need);
}

/** Mở bản lưu thì đứng lại chỗ cũ được không. Hiểm Địa Tứ Lục đang bị chiếm thì phải về khu 1 quê nhà. */
export function canResume(id: ZoneId): boolean {
  const z = getZone(id);
  return !!z && !(z.region == 'giua' && wildClosed());
}

/** Nhân vật này đang có mặt trong khu không (T14) */
export const npcHere = (n: ZoneNpc): boolean => checkGateNeed(n.need) === null && !(n.tru && inSpan(n.tru));
/** Bãi quái này đang có không: bãi của nhiệm vụ chỉ có trong lúc làm việc đó */
const packOn = (pack: Pack): boolean => checkGateNeed(pack.need) === null;

export function startRetreat(e: Foe): void {
  e.retreat = true;
  e.retreatT = 0;
  e.aggro = false;
  e.waitChase = false;
  e.st = 'go';
  e.t = 1;
  e.burn = 0;
  e.doc = undefined;
  e.slow = 0;
  e.stun = 0;
  e.frozen = 0;
  e.sunder = 0;
  e.mark = null;
  e.sk = null;
  e.rg = 0;
}

/** Ghi nhận một con quái vừa chết để hồi lại từng con sau 15 giây (trừ trùm và sói gọi thêm). */
export function notifyFoeDied(e: Foe): void {
  if (!game || game.mode !== 'world' || !e.packId || e.k === 'boss' || e.summonedByBoss) {
    return;
  }
  const pr = game.packs?.find((p) => p.pack.id === e.packId);
  if (pr) {
    pr.pendingRespawns.push(RESPAWN_EACH_T);
  }
}

/** Giới hạn tối đa 8 con đang đuổi một người; ưu tiên con vừa bị đánh, đẩy con xa nhất sang chờ. */
export function enforceChaserCap(priorityFoe?: Foe): void {
  if (!game || game.mode !== 'world') {
    return;
  }
  const p = game.p;
  if (priorityFoe?.chu) {
    // con này đang đuổi đồng đội, đánh nó thì chỉ ghi lại là mình có đánh (O07B)
    priorityFoe.hitByPlayerT = game.t;
    return;
  }
  if (priorityFoe && !priorityFoe.dead && !priorityFoe.retreat) {
    priorityFoe.aggro = true;
    priorityFoe.waitChase = false;
    priorityFoe.hitByPlayerT = game.t;
  }
  const chasing: Foe[] = [];
  const waiting: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.retreat || !e.aggro || e.k === 'coc' || e.chu) {
      continue;
    }
    if (e.waitChase) {
      waiting.push(e);
    } else {
      chasing.push(e);
    }
  }
  // Nếu vượt quá 8 con: đẩy con xa người chơi nhất ra chờ (không đẩy con vừa bị đánh hay trùm)
  while (chasing.length > MAX_CHASERS) {
    let dropIdx = -1;
    let worstScore = -1;
    for (let i = 0; i < chasing.length; i++) {
      const e = chasing[i];
      if (e === priorityFoe || e.k === 'boss') {
        continue;
      }
      const recentlyHit = e.hitByPlayerT !== undefined && game.t - e.hitByPlayerT < 3 ? -1000 : 0;
      const score = dist(e, p) + recentlyHit;
      if (score > worstScore) {
        worstScore = score;
        dropIdx = i;
      }
    }
    if (dropIdx < 0) {
      break;
    }
    const dropped = chasing.splice(dropIdx, 1)[0];
    dropped.waitChase = true;
    dropped.st = 'go';
    dropped.t = 0.8;
  }
  // Nếu còn chỗ trống (< 8) mà có con đang chờ: đôn con chờ gần người chơi nhất vào nhóm đuổi
  if (chasing.length < MAX_CHASERS && waiting.length > 0) {
    waiting.sort((a, b) => dist(a, p) - dist(b, p));
    while (chasing.length < MAX_CHASERS && waiting.length > 0) {
      const next = waiting.shift()!;
      next.waitChase = false;
      chasing.push(next);
    }
  }
}

/** Người chơi đánh trúng một con quái: ưu tiên đưa con đó vào nhóm 8 con đuổi, đẩy con xa nhất ra. */
export function promoteChaserOnHit(e: Foe): void {
  if (!game || game.mode !== 'world' || e.dead || e.retreat || !e.home) {
    return;
  }
  enforceChaserCap(e);
}

function isPointValidForSpawn(x: number, y: number, zone: Zone, avoidHero: boolean, minSep = 20): boolean {
  if (x < 44 || x > zone.w - 44 || y < 72 || y > zone.h - 40) {
    return false;
  }
  if (world.wet?.(x, y)) {
    return false;
  }
  const obs = world.obs ?? [];
  if (obs.some((q) => Math.abs(q.x - x) < q.r + 16 && Math.hypot(q.x - x, q.y - y) < q.r + 16)) {
    return false;
  }
  if (inSafeZone({ x, y }, zone, 14)) {
    return false;
  }
  if (nearAnyGate({ x, y }, zone, GATE_SAFE_R)) {
    return false;
  }
  if (avoidHero && Math.hypot(x - game.p.x, y - game.p.y) < RESPAWN_MIN_DIST) {
    return false;
  }
  if (minSep > 0) {
    for (const o of game.foes) {
      if (!o.dead && Math.abs(o.x - x) < minSep && Math.hypot(o.x - x, o.y - y) < minSep) {
        return false;
      }
    }
  }
  return true;
}

/** Một chỗ đi được cách tâm từ `gan` tới `xa`; dò mãi không ra thì null */
export function freeSpot(at: Point, gan: number, xa: number, minSep = 0): Point | null {
  const z = world.zone;
  for (let i = 0; z && i < 24; i++) {
    const a = rand(TAU);
    const d = rand(gan, xa);
    const q = { x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d };
    if (isPointValidForSpawn(q.x, q.y, z, false, minSep)) {
      return q;
    }
  }
  return null;
}

/** Giây chờ giữa hai lần dò chỗ thả quái khi bãi đang có người đứng */
const RESPAWN_RETRY_T = 0.5;

function pickPackPoint(pack: Pack, zone: Zone, avoidHero: boolean): Point | null {
  if (pack.n <= 1 && !avoidHero) {
    return { x: pack.x, y: pack.y };
  }
  // Thử ngẫu nhiên tránh chồng quái
  for (let i = 0; i < 40; i++) {
    const a = rand(TAU);
    const rr = Math.sqrt(rand()) * pack.r;
    const x = pack.x + Math.cos(a) * rr;
    const y = pack.y + Math.sin(a) * rr;
    if (isPointValidForSpawn(x, y, zone, avoidHero, 22)) {
      return { x, y };
    }
  }
  // Quét vòng đều quanh bãi để chắc chắn không bỏ sót chỗ hợp lệ cách người chơi >= 160
  for (const frac of [0.95, 0.72, 0.45, 0]) {
    const steps = frac === 0 ? 1 : 16;
    for (let i = 0; i < steps; i++) {
      const a = (i * TAU) / steps;
      const x = pack.x + Math.cos(a) * pack.r * frac;
      const y = pack.y + Math.sin(a) * pack.r * frac;
      if (isPointValidForSpawn(x, y, zone, avoidHero, 14)) {
        return { x, y };
      }
    }
  }
  if (avoidHero) {
    // Bãi không còn chỗ nào cách người chơi >= 160 -> đợi, tuyệt đối không hiện sát người
    return null;
  }
  return { x: pack.x, y: pack.y };
}

/** Số trống nhỏ nhất trong bãi, để các máy trong tổ gọi cùng một con bằng cùng một mã (O07B) */
function maTrong(id: string): string {
  const co = new Set(game.foes.filter((e) => !e.dead && e.packId === id).map((e) => e.ma));
  let i = 0;
  while (co.has(`${id}#${i}`)) {
    i++;
  }
  return `${id}#${i}`;
}

/** Đồng đội báo một con của bãi mà máy mình đang không có: dựng nó ra ở chỗ đó, bớt một lượt chờ hồi (O07B) */
export function thaTheoMa(ma: string, at: Point): Foe | null {
  const z = world.zone;
  const [id, so] = ma.split('#');
  const pr = game.packs?.find((q) => q.pack.id === id);
  const e = z && pr && +so < pr.pack.n ? spawnOneFromPack(pr.pack, z, false, false, at) : null;
  if (e) {
    e.ma = ma;
    pr!.pendingRespawns.shift();
  }
  return e;
}

function spawnOneFromPack(pack: Pack, zone: Zone, isRespawn: boolean, dau = false, at?: Point): Foe | null {
  const pt = at ?? pickPackPoint(pack, zone, isRespawn && pack.k !== 'boss');
  if (!pt) {
    return null;
  }
  const ma = maTrong(pack.id);
  const sc = pack.scale ?? 1;
  const e = spawnFoe(pack.k, pt.x, pt.y, pack.loai, [pack.realm, pack.stage]);
  if (sc !== 1) {
    e.hp = Math.round(e.hp * sc);
    e.max = e.hp;
    e.at = Math.round(e.at * sc);
    e.scale = sc;
  }
  if (zone.hiem) {
    e.hp = Math.round(e.hp * HIEM.hp);
    e.max = e.hp;
    e.at = Math.round(e.at * HIEM.at);
    e.scale = HIEM.exp;
  } else if (zone.mong) {
    e.scale = MONG.exp;
  }
  e.born = isRespawn ? (pack.k === 'boss' ? 0.6 : RESPAWN_BORN_T) : 0;
  e.bornDur = e.born || 0.6;
  e.packId = pack.id;
  e.ma = ma;
  e.packR = pack.r;
  e.nep = pack.nep ?? (pack.k === 'boss' ? 'canh' : 'dao');
  e.them = pack.them;
  e.home = { x: pack.x, y: pack.y };
  e.aggro = false;
  e.waitChase = false;
  e.retreat = false;
  thuBien(e, pack, dau, isRespawn);
  keepOutOfSanctuaries(e);
  return e;
}

function spawnPackFoes(pack: Pack, zone: Zone, isRespawn: boolean): void {
  for (let i = 0; i < pack.n; i++) {
    spawnOneFromPack(pack, zone, isRespawn, i == 0);
  }
}

export function initPacks(zone: Zone): void {
  game.packs = zone.packs.map((pack) => ({
    pack,
    respawnT: 0,
    cleared: false,
    bossOutT: 0,
    pendingRespawns: [],
    off: !packOn(pack),
  }));
  for (const pr of game.packs) {
    if (!pr.off) {
      spawnPackFoes(pr.pack, zone, false);
    }
  }
}

/** Bãi của nhiệm vụ: nhận việc thì quái hiện ra, xong việc thì con còn lại biến mất */
function syncQuestPacks(zone: Zone): void {
  for (const pr of game.packs ?? []) {
    if (!pr.pack.need || pr.off === !packOn(pr.pack)) {
      continue;
    }
    pr.off = !pr.off;
    pr.pendingRespawns = [];
    if (pr.off) {
      for (const e of game.foes) {
        if (e.packId === pr.pack.id) {
          e.dead = true;
        }
      }
    } else {
      spawnPackFoes(pr.pack, zone, true);
    }
  }
}

/** Dựng lại bản đồ khu sau khi mặt nạ nước tải xong trên trình duyệt, giữ nguyên quái và bảo đảm không kẹt nước. */
export function refreshZoneMap(zone: Zone): void {
  if (!game || game.mode !== 'world' || world.zone?.id !== zone.id) {
    return;
  }
  buildMap(zone);
  initIcePillars(zone);
  world.obs = mapObstacles();
  if (world.wet?.(game.p.x, game.p.y)) {
    game.p.x = zone.spawn.x;
    game.p.y = zone.spawn.y;
  }
  for (const e of game.foes) {
    if (!e.dead && e.home && world.wet?.(e.x, e.y)) {
      e.x = e.home.x;
      e.y = e.home.y;
    }
  }
}

/** Chuyển sang khu mới, đặt người chơi đúng cổng đối ứng, tọa độ khôi phục (pos), hoặc spawn. */
export function enterZone(zoneId: ZoneId, atGateId: string | null, subtitle = '', pos?: Point): Zone {
  const dest = getZone(zoneId) ?? getZone(HOME_ZONE_ID)!;
  // Rời đài linh thú giữa trận: hủy mọi đòn đang hẹn giờ để không nổ ở khu khác
  if (world.zone?.spots.some((s) => s.id === 'vong_tram')) {
    resetBachHoFight();
  }
  game.trap = null;
  game.gio = null;
  // hiện ra ngay trong vòng gió thì bước ra đã rồi mới bay
  game.gioKhoa = true;
  game.bayTam = [];
  game.trieu = null;
  game.dangerZones = [];
  buildMap(dest);
  initIcePillars(dest);
  world.obs = mapObstacles();
  game.foes = [];
  game.shots = [];
  game.fx = [];
  game.particles = [];
  game.texts = [];
  game.seals = [];
  game.prefetchZone = null;
  game.zoneNotice = null;
  const p = game.p;
  const destGate = atGateId ? dest.gates.find((g) => g.id === atGateId) : undefined;
  if (destGate) {
    p.x = destGate.x;
    p.y = destGate.y;
  } else if (pos) {
    const cx = clamp(pos.x, 40, dest.w - 40);
    const cy = clamp(pos.y, 70, dest.h - 36);
    if (world.wet?.(cx, cy)) {
      p.x = dest.spawn.x;
      p.y = dest.spawn.y;
    } else {
      p.x = cx;
      p.y = cy;
    }
  } else {
    p.x = dest.spawn.x;
    p.y = dest.spawn.y;
  }
  p.vx = 0;
  p.vy = 0;
  p.dash = null;
  p.swing = null;
  p.charging = null;
  p.invulnT = Math.max(p.invulnT, 0.5);
  const nearGate = destGate ?? (pos ? dest.gates.find((g) => dist(p, g) <= GATE_R + 10) : undefined);
  game.travel = {
    gateId: null,
    standT: 0,
    fade: game.travel?.fade,
    lockGateId: nearGate ? nearGate.id : null,
    loading: false,
  };
  game.inSafe = inSafeZone(p, dest);
  initPacks(dest);
  initPickups();
  game.zoneBanner = {
    name: dest.name,
    sub: subtitle || khiBaoKhu(dest),
    t: ZONE_BANNER_T,
  };
  emit('zone');
  return dest;
}

/** Gục ở chế độ world: tỉnh dậy ở khu 1 của đại lục đang đứng, hồi đầy, không mất gì, không dùng endGame. */
export function respawnAtVillage(): void {
  const p = game.p;
  p.hp = p.max;
  p.mp = p.mpMax;
  p.shieldHp = 0;
  p.shieldT = 0;
  p.dead = 0;
  p.form = 0;
  p.swing = null;
  p.dash = null;
  p.charging = null;
  p.vx = 0;
  p.vy = 0;
  p.invulnT = 1.5;
  p.potions = Math.max(p.potions, potionCap());
  // gục trong bí cảnh thì bị đẩy ra cạnh Bí Cảnh Môn (T28), ngoài ra tỉnh lại ở thôn
  const out = world.zone?.instance ? world.zone.gates[0] : undefined;
  // Hiểm Địa Tứ Lục đã bị chiếm thì không tỉnh lại ở trạm nữa mà về quê
  const land = continentOf(wildClosed() && currentRegion() == 'giua' ? landRegion() : currentRegion());
  const to = out ? out.to : land.home;
  const at = out ? out.at : null;
  const day = world.zone?.thap ? 'Tỉnh lại ngoài tháp' : 'Bị đẩy ra khỏi bí cảnh';
  const sub = !out ? land.wake : world.zone?.kiep ? 'Thiên Kiếp đánh bật xuống núi' : day;
  game.travel = {
    gateId: null,
    standT: 0,
    fade: { phase: 'in', t: 0, d: GATE_FADE_T, to, at, subtitle: sub },
    lockGateId: null,
    loading: false,
  };
  enterZone(to, at, sub);
}

export function stepPacks(dt: number): void {
  const z = world.zone;
  if (!z) {
    return;
  }
  const p = game.p;
  if (game.zoneBanner) {
    game.zoneBanner.t -= dt;
    if (game.zoneBanner.t <= 0) {
      game.zoneBanner = null;
    }
  }
  if (game.zoneNotice) {
    game.zoneNotice.t -= dt;
    if (game.zoneNotice.t <= 0) {
      game.zoneNotice = null;
    }
  }
  const tr = (game.travel ??= { gateId: null, standT: 0, lockGateId: null });
  if (tr.fade) {
    const f = tr.fade;
    if (f.phase === 'out') {
      p.invulnT = Math.max(p.invulnT, 0.25);
      f.t += dt;
      if (f.t >= f.d) {
        tr.fade = { ...f, phase: 'in', t: 0 };
        enterZone(f.to, f.at, f.subtitle ?? '', f.pos);
      }
      return;
    }
    if (!tr.loading) {
      f.t += dt;
      if (f.t >= f.d) {
        tr.fade = undefined;
      }
    }
  }
  // nạp trước khu kề bên khi lại gần cổng dưới 300 đơn vị
  // chỉ lấy cổng gần nhất: hai cổng cùng gần mà lấy cả hai thì mỗi khung lại đổi, nạp mãi không thôi
  let gan: ZoneGate | null = null;
  let gd = PREFETCH_R;
  for (const g of z.gates) {
    const d = dist(p, g);
    if (d < gd) {
      gd = d;
      gan = g;
    }
  }
  if (gan && game.prefetchZone !== gan.to) {
    game.prefetchZone = gan.to;
    emit('prefetch');
  }
  // mở khóa cổng vừa bước ra khi người chơi rời khỏi vòng cổng
  if (tr.lockGateId) {
    const lg = z.gates.find((g) => g.id === tr.lockGateId);
    if (!lg || dist(p, lg) > GATE_R + 10) {
      tr.lockGateId = null;
    }
  }
  // đứng trong vòng cổng 0,4 giây thì tối màn 0,25 giây rồi sang khu mới
  let insideGate: ZoneGate | null = null;
  for (const g of z.gates) {
    if (dist(p, g) <= GATE_R) {
      insideGate = g;
      break;
    }
  }
  if (insideGate && insideGate.id !== tr.lockGateId && !tr.fade) {
    // sét đang giáng thì cổng xuống núi đóng lại (T03)
    const blockMsg = kiepRunning() ? 'Thiên Kiếp chưa tan, không ai được xuống núi.' : gateDeny(insideGate);
    if (blockMsg) {
      tr.gateId = null;
      tr.standT = 0;
      if (!game.zoneNotice || game.zoneNotice.text !== blockMsg || game.zoneNotice.t < 0.4) {
        game.zoneNotice = { text: blockMsg, t: 2.2 };
      }
    } else {
      if (tr.gateId !== insideGate.id) {
        tr.gateId = insideGate.id;
        tr.standT = 0;
      }
      const stand = gateStandT();
      const dodang = stand > GATE_STAND_T;
      // đang đánh dở mà lỡ chân vào vòng thì chưa tính giờ, ngơi tay một chút mới tính
      tr.standT = dodang && game.t - (game.lastCombatT ?? -99) < GATE_CALM_T ? 0 : tr.standT + dt;
      if (dodang && tr.standT < dt * 1.5) {
        const [ten, mat] = z.thap ? ['Rời tháp?', 'mốc đã ghi vẫn còn'] : ['Bỏ dở bí cảnh?', 'lệnh đã dùng sẽ mất'];
        game.zoneNotice = { ten, text: `Đứng yên trong vòng để ra ngoài, ${mat}`, t: 1.6 };
      }
      if (tr.standT >= stand) {
        tr.gateId = null;
        tr.standT = 0;
        tr.fade = { phase: 'out', t: 0, d: GATE_FADE_T, to: insideGate.to, at: insideGate.at };
        if (game.prefetchZone !== insideGate.to) {
          game.prefetchZone = insideGate.to;
          emit('prefetch');
        }
        playSound('portal', 1, 0.4);
        return;
      }
    }
  } else {
    tr.gateId = null;
    tr.standT = 0;
  }

  stepIcePillars(dt);
  stepTerrain(dt);
  stepTran();
  syncQuestPacks(z);

  const playerSafe = inSafeZone(p, z);
  if (playerSafe && !game.inSafe) {
    game.inSafe = true;
    emit('safe');
  } else if (!playerSafe && game.inSafe) {
    game.inSafe = false;
  }
  const playerGateSafe = nearAnyGate(p, z, GATE_SAFE_R);
  const bossRing = z.spots.find((s) => s.id === 'vong_tram');
  const packMap = new Map((game.packs ?? []).map((pr) => [pr.pack.id, pr]));

  for (const e of game.foes) {
    if (e.dead || !e.home || e.retreat || e.born > 0 || e.chu) {
      continue;
    }
    if (e.k === 'boss' && bossRing) {
      const pr = e.packId ? packMap.get(e.packId) : undefined;
      const inRing = dist(p, bossRing) <= bossRing.r;
      if (!e.aggro) {
        if (inRing || e.hp < e.max) {
          e.aggro = true;
          if (pr) {
            pr.bossOutT = 0;
          }
        }
      } else if (!inRing) {
        // đồng đội còn trong vòng thì trùm quay sang họ
        if (pr && !nhuongThu(e)) {
          pr.bossOutT += dt;
          if (pr.bossOutT >= BOSS_OUT_RESET_T) {
            if (e.fightGen !== undefined) {
              resetBachHoFight(e);
            } else {
              startRetreat(e);
            }
            pr.bossOutT = 0;
          }
        }
      } else if (pr) {
        pr.bossOutT = 0;
      }
      continue;
    }
    if (!e.aggro) {
      const aggroR = e.nep === 'ngu' ? SLEEP_AGGRO_R : AGGRO_R;
      if (!playerSafe && !game.talk && !game.guc && !playerGateSafe && (dist(e, p) <= aggroR || e.hp < e.max)) {
        e.aggro = true;
        e.waitChase = true;
      }
    } else if (quaXaTo(e, p) || ((playerSafe || game.talk || game.guc || dist(e, p) > BO_XA) && !nhuongThu(e))) {
      startRetreat(e);
    }
  }

  enforceChaserCap();

  // Hồi quái: trùm hồi sau every giây như cũ; quái thường hồi từng con sau 15 giây, cách người chơi >= 160
  for (const pr of game.packs ?? []) {
    if (pr.pack.k === 'boss') {
      const alive = game.foes.some((e) => !e.dead && e.packId === pr.pack.id);
      if (!alive) {
        if (!pr.cleared) {
          pr.cleared = true;
          pr.respawnT = pr.pack.every;
        } else {
          pr.respawnT -= dt;
          if (pr.respawnT <= 0 && dist(pr.pack, p) >= RESPAWN_MIN_DIST) {
            spawnPackFoes(pr.pack, z, true);
            pr.cleared = false;
            pr.respawnT = 0;
            pr.bossOutT = 0;
          }
        }
      } else if (pr.cleared) {
        pr.cleared = false;
        pr.respawnT = 0;
      }
      continue;
    }
    if (pr.off || pr.pendingRespawns.length === 0) {
      continue;
    }
    for (let i = pr.pendingRespawns.length - 1; i >= 0; i--) {
      pr.pendingRespawns[i] -= dt;
      if (pr.pendingRespawns[i] <= 0) {
        // cả bãi nằm trong tầm người chơi thì khỏi dò, bước ra là thả ngay
        if (dist(pr.pack, p) + pr.pack.r < RESPAWN_MIN_DIST) {
          pr.pendingRespawns[i] = 0;
          continue;
        }
        const spawned = spawnOneFromPack(pr.pack, z, true);
        if (spawned) {
          pr.pendingRespawns.splice(i, 1);
        } else {
          // người chơi đứng sát bãi, chưa có chỗ: nửa giây sau thử lại, dò mỗi khung hình thì tốn 2 tới 6 ms
          pr.pendingRespawns[i] = RESPAWN_RETRY_T;
        }
      }
    }
  }

  // hồi sinh lực: vùng an toàn hồi nhanh và đầy bình; ngoài trận 5 giây thì hồi chậm (T55, data/canh-gioi.ts)
  if (game.guc) {
    return;
  }
  if (playerSafe) {
    p.hp = Math.min(p.max, p.hp + p.max * HOI_MAU.anToan * dt);
    p.potions = Math.max(p.potions, potionCap());
    for (const o of game.shots) {
      if (o.foe && inSafeZone(o, z)) {
        o.t = 99;
      }
    }
  } else {
    const anyAggro = game.foes.some((e) => !e.dead && e.aggro);
    if (!anyAggro && game.t - (game.lastCombatT ?? -99) >= 5) {
      p.hp = Math.min(p.max, p.hp + p.max * HOI_MAU.yen * phucThu('hoi') * dt);
    }
  }
}
