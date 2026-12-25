// Yêu thân của Yêu tu (T19): đang ở yêu hình thì ô chiêu, chỉ số và đòn thường theo bản thể.
// Kèm yêu độc của Xà tộc, bạo kích của Ưng tộc, phản đòn của Quy tộc (T48).
import { STAGE_NAMES } from '../data/realms';
import { YEU_CAN, YEU_DOC, YEU_MO, YEU_PHAN, YEU_THAN, type BeastKit } from '../data/yeu-than';
import { phanChan } from '../combat/yeu-hinh';
import type { ElementId, Foe } from '../types';
import { realmName } from './char-sheet';
import { DODGE_CD } from './constants';
import { applyDamage } from './damage';
import { addSparks } from './effects';
import { ELEMENTS } from '../data/elements';
import { rand } from './math';
import { heroBeast } from './ngoai-hinh';
import { prog, uyAp } from './progress';
import { build, game } from './state';

export const beastKit = (): BeastKit => YEU_THAN[heroBeast()];

export const inBeast = () => !!game && game.p.form > 0;

/** Vị trí ô của chiêu yêu thân trong bộ của bản thể đang có; -1 nếu không phải */
export const beastSlot = (k: string) => beastKit().sk.indexOf(k);

/** Chiêu yêu thân của bất kỳ bản thể nào */
export const isBeastSkill = (k: string) => k == 'leap' || k.startsWith('yt_');
export const isBeastUlt = (k: string) => isBeastSkill(k) && Object.values(YEU_THAN).some((b) => b.sk[3] == k);

/** Linh căn của chiêu yêu thân: ô 1 và 4 theo linh căn đầu, ô 2 và 3 theo linh căn sau */
export const beastElement = (k: string): ElementId => build.root[YEU_CAN[Math.max(0, beastSlot(k))]] ?? build.root[0];

/** Ô chiêu yêu thân đã mở chưa. Ngoài thế giới thì mở đủ. */
export function beastOpen(k: string): boolean {
  const [r, s] = YEU_MO[Math.max(0, beastSlot(k))];
  return game?.mode != 'world' || prog.realm > r || (prog.realm == r && prog.stage >= s);
}

/** Chiêu yêu thân vừa mở ở đúng kỳ đang đứng, để báo tin khi lên kỳ */
export const beastJustOpened = (): string[] =>
  build.org == 'yeu' ? beastKit().sk.filter((_, i) => i > 0 && YEU_MO[i][0] == prog.realm && YEU_MO[i][1] == prog.stage) : [];

/** Tên cảnh giới cần để mở, ví dụ "Luyện Khí Hậu kỳ" */
export function beastNeed(k: string): string {
  const [r, s] = YEU_MO[Math.max(0, beastSlot(k))];
  return realmName(build.path[0], r, s);
}

/** Bản ngắn cho ô chiêu trên màn hình: kỳ, hoặc tên đại cảnh giới nếu là kỳ đầu */
export function beastNeedShort(k: string): string {
  const [r, s] = YEU_MO[Math.max(0, beastSlot(k))];
  return s == 1 ? realmName(build.path[0], r, s).replace(` ${STAGE_NAMES[0]}`, '') : STAGE_NAMES[s - 1];
}

/** Hệ số khi ở yêu hình; không hóa hình thì là 1 */
export const formMul = (k: 'atk' | 'df' | 'spd' | 'luot') => (inBeast() ? beastKit()[k] : 1);

/** Bạo kích cộng thêm của Ưng tộc khi ở yêu hình */
export const beastCrit = () => (inBeast() ? (beastKit().bao ?? 0) : 0);

/** Nhân vật vừa trúng đòn (kể cả khi khiên đỡ): Quy tộc dội lại quanh mình, giáp phản chấn dội mạnh hơn và đếm số lần đỡ */
export function phanDon() {
  const p = game.p;
  const v = inBeast() ? beastKit().phan : 0;
  if (!v || (p.doiT ?? 0) > 0) {
    return;
  }
  p.doiT = YEU_PHAN.nghi;
  const giap = (p.phanT ?? 0) > 0;
  const el = giap && p.phanEl ? p.phanEl : build.root[0];
  if (giap) {
    p.phanN = (p.phanN ?? 0) + 1;
  }
  phanChan(el, giap ? 0.95 : v, giap ? 66 : YEU_PHAN.rg, giap);
}

/** Giờ hồi lướt né: linh hồ hồi nhanh hơn */
export const dodgeCd = () => DODGE_CD * formMul('luot');

/** Gieo n tầng yêu độc, tối đa 5; trúng lại thì tính giờ từ đầu */
export function addPoison(e: Foe, n: number, el: ElementId) {
  if (e.dead || (e.invulnT ?? 0) > 0) {
    return;
  }
  const d = (e.doc ??= { n: 0, t: 0, tick: 0, el });
  d.n = Math.min(YEU_DOC.max, d.n + n);
  d.t = YEU_DOC.sec;
  d.el = el;
}

export const poisonOf = (e: Foe) => e.doc?.n ?? 0;

/** Yêu độc ăn mòn mỗi nửa giây */
export function stepPoison(e: Foe, dt: number) {
  const d = e.doc;
  if (!d) {
    return;
  }
  d.t -= dt;
  d.tick += dt;
  const c = ELEMENTS[d.el].c;
  if (rand() < 0.05 * d.n) {
    addSparks(e.x + rand(-7, 7), e.y - rand(3, 18), c, 1, 10, { up: 34, l: 1.6 });
  }
  if (d.tick >= 0.5) {
    d.tick -= 0.5;
    applyDamage(e, game.p.atk * YEU_DOC.co * d.n * uyAp(e)[0], c);
  }
  if (d.t <= 0 || e.dead) {
    e.doc = undefined;
  }
}
