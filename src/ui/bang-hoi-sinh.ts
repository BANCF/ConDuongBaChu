// Giao diện bảng hồi sinh ba lựa chọn, thanh thoát thể Tiểu Nguyên Anh và biểu tượng hồi cạnh ảnh đại diện (T124, docs/120).
import { danCount } from '../core/dan-duoc';
import { $ } from '../core/env';
import {
  cauHinhNguyenAnh,
  coNguyenAnh,
  coTheHoiSinhTaiCho,
  hoiSinhCuaKhu,
  hoiSinhState,
  hoiSinhTaiCho,
  hoiSinhVeThon,
  lyDoKhoaTaiCho,
  nguyenAnhCd,
  nguyenAnhCdMax,
  nguyenAnhState,
} from '../core/hoi-sinh';
import { clamp } from '../core/math';
import { heroOutfit } from '../core/ngoai-hinh';
import { game } from '../core/state';
import { HOI_SINH } from '../data/hoi-sinh';
import { nguyenAnhIconUrl } from '../render/nguyen-anh';
import { esc } from './sach-mon';

let khoaBang = '';
let khoaBar = '';
let iconUrl = '';
let iconAt = -9;

/** Định dạng thời gian hồi ngắn gọn cho nhãn rê chuột */
function chuHoi(sec: number): string {
  const s = Math.ceil(sec);
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return r ? `${m} phút ${r} giây` : `${m} phút`;
  }
  return `${s} giây`;
}

/** Số đếm ngắn trên góc biểu tượng cạnh ảnh đại diện */
function soNgan(sec: number): string {
  const s = Math.ceil(sec);
  return s >= 60 ? `${Math.ceil(s / 60)}p` : `${s}s`;
}

/** Vẽ bảng hồi sinh ba lựa chọn */
function veBang(): void {
  const el = $('#bangHoiSinh') as HTMLElement | null;
  if (!el) {
    return;
  }
  const hs = game?.mode === 'world' ? hoiSinhState() : null;
  if (!hs) {
    if (!el.hidden) {
      el.hidden = true;
      khoaBang = '';
    }
    return;
  }
  const soDan = danCount(HOI_SINH.dan);
  const duocTaiCho = coTheHoiSinhTaiCho();
  const lyDo = lyDoKhoaTaiCho();
  const key = `${hs.vuaTan ? 1 : 0}|${hs.khoaTrum ? 1 : 0}|${soDan}|${duocTaiCho ? 1 : 0}|${lyDo ?? ''}`;
  if (key !== khoaBang) {
    khoaBang = key;
    const tieuDe = hs.vuaTan ? 'Tiểu Nguyên Anh đã tan' : 'Thân xác đã gục';
    const phu = hs.vuaTan ? 'Chọn cách đứng dậy để tiếp tục' : 'Chọn nơi hồi sinh';
    const chuTaiCho = duocTaiCho ? `Hồi Hồn Đan (còn ${soDan}) · nửa máu, miễn 2 giây` : (lyDo ?? 'Chưa dùng được');
    el.innerHTML = `<div class="hs-hop"><h3>${esc(tieuDe)}</h3><p class="hs-phu">${esc(phu)}</p><div class="hs-nut"><button type="button" class="hs-btn hs-chinh" data-hs="cua"><b>Đứng dậy ở cửa khu</b><small>Sinh lực đầy · trùm hồi máu</small></button><button type="button" class="hs-btn hs-dan" data-hs="cho"${
      duocTaiCho ? '' : ' disabled'
    }><b>Hồi sinh tại chỗ</b><small>${esc(chuTaiCho)}</small></button><button type="button" class="hs-btn" data-hs="thon"><b>Về thôn</b><small>Tỉnh lại ở thôn, đầy bình thuốc</small></button></div></div>`;
  }
  if (el.hidden) {
    el.hidden = false;
  }
}

