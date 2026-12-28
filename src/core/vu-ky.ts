// Vũ kỹ (T29, docs/35): thuần thục vũ khí mở chiêu, mỗi chiêu tự lên cảnh giới khi dùng nhiều.
// Thay chiêu (T31, docs/37): ô nối nhận mọi chiêu nối đã học, chiêu trái đại đạo cần sách và yếu hơn.
import { MASTERY_TIERS, SKILL_RANKS } from '../data/cong-phap';
import { ORIGINS } from '../data/builds';
import { SUC_CHIEU } from '../data/linh-luc';
import { SKILLS } from '../data/skills';
import { SACH_TIER, TRAI_DAO_MUL, TRAI_DAO_TIER, VU_KY_PHAM } from '../data/trang-bi';
import { BO_PRE, BO_RIENG } from '../data/bo-binh';
import { DANG_BINH, DANG_IDS } from '../data/dang-binh';
import { WEAPONS } from '../data/weapons';
import type { BoId, PathId, WeaponId } from '../types';
import { playSound } from './audio';
import { boCam, boCua, boMang, boTen, meCua } from './bo-binh';
import { emit } from './events';
import { sucChieu } from './linh-luc';
import { prog } from './progress';
import { defaultSkills, isCommon, linkPaths, linkSkill } from './rules';
import { build, game } from './state';
import { pushNews } from './tin';
import { truyenThuaMul } from './truyen-thua';
import { beastOpen, isBeastSkill, isBeastUlt } from './yeu-than';
import { noteDay } from './nhat-khoa';

/** Giờ trong game mà ô chiêu vừa mở còn sáng tới (HUD đọc) */
export const glowUntil: Record<string, number> = {};
/** Giây ô chiêu mới mở sáng lên */
export const GLOW_SEC = 3;

const laBo = (w: string): w is BoId => Object.hasOwn(WEAPONS, w) || Object.hasOwn(BO_PRE, w);

/** Bộ riêng chưa luyện lần nào thì khởi đầu bằng căn cơ của loại gốc, hạ con quái đầu tiên là tách hẳn (T111) */
export const masteryPts = (w: BoId): number => prog.mastery[w] ?? prog.mastery[meCua(w)] ?? 0;

/** Tầng thuần thục, đếm từ 1 */
export function masteryTier(w: BoId): number {
  const x = masteryPts(w);
  let t = 1;
  MASTERY_TIERS.forEach((q, i) => {
    if (x >= q.need) {
      t = i + 1;
    }
  });
  return t;
}

/** Tầng cao nhất của một loại vũ khí, tính cả các dạng có bộ riêng thuộc loại ấy (T111) */
export const tangLoai = (w: WeaponId): number =>
  Math.max(masteryTier(w), ...DANG_IDS.filter((d) => BO_RIENG[d] && DANG_BINH[d].me == w).map(masteryTier));

/** Tầng cao nhất trong các vũ khí đang có */
const bestTier = () => Math.max(1, ...boMang().map(masteryTier));

/** Chiêu xuất thân không theo vũ khí: mở khi có vũ khí bất kỳ tới Tiểu thành (tầng 3) */
export const ORIGIN_TIER = 3;

/** Chiêu nối của mạch không nằm trong đại đạo đã chọn */
export function offPath(k: string): boolean {
  const q = k.split('_')[1];
  return (q == 'linh' || q == 'the' || q == 'hon') && !build.path.includes(q);
}

/** Vũ kỹ mua ở Tàng Kinh Các (T33): không thuộc đại đạo nào nên đủ lực với mọi người */
export const isBookSkill = (k: string) => SKILLS[k]?.g !== undefined;

/** Phải có sách mới học được: vũ kỹ của Tàng Kinh Các, và chiêu trái đại đạo */
export const needsBook = (k: string) => isBookSkill(k) || offPath(k);

/** Phẩm của vũ kỹ: khởi Hạ phẩm, nối và xuất thân Trung phẩm, hợp Thượng phẩm */
export function skillGrade(k: string): number {
  const g = SKILLS[k]?.g;
  if (g !== undefined) {
    return g;
  }
  if (isBeastSkill(k)) {
    return isBeastUlt(k) ? VU_KY_PHAM.h : VU_KY_PHAM.noi;
  }
  const q = k.split('_')[1];
  return !q ? VU_KY_PHAM.xt : q == 'k' ? VU_KY_PHAM.k : q == 'h' ? VU_KY_PHAM.h : VU_KY_PHAM.noi;
}

/** Tầng thuần thục cần để mở chiêu k của vũ khí w */
export function skillNeedTier(k: string): number {
  if (ORIGINS[build.org]?.sk == k) {
    return ORIGIN_TIER;
  }
  if (isBookSkill(k)) {
    return SACH_TIER[SKILLS[k].g!];
  }
  const q = k.split('_')[1];
  if (q == 'k') {
    return 1;
  }
  if (q == 'h') {
    return 4;
  }
  return offPath(k) ? TRAI_DAO_TIER : build.path.indexOf(q as PathId) <= 0 ? 2 : 3;
}

/** Chiêu đã mở chưa. Ngoài thế giới (sân luyện công, đánh đợt) mở đủ như trước. */
export function skillOpen(k: string, w?: BoId): boolean {
  if (!game || game.mode != 'world') {
    return true;
  }
  if (isBeastSkill(k)) {
    return beastOpen(k);
  }
  const need = skillNeedTier(k);
  if (ORIGINS[build.org]?.sk == k) {
    return bestTier() >= need;
  }
  const wp = w ?? (isCommon(k) ? boCam() : boCua(k));
  return !!wp && wp != 'tay' && masteryTier(wp) >= need && (!needsBook(k) || prog.books.includes(k));
}

