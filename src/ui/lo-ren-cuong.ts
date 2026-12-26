// Việc Cường hóa ở lò rèn (T82, docs/90): bày món lên đe, tỉ lệ, hậu quả, Hộ Khí Phù, và nhịp đập.
// Kết quả gieo đúng lúc nhát búa cuối chạm đe: đóng sách trước lúc đó thì chưa mất gì, túi đồ bên phải cũng không lộ trước.
import { playSound } from '../core/audio';
import { reducedMotion } from '../core/env';
import { gradeName } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import {
  buyHoPhu,
  canBuyHoPhu,
  canEnhance,
  cuongHoa,
  enhanceCost,
  enhanceRate,
  enhanceRisk,
  gearAt,
  type EnhanceResult,
  type GearAt,
} from '../core/ren';
import { gearDef, gearLabel, gearMain, gearScore, pct1, statName } from '../core/trang-bi';
import { DUYEN_NGOC } from '../data/ngoai-trang';
import { HO_KHI_PHU, REN, YEU_COT } from '../data/trang-bi';
import { canhRen, type CanhRen } from './lo-ren-de';
import { canhBaoNgoc } from './lo-ren-ngoc';
import { bookPage, renderBook } from './sach';
import { art, esc, tien, vnd } from './sach-mon';

/** công tắc bật Hộ Khí Phù */
let dungPhu = false;
/** đã bấm một lần khi món có thể vỡ (chưa bật phù), bấm lần hai mới đập */
let chapNhan = false;
let dien: { id: number; nhanh: boolean; kq: EnhanceResult | null } | null = null;
let soLan = 0;
let hen: ReturnType<typeof setTimeout>[] = [];
let lanCuoi = 0;

/** Nhát cuối chạm đe sau chừng này, rồi kết quả hiện thêm chừng này nữa (ms) */
const NHIP = { cham: [260, 470, 800], nhanh: 200, xem: 1500, xemNhanh: 480 };

export const cuongSig = () => [dungPhu, chapNhan, dien && [dien.id, !!dien.kq]];
/** Món vừa vỡ còn đang bày mảnh trên đe */
export const dangVo = (): boolean => dien?.kq?.status == 'vo';
export function cuongNghi(): void {
  hen.forEach(clearTimeout);
  hen = [];
  dien = null;
  chapNhan = false;
}

const veLai = () => bookPage() == 'ren' && renderBook(true);

function tiengKetQua(r: EnhanceResult): void {
  if (r.status == 'len') {
    playSound(r.to >= 10 ? 'level_up' : 'unlock', r.to >= 13 ? 1.15 : 0.95, 0.55);
  } else if (r.status == 'vo') {
    playSound('break_pot', 0.72, 0.6);
    playSound('explosion', 0.92, 0.4);
  } else if (r.status == 'giu') {
    playSound('magic_cast', 1.12, 0.45);
  } else {
    playSound('break_pot', 0.96, 0.45);
  }
}

function dap(a: GearAt, phu: boolean, boChon: () => void): void {
  const mon = gearAt(a)!;
  const nhanh = mon.r < REN.anToan && performance.now() - lanCuoi < 1600;
  cuongNghi();
  const id = ++soLan;
  dien = { id, nhanh, kq: null };
  // điện thoại: nút nằm dưới, cảnh rèn đã trôi khỏi tầm mắt thì kéo lại để thấy búa nện
  document.querySelector('#book .dr-khung')?.scrollIntoView({ block: 'nearest' });
  const cham = () => {
    if (dien?.id != id) {
      return;
    }
    // sách đã đóng hay món đã đổi chỗ thì nhát này không tính
    if (bookPage() != 'ren' || gearAt(a) !== mon) {
      cuongNghi();
      return;
    }
    const kq = cuongHoa(a, phu);
    lanCuoi = performance.now();
    if (!kq.ok) {
      cuongNghi();
      veLai();
      return;
    }
    dien = { id, nhanh, kq };
    if (kq.status == 'vo') {
      boChon();
    }
    if (prog.mat.hoPhu < 1) {
      dungPhu = false;
    }
    tiengKetQua(kq);
    veLai();
    if (kq.status != 'vo') {
      hen.push(
        setTimeout(
          () => {
            if (dien?.id == id) {
              dien = null;
              veLai();
            }
          },
          nhanh ? NHIP.xemNhanh : NHIP.xem,
        ),
      );
    }
  };
  if (reducedMotion) {
    cham();
  } else if (nhanh) {
    hen.push(setTimeout(cham, NHIP.nhanh));
  } else {
    const [mot, hai, ba] = NHIP.cham;
    hen.push(
      setTimeout(() => playSound('parry', 0.95, 0.38), mot),
      setTimeout(() => playSound('parry', 1.08, 0.42), hai),
      setTimeout(() => {
        playSound('hit_heavy', 1.14, 0.5);
        cham();
      }, ba),
    );
  }
}

