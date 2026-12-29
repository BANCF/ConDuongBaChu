// Gom chiêu theo mã, kiểm tra hồi chiêu, linh lực, liên hoàn.
import type { Target } from '../types';
import { sealCount } from '../combat/seals';
import { castCircle, playVfx, screenFlash } from '../combat/vfx';
import { anCua, boCam } from '../core/bo-binh';
import { DONG, ghiDong } from '../core/ghi-dong';
import { addShield } from '../core/damage';
import { floatText, setSkillCtx, shakeScreen } from '../core/effects';
import { isHoiSinhChan } from '../core/hoi-sinh';
import { nearestFoe, pickTarget } from '../core/foes';
import { angleTo } from '../core/math';
import { castSlots, rootAt, skillElement } from '../core/rules';
import { autoAim, build, game } from '../core/state';
import { BODY_Y } from '../core/constants';
import { ELEMENTS } from '../data/elements';
import { HO_THE, NHIP_CHIEU } from '../data/linh-luc';
import { SKILLS } from '../data/skills';
import { MASTERY_TIERS, SKILL_XP_RANGE } from '../data/cong-phap';
import { phanChieu, tonChieu, xetPhanPhe } from '../core/linh-luc';
import { prog } from '../core/progress';
import { onCastPassive, onUltPassive } from '../core/noi-tai';
import { gainSkillXp, needsBook, skillCdMul, skillMpMul, skillNeedTier, skillOpen } from '../core/vu-ky';
import { beastNeed, isBeastSkill, isBeastUlt } from '../core/yeu-than';
import { ULT_FLASH } from '../data/vfx';
import { CUNG_SKILLS } from './cung';
import { BO_CAST } from './bo';
import { DAO_SKILLS } from './dao';
import { SACH_CAN } from './sach-can';
import { SACH_DIA } from './sach-dia';
import { SACH_DIA_XA } from './sach-dia-xa';
import { SACH_HUYEN_CAN } from './sach-huyen-can';
import { SACH_HUYEN_XA } from './sach-huyen-xa';
import { SACH_LINH } from './sach-linh';
import { SACH_THIEN } from './sach-thien';
import { SACH_XA } from './sach-xa';
import { firePowers } from './than-thong';
import { TRAN_PHAI_CAN } from './tran-phai-can';
import { TRAN_PHAI_CUNG } from './tran-phai-cung';
import { TRAN_PHAI_KIEM } from './tran-phai-kiem';
import { TRAN_PHAI_TRUONG } from './tran-phai-truong';
import { KIEM_SKILLS } from './kiem';
import { ORIGIN_SKILLS } from './origin';
import { YEU_HO } from './yeu-ho';
import { YEU_HO_LY } from './yeu-ho-ly';
import { YEU_QUY } from './yeu-quy';
import { YEU_UNG } from './yeu-ung';
import { YEU_XA } from './yeu-xa';
import { QUYEN_SKILLS } from './quyen';
import { THUONG_SKILLS } from './thuong';
import { TRUONG_SKILLS } from './truong';
import { chayYCanh } from './y-canh';
import { chayLienChieu } from './lien-chieu';

// chỉ tu một đường: chiêu cuối mạnh hơn
export const SKILL_CAST = {
  ...KIEM_SKILLS,
  ...DAO_SKILLS,
  ...THUONG_SKILLS,
  ...QUYEN_SKILLS,
  ...CUNG_SKILLS,
  ...TRUONG_SKILLS,
  ...ORIGIN_SKILLS,
  ...SACH_CAN,
  ...SACH_XA,
  ...SACH_HUYEN_CAN,
  ...SACH_HUYEN_XA,
  ...SACH_DIA,
  ...SACH_DIA_XA,
  ...SACH_THIEN,
  ...SACH_LINH,
  ...BO_CAST,
  ...TRAN_PHAI_KIEM,
  ...TRAN_PHAI_CAN,
  ...TRAN_PHAI_CUNG,
  ...TRAN_PHAI_TRUONG,
  ...YEU_HO_LY,
  ...YEU_HO,
  ...YEU_XA,
  ...YEU_UNG,
  ...YEU_QUY,
};

/** Chiêu có động tác riêng nên không dùng thế bắt quyết chung */
export const NO_CAST_POSE =
  /_(the|k|h|nguyet|cuong|long|vu|van|phuong|bo|an|ha|son|luan|loi|tru|nhat|tinh|tv|lg|hh|bd|ty|hm|dg|bh|hc|hl|tc|ts)$|^quyen/;

