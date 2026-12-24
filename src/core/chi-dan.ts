// Dòng chỉ dẫn dưới thanh máu (T30): luôn nói người chơi nên làm gì tiếp, xếp theo việc gấp nhất.
import { BM } from '../data/ban-menh';
import { SECRETS } from '../data/bi-canh';
import { ARTS } from '../data/cong-phap';
import { MASTERY_TIERS } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import { WEAPONS } from '../data/weapons';
import { QUAI } from '../data/quai';
import { MIDDLE } from '../data/the-gioi/dai-luc';
import type { PathId, Zone } from '../types';
import { bmItem } from './ban-menh';
import { secretRun } from './bi-canh';
import { sideOpen } from './cong-phap';
import { junkValue } from './da-bao';
import { chuLinhThach } from './gia';
import { WILD_REALM, wildClosed } from './giang-ho';
import { canRefine, danDienCap, diffRow, expNeed, kyIndex, lenhCount, prog, waitingBreakthrough } from './progress';
import { defaultSkills, heldWeapon, isCommon, linkCode, linkPaths } from './rules';
import { build, game } from './state';
import { chapterDone, mainId, questOf } from './nhiem-vu';
import { thapGuide } from './thap';
import { isMeditating } from './thien';
import { kiepDeny, nextRealmName } from './thien-kiep';
import { isBookSkill, masteryInfo, skillNeedTier, skillOpen } from './vu-ky';
import { keyLabel } from './tuy-chon';
import { homeName, keeperOf } from './vai-tro';
import { continentOf, getZone, landRegion, world, zonesOfLand } from './world';

/** Tên khu có Bí Cảnh Môn mà nhân vật vào được, ưu tiên nơi khó nhất vừa sức; đại lục đang đứng chưa có thì null */
function secretDoorName(): string | null {
  const r = landRegion();
  const open = Object.values(SECRETS).filter((d) => d.region == r && d.band[0] <= prog.realm && d.band[1] <= prog.stage);
  const d = open.sort((a, b) => b.band[1] - a.band[1])[0];
  return d ? (getZone(d.from)?.name ?? null) : null;
}

/** Bãi thường trong khu lệch người chơi mấy kỳ, lấy bãi gần sức nhất; khu không có quái thì vô cùng */
const zoneGap = (z: Zone, ky: number): number =>
  z.packs
    .filter((p) => !p.need && p.k != 'boss' && !(p.loai && QUAI[p.loai]?.elite))
    .reduce((m, p) => (Math.abs(kyIndex(p.realm, p.stage) - ky) < Math.abs(m) ? kyIndex(p.realm, p.stage) - ky : m), Infinity);

/** Nên săn ở đâu: null là khu đang đứng đã hợp sức, 'het' là khắp nơi không còn con nào cho tu vi, còn lại là tên khu */
export function huntZone(): string | null {
  const ky = kyIndex(prog.realm, prog.stage);
  const here = world.zone ? zoneGap(world.zone, ky) : Infinity;
  if (Math.abs(here) <= 1) {
    return null;
  }
  const wild = prog.realm >= WILD_REALM && !wildClosed();
  const ids = [...zonesOfLand(continentOf(landRegion())), ...(wild ? zonesOfLand(MIDDLE) : [])];
  let best = Infinity;
  let name = '';
  for (const id of ids) {
    const d = zoneGap(getZone(id)!, ky);
    if (Math.abs(d) < Math.abs(best)) {
      best = d;
      name = getZone(id)!.name;
    }
  }
  if (diffRow(best).exp <= 0) {
    return 'het';
  }
  // không có nơi nào hợp hơn chỗ đang đứng thì cứ ở đây
  return Math.abs(best) < Math.abs(here) ? name : null;
}

