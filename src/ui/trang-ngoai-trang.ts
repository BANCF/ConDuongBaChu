// Tủ ngoại trang (phím Y, T42, docs/47): thử, mặc, ẩn từng ô và đổi món mới ở Vân Cẩm Các bằng Duyên Ngọc. Không món nào thêm chỉ số.
import { heroOutfit, type NtWorn } from '../core/ngoai-hinh';
import { buyNt, canBuyNt, hasNt, hideSlot, onSale, shownNt, slotHidden, wearNt } from '../core/ngoai-trang';
import { prog } from '../core/progress';
import { heldWeapon } from '../core/rules';
import { build, game, heroName } from '../core/state';
import { LE_HOI } from '../data/le-hoi';
import { DUYEN_NGOC, NGOAI_TRANG, NT_SLOTS, type NtDef, type NtSlot } from '../data/ngoai-trang';
import { PHAM } from '../data/pham-cap';
import { NT_ART } from '../render/ngoai-trang';
import { bust, standing } from '../render/than-nhan-vat';
import { openBook, type BookPage } from './sach';
import { art, esc, vnd } from './sach-mon';
import { mountainUrl } from './sach-ve';

let slot: NtSlot = 'ao';
/** Món đang mặc thử; bấm lại là thôi */
let thu: string | null = null;
let dir = 0;

const DRESS: NtSlot[] = ['ao', 'dau', 'lung'];
const BUY = `Đổi bằng ${DUYEN_NGOC.n}`;

/** Món đang thấy trên hình ở một ô: ưu tiên món mặc thử */
const seen = (o: NtSlot): string | null => (thu && NGOAI_TRANG[thu].o == o ? thu : shownNt(o));
const seenWear = (): NtWorn => (thu && DRESS.includes(NGOAI_TRANG[thu].o) ? { [NGOAI_TRANG[thu].o]: thu } : {});

function figure(k: number): string {
  const hold = heldWeapon() == 'tay' ? 0 : game.p.weaponIdx + 1;
  const s = standing(heroOutfit(seenWear()), hold, dir == 3 ? 1 : dir);
  return `<img alt="" draggable="false" class="nt-hinh${dir == 3 ? ' lat' : ''}" src="${s.url}" width="${s.w * k}" height="${s.h * k}">`;
}

/** Hào quang và vết chân: bày mấy hình nhỏ quanh người, nhúc nhích nhẹ */
function halo(): string {
  const h = seen('hao');
  const b = seen('buoc');
  const many = (id: string, cls: string, n: number) =>
    `<div class="${cls}">${Array.from({ length: n }, () => art(NT_ART[id], 3)).join('')}</div>`;
  return (
    (h == 'hao_dai_sen'
      ? `<div class="nt-sen">${art(NT_ART[h], 4)}</div>`
      : h == 'hao_trang_long'
        ? `<div class="nt-trang">${art(NT_ART[h], 5)}</div>`
        : h
          ? many(h, 'nt-vong', 6)
          : '') + (b ? many(b, 'nt-buoc', 4) : '')
  );
}

const color = (d: NtDef) => PHAM[d.ph].c;

function left(): string {
  const title = seen('hieu');
  const rows = NT_SLOTS.map(([o, ten]) => {
    const id = prog.nt.mac[o];
    const off = slotHidden(o);
    return `<li class="nt-o${o == slot ? ' on' : ''}"><button type="button" class="nt-muc" data-do="o" data-arg="${o}" aria-pressed="${o == slot}"><small>${ten}</small><b>${
      id ? esc(NGOAI_TRANG[id].n) : 'Để trống'
    }</b></button><button type="button" class="nt-an" data-do="an" data-arg="${o}" aria-pressed="${off}"${id ? '' : ' disabled'}>${off ? 'Hiện' : 'Ẩn'}</button></li>`;
  }).join('');
  return `<div class="q-dau"><span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span><button type="button" class="s-nut" data-do="pl">Phúc lợi</button></div>
<div class="nt-san" style="background-image:url(${mountainUrl()})">${figure(5)}${halo()}<div class="nt-ten">${
    title ? `<small style="color:${NGOAI_TRANG[title].c}">${esc(NGOAI_TRANG[title].n)}</small>` : ''
  }<b>${esc(heroName || 'Vô danh')}</b></div><button type="button" class="s-nut nt-xoay" data-do="xoay">Xoay người</button>${
    thu && !hasNt(thu) ? `<span class="nt-thu">Đang mặc thử ${esc(NGOAI_TRANG[thu].n)}</span>` : ''
  }</div><ul class="nt-ds s-cuon" data-cuon="ntO">${rows}</ul>`;
}

