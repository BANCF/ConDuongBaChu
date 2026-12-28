// Điều kiện qua cổng, vào khu và có mặt của nhân vật trong khu (tách khỏi packs.ts).
import type { Need, ZoneGate, ZoneId, ZoneNpc } from '../types';
import { REGIONS } from '../data/regions';
import { realmName } from './char-sheet';
import { WILD_CLOSED, wildClosed } from './giang-ho';
import { inSpan, isActive, isDone, questOf } from './nhiem-vu';
import { prog } from './progress';
import { build } from './state';
import { kiepDeny } from './thien-kiep';
import { currentRegion, getZone } from './world';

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