/** Nhận lệnh bấm của phần cường hóa; trả false nếu lệnh không thuộc phần này */
export function cuongAct(name: string, a: GearAt | null, boChon: () => void): boolean {
  if (name == 'phu') {
    dungPhu = !dungPhu;
    chapNhan = false;
  } else if (name == 'muaphu') {
    if (buyHoPhu(1)) {
      playSound('unlock', 1.25, 0.45);
    }
  } else if (name == 'cuong') {
    const i = a && gearAt(a);
    if (!i || (dien && !dien.kq)) {
      return true;
    }
    const phu = batPhu(i);
    if (enhanceRisk(i) == 'vo' && !phu && !chapNhan) {
      cuongNghi();
      chapNhan = true;
      playSound('parry', 0.72, 0.3);
    } else if (canEnhance(i, phu)) {
      dap(a, phu, boChon);
    }
  } else {
    return false;
  }
  return true;
}

const batPhu = (i: GearItem) => i.r + 1 > REN.anToan && dungPhu && prog.mat.hoPhu > 0;

function loiKetQua(r: EnhanceResult): string {
  const [cls, chu] = {
    len: ['len', `Thành công, lên +${r.to}`],
    giu: ['giu', `Xịt! Phù giữ nguyên +${r.to}`],
    bm7: ['tut', `Xịt! Bản mệnh rơi về +${r.to}`],
    tut: ['tut', `Xịt! Tụt xuống +${r.to}`],
    vo: ['vo', 'Vỡ tan!'],
    khong: ['', ''],
  }[r.status];
  return `<p class="ch-kq-dai ${cls}" role="status">${chu}</p>`;
}

/** Thanh 15 nấc chia ba đoạn màu: 1-5 an toàn, 6-7 tụt bậc, 8-15 vỡ đồ */
function thang(cur: number): string {
  const steps = Array.from({ length: REN.max }, (_, k) => {
    const n = k + 1;
    const vung = n <= REN.anToan ? 'an' : n <= REN.tutBac ? 'tut' : 'vo';
    return `<i class="ch-nac ${vung}${n <= cur ? ' co' : ''}${n == cur + 1 ? ' toi' : ''}" title="+${n}"></i>`;
  }).join('');
  return `<div class="ch-thang" role="img" aria-label="Cường hóa ${cur} trên ${REN.max}">${steps}</div>`;
}

const gia = (ic: string, ten: string, co: number, can: number) =>
  `<span class="s-gia${co < can ? ' thieu' : ''}" title="${esc(ten)}">${art(ic, 1)}<b>${vnd(co)}/${vnd(can)}</b></span>`;

function hauQua(i: GearItem, phu: boolean): [string, string] {
  if (phu) {
    return ['phu-on', `Xịt thì giữ nguyên đồ và bậc, chỉ mất một lá phù.`];
  }
  return {
    anToan: ['an', 'Luôn thành công.'],
    tut: ['tut', 'Xịt thì tụt một bậc.'],
    bm7: ['tut', `Bản mệnh không vỡ, xịt thì rơi về +${REN.tutBac}.`],
    vo: ['nguy', 'Xịt thì vỡ, mất hẳn món này.'],
  }[enhanceRisk(i)] as [string, string];
}