/** Hình nhỏ của món trên thẻ */
function face(id: string, d: NtDef): string {
  if (DRESS.includes(d.o)) {
    // áo thì bỏ món đeo lưng cho khỏi che, đồ cài thì phóng riêng phần đầu
    const o = heroOutfit({ lung: null, [d.o]: id });
    const s = d.o == 'dau' ? bust(o, 26, 24) : standing(o, 0, d.o == 'lung' ? 2 : 0);
    const k = d.o == 'dau' ? 4 : 2;
    return `<img alt="" draggable="false" src="${s.url}" width="${s.w * k}" height="${s.h * k}">`;
  }
  return d.o == 'hieu'
    ? `<span class="nt-hieu" style="color:${d.c}">${esc(d.n)}</span>`
    : art(NT_ART[id], id == 'hao_dai_sen' ? 1 : id == 'hao_trang_long' ? 2 : 3);
}

function card(id: string): string {
  const d = NGOAI_TRANG[id];
  const own = hasNt(id);
  const on = prog.nt.mac[d.o] == id;
  const gia = `<span class="q-gia">${art(DUYEN_NGOC.ic, 1)}${d.gia}</span>`;
  const btn = own
    ? `<button type="button" class="s-nut${on ? '' : ' son'}" data-do="mac" data-arg="${id}">${on ? 'Cởi ra' : 'Mặc'}</button>`
    : onSale(d)
      ? `<button type="button" class="s-nut${canBuyNt(id) ? ' son' : ''}" data-do="mua" data-arg="${id}"${canBuyNt(id) ? '' : ' disabled'} aria-label="${BUY}: ${d.gia}">${gia}</button>`
      : `<span class="nt-nguon">${esc(d.le ? `Đổi ở ${LE_HOI[d.le].n}` : (d.nguon ?? ''))}</span>`;
  return `<li class="nt-the${on ? ' on' : ''}${thu == id ? ' thu' : ''}${own ? '' : ' chuaco'}" style="--c:${color(d)}"><button type="button" class="nt-xem" data-do="thu" data-arg="${id}" aria-pressed="${thu == id}"><span class="nt-anh">${face(id, d)}</span><b>${esc(d.n)}</b><small>${esc(d.d)}</small></button>${btn}</li>`;
}

function right(): string {
  const all = Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o == slot);
  const own = all.filter(hasNt);
  const rest = all.filter((id) => !hasNt(id));
  const tabs = NT_SLOTS.map(
    ([o, ten]) => `<button type="button" class="s-nut" data-do="o" data-arg="${o}" aria-pressed="${o == slot}">${ten}</button>`,
  ).join('');
  const part = (t: string, l: string[]) =>
    l.length ? `<h4 class="g-vung">${t}</h4><ul class="nt-luoi">${l.map(card).join('')}</ul>` : '';
  return `<h3>Vân Cẩm Các<small>${own.length}/${all.length} món</small></h3><div class="nt-the-hang">${tabs}</div><div class="s-cuon d-chi" data-cuon="ntL">${part('Trong tủ', own)}${part(
    slot == 'hieu' ? 'Chưa đạt' : 'Bày ở quầy',
    rest,
  )}</div><div class="s-day"><span>Bấm vào món để mặc thử. Ngoại trang chỉ đổi hình, không thêm chỉ số.</span></div>`;
}

export const wardrobePage: BookPage = {
  tab: 'Ngoại trang',
  title: 'Ngoại trang',
  key: 'Y',
  sig: () => [slot, thu, dir, prog.nt, prog.pl.ngoc, prog.gear.eq, build.look, game.p.weaponIdx],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    if (name == 'o') {
      slot = arg as NtSlot;
      thu = null;
    } else if (name == 'thu') {
      thu = thu == arg ? null : arg;
      dir = NGOAI_TRANG[arg].o == 'lung' && thu ? 2 : dir;
    } else if (name == 'mac') {
      wearNt(arg);
      thu = null;
    } else if (name == 'mua') {
      buyNt(arg);
      thu = null;
    } else if (name == 'an') {
      hideSlot(arg as NtSlot);
    } else if (name == 'xoay') {
      dir = (dir + 1) % 4;
    } else if (name == 'pl') {
      openBook('pl');
    }
  },
  open() {
    thu = null;
    dir = 0;
  },
};