/** Ra chiêu ngay, không kiểm tra điều kiện */
export function castNow(k: string, T: Target) {
  const p = game.p;
  const el = skillElement(k) || rootAt(0);
  const beast = isBeastSkill(k);
  p.castT = beast || NO_CAST_POSE.test(k) ? 0 : 0.34;
  // vòng phù văn dưới chân theo linh căn của chiêu; có linh căn thứ hai thì thêm vòng trong (T23)
  const el2 = build.root.find((r) => r != el);
  const ult = k.endsWith('_h') || isBeastUlt(k);
  if (k != 'leap') {
    castCircle(p, el, el2, ult);
  }
  if (ult) {
    screenFlash(ELEMENTS[el].c, ULT_FLASH);
    playVfx('chop_sang', p.x, p.y - BODY_Y, { el, rad: 15, v: 1.6, glow: 26, a: 0.4 });
    shakeScreen(5);
  }
  ghiDong(DONG.chieu, k, p.aim, T);
  const was = setSkillCtx(k);
  try {
    SKILL_CAST[k](el, ELEMENTS[el].c, p.aim, T);
    chayYCanh(k, el, ELEMENTS[el].c, p.aim, T);
    chayLienChieu(k, el, ELEMENTS[el].c, p.aim, T);
  } finally {
    setSkillCtx(was);
  }
  // chiêu tự đặt thế vung thì bỏ thế bắt quyết chung
  if ((SKILLS[k].g ?? 0) >= 8 && p.swing?.t === 0) {
    p.castT = 0;
  }
  game.casts = (game.casts || 0) + 1;
}

/** Bấm ô chiêu thứ i: kiểm tra hồi chiêu, khí ấn, linh lực */
export function castSlot(i: number) {
  const p = game.p;
  // đang lướt né, bay theo cột gió hay đang hồi sinh/tiểu Nguyên Anh thì chưa ra chiêu được
  if (game.over || game.guc || isHoiSinhChan() || p.dash || game.gio) {
    return;
  }
  const k = castSlots()[i];
  if (!k) {
    return;
  }
  const D = SKILLS[k];
  // hỏi theo bộ đang cầm (T111): quạt đếm ấn của quạt, không phải của trượng
  const w = boCam();
  if ((p.cd[k] || 0) > 0) {
    return;
  }
  const say = (s) => {
    if (game.t - (p.warn || -9) > 0.8) {
      p.warn = game.t;
      floatText(p.x, p.y - 34, s, '#9fd0f2');
    }
  };
  if (isBeastSkill(k) && !skillOpen(k)) {
    return say(`yêu thân chưa đủ lực: cần ${beastNeed(k)}`);
  }
  // chưa lĩnh ngộ (T29): báo cần tầng thuần thục nào
  if (!skillOpen(k, w == 'tay' ? undefined : w)) {
    const sach = needsBook(k) && !prog.books.includes(k);
    return say(
      `chưa lĩnh ngộ: cần ${!sach ? MASTERY_TIERS[skillNeedTier(k) - 1].n : D.mon ? 'đổi ở kho tông môn' : 'sách ở Tàng Kinh Các'}`,
    );
  }
  if (k == 'yeu' && game.kiep) {
    return say('Thiên Kiếp không nhận hóa hình');
  }
  if (w != 'tay' && k.endsWith('_h') && sealCount(w) < 3) {
    return say('cần 3 ' + anCua(w).n.toLowerCase());
  }
  const mp = tonChieu(k) * skillMpMul(k);
  if (p.mp < mp) {
    return say(mp > p.mpMax ? `khí hải quá nông: cần ${Math.ceil(mp)} linh lực` : 'thiếu linh lực');
  }
  // chiêu trước chưa thu thế xong: bấm sớm một chút thì nhớ lại, tới lượt tự ra (T85)
  if (p.nghiT > 0) {
    p.cho = p.nghiT <= NHIP_CHIEU.nho ? i : null;
    return;
  }
  const T = pickTarget(SKILL_XP_RANGE);
  if (autoAim && !T.none) {
    p.aim = angleTo(p, T);
  }
  p.mp -= mp;
  p.nghiT = game.mode == 'world' ? NHIP_CHIEU.nghi : 0;
  if (game.mode == 'world') {
    addShield(p.max * phanChieu(k) * HO_THE.phan, HO_THE.giay);
  }
  p.cho = null;
  p.cd[k] = D.cd * (1 - p.cooldownCut) * skillCdMul(k) * (game.mode == 'train' ? 0.5 : 1);
  if (game.mode == 'world' && !T.none) {
    gainSkillXp(k);
  }
  p.charging = null;
  // nối chiêu khác nhau trong 4 giây: mỗi nối thêm 10%, tối đa 3
  if (p.linkT > 0 && p.lastSkill != k) {
    p.link = Math.min(3, p.link + 1);
  } else if (p.linkT <= 0) {
    p.link = 0;
  }
  p.linkT = 4;
  p.lastSkill = k;
  if (p.link) {
    floatText(p.x, p.y - 44, 'liên hoàn ' + p.link, '#ffe6a0', 1);
  }
  onCastPassive();
  if (k.endsWith('_h')) {
    onUltPassive();
  }
  castNow(
    k,
    autoAim || T.none
      ? T
      : nearestFoe(
          {
            x: p.x + Math.cos(p.aim) * 70,
            y: p.y + Math.sin(p.aim) * 70,
          },
          90,
        ) || {
          x: p.x + Math.cos(p.aim) * 80,
          y: p.y + Math.sin(p.aim) * 80,
          r: 0,
        },
  );
  if (k != 'leap') {
    firePowers('chieu', { a: p.aim });
  }
  xetPhanPhe();
}
