// Gục rồi thì Hệ Thống nói vì sao và làm gì tiếp (T44, docs/49): đọc tình trạng lúc gục, chọn hai mẹo đúng chỗ nhất.
import { GUC_MO, GUC_MO_LAI, GUC_MO_TRONG, GUC_THE, MEO_CHUNG, MEO_KIEP, QUEN_KIEP } from '../data/loi-khuyen';
import type { Foe } from '../types';
import { chuaDung, chuaVan } from './chi-dan';
import { betterGear } from './do-hon';
import { on, emit } from './events';
import { foeDisplayName } from './foes';
import { killInfoOf } from './loot';
import { dist } from './math';
import { kyDiff, prog } from './progress';
import { quenKey, quenPhan, themQuen } from './quen-don';
import { canEnhance } from './ren';
import { huntZone } from './san-o';
import { game } from './state';
import { thapRun } from './thap';
import { quenSet } from './thien-kiep';
import { gearDef, gearLabel } from './trang-bi';
import { keyLabel } from './tuy-chon';
import { keeperOf } from './vai-tro';
import { vuaDo } from './vung-do';
import { world } from './world';

/** Việc làm được ngay từ thẻ: mặc món hơn, tới lò rèn, đi săn chỗ hợp sức */
export type NutGuc = 'mac' | 'ren' | 'san';
export interface Meo {
  id: string;
  /** câu nói, theo phím hay theo nút trên màn cảm ứng */
  chu: (touch: boolean) => string;
  /** mẹo này làm được ngay bằng một nút */
  nut?: NutGuc;
}
export interface LanGuc {
  /** ai hạ, null khi không rõ */
  ten: string | null;
  mo: string;
  meo: Meo[];
  /** chúa trùm sẽ yếu đi bấy nhiêu phần ở lần tới */
  quen: number;
}

/** Trúng đòn gần đây: có đang đứng trong vòng đỏ không */
let trung: { t: number; doDo: boolean }[] = [];
const dem = new Map<string, number>();
let chung = 0;
let kiep = 0;
/** mẹo của lần gục trước */
let vuaNoi = new Set<string>();
let guc: LanGuc | null = null;
export const lanGuc = (): LanGuc | null => guc;
export function xongGuc(): void {
  guc = null;
  emit('nhanh');
}

on('hurt', () => {
  trung = [...trung.filter((h) => game.t - h.t < 12 && h.t <= game.t), { t: game.t, doDo: vuaDo(game.p) }];
});
/** Nằm lại chờ đồng đội cứu (O07B): nhớ ai vừa hạ mình, lúc về tới thôn thì nó đã đi mất */
let haTruoc: { e: Foe | null; t: number } | null = null;
on('gucCho', () => {
  haTruoc = { e: keHa(), t: game.t };
});
on('cuuDay', () => {
  haTruoc = null;
});
on('mode', () => {
  haTruoc = null;
  // đổi nhân vật thì đếm lại từ đầu
  dem.clear();
  vuaNoi = new Set();
  trung = [];
  guc = null;
});

/** Kẻ vừa hạ mình: chúa trùm đang đánh thì là nó, không thì con đang đuổi gần nhất */
export function keHa(): Foe | null {
  const p = game.p;
  const song = game.foes.filter((e) => !e.dead && e.k != 'coc' && dist(e, p) < 460);
  const trum = song.find((e) => e.k == 'boss' && (e.aggro || e.bong || e.secret));
  if (trum) {
    return trum;
  }
  const duoi = song.filter((e) => (e.aggro || e.bong || e.secret) && dist(e, p) < 260);
  return duoi.sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null;
}

const phim = (touch: boolean, code: string, nut: string) => (touch ? `bấm ${nut}` : `nhấn phím ${keyLabel(code)}`);

