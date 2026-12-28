// Công thức chỉ số nhân vật, bộ chiêu của từng vũ khí và quy tắc chia linh căn cho từng chiêu.
import type { BoId, HeldId, PathId, WeaponId } from '../types';
import { boCam, boCua, boPre } from './bo-binh';
import { build, game } from './state';
import { ORIGINS, PATH_SHARE } from '../data/builds';
import { THAN_TRAN } from '../data/canh-gioi';
import { COOLDOWN_CAP, MACH_STEP } from '../data/tu-vi';
import { linhLucMax, prog, realmFactor } from './progress';
import { artBonus } from './cong-phap';
import { gearBonus } from './trang-bi';
import { danBonus } from './dan-duoc';
import { thapBonus } from './thap-phuc';
import { tpStat } from './kinh-mach';
import { thuStat } from './than-thu';
import { monBonus } from './tong-mon-bac';
import { beastElement, beastKit, inBeast, isBeastSkill } from './yeu-than';

/** goc: chỉ tính phần bền, bỏ đan dược đang ngấm và phúc trong tháp */
export function heroStats(goc = false) {
  const s = PATH_SHARE[build.path.length];
  const h = (p) => (build.path.includes(p) ? s : 0);
  const o = build.org;
  // cảnh giới nhân sinh lực, công, thủ; tầng mạch cộng thêm phần trăm (docs/11)
  const rf = realmFactor(prog.realm, prog.stage);
  const m = prog.mach;
  // công pháp đang vận (T29): chưa vận gì thì mọi số là 0
  const A = artBonus();
  const a = { ...A.stat };
  const elMul = { ...A.el };
  // trang bị đang mặc cộng chung chỗ với công pháp (T31): không mặc gì thì mọi số là 0
  const G = gearBonus();
  // thiên phú kinh mạch (T81): chưa học gì thì mọi số là 0
  for (const [k, v] of Object.entries(tpStat())) {
    a[k] += v;
  }
  // linh thú đang theo (T84): không nuôi con nào thì không thêm gì
  for (const [k, v] of Object.entries(thuStat())) {
    a[k] += v;
  }
  const tay = { ...a };
  for (const k of Object.keys(a)) {
    a[k] += G.stat[k];
  }
  // đan dược đang ngấm (T34), phúc của Vấn Tâm Tháp (T43)
  for (const more of goc ? [] : [danBonus(), thapBonus()]) {
    for (const [k, v] of Object.entries(more)) {
      a[k] += v;
    }
  }
  for (const [e, v] of Object.entries(G.el)) {
    elMul[e] = (elMul[e] ?? 0) + v;
  }
  // chỗ tốt và cái giá của tông môn, gia tộc đang theo (T39)
  const M = monBonus();
  for (const [k, v] of Object.entries(M.stat)) {
    a[k] += v;
  }
  for (const [e, v] of Object.entries(M.el)) {
    elMul[e] = (elMul[e] ?? 0) + v;
  }
  const ben = (q: { max: number; atk: number; df: number }) => ({
    max:
      THAN_TRAN.max *
      rf *
      (1 -
        0.1 * h('linh') +
        0.22 * h('the') -
        0.04 * h('hon') +
        (o == 'ma' ? -0.08 : o == 'yeu' ? 0.02 : 0) +
        MACH_STEP.the.max * m.the +
        q.max),
    atk:
      THAN_TRAN.atk * rf * (1 + 0.18 * h('linh') - 0.04 * h('the') + (o == 'ma' ? 0.1 : 0) + MACH_STEP.linh.atk * m.linh + q.atk),
    df: THAN_TRAN.df * rf * (1 + 0.35 * h('the') + MACH_STEP.the.df * m.the + q.df),
  });
  return {
    ...ben(a),
    nen: ben(tay),
    mpMax: linhLucMax(prog.realm, prog.stage),
    crit: 0.1 + 0.15 * h('hon') + MACH_STEP.hon.crit * m.hon + a.crit,
    cooldownCut: Math.min(COOLDOWN_CAP, 0.2 * h('hon') + MACH_STEP.hon.cooldownCut * m.hon + a.cd),
    pen: 0.3 * h('hon') + MACH_STEP.hon.pen * m.hon + a.pen,
    lifesteal: (o == 'ma' ? 0.012 : 0) + a.ls,
    rootBonus: [0, 1, 1.06, 1.12][build.root.length],
    spdMul: 1 + a.spd,
    mpMul: 1 + a.mp,
    expMul: 1 + a.exp,
    thienMul: 1 + a.thien,
    skillMul: 1 + a.skill,
    comboMul: 1 + a.combo,
    elMul,
  };
}

