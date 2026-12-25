// Dòng chỉ dẫn dưới thanh máu (T30): luôn nói người chơi nên làm gì tiếp, xếp theo việc gấp nhất.
import { BM } from '../data/ban-menh';
import { SECRETS } from '../data/bi-canh';
import { ARTS } from '../data/cong-phap';
import { MASTERY_TIERS } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import { WEAPONS } from '../data/weapons';
import type { PathId } from '../types';
import { bmItem } from './ban-menh';
import { secretRun } from './bi-canh';
import { sideOpen } from './cong-phap';
import { junkValue } from './da-bao';
import { chuLinhThach } from './gia';
import { canRefine, danDienCap, expNeed, lenhCount, prog, waitingBreakthrough } from './progress';
import { defaultSkills, heldWeapon, isCommon, linkCode, linkPaths } from './rules';
import { huntZone } from './san-o';
import { build, game } from './state';
import { chapterDone, mainId, questOf } from './nhiem-vu';
import { thapGuide } from './thap';
import { isMeditating } from './thien';
import { kiepDeny, nextRealmName } from './thien-kiep';
import { isBookSkill, masteryInfo, skillNeedTier, skillOpen } from './vu-ky';
import { keyLabel } from './tuy-chon';
import { homeName, keeperOf } from './vai-tro';
import { getZone, landRegion, world } from './world';

/** Tên khu có Bí Cảnh Môn mà nhân vật vào được, ưu tiên nơi khó nhất vừa sức; đại lục đang đứng chưa có thì null */
function secretDoorName(): string | null {
  const r = landRegion();
  const open = Object.values(SECRETS).filter((d) => d.region == r && d.band[0] <= prog.realm && d.band[1] <= prog.stage);
  const d = open.sort((a, b) => b.band[1] - a.band[1])[0];
  return d ? (getZone(d.from)?.name ?? null) : null;
}

const nutHayPhim = (touch: boolean) => (k: string, btn: string) => (touch ? `bấm ${btn}` : `nhấn ${keyLabel('Key' + k)}`);

/** Có công pháp đã học mà ô vận còn trống */
export function chuaVan(touch: boolean): string | null {
  const a = prog.arts;
  const spare = Object.keys(a.known).find((id) => a.chu != id && a.phu[0] != id && a.phu[1] != id);
  const emptySlot = !a.chu || (sideOpen(0) && !a.phu[0]) || (sideOpen(1) && !a.phu[1]);
  return spare && emptySlot
    ? `Có công pháp chưa vận: ${ARTS[spare].n} (${nutHayPhim(touch)('P', 'nút Tu luyện')}, thẻ Công pháp)`
    : null;
}

/** Học vũ kỹ mới mà chưa đặt vào ô nào thì nhắc (T33), đã thử qua rồi thì thôi */
export function chuaDung(touch: boolean): string | null {
  const w = heldWeapon();
  if (w == 'tay') {
    return null;
  }
  const idle = prog.books.find(
    (k) =>
      isBookSkill(k) &&
      (isCommon(k) || k.startsWith(w + '_')) &&
      !prog.skillXp[k] &&
      skillOpen(k, w) &&
      !linkPaths(w).includes(linkCode(k)),
  );
  return idle ? `Đã học ${SKILLS[idle].n}: ${nutHayPhim(touch)('L', 'nút Tu luyện')}, kéo vào ô nối để dùng` : null;
}

/** Câu chỉ dẫn hiện tại, hoặc null. touch: máy cảm ứng thì nói nút thay cho phím. urgent: đã có dòng theo dõi nhiệm vụ, chỉ nói chuyện gấp. */
export function guideText(touch: boolean, urgent = false): string | null {
  if (!game || game.mode != 'world' || !build.wp.length || secretRun() || game.kiep) {
    return null;
  }
  if (world.zone?.thap) {
    return thapGuide();
  }
  const key = nutHayPhim(touch);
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
  const van = chuaVan(touch);
  if (van) {
    return van;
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
    const idle = chuaDung(touch);
    if (idle) {
      return idle;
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
