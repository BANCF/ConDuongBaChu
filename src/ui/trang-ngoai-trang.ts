// Tủ ngoại trang (phím Y, T42, T63, docs/47, docs/69): sân khấu canvas chạy thật, danh hiệu có khung (T108), thẻ vẽ từ lopNt chạy khi trỏ chuột, mục Trọn bộ, sắp theo bậc cao xuống.
import { buyNt, canBuyNt, hasNt, hideSlot, onSale, shownNt, slotHidden, wearNt } from '../core/ngoai-trang';
import { prog } from '../core/progress';
import { build, game, heroName } from '../core/state';
import { LE_HOI } from '../data/le-hoi';
import { DUYEN_NGOC, NGOAI_TRANG, NT_BO, NT_PHAM, NT_SLOTS, type NtBoDef, type NtDef, type NtSlot } from '../data/ngoai-trang';
import { boActive, type NtIds } from '../render/nt-lop';
import { bienHieu } from './the-hieu';
import { syncWardrobeCanvas } from './nt-ve-tu';
import { openBook, type BookPage } from './sach';
import { art, esc, vnd } from './sach-mon';

type NtTab = NtSlot | 'bo';

let tab: NtTab = 'ao';
/** Món đang mặc thử (hoặc cả bộ khi thuBo khác null) */
let thu: string | null = null;
let thuBo: string | null = null;
let dir = 0;
let chay = false;
let boLoeAt = 0;

const BUY = `Đổi bằng ${DUYEN_NGOC.n}`;
const TABS: [NtTab, string][] = [...NT_SLOTS, ['bo', 'Trọn bộ']];

/** Các món đang hiện trên sân khấu bên trái: ưu tiên thử cả bộ, rồi món thử lẻ, rồi đồ đang mặc */
function seenIds(): NtIds {
  const out: NtIds = {};
  for (const [o] of NT_SLOTS) {
    out[o] = shownNt(o);
  }
  if (thuBo) {
    const bo = NT_BO.find((b) => b.id === thuBo);
    if (bo) {
      for (const m of bo.mon) {
        out[NGOAI_TRANG[m].o] = m;
      }
    }
  } else if (thu && NGOAI_TRANG[thu]) {
    out[NGOAI_TRANG[thu].o] = thu;
  }
  return out;
}

const stageSig = (ids: NtIds): string =>
  [
    dir,
    chay ? 1 : 0,
    build.look.body,
    build.look.hair,
    build.look.cloth,
    build.look.skin,
    game.p.weaponIdx,
    ...NT_SLOTS.map(([o]) => ids[o] ?? ''),
  ].join('|');

function left(): string {
  const ids = seenIds();
  const title = ids.hieu;
  const bo = boActive(ids);
  const rows = NT_SLOTS.map(([o, ten]) => {
    const id = prog.nt.mac[o];
    const off = slotHidden(o);
    return `<li class="nt-o${o === tab ? ' on' : ''}"><button type="button" class="nt-muc" data-do="o" data-arg="${o}" aria-pressed="${o === tab}"><small>${ten}</small><b>${
      id ? esc(NGOAI_TRANG[id].n) : 'Để trống'
    }</b></button><button type="button" class="nt-an" data-do="an" data-arg="${o}" aria-pressed="${off}"${id ? '' : ' disabled'}>${off ? 'Hiện' : 'Ẩn'}</button></li>`;
  }).join('');
  const tryLabel = thuBo
    ? `Đang mặc thử bộ ${esc(NT_BO.find((b) => b.id === thuBo)?.n ?? '')}`
    : thu && !hasNt(thu)
      ? `Đang mặc thử ${esc(NGOAI_TRANG[thu].n)}`
      : '';
  syncWardrobeCanvas({ ids, dir, chay, boLoeAt });
  return `<div class="q-dau"><span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span><button type="button" class="s-nut" data-do="pl">Phúc lợi</button></div>
<div class="nt-san nt-san-dem"><canvas class="nt-hinh nt-cv" width="196" height="164" src="${esc(stageSig(ids))}"></canvas><div class="nt-ten">${
    title ? bienHieu(title) : ''
  }<b>${esc(heroName || 'Vô danh')}</b>${bo ? `<em class="nt-bo-nhan" style="color:${bo.mau[1]}">Bộ ${esc(bo.n)}</em>` : ''}</div><div class="nt-nut-san"><button type="button" class="s-nut nt-chay${chay ? ' on' : ''}" data-do="chay" aria-pressed="${chay}">${
    chay ? 'Đứng lại' : 'Chạy'
  }</button><button type="button" class="s-nut nt-xoay" data-do="xoay">Xoay người</button></div>${
    tryLabel ? `<span class="nt-thu">${tryLabel}</span>` : ''
  }</div><ul class="nt-ds s-cuon" data-cuon="ntO">${rows}</ul>`;
}

