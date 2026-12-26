// Kỳ trân (T56 đợt 3, docs/85): mang đủ vũ khí và pháp bảo cùng đôi thì hai món cộng hưởng.
import { CONG_HUONG, type KyDoi } from '../data/ky-tran';
import { GEAR } from '../data/trang-bi';
import { activeGear, gearDef } from './trang-bi';

/** Đôi kỳ trân này đang mang những món nào: vũ khí phải là món đang cầm */
export function doiKy(ky: KyDoi): { b: string; co: boolean }[] {
  const mang = new Set(activeGear().map((i) => i.b));
  return Object.keys(GEAR)
    .filter((b) => GEAR[b].ky == ky)
    .map((b) => ({ b, co: mang.has(b) }));
}

/** Phần sát thương cộng thêm khi đủ đôi */
export function congHuong(): number {
  const co = activeGear()
    .map((i) => gearDef(i).ky)
    .filter((k): k is KyDoi => !!k);
  return new Set(co).size < co.length ? CONG_HUONG : 0;
}