/** Thanh đếm ngược 6 giây khi đang điều khiển Tiểu Nguyên Anh hoặc đang ngưng tụ lại thân xác */
function veThanhNa(): void {
  const el = $('#naBar') as HTMLElement | null;
  if (!el) {
    return;
  }
  const na = game?.mode === 'world' ? nguyenAnhState() : null;
  if (!na) {
    if (!el.hidden) {
      el.hidden = true;
      khoaBar = '';
    }
    return;
  }
  if (el.hidden) {
    el.hidden = false;
  }
  const isTu = na.phase === 'tu';
  const con = Math.max(0, na.d - na.t);
  const k = clamp(isTu ? na.t / Math.max(0.01, na.d) : con / Math.max(0.01, na.d), 0, 1);
  const ten = isTu ? 'Ngưng tụ thân xác' : 'Tiểu Nguyên Anh';
  const so = isTu ? '' : `${con.toFixed(1).replace('.', ',')}s`;
  const goiY = isTu ? '' : 'Né đòn';
  const sig = `${na.phase}|${so}`;
  if (sig !== khoaBar) {
    khoaBar = sig;
    if (!el.firstElementChild) {
      el.innerHTML = `<div class="na-dong"><b></b><span></span><i></i></div><div class="na-thanh"><u></u></div>`;
    }
    const dong = el.firstElementChild!;
    dong.children[0].textContent = ten;
    dong.children[1].textContent = goiY;
    dong.children[2].textContent = so;
  }
  el.classList.toggle('tu', isTu);
  const fill = el.lastElementChild!.firstElementChild as HTMLElement;
  fill.style.transform = `scaleX(${k.toFixed(3)})`;
}

/** Biểu tượng Tiểu Nguyên Anh cạnh ảnh đại diện: sáng khi sẵn sàng, mờ đi rồi đầy dần khi đang hồi */
function veIconNa(): void {
  const el = $('#naIcon') as HTMLElement | null;
  if (!el) {
    return;
  }
  const show = !!game && game.mode === 'world' && coNguyenAnh();
  if (el.hidden === show) {
    el.hidden = !show;
  }
  if (!show) {
    return;
  }
  if (game.t > iconAt || game.t < iconAt - 1 || !iconUrl) {
    iconAt = game.t + 0.5;
    const url = nguyenAnhIconUrl(heroOutfit(), 72);
    if (url && url !== iconUrl) {
      iconUrl = url;
      const imgs = el.querySelectorAll('img');
      imgs.forEach((im) => {
        if (im.getAttribute('src') !== url) {
          im.src = url;
        }
      });
    }
  }
  const na = nguyenAnhState();
  const cd = nguyenAnhCd();
  const maxCd = Math.max(1, nguyenAnhCdMax());
  const ready = !na && cd <= 0;
  const fill = na ? 1 : cd > 0 ? clamp(1 - cd / maxCd, 0, 1) : 1;
  el.classList.toggle('san', ready);
  el.classList.toggle('dang', !!na);
  el.classList.toggle('hoi', !na && cd > 0);
  el.style.setProperty('--na-day', fill.toFixed(3));
  const b = el.lastElementChild as HTMLElement;
  const txt = !na && cd > 0 ? soNgan(cd) : '';
  if (b.textContent !== txt) {
    b.textContent = txt;
  }
  const cfg = cauHinhNguyenAnh();
  const phu = na
    ? na.phase === 'thoat'
      ? 'Đang thoát thể, né đòn để ngưng tụ'
      : 'Đang ngưng tụ lại thân xác'
    : cd > 0
      ? `Đang hồi, còn ${chuHoi(cd)}`
      : `Sẵn sàng: trụ 6 giây ngưng tụ lại ${Math.round(cfg.mau * 100)}% sinh lực`;
  if (el.dataset.nhan !== 'Tiểu Nguyên Anh') {
    el.dataset.nhan = 'Tiểu Nguyên Anh';
    el.setAttribute('aria-label', 'Tiểu Nguyên Anh');
  }
  if (el.dataset.phu !== phu) {
    el.dataset.phu = phu;
  }
}

/** Gọi mỗi khung hình từ drawUi() */
export function drawBangHoiSinh(): void {
  veBang();
  veThanhNa();
  veIconNa();
}

export function initBangHoiSinh(): void {
  const el = $('#bangHoiSinh') as HTMLElement | null;
  if (!el) {
    return;
  }
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-hs]');
    if (!b || b.disabled) {
      return;
    }
    b.blur();
    const act = b.dataset.hs;
    if (act === 'cua') {
      hoiSinhCuaKhu();
    } else if (act === 'cho') {
      hoiSinhTaiCho();
    } else if (act === 'thon') {
      hoiSinhVeThon();
    }
  });
}