/** Chiêu nối đã học, đặt vào ô được */
export const linkLearned = (w: BoId, q: string) => !!SKILLS[linkSkill(w, q)] && skillOpen(linkSkill(w, q), w);

/** Đặt chiêu nối có mã p vào ô nối thứ i của vũ khí w. Chiêu đang ở ô khác thì hai ô đổi chỗ. */
export function setLink(w: BoId, i: number, p: string): boolean {
  const cur = [...linkPaths(w)];
  if (i < 0 || i >= cur.length || !linkLearned(w, p)) {
    return false;
  }
  const j = cur.indexOf(p);
  if (j == i) {
    return true;
  }
  if (j >= 0) {
    cur[j] = cur[i];
  }
  cur[i] = p;
  if (cur.every((q, k) => q == build.path[k])) {
    delete prog.sets[w];
  } else {
    prog.sets[w] = cur;
  }
  emit('loadout');
  emit('progress');
  return true;
}

/** Cộng điểm thuần thục. Lên tầng thì báo và làm sáng các ô chiêu vừa mở. */
export function gainMastery(w: BoId, n: number) {
  if (n <= 0 || !laBo(w)) {
    return;
  }
  const before = masteryTier(w);
  const originBefore = bestTier();
  prog.mastery[w] = Math.round((masteryPts(w) + n) * 100) / 100;
  const after = masteryTier(w);
  if (after <= before) {
    return;
  }
  pushNews(`Thuần thục ${boTen(w).toLowerCase()} lên ${MASTERY_TIERS[after - 1].n}`, '#ffd98a');
  const t = game ? game.t : 0;
  for (const k of defaultSkills(w)) {
    const need = skillNeedTier(k);
    const isOrigin = ORIGINS[build.org]?.sk == k;
    const opened = isOrigin ? originBefore < need && bestTier() >= need : before < need && after >= need;
    if (opened) {
      glowUntil[k] = t + GLOW_SEC;
      pushNews(`Lĩnh ngộ vũ kỹ: ${SKILLS[k].n}`, '#ffe6a0');
      playSound('unlock', 0.8, 0.6);
    }
  }
  if (MASTERY_TIERS[after - 1].bonus > MASTERY_TIERS[before - 1].bonus) {
    pushNews(`Đòn thường ${boTen(w).toLowerCase()} +${Math.round(MASTERY_TIERS[after - 1].bonus * 100)}%`, '#ffd98a');
  }
  emit('loadout');
  emit('progress');
}

/** Cảnh giới vũ kỹ của chiêu, đếm từ 0 (Nhập môn) */
export function skillRank(k: string): number {
  const x = prog.skillXp[k] ?? 0;
  let r = 0;
  SKILL_RANKS.forEach((q, i) => {
    if (x >= q.need) {
      r = i;
    }
  });
  return r;
}

/** Ra chiêu khi có quái gần thì chiêu được một lần dùng */
export function gainSkillXp(k: string) {
  if (!SKILLS[k]) {
    return;
  }
  const before = skillRank(k);
  prog.skillXp[k] = (prog.skillXp[k] ?? 0) + 1;
  noteDay('chieu');
  const after = skillRank(k);
  if (after > before) {
    pushNews(`${SKILLS[k].n} đạt ${SKILL_RANKS[after].n}`, '#9fd8ff');
    playSound('unlock', 1.2, 0.35);
    if (game) {
      glowUntil[k] = game.t + GLOW_SEC;
    }
    emit('progress');
  }
}

/** Sát thương thêm của chiêu theo cảnh giới vũ kỹ, chỉ tính trong thế giới */
export const skillDmgMul = (k: string | null) =>
  k && game?.mode == 'world'
    ? SUC_CHIEU * (1 + SKILL_RANKS[skillRank(k)].dmg) * (offPath(k) ? TRAI_DAO_MUL : 1) * truyenThuaMul(k)
    : 1;
/** Hệ số sát thương riêng của vũ kỹ cấp cao (T56), tính ở mọi nơi kể cả sân tập */
export const skillLuc = (k: string | null): number => ((k && SKILLS[k]?.luc) || 1) * sucChieu(k);
export const skillCdMul = (k: string) => (game?.mode == 'world' ? SKILL_RANKS[skillRank(k)].cd : 1);
export const skillMpMul = (k: string) => (game?.mode == 'world' ? SKILL_RANKS[skillRank(k)].mp : 1);

/** Sát thương đòn thường và trọng kích thêm theo tầng thuần thục của vũ khí đang cầm */
export function masteryHitMul(w: string): number {
  if (game?.mode != 'world' || !laBo(w)) {
    return 1;
  }
  return 1 + MASTERY_TIERS[masteryTier(w) - 1].bonus;
}

/** Số liệu cho bảng Tu luyện: điểm đang có, điểm tầng sau (null nếu đã tối đa) */
export function masteryInfo(w: BoId) {
  const t = masteryTier(w);
  const next = MASTERY_TIERS[t];
  return {
    tier: t,
    name: MASTERY_TIERS[t - 1].n,
    pts: masteryPts(w),
    from: MASTERY_TIERS[t - 1].need,
    to: next ? next.need : null,
  };
}

export function skillRankInfo(k: string) {
  const r = skillRank(k);
  const next = SKILL_RANKS[r + 1];
  return { rank: r, name: SKILL_RANKS[r].n, xp: prog.skillXp[k] ?? 0, from: SKILL_RANKS[r].need, to: next ? next.need : null };
}
