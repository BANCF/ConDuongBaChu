// Hạ quái: nhận tu vi, linh khí vào đan điền, món rơi nằm trên đất tự hút vào người (docs/11).
import { boCam } from './bo-binh';
import { growWeapon } from './ban-menh';
import { noteDi } from './di-vat';
import { noteCtHa } from './cong-tich';
import { noteNuoi } from './than-thu';
import { noteThu } from './thu-cuoi';
import { noteBeastKill } from './do-giam';
import { keyLabel } from './tuy-chon';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { realmName } from './char-sheet';
import { LENH_ELITE_RATE, SECRETS } from '../data/bi-canh';
import { BIEN } from '../data/linh-trieu';
import { TO_VUOT } from '../data/to-doi';
import { ITEM_COLORS, ITEM_NAMES, KILL_KIND } from '../data/tu-vi';
import type { ElementId, Foe } from '../types';
import { addFx, addSparks, floatText } from './effects';
import { foeClass } from './foes';
import { emit } from './events';
import { rand } from './math';
import { noteKill } from './nhiem-vu';
import { onKillPassive } from './noi-tai';
import {
  addItem,
  addLenh,
  addLinhKhi,
  gainExp,
  diffRow,
  killExp,
  kyDiff,
  kyIndex,
  lenhName,
  prog,
  rollDrops,
  splitKill,
  type FoeClass,
  type ItemKind,
  type KillInfo,
} from './progress';
import { dropScroll, rollArtDrop } from './bi-kip';
import { dropLoot, dropMat, dropThing } from './roi';
import { countForStock } from './quay-quy';
import { build, game } from './state';
import { pushNews } from './tin';
import { noteMonKill } from './tong-mon';
import { gainMastery } from './vu-ky';
import { currentRegion, landRegion } from './world';
import { firePowers } from '../skills/than-thong';
import { dropLe } from './le-hoi';
import { noteDay } from './nhat-khoa';

/** Đã báo "đan điền đầy" cho lần đầy này chưa */
let fullNoticed = false;

export function killInfoOf(e: Foe): KillInfo {
  return { realm: e.realm ?? prog.realm, stage: e.stage ?? prog.stage, cls: foeClass(e), scale: e.scale };
}

/** Nhãn cảnh giới trên đầu quái, tô màu theo độ chênh với người chơi (docs/11 mục 2) */
export function foeTag(e: Foe): { realm: string; color: string } {
  const k = killInfoOf(e);
  return { realm: realmName(undefined, k.realm, k.stage), color: diffRow(kyDiff(k)).color };
}

/** Chỉ tính trong thế giới. Chế độ đánh đợt cũ chỉ còn cho bài đo cân bằng, không cho tu vi. */
const counts = (e: Foe) => e.k != 'coc' && game.mode == 'world';

/** Cùng tổ hạ một con cao hơn mình nhiều thì chỉ tính như cao hơn TO_VUOT kỳ: không nhờ người mạnh kéo lên (O07B) */
function kepVuot(k: KillInfo): KillInfo {
  const d = kyDiff(k) - TO_VUOT;
  const ky = Math.max(0, kyIndex(k.realm, k.stage) - d);
  return d > 0 ? { ...k, realm: Math.floor(ky / 4) + 1, stage: (ky % 4) + 1 } : k;
}