function cardFace(id: string, d: NtDef): string {
  if (d.o === 'hieu') {
    return bienHieu(id, 36);
  }
  return `<canvas class="nt-o-cv" width="136" height="104" data-nt-id="${id}"></canvas>`;
}

function card(id: string): string {
  const d = NGOAI_TRANG[id];
  const own = hasNt(id);
  const on = prog.nt.mac[d.o] === id;
  const ph = NT_PHAM[d.ph];
  const tierCls = d.ph >= 4 ? ' bac4' : d.ph === 3 ? ' bac3' : '';
  const gia = `<span class="q-gia">${art(DUYEN_NGOC.ic, 1)}${d.gia}</span>`;
  const btn = own
    ? `<button type="button" class="s-nut${on ? '' : ' son'}" data-do="mac" data-arg="${id}">${on ? 'Cởi ra' : d.o === 'hieu' ? 'Đeo' : 'Mặc'}</button>`
    : onSale(d)
      ? `<button type="button" class="s-nut${canBuyNt(id) ? ' son' : ''}" data-do="mua" data-arg="${id}"${canBuyNt(id) ? '' : ' disabled'} aria-label="${BUY}: ${d.gia}">${gia}</button>`
      : `<span class="nt-nguon">${esc(d.le ? `Đổi ở ${LE_HOI[d.le].n}` : (d.nguon ?? ''))}</span>`;
  return `<li class="nt-the${tierCls}${on ? ' on' : ''}${thu === id ? ' thu' : ''}${own ? '' : ' chuaco'}" style="--c:${ph.c}" data-nt-card="${id}"><button type="button" class="nt-xem" data-do="thu" data-arg="${id}" aria-pressed="${thu === id}"><span class="nt-anh">${cardFace(id, d)}<i class="nt-bac">${ph.n}</i></span><b>${esc(d.n)}</b><small>${esc(d.d)}</small></button>${btn}</li>`;
}

function boCard(bo: NtBoDef): string {
  const have = bo.mon.filter(hasNt);
  const miss = bo.mon.filter((m) => !hasNt(m));
  const full = miss.length === 0;
  const active = thuBo === bo.id;
  const pills = bo.mon.map((m) => `<span class="nt-bo-mon${hasNt(m) ? ' co' : ''}">${esc(NGOAI_TRANG[m].n)}</span>`).join('');
  const actBtn = full
    ? `<button type="button" class="s-nut son" data-do="macbo" data-arg="${bo.id}">Mặc cả bộ</button>`
    : `<span class="nt-bo-thieu">Thiếu: ${esc(miss.map((m) => NGOAI_TRANG[m].n).join(', '))}</span>`;
  return `<li class="nt-bo-the${active ? ' thu' : ''}${full ? ' du' : ''}" style="--c:${bo.mau[0]};--c2:${bo.mau[1]}" data-nt-card="bo_${bo.id}"><button type="button" class="nt-bo-xem" data-do="thubo" data-arg="${bo.id}" aria-pressed="${active}"><span class="nt-bo-anh"><canvas class="nt-o-cv" width="160" height="128" data-nt-bo="${bo.id}"></canvas></span><span class="nt-bo-info"><b>Bộ ${esc(bo.n)} <em>${have.length}/${bo.mon.length} món</em></b><small>${esc(bo.d)}</small><span class="nt-bo-list">${pills}</span></span></button><div class="nt-bo-chan">${actBtn}</div></li>`;
}

