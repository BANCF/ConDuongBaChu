// Thẻ nhỏ trên màn chơi (T44, docs/49): nhặt được món hơn món đang mặc thì mặc ngay bằng một nút; vừa gục thì Hệ Thống nói vì sao.
// Không chặn đường đi, không hiện lúc đang đánh, bấm bỏ thì không mời lại món đó.
import { playSound } from '../core/audio';
import { ctTinMoi, dongCtTin, type CtTinMoi } from '../core/cong-tich';
import { betterGear, type DoHon } from '../core/do-hon';
import { $ } from '../core/env';
import { on } from '../core/events';
import { isHoiSinhChan } from '../core/hoi-sinh';
import { lanGuc, xongGuc, type LanGuc, type NutGuc } from '../core/loi-khuyen';
import { gradeColor, gradeName } from '../core/pham-cap';
import type { GearItem } from '../core/progress';
import { game } from '../core/state';
import { pushNews } from '../core/tin';
import { equipGear, gearDef, gearLabel } from '../core/trang-bi';
import { walkToHunt, walkToNpc } from '../core/tu-di';
import { keeperOf } from '../core/vai-tro';
import { world } from '../core/world';
import { GUC_THE, MAC_NHANH } from '../data/loi-khuyen';
import { isBigMapOpen } from './ban-do';
import { isBookOpen, openBook } from './sach';
import { art, esc, vnd } from './sach-mon';
import { isSmithOpen } from './tho-ren';

let bo = new WeakSet<GearItem>();
let mon: DoHon | null = null;
/** túi hay đồ mặc vừa đổi: dò lại, nhiều nhất hai lần mỗi giây */
let ban = true;
let doAt = -9;
let khoa = '';
let gucTu = 0;

const theDo = (d: DoHon): string => {
  const g = gearDef(d.item);
  return `<div class="tn-do" style="--c:${gradeColor(d.item.g)}">${art(g.ic, 1)}<p><b>${esc(gearLabel(d.item))}</b><small>${
    d.trong ? 'Ô này đang trống' : gradeName(d.item.g)
  } · lực chiến +${vnd(d.them)}</small></p><button type="button" data-n="mac" class="tn-chinh">Mặc</button><button type="button" data-n="bo" aria-label="Để sau">✕</button></div>`;
};

const NUT: Record<NutGuc, string> = { mac: 'Mặc ngay', ren: 'Tới lò rèn', san: 'Đi săn' };

const theGuc = (q: LanGuc, touch: boolean): string =>
  `<div class="tn-guc"><p><b>Hệ Thống:</b> ${esc(q.mo)}</p><ul>${q.meo.map((m) => `<li>${esc(m.chu(touch))}</li>`).join('')}</ul><div class="tn-nut">${q.meo.map((m) => (m.nut ? `<button type="button" data-n="${m.nut}" class="tn-chinh">${NUT[m.nut]}</button>` : '')).join('')}<button type="button" data-n="ro">Đã rõ</button></div></div>`;

const theCt = (c: CtTinMoi): string =>
  `<div class="tn-ct">${art(c.ic, 1)}<p><b>Công tích: ${esc(c.ten)}</b><small>Bậc ${c.bac}/${c.tongBac} · +${c.diem} điểm · +${c.ngoc} Duyên Ngọc</small></p><button type="button" data-n="ct" class="tn-chinh">Mở sổ</button><button type="button" data-n="boct" aria-label="Đóng">✕</button></div>`;

const ranh = (): boolean => !isBookOpen() && !isSmithOpen() && !isBigMapOpen() && !game.talk && !game.over && !isHoiSinhChan();

/** Màn chạm chật: nút nói chuyện và nút đang đi nằm đúng chỗ thẻ, thẻ mời mặc đồ nhường cho chúng */
const nhuong = (): boolean =>
  document.body.classList.contains('touch') && ['#bTalk', '#bDi'].some((s) => !($(s) as HTMLElement).hidden);

function mac(): void {
  // đang mời món nào thì mặc món đó; sau khi gục thì tính cả món đã từ chối
  const d = betterGear(lanGuc() ? undefined : bo);
  if (!d || !equipGear(d.idx, d.slot)) {
    return;
  }
  pushNews(`Đã mặc ${gearLabel(d.item)}, lực chiến +${vnd(d.them)}`, gradeColor(d.item.g), gearDef(d.item).ic);
  playSound('unlock', 1.2, 0.4);
}

/** Gọi mỗi khung */
export function drawTheNhanh(): void {
  const el = $('#theNhanh') as HTMLElement;
  const vao = !!game && game.mode == 'world' && !game.travel?.fade && !game.travel?.loading && !game.kiep;
  const q = vao ? lanGuc() : null;
  if (q && !gucTu) {
    gucTu = game.t || 0.001;
  }
  if (q && (game.t - gucTu > GUC_THE.giay || game.t < gucTu)) {
    xongGuc();
    return;
  }
  let html = '';
  let k = '';
  let ct = vao ? ctTinMoi() : null;
  if (ct && (game.t - ct.t > 5 || game.t < ct.t)) {
    dongCtTin();
    ct = ctTinMoi();
  }
  if (q && ranh()) {
    const touch = document.body.classList.contains('touch');
    k = `guc${gucTu}${touch}`;
    html = k == khoa ? '' : theGuc(q, touch);
  } else if (ct && ranh() && !nhuong()) {
    k = `ct${ct.id}${ct.bac}${ct.t}`;
    html = k == khoa ? '' : theCt(ct);
  } else if (vao && !q && ranh() && !nhuong() && !world.zone?.thap && game.t - (game.lastCombatT ?? -9) > MAC_NHANH.nghi) {
    if (ban && (game.t - doAt > 0.5 || game.t < doAt)) {
      ban = false;
      doAt = game.t;
      mon = betterGear(bo);
    }
    if (mon) {
      k = `do${gearLabel(mon.item)}${mon.them}${mon.slot}`;
      html = k == khoa ? '' : theDo(mon);
    }
  }
  if (k == khoa) {
    return;
  }
  khoa = k;
  el.hidden = !k;
  if (k) {
    el.innerHTML = html;
  }
}

export function initTheNhanh(): void {
  const el = $('#theNhanh') as HTMLElement;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) {
      return;
    }
    // trả phím cách về cho lướt né
    b.blur();
    if (b.dataset.n == 'mac') {
      mac();
    } else if (b.dataset.n == 'ren') {
      walkToNpc(keeperOf('ren').id);
    } else if (b.dataset.n == 'san') {
      walkToHunt();
    } else if (b.dataset.n == 'ct') {
      dongCtTin();
      openBook('ct');
    } else if (b.dataset.n == 'boct') {
      dongCtTin();
    } else if (b.dataset.n == 'bo' && mon) {
      bo.add(mon.item);
      ban = true;
      doAt = -9;
      mon = null;
    }
    if (lanGuc()) {
      xongGuc();
    }
  });
  on('nhanh', () => (gucTu = 0));
  for (const ev of ['gear', 'progress', 'build']) {
    on(ev, () => {
      ban = true;
      if (ev == 'gear') {
        doAt = -9;
        mon = null;
      }
    });
  }
  on('mode', () => {
    bo = new WeakSet();
    mon = null;
    ban = true;
    khoa = '';
    ($('#theNhanh') as HTMLElement).hidden = true;
  });
}