/** Lên kỳ hoặc luyện thêm tầng: đặt lại chỉ số, giữ tỉ lệ sinh lực đang có. `full` thì đầy cả sinh lực lẫn linh lực */
export function refreshHeroStats(full = false) {
  if (!game) {
    return;
  }
  const p = game.p;
  const ratio = p.max > 0 ? p.hp / p.max : 1;
  Object.assign(p, heroStats());
  p.hp = full ? p.max : Math.max(1, ratio * p.max);
  p.mp = full ? p.mpMax : Math.min(p.mp, p.mpMax);
}

/** Vũ kỹ ai cầm vũ khí gì cũng dùng được có mã 'chung_…' (T33) */
export const isCommon = (k: string) => k.startsWith('chung_');
/** Mã ô nối của một chiêu: 'kiem_linh' là 'linh', 'kiem_vu' là 'vu', 'chung_an' giữ nguyên */
export const linkCode = (k: string) => (isCommon(k) ? k : k.slice(k.indexOf('_') + 1));
/** Chiêu ứng với mã ô nối khi cầm vũ khí w */
export const linkSkill = (w: BoId, q: string) => (isCommon(q) ? q : `${boPre(w)}_${q}`);

/** Mã các chiêu nối đang đặt trong ô của vũ khí w. Chưa thay gì thì theo đúng đại đạo đã chọn. */
export function linkPaths(w: BoId): string[] {
  const s = prog.sets[w];
  return s && s.length == build.path.length ? s : build.path;
}

const kit = (w: BoId, link: string[]) => [
  linkSkill(w, 'k'),
  ...link.map((q) => linkSkill(w, q)),
  linkSkill(w, 'h'),
  ORIGINS[build.org].sk,
];

/** Khởi, các chiêu nối đang đặt, hợp, xuất thân */
export const skillsOf = (w: BoId) => kit(w, linkPaths(w));

/** Bộ chiêu tự lĩnh ngộ theo thuần thục: đúng đại đạo, không kể đã thay chiêu */
export const defaultSkills = (w: BoId) => kit(w, build.path);

/** Món đang cầm. Chưa có vũ khí thì là tay không. */
export const heldWeapon = (): HeldId => build.wp[game ? game.p.weaponIdx : 0] ?? 'tay';

/** Món còn lại để đổi sang, không có thì null */
export const spareWeapon = (): WeaponId | null => (build.wp.length > 1 ? build.wp[game ? game.p.weaponIdx ^ 1 : 1] : null);

/** Các ô chiêu của món đang cầm. Tay không thì chưa có chiêu nào. */
export const skillSlots = (): string[] => {
  const w = boCam();
  return w == 'tay' ? [] : skillsOf(w);
};

/** Các ô đang bấm được: ở yêu hình là bộ chiêu của bản thể (T19) */
export const castSlots = (): string[] => (inBeast() ? beastKit().sk : skillSlots());

// chiêu mở và chiêu cuối theo linh căn 1; chiêu đại đạo lần lượt theo linh căn 2, 3
export const skillElement = (k: string) => {
  if (isBeastSkill(k)) {
    return beastElement(k);
  }
  const q = k.split('_')[1];
  // chiêu nối lấy linh căn theo vị trí ô đang đặt, nên chiêu trái đạo vẫn có hệ (T31)
  const w = isCommon(k) ? boCam() : boCua(k);
  const at = q && !'kh'.includes(q) && w && w != 'tay' ? linkPaths(w).indexOf(linkCode(k)) : -1;
  const i = q && !'kh'.includes(q) ? 1 + (at >= 0 ? at : Math.max(0, build.path.indexOf(q as PathId))) : 0;
  return ORIGINS[k] ? null : build.root[i] || build.root[i - 2] || build.root[build.root.length > 1 ? 1 : 0] || build.root[0];
};

export const rootAt = (i: number) => build.root[i] || build.root[0];
