// Giao diện tổ đội (O07B, docs/58): mặt đồng đội kèm thanh sinh lực ở cột trái, lời mời vào tổ, bảng lúc nằm chờ cứu.
// Theo lối ít chữ (T52): tên, cảnh giới, khu đang đứng nằm trong nhãn rê chuột; bấm vào mặt thì mở thẻ của người đó.
import { playSound } from '../core/audio';
import { realmName } from '../core/char-sheet';
import { veThon } from '../core/cuu';
import { timDongDao, type GioiThieu } from '../core/dong-dao';
import { $ } from '../core/env';
import { on } from '../core/events';
import { heroOutfit } from '../core/ngoai-hinh';
import { game, trongVan } from '../core/state';
import { pushNews } from '../core/tin';
import { maTo, nguoiTo, timNguoiTo, type NguoiTo } from '../core/to-doi';
import { getZone, world } from '../core/world';
import { TO_CUU, TO_MOI } from '../data/to-doi';
import { loiMoi, loiMoiCon, matTin, traLoiMoi } from '../net/noi-to';
import { MAU_GUC } from '../render/dong-doi';
import { bust } from '../render/than-nhan-vat';
import { hinhNho } from './hinh-nho';
import { esc } from './sach-mon';

/** Mặt của từng người, theo lời giới thiệu gần nhất nghe được: họ sang khu khác thì vẫn còn mặt */
const mat = new Map<string, { gt: GioiThieu; url: string; so: number }>();
let soMat = 0;

function matCua(id: string, phien: string): { url: string; so: number } | undefined {
  const o = timDongDao(phien);
  const cu = mat.get(id);
  if (!o || cu?.gt === o.gt) {
    return cu;
  }
  const { url } = trongVan(o.van, () => bust(heroOutfit(), 22, 21));
  if (!url) {
    return cu;
  }
  const moi = { gt: o.gt, url, so: ++soMat };
  mat.set(id, moi);
  return moi;
}

/** Hình mặt của một đồng đội; chưa gặp bao giờ thì là hình người chung */
export function hinhMat(n: NguoiTo): string {
  const m = matCua(n.id, n.phien);
  return m ? `<i class="to-hinh" style="background-image:url(${m.url})"></i>` : '<i class="to-hinh la"></i>';
}

export const tenKhu = (n: NguoiTo): string => (n.khu && getZone(n.khu)?.name) || 'chỗ riêng';
export const canhGioi = (n: NguoiTo): string => realmName(n.the ? 'the' : 'linh', n.realm, n.stage);

// ===== Mặt đồng đội ở cột trái =====

let khoaTo = '';
const daBao = new Set<string>();

function veMotMat(n: NguoiTo): string {
  const cung = n.khu === world.zone?.id;
  const tin = matTin(n);
  const phu = [
    canhGioi(n),
    tin ? 'Mất liên lạc' : n.guc ? (cung ? 'Đang gục, đứng cạnh để cứu' : 'Đang gục') : '',
    cung ? '' : `Ở ${tenKhu(n)}`,
  ];
  const lop = ['to-mat', tin ? 'im' : n.guc ? 'guc' : '', cung ? '' : 'xa'].filter(Boolean).join(' ');
  return `<button type="button" class="${lop}" data-doi="${n.id}" data-nhan="${esc(n.ten)}" data-phu="${esc(phu.filter(Boolean).join('. '))}" aria-label="${esc(n.ten)}">${hinhMat(n)}<i class="to-mau"><b></b></i></button>`;
}

function veTo(): void {
  const el = $('#toDoi') as HTMLElement;
  const ds = game?.mode === 'world' ? nguoiTo() : [];
  const khoa = ds.length
    ? `${world.zone?.id}/${ds.map((n) => [n.id, n.ten, n.realm, n.stage, n.khu, matCua(n.id, n.phien)?.so, matTin(n), n.guc].join('|')).join('/')}`
    : '';
  if (khoa !== khoaTo) {
    khoaTo = khoa;
    el.innerHTML = ds.map(veMotMat).join('');
    el.hidden = !ds.length;
    for (const n of ds) {
      if (n.guc && !daBao.has(n.id) && n.khu === world.zone?.id) {
        pushNews(`${n.ten} gục, đứng cạnh để cứu`, MAU_GUC);
      }
      daBao[n.guc ? 'add' : 'delete'](n.id);
    }
  }
  ds.forEach((n, i) => {
    const b = el.children[i].lastElementChild!.firstElementChild as HTMLElement;
    const s = `scaleX(${(n.guc ? 0 : n.hp).toFixed(2)})`;
    if (b.style.transform != s) {
      b.style.transform = s;
      b.classList.toggle('it', n.hp < 0.3);
    }
  });
}

// ===== Lời mời =====

let khoaMoi = '';

function veMoi(): void {
  const el = $('#moiTo') as HTMLElement;
  const m = game?.mode === 'world' && !game.talk ? loiMoi() : null;
  const khoa = m ? `${m.tu}|${m.to}` : '';
  if (khoa !== khoaMoi) {
    khoaMoi = khoa;
    el.hidden = !m;
    if (m) {
      const hinh = matCua(`moi:${m.tu}`, m.tu);
      el.innerHTML = `${hinh ? `<i class="to-hinh" style="background-image:url(${hinh.url})"></i>` : '<i class="to-hinh la"></i>'}<p><b>${esc(m.ten)}</b> mời vào tổ</p><div><button type="button" data-v="vao" class="chinh">Vào tổ</button><button type="button" data-v="thoi">Để sau</button></div><i class="to-gio"><b></b></i>`;
      playSound('unlock', 1.35, 0.4);
    }
  }
  if (m) {
    (el.lastElementChild!.firstElementChild as HTMLElement).style.transform = `scaleX(${(loiMoiCon() / TO_MOI.cho).toFixed(3)})`;
  }
}

// ===== Nằm chờ cứu =====

function veGuc(): void {
  const el = $('#gucBox') as HTMLElement;
  const g = game?.guc;
  if (el.hidden === !!g) {
    el.hidden = !g;
  }
  if (!g) {
    return;
  }
  const [so, chu] = el.children;
  const s = String(Math.max(0, Math.ceil(TO_CUU.nam - g.t)));
  if (so.textContent != s) {
    so.textContent = s;
  }
  const c = g.k > 0 ? 'Đang được cứu' : 'Chờ đồng đội cứu';
  if (chu.textContent != c) {
    chu.textContent = c;
  }
}

/** Gọi mỗi khung */
export function drawToDoi(): void {
  veTo();
  veMoi();
  veGuc();
}

export function initToDoi(moThe: (id: string) => void): void {
  document.documentElement.style.setProperty('--to-la', `url(${hinhNho('nguoi')})`);
  for (const id of ['#toDoi', '#moiTo', '#gucBox']) {
    $(id).addEventListener('pointerdown', (e: Event) => e.stopPropagation());
  }
  const nut = (e: Event) => {
    const b = (e.target as HTMLElement).closest('button');
    // trả phím cách về cho lướt né
    b?.blur();
    return b;
  };
  $('#toDoi').addEventListener('click', (e: Event) => {
    const id = nut(e)?.dataset.doi;
    if (id && timNguoiTo(id)) {
      moThe(id);
    }
  });
  $('#moiTo').addEventListener('click', (e: Event) => {
    const v = nut(e)?.dataset.v;
    if (v) {
      traLoiMoi(v == 'vao');
    }
  });
  $('#bVeThon').addEventListener('click', (e: Event) => {
    nut(e);
    veThon();
  });
  on('to', () => {
    if (!maTo()) {
      mat.clear();
      daBao.clear();
    }
  });
}
