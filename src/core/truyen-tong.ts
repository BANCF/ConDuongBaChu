// Truyền Tống Trận (T24, docs/40): bước vào thì trận sáng và được nhớ, đứng trong trận thì chọn nơi tới ở thẻ Thế giới.
import type { ZoneId } from '../types';
import { CROSS_COST, CROSS_NEED } from '../data/gia';
import { CONTINENTS } from '../data/the-gioi/dai-luc';
import { playSound } from './audio';
import { realmName } from './char-sheet';
import { floatText } from './effects';
import { emit } from './events';
import { chuLinhThach } from './gia';
import { WILD_CLOSED, wildClosed } from './giang-ho';
import { dist } from './math';
import { GATE_FADE_T } from './packs';
import { prog } from './progress';
import { build, game } from './state';
import { getZone, world } from './world';

/** Đứng trong vòng này thì dùng được trận; quái không bước vào vòng TRAN_SAFE_R */
export const TRAN_R = 40;
export const TRAN_SAFE_R = 90;

export const nearTran = (limit = TRAN_R): boolean => !!world.zone?.tran && !!game && dist(game.p, world.zone.tran) <= limit;

/** Khu tới được: trận đã kích hoạt, hoặc khu 1 của đại lục đã mở */
export const tranKnown = (id: ZoneId): boolean => prog.tran.includes(id) || CONTINENTS.some((c) => c.home === id);

export const isCross = (to: ZoneId): boolean => getZone(to)?.region !== world.zone?.region;

export const travelCost = (to: ZoneId): number => (isCross(to) ? CROSS_COST : 0);

/** Vì sao chưa vượt đại lục được, hoặc null */
export function crossDeny(): string | null {
  const [r, s] = CROSS_NEED;
  if (prog.realm < r || (prog.realm === r && prog.stage < s)) {
    return `Vượt đại lục cần đạt ${realmName(build.path[0], r, s)}.`;
  }
  return prog.coin < CROSS_COST ? `Vượt đại lục tốn ${chuLinhThach(CROSS_COST)}, bạn chưa đủ.` : null;
}

/** Lý do chưa đi được, hoặc null */
export function travelDeny(to: ZoneId): string | null {
  const z = getZone(to);
  if (!z?.tran) {
    return 'Khu này không có Truyền Tống Trận.';
  }
  if (z.id === world.zone?.id) {
    return 'Đang đứng ở đây.';
  }
  if (!nearTran()) {
    return 'Tới đứng trong một Truyền Tống Trận rồi chọn nơi muốn đến.';
  }
  if (!tranKnown(to)) {
    return `Chưa kích hoạt trận ở ${z.name}. Đi bộ tới đó một lần để trận nhớ bạn.`;
  }
  if (z.region === 'giua' && world.zone?.region !== 'giua' && wildClosed()) {
    return WILD_CLOSED;
  }
  const xa = isCross(to) ? crossDeny() : null;
  if (xa) {
    return xa;
  }
  if (game.foes.some((e) => !e.dead && e.aggro && !e.retreat)) {
    return 'Đang giao chiến, trận chưa yên để dịch chuyển.';
  }
  return null;
}

/** Bắt đầu dịch chuyển: tối màn rồi hiện ra ở trận bên kia */
export function travelTo(to: ZoneId): boolean {
  if (travelDeny(to) || game.travel?.fade) {
    return false;
  }
  prog.coin -= travelCost(to);
  const z = getZone(to)!;
  game.travel = {
    gateId: null,
    standT: 0,
    lockGateId: null,
    fade: { phase: 'out', t: 0, d: GATE_FADE_T * 2, to, at: null, pos: { x: z.tran!.x, y: z.tran!.y + 6 } },
  };
  game.prefetchZone = to;
  emit('prefetch');
  playSound('portal', 0.8, 0.6);
  return true;
}

/** Bước vào trận lần đầu thì trận sáng lên và được nhớ vào bản lưu */
export function stepTran(): void {
  const z = world.zone;
  if (!z?.tran || prog.tran.includes(z.id) || !nearTran()) {
    return;
  }
  prog.tran.push(z.id);
  game.tranLit = game.t;
  floatText(z.tran.x, z.tran.y - 34, 'Trận đã nhớ bạn', '#7ae3ff', 1.2);
  playSound('unlock', 1, 0.5);
  emit('tran');
}
