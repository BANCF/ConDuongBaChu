// Ai lo việc gì (T24, T35): mỗi đại lục có thợ rèn, người giữ Tàng Kinh Các và người giữ Đa Bảo Các ở khu 1 và ở thành lớn.
import { NPCS, type NpcJob, type NpcProfile } from '../data/the-gioi/nguoi';
import { continentOf, currentRegion, getZone, landRegion, world } from './world';

/** Tên khu 1 của đại lục đang đứng; ở Hiểm Địa Tứ Lục thì là khu 1 của quê, vì Vấn Kiếp Đài chỉ có ở đại lục */
export const homeName = (): string => getZone(continentOf(landRegion()).home)!.name;

/** Người lo việc này: đang đứng trong khu nào có người ấy (khu 1, thành lớn) thì là họ, không thì người ở khu 1 */
export function keeperOf(job: NpcJob): NpcProfile {
  const all = Object.values(NPCS).filter((n) => n.viec === job);
  const at = (id?: string) => all.find((n) => n.zone === id);
  return at(world.zone?.id) ?? at(continentOf(currentRegion()).home) ?? all[0];
}

/** Tên khu người ấy đứng */
export const placeOf = (who: NpcProfile): string => getZone(who.zone)?.name ?? homeName();