/** phan: phần tu vi và thuần thục của mình, dưới 1 khi hạ chung với đồng đội */
export function onFoeKilled(e: Foe, phan = 1) {
  if (!counts(e)) {
    return;
  }
  onKillPassive(e);
  firePowers('ha', { e, x: e.x, y: e.y });
  countForStock();
  noteDay('ha');
  const k = phan < 1 ? kepVuot(killInfoOf(e)) : killInfoOf(e);
  if (k.cls != 'thuong') {
    noteDay('tinhAnh');
  }
  // công pháp tăng tu vi từ quái (T29)
  const exp = killExp(k, { org: build.org, roots: build.root.length }) * (game.p.expMul ?? 1) * phan;
  // thuần thục vũ khí đang cầm: thường 1, tinh anh 3, trùm 10, theo độ chênh như tu vi (T29)
  const w = boCam();
  if (w != 'tay') {
    gainMastery(w, KILL_KIND[k.cls] * diffRow(kyDiff(k)).exp * phan);
  }
  if (exp > 0 && !e.bong) {
    const art = rollArtDrop(e.loai, k.cls != 'thuong');
    if (art) {
      dropScroll(e.x, e.y, art);
    }
  }
  if (exp > 0) {
    growWeapon(exp);
    const { direct, linhKhi } = splitKill(exp);
    if (addLinhKhi(linhKhi) > 0) {
      noticeFull(e);
    }
    floatText(e.x, e.y - 40, `+${Math.max(1, Math.round(exp))} tu vi`, '#f4d873', 0.8);
    gainExp(direct);
  }
  // bóng trong Vấn Tâm Tháp chỉ có tu vi: không phải con thú thật nên không tính vào nhiệm vụ, đồ giám (T43)
  if (e.bong) {
    return;
  }
  // quái trong bí cảnh không rơi lẻ, phần thưởng nằm trong rương (T28)
  if (e.secret) {
    noteKill(e);
    noteNuoi(foeClass(e), k.realm, false);
    noteBeastKill(e);
    noteMonKill(e);
    noteCtHa(e);
    return;
  }
  const el: ElementId = REGIONS[currentRegion()]?.el ?? 'kim';
  for (const kind of rollDrops(k, build.path)) {
    dropOrb(e.x + rand(-10, 10), e.y + rand(-6, 6), kind, el);
  }
  // Bí cảnh lệnh: tinh anh 20%, trùm chắc 1, chỉ khi quái chưa xám
  const cls = foeClass(e);
  if (exp > 0 && (cls == 'trum' || (cls == 'tinhAnh' && rand() < (e.bien ? BIEN.lenh : LENH_ELITE_RATE)))) {
    const r = landRegion();
    if (Object.values(SECRETS).some((d) => d.region === r)) {
      addLenh(r);
      floatText(e.x, e.y - 56, `+1 ${lenhName(r)}`, '#f4d873', 1.1);
      pushNews(`Nhận ${lenhName(r)}`, '#f4d873');
      addSparks(e.x, e.y - 20, '#f4d873', 14, 90);
    } else {
      // đại lục chưa có bí cảnh (T24): thay lệnh bằng tinh thạch cùng hệ vùng đất
      dropMat(e.x + rand(-12, 12), e.y + 8, el);
    }
  }
  // linh thạch, trang bị, nguyên liệu rèn (T31), tạp vật (T32): gieo sau cùng để không đổi thứ tự các lần gieo cũ
  dropLoot(e.x, e.y, cls, k.realm, diffRow(kyDiff(k)).drop, [e.loai ?? '', `${currentRegion()}.${e.k}`]);
  if (exp > 0) {
    dropLe(e, cls);
  }
  noteKill(e);
  noteBeastKill(e);
  noteMonKill(e);
  noteDi(e, cls);
  noteThu(cls);
  noteNuoi(cls, k.realm, exp > 0);
  noteCtHa(e);
}

function noticeFull(e: Foe) {
  if (fullNoticed) {
    return;
  }
  fullNoticed = true;
  floatText(e.x, e.y - 58, `Đan điền đầy, nên ngồi thiền (${keyLabel('KeyV')})`, '#8fd0ff', 1);
  emit('danDienFull');
}

/** Đan điền vơi đi (sau khi thiền) thì lần đầy sau báo lại */
export function resetFullNotice() {
  fullNoticed = false;
}

/** Viên món rơi: nảy ra, nằm chờ, đến gần thì bay vào người */
export function dropOrb(x: number, y: number, kind: ItemKind, el: ElementId) {
  const c = kind == 'yeuHon' ? ELEMENTS[el].c : ITEM_COLORS[kind];
  dropThing({
    x,
    y,
    c,
    onPick() {
      const p = game.p;
      addItem(kind, el);
      const name = kind == 'yeuHon' ? `${ITEM_NAMES.yeuHon} (${ELEMENTS[el].n})` : ITEM_NAMES[kind];
      floatText(p.x, p.y - 58, `+1 ${name}`, c, 1);
      pushNews(`Nhặt ${name}`, c);
      addSparks(p.x, p.y - 14, c, 10, 70);
    },
  });
}