/** Câu chỉ dẫn hiện tại, hoặc null. touch: máy cảm ứng thì nói nút thay cho phím. urgent: đã có dòng theo dõi nhiệm vụ, chỉ nói chuyện gấp. */
export function guideText(touch: boolean, urgent = false): string | null {
  if (!game || game.mode != 'world' || !build.wp.length || secretRun() || game.kiep) {
    return null;
  }
  if (world.zone?.thap) {
    return thapGuide();
  }
  const key = (k: string, btn: string) => (touch ? `bấm ${btn}` : `nhấn ${keyLabel('Key' + k)}`);
  if (waitingBreakthrough()) {
    if (kiepDeny()) {
      return chapterDone()
        ? 'Đã tới đỉnh của Việt Long Tinh. Cứ luyện mạch, công pháp và rèn đồ'
        : `Tu vi đã đầy. Xong nhiệm vụ "${questOf(mainId(6))?.ten ?? ''}" thì Vấn Kiếp Đài mở cổng`;
    }
    return world.zone?.kiep
      ? `Bước vào vòng sáng giữa đài rồi ${key('E', 'nút Ngưng tụ')} để đột phá ${nextRealmName()}`
      : `Tu vi đã đầy: qua cổng đá Vấn Kiếp Đài ở ${homeName()} để đột phá ${nextRealmName()}`;
  }
  if (!isMeditating() && prog.linhKhi >= danDienCap() && danDienCap() > 0) {
    return `Đan điền đầy: ${key('V', 'ô hoa sen cạnh thanh tu vi')} ngồi thiền để luyện hóa thành tu vi`;
  }
  const a = prog.arts;
  const spare = Object.keys(a.known).find((id) => a.chu != id && a.phu[0] != id && a.phu[1] != id);
  const emptySlot = !a.chu || (sideOpen(0) && !a.phu[0]) || (sideOpen(1) && !a.phu[1]);
  if (spare && emptySlot) {
    return `Có công pháp chưa vận: ${ARTS[spare].n} (${key('P', 'nút Tu luyện')}, thẻ Công pháp)`;
  }
  const path = (build.path as PathId[]).find((q) => canRefine(q, build.path as PathId[]));
  if (path && !isMeditating()) {
    return `Đủ ${ITEM_NAMES[MACH_ITEM[path]]} luyện mạch: ngồi thiền rồi chọn mạch`;
  }
  if (lenhCount(landRegion()) > 0 && prog.stage >= 2) {
    const at = secretDoorName();
    if (at) {
      return `Có Bí cảnh lệnh: tới Bí Cảnh Môn ở ${at} (dấu trên bản đồ)`;
    }
  }
  if (prog.realm >= BM.realm && !bmItem() && world.zone?.npcs?.some((n) => n.id == keeperOf('ren').id)) {
    return `Đã tới Trúc Cơ: gặp ${keeperOf('ren').name}, thẻ Bản mệnh, nhận chủ một vũ khí`;
  }
  const junk = junkValue();
  if (junk >= 10 && world.zone?.npcs?.some((n) => n.id == keeperOf('bao').id)) {
    return `Túi có tạp vật đáng giá ${chuLinhThach(junk)}: ghé Đa Bảo Các bán cho ${keeperOf('bao').name}`;
  }
  const w = heldWeapon();
  if (w != 'tay') {
    // học vũ kỹ mới mà chưa đặt vào ô nào thì nhắc (T33), đã thử qua rồi thì thôi
    const idle = prog.books.find(
      (k) =>
        isBookSkill(k) &&
        (isCommon(k) || k.startsWith(w + '_')) &&
        !prog.skillXp[k] &&
        skillOpen(k, w) &&
        !linkPaths(w).includes(linkCode(k)),
    );
    if (idle) {
      return `Đã học ${SKILLS[idle].n}: ${key('L', 'nút Tu luyện')}, kéo vào ô nối để dùng`;
    }
    if (urgent) {
      return null;
    }
    const m = masteryInfo(w);
    const next = defaultSkills(w).find((k) => skillNeedTier(k) == m.tier + 1);
    if (m.to !== null && next) {
      return `Thuần thục ${WEAPONS[w].t.toLowerCase()} ${Math.floor(m.pts)}/${m.to}: lên ${MASTERY_TIERS[m.tier].n} lĩnh ngộ ${SKILLS[next].n}`;
    }
  }
  if (urgent) {
    return null;
  }
  const pct = Math.floor((prog.exp / expNeed()) * 100);
  const hunt = huntZone();
  if (hunt === 'het') {
    return `Yêu thú khắp nơi đã quá yếu so với bạn (tu vi ${pct}%). Vấn Tâm Tháp ở thành lớn có bóng đúng sức mình`;
  }
  return hunt ? `Tích tu vi (${pct}%): yêu thú hợp sức bạn ở ${hunt}` : `Hạ yêu thú cùng cảnh giới để tích tu vi (${pct}%)`;
}