/** Nửa trái của việc Cường hóa. Không có món mà vừa vỡ thì bày mảnh vỡ. */
export function cuongBox(i: GearItem | undefined): string {
  const r = dien?.kq ?? null;
  if (!i) {
    return r
      ? `<div class="dr-khung">${canhRen({ ic: r.ic, g: r.grade, r: r.from }, 'vo')}${loiKetQua(r)}</div><div class="dr-ten"><b class="mat">${esc(r.itemName)} +${r.from}</b><small>đã mất hẳn</small></div><p class="s-trong">Chọn món khác ở trang bên phải để rèn tiếp.</p>`
      : '';
  }
  const dangNen = !!dien && !r;
  const canh: CanhRen = dangNen ? 'bua' : r ? (r.status == 'bm7' ? 'tut' : (r.status as CanhRen)) : 'cho';
  const [s, v] = gearMain(i);
  const dau = `<div class="dr-khung">${canhRen({ ic: gearDef(i).ic, g: i.g, r: i.r }, canh, dien?.nhanh)}${r ? loiKetQua(r) : ''}${
    i.bm !== undefined ? '<span class="ch-bm-the">Bản mệnh</span>' : ''
  }</div><div class="dr-ten"><b>${esc(gearLabel(i))}</b><small>${gradeName(i.g)} · lực chiến ${vnd(gearScore(i))}</small></div>${thang(i.r)}`;
  const c = enhanceCost(i);
  if (!c) {
    return `${dau}<p class="s-trong">Đã tới bậc tối đa +${REN.max}.</p>`;
  }
  const toi = i.r + 1;
  const phu = batPhu(i);
  const [cls, chu] = hauQua(i, phu);
  const ti = enhanceRate(i);
  const canPhu = toi > REN.anToan;
  const hoi = chapNhan && cls == 'nguy';
  return `${dau}<div class="ch-ti-le-hop${cls == 'nguy' ? ' nguy' : ''}"><div class="ch-ti-le-so${ti >= 100 ? ' cao' : ti <= 40 ? ' thap' : ''}"><b>${ti}%</b></div><div class="ch-doi"><p>${statName(s)} <b>+${pct1(v)}</b> <i>➜</i> <b class="sau">+${pct1(gearMain({ ...i, r: toi })[1])}</b></p><p class="ch-hau-qua ${cls}">${esc(chu)}</p></div></div>${cls == 'nguy' ? canhBaoNgoc(i) : ''}${
    canPhu
      ? `<div class="ch-phu-hang${phu ? ' bat' : ''}"><div class="ch-phu-ten">${art(HO_KHI_PHU.ic, 1)}<div><b>${HO_KHI_PHU.n}</b><small>Còn ${vnd(prog.mat.hoPhu)} lá</small></div></div><button type="button" class="s-nut ch-phu-nut" role="switch" aria-checked="${phu}" data-do="phu"${prog.mat.hoPhu < 1 || dangNen ? ' disabled' : ''}>${prog.mat.hoPhu < 1 ? 'Hết phù' : phu ? 'Đang bật' : 'Bật'}</button><button type="button" class="s-nut ch-phu-mua" data-do="muaphu"${canBuyHoPhu(1) ? '' : ' disabled'} title="Đang có ${vnd(prog.pl.ngoc)} ${DUYEN_NGOC.n}">Mua ${art(DUYEN_NGOC.ic, 1)} ${HO_KHI_PHU.giaNgoc}</button></div>`
      : ''
  }<div class="s-gias">${gia(YEU_COT.ic, YEU_COT.n, prog.mat.yeuCot, c.yeuCot ?? 0)}<span class="s-gia">${tien(c.coin, undefined, prog.coin < c.coin ? 'thieu' : '')}</span></div><div class="s-day giua"><button type="button" class="${hoi ? 's-nut ch-nguy-nut' : 's-nut son'}" data-do="cuong"${
    canEnhance(i, phu) && !dangNen ? '' : ' disabled'
  }>${dangNen ? 'Đang rèn...' : hoi ? 'Đập, chấp nhận vỡ' : `Đập lên +${toi}`}</button></div>`;
}