function sortByTier(list: string[]): string[] {
  return [...list].sort(
    (a, b) =>
      NGOAI_TRANG[b].ph - NGOAI_TRANG[a].ph || (NGOAI_TRANG[b].gia ?? 0) - (NGOAI_TRANG[a].gia ?? 0) || a.localeCompare(b),
  );
}

function right(): string {
  const tabs = TABS.map(
    ([o, ten]) => `<button type="button" class="s-nut" data-do="o" data-arg="${o}" aria-pressed="${o === tab}">${ten}</button>`,
  ).join('');
  if (tab === 'bo') {
    const doneCount = NT_BO.filter((b) => b.mon.every(hasNt)).length;
    return `<h3>Vân Cẩm Các<small>${doneCount}/${NT_BO.length} trọn bộ</small></h3><div class="nt-the-hang">${tabs}</div><div class="s-cuon d-chi" data-cuon="ntL"><ul class="nt-bo-ds">${NT_BO.map(boCard).join('')}</ul></div><div class="s-day"><span>Bấm vào bộ để mặc thử cả bộ. Mặc đủ món có thêm cột sáng riêng, không thêm chỉ số.</span></div>`;
  }
  const all = Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o === tab);
  const own = sortByTier(all.filter(hasNt));
  const rest = sortByTier(all.filter((id) => !hasNt(id)));
  const part = (t: string, l: string[]) =>
    l.length ? `<h4 class="g-vung">${t}</h4><ul class="nt-luoi">${l.map(card).join('')}</ul>` : '';
  return `<h3>Vân Cẩm Các<small>${own.length}/${all.length} món</small></h3><div class="nt-the-hang">${tabs}</div><div class="s-cuon d-chi" data-cuon="ntL">${part('Trong tủ', own)}${part(
    tab === 'hieu' ? 'Chưa đạt' : 'Bày ở quầy',
    rest,
  )}</div><div class="s-day"><span>${tab === 'hieu' ? 'Danh hiệu mở theo công tích và mốc tu hành, khung theo độ quý. Không thêm chỉ số.' : 'Bấm vào món để mặc thử. Rê chuột lên thẻ để xem hiệu ứng động.'}</span></div>`;
}

export const wardrobePage: BookPage = {
  tab: 'Ngoại trang',
  title: 'Ngoại trang',
  key: 'Y',
  sig: () => [tab, thu, thuBo, dir, chay, prog.nt, prog.pl.ngoc, prog.gear.eq, build.look, game.p.weaponIdx],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    if (name === 'o') {
      tab = arg as NtTab;
      thu = null;
      thuBo = null;
    } else if (name === 'thu') {
      thuBo = null;
      thu = thu === arg ? null : arg;
      if (thu && NGOAI_TRANG[arg]?.o === 'lung') {
        dir = 2;
      }
      if (thu && NGOAI_TRANG[arg]?.o === 'buoc') {
        chay = true;
      }
    } else if (name === 'thubo') {
      thu = null;
      thuBo = thuBo === arg ? null : arg;
      if (thuBo) {
        boLoeAt = performance.now() / 1000;
      }
    } else if (name === 'macbo') {
      const bo = NT_BO.find((b) => b.id === arg);
      if (bo && bo.mon.every(hasNt)) {
        for (const m of bo.mon) {
          const o = NGOAI_TRANG[m].o;
          if (prog.nt.mac[o] !== m) {
            wearNt(m);
          }
        }
        thuBo = null;
        thu = null;
        boLoeAt = performance.now() / 1000;
      }
    } else if (name === 'mac') {
      wearNt(arg);
      thu = null;
      thuBo = null;
    } else if (name === 'mua') {
      buyNt(arg);
      thu = null;
      thuBo = null;
    } else if (name === 'an') {
      hideSlot(arg as NtSlot);
    } else if (name === 'xoay') {
      dir = (dir + 1) % 4;
    } else if (name === 'chay') {
      chay = !chay;
    } else if (name === 'pl') {
      openBook('pl');
    }
  },
  open() {
    thu = null;
    thuBo = null;
    dir = 0;
    chay = false;
    boLoeAt = 0;
  },
};