/** Mẹo xếp theo thứ gỡ được nhiều nhất trước */
export function chonMeo(e: Foe | null): Meo[] {
  const p = game.p;
  const ra: Meo[] = [];
  const hon = betterGear();
  if (hon) {
    const ten = gearLabel(hon.item);
    ra.push({
      id: 'mac',
      chu: () => (hon.trong ? `Trong túi có ${ten} mà ô đó đang để trống.` : `Trong túi có ${ten} hơn món đang mặc.`),
      nut: 'mac',
    });
  }
  if (p.potions > 0) {
    const n = p.potions;
    ra.push({ id: 'binh', chu: (touch) => `Còn ${n} bình chưa uống. Dưới nửa sinh lực thì ${phim(touch, 'KeyH', 'nút bình')}.` });
  }
  if (trung.filter((h) => h.doDo).length >= Math.max(1, trung.length * 0.4)) {
    ra.push({
      id: 'do',
      chu: (touch) => `Vòng đỏ là chỗ đòn sắp rơi. Thấy đỏ thì ${phim(touch, 'Space', 'nút lướt')} để thoát ra, đừng đứng xem.`,
    });
  }
  const cao = e && !e.bong ? kyDiff(killInfoOf(e)) : 0;
  if (cao > 0) {
    // lúc này còn đứng ở chỗ vừa gục: chỗ đó hợp sức thì nói thẳng tên nó
    const khu = huntZone() ?? world.zone?.name;
    const cau = `${foeDisplayName(e!)} hơn ký chủ ${cao} kỳ. ${khu && khu != 'het' ? `Săn thêm ở ${khu} rồi hãy quay lại.` : 'Tích thêm tu vi rồi hãy quay lại.'}`;
    ra.push({ id: 'ky', chu: () => cau, nut: khu && khu != 'het' ? 'san' : undefined });
  }
  for (const [id, nhac] of Object.entries({ van: chuaVan, dung: chuaDung })) {
    if (nhac(false)) {
      ra.push({ id, chu: (touch) => `${nhac(touch) ?? ''}.` });
    }
  }
  const vk = prog.gear.eq.wp;
  if (vk && canEnhance(vk)) {
    const cau = `Đủ linh thạch và yêu cốt cường hóa ${gearDef(vk).n}. Ghé ${keeperOf('ren').name} một chuyến.`;
    ra.push({ id: 'ren', chu: () => cau, nut: 'ren' });
  }
  // mẹo vừa nói lần trước thì nghỉ một lần, trừ món mặc được ngay; còn thiếu thì lấy mẹo chung
  const moi = ra.filter((m) => m.nut == 'mac' || !vuaNoi.has(m.id));
  for (let i = moi.length; i < GUC_THE.meo; i++) {
    const cau = MEO_CHUNG[chung++ % MEO_CHUNG.length];
    moi.push({ id: 'chung', chu: () => cau });
  }
  return moi.slice(0, GUC_THE.meo);
}

/** Gục giữa Thiên Kiếp: mẹo né sét, và nhắc bình nếu còn */
function meoKiep(): Meo[] {
  const cau = MEO_KIEP[kiep++ % MEO_KIEP.length];
  const binh = chonMeo(null).filter((m) => m.id == 'binh');
  return [{ id: 'kiep', chu: () => cau }, ...binh].slice(0, GUC_THE.meo);
}

function moDau(ten: string, lan: number): string {
  const cau = GUC_MO[lan - 1] ?? GUC_MO_LAI[(lan - GUC_MO.length - 1) % GUC_MO_LAI.length];
  return cau.replace('{ten}', ten).replace('{lan}', String(lan));
}

on('guc', () => {
  if (game.mode != 'world') {
    return;
  }
  if (game.kiep) {
    // phần quen sét do core/thien-kiep.ts ghi, lúc này đã ghi xong
    const lan = (dem.get(QUEN_KIEP) ?? 0) + 1;
    dem.set(QUEN_KIEP, lan);
    guc = { ten: 'Thiên Kiếp', mo: moDau('Thiên Kiếp', lan), meo: meoKiep(), quen: quenSet() };
    trung = [];
    emit('nhanh');
    return;
  }
  const e = haTruoc ? haTruoc.e : keHa();
  haTruoc = null;
  const tang = thapRun()?.tang;
  const ten = tang ? `tầng ${tang}` : e ? foeDisplayName(e) : null;
  const k = e && quenKey(e);
  const lan = ten ? (dem.get(ten) ?? 0) + 1 : 1;
  if (ten) {
    dem.set(ten, lan);
  }
  if (k) {
    themQuen(k);
  }
  guc = {
    ten,
    mo: ten ? moDau(ten, lan) : GUC_MO_TRONG,
    meo: chonMeo(e),
    quen: quenPhan(k),
  };
  vuaNoi = new Set(guc.meo.map((m) => m.id));
  trung = [];
  emit('nhanh');
});
