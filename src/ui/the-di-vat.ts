// Thẻ Dị vật trong trang Công pháp (T58, docs/86): ô dị vật đang mang, danh sách tám dị vật để săn và luyện, Dị Hỏa Bảng để đọc.
import { diCan, diCho, diKhoa, diO, diRun, goDi, luyenDi, mangDi } from '../core/di-vat';
import { diDung, diHopCan, diSuc, diTang } from '../core/di-vat-luc';
import { banDiVat } from '../core/gia';
import { prog } from '../core/progress';
import { pct1 } from '../core/trang-bi';
import { walkDeny } from '../core/tu-di';
import { world } from '../core/world';
import { DI_HE, DI_HOA_BANG, DI_HOP, DI_IDS, DI_LUYEN, DI_SAN, DI_VAT, LORDS_DI, PASSIVES_DI, type DiId } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { TINH_THACH } from '../data/trang-bi';
import { closeBook } from './sach';
import { art, bar, cell, esc, line, tien, tipBox, type Tip } from './sach-mon';

const la = (k: string): k is DiId => Object.hasOwn(DI_VAT, k);
const mau = (id: DiId) => LORDS_DI[id].c;

export const diText = (id: DiId, t?: number): string => {
  const p = PASSIVES_DI[id];
  const v = diSuc(id, t);
  return p.d.replace('{v}', pct1(v)).replace('{w}', pct1((p.phu.v * v) / p.v));
};

/** Ô dị vật ở góc trên phải hình người vận công */
export function diSlot(): string {
  const id = diDung();
  return `<div class="s-van di"><small>Dị vật</small>${
    id
      ? cell({ ic: DI_VAT[id].ic, tone: mau(id), c: mau(id), n: diTang(id), key: 'dv:' + id, label: DI_VAT[id].n })
      : '<div class="o" aria-hidden="true"></div>'
  }<p>${id ? esc(DI_VAT[id].n) : 'Chưa có'}</p></div>`;
}

/** Đang tới đâu: dị tượng đã hiện, đang lần dấu vết, hay chưa thấy gì */
function tinDau(id: DiId): string {
  if (diRun()?.id === id) {
    return diRun()!.vua ? 'Đang giao đấu' : 'Dị tượng đã hiện, xem chấm trên bản đồ';
  }
  return `Dấu vết ${prog.di.dau[id] ?? 0}/${DI_SAN.can}`;
}

type Viec = [viec: 'luyen' | 'mang' | 'di', chu: string, duoc: boolean];
/** Việc nên làm tiếp với một dị vật, để trên hàng chỉ có một nút */
function viec(id: DiId, khoa: boolean): Viec {
  if (diKhoa(id) === null) {
    return ['luyen', diTang(id) ? `Lên tầng ${diTang(id) + 1}` : 'Luyện hóa', !khoa];
  }
  if (diTang(id) && diDung() !== id) {
    return ['mang', 'Mang theo', !khoa];
  }
  const day = diO(world.zone?.id) === id;
  return [
    'di',
    day && diRun()?.id !== id ? 'Đang ở đây' : 'Đi tới',
    day ? diRun()?.id === id : walkDeny(DI_VAT[id].zone) === null,
  ];
}

function hang(id: DiId, khoa: boolean): string {
  const D = DI_VAT[id];
  const t = diTang(id);
  const p = prog.di.phan[id] ?? 0;
  const [v, chu, duoc] = viec(id, khoa);
  const mang = diDung() === id;
  return `<div class="d-vat${t || p ? ' co' : ''}${mang ? ' mang' : ''}" style="--c:${mau(id)}">${cell({
    ic: D.ic,
    tone: mau(id),
    c: mau(id),
    n: p || '',
    key: 'dv:' + id,
    label: `${D.n}${p ? `, ${p} phần tinh hoa` : ''}`,
  })}<div><b>${esc(D.n)}</b><small>Hệ ${ELEMENTS[D.el].n} · ${t ? `Tầng ${t}/${DI_LUYEN.length}${mang ? ', đang mang' : ''}` : esc(diCho(id))}</small>${bar(
    (prog.di.dau[id] ?? 0) / DI_SAN.can,
    mau(id),
    tinDau(id),
  )}</div><button type="button" class="s-nut${v == 'luyen' ? ' son' : ''}" data-do="di-${v}" data-arg="${id}"${duoc ? '' : ' disabled'}>${chu}</button></div>`;
}

