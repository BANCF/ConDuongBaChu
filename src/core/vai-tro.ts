// Ai lo việc gì ở đại lục đang đứng (T24): mỗi đại lục có thợ rèn, người giữ Tàng Kinh Các và người giữ Đa Bảo Các ở khu 1.
import { NPCS, type NpcJob, type NpcProfile } from '../data/the-gioi/nguoi';
import { continentOf, currentRegion, getZone } from './world';

/** Tên khu 1 của đại lục đang đứng */
export const homeName = (): string => getZone(continentOf(currentRegion()).home)!.name;

/** Người lo việc này ở khu 1 của đại lục đang đứng */
export function keeperOf(job: NpcJob): NpcProfile {
  const home = continentOf(currentRegion()).home;
  const all = Object.values(NPCS).filter((n) => n.viec === job);
  return all.find((n) => n.zone === home) ?? all[0];
}