export const diList = (khoa: boolean): string =>
  `<div class="s-cuon d-vats" data-cuon="divat"><p class="s-ghi trai">Hạ yêu thú trong khu có dị vật để lần dấu vết. Đủ ${DI_SAN.can} thì dị tượng hiện ra, thắng hình hóa của nó mới lấy được tinh hoa. Để thua thì mất nửa dấu vết.</p>${DI_IDS.map(
    (id) => hang(id, khoa),
  ).join(
    '',
  )}<h4 class="g-vung">Dị Hỏa Bảng</h4><p class="s-ghi trai">Lời truyền trong giới tu luyện. Những thứ này đều đã có chủ hoặc không ai còn thấy.</p><ul class="d-bang">${DI_HOA_BANG.map(
    ([h, n, d]) => `<li><i>${h}</i><b>${esc(n)}</b><span>${esc(d)}</span></li>`,
  ).join('')}</ul></div>`;

export function diTip(id: string, khoa: boolean): Tip | null {
  if (!la(id)) {
    return null;
  }
  const D = DI_VAT[id];
  const t = diTang(id);
  const he = ELEMENTS[D.el];
  const can = diCan(id);
  const hop = diHopCan(id);
  const mang = diDung() === id;
  const acts: [string, () => void][] = [];
  if (!khoa) {
    if (diKhoa(id) === null) {
      acts.push([t ? `Lên tầng ${t + 1}` : 'Luyện hóa', () => luyenDi(id)]);
    }
    if (t) {
      acts.push(mang ? ['Thu lại', () => mangDi(null)] : ['Mang theo', () => mangDi(id)]);
    }
  }
  const tang = Math.max(1, t);
  const xa = diO(world.zone?.id) === id ? null : walkDeny(D.zone);
  const html =
    `<section><b>Công năng: ${esc(PASSIVES_DI[id].n)}</b><br>${esc(diText(id))}</section><section>${line(
      `Sát thương ${he.n}`,
      '+' + pct1(DI_HE[tang - 1]),
    )}<span class="mo">${t ? (mang ? 'Đang mang' : 'Tính khi mang theo') : 'Tính ở tầng 1'}</span></section>` +
    `<section class="hop" style="--h:${he.c}"><b>Hệ ${he.n}</b><br><span class="${hop ? '' : 'mo'}">${
      hop ? `Hợp linh căn: công năng mạnh thêm ${pct1(DI_HOP)}` : `Cần linh căn ${he.n} để công năng mạnh thêm`
    }</span></section>` +
    (can
      ? `<section><b>${t ? `Lên tầng ${t + 1}` : 'Luyện hóa'}</b>${line('Tinh hoa', `${prog.di.phan[id] ?? 0}/${can[0]}`)}${
          can[1] ? line(`${TINH_THACH.n} ${he.n}`, `${prog.mat.tinhThach[D.el] ?? 0}/${can[1]}`) : ''
        }</section>`
      : '<section class="mo">Đã luyện trọn. Tinh hoa thừa bán được ở Đa Bảo Các.</section>') +
    `<section class="s-ban"><span>Đa Bảo Các mua một phần</span>${tien(banDiVat(id))}</section>${xa ? `<section class="mo">${esc(xa)}</section>` : ''}<section class="loi">${esc(D.d)}</section>`;
  return {
    html: tipBox(
      mau(id),
      D.n,
      `Dị vật · ${esc(diCho(id))}<br>${t ? `Tầng ${t}/${DI_LUYEN.length}` : tinDau(id)}`,
      art(D.ic, 2, mau(id)),
      html,
    ),
    acts,
  };
}

/** Nút trong thẻ; trả true nếu là việc của thẻ này */
export function diAct(name: string, arg: string): boolean {
  if (!name.startsWith('di-') || !la(arg)) {
    return false;
  }
  if (name == 'di-luyen') {
    luyenDi(arg);
  } else if (name == 'di-mang') {
    mangDi(arg);
  } else if (goDi(arg)) {
    closeBook();
  }
  return true;
}
