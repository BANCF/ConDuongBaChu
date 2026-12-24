// Bảng thuộc tính mở ngay cạnh món đang rê chuột (T31): so với món đang mặc, bấm thì ghim lại kèm nút việc.
import { $ } from '../core/env';
import type { Tip } from './sach-mon';

let pinned = false;
let key = '';
let anchor: HTMLElement | null = null;

const box = () => $('#tips') as HTMLElement;
export const tipKey = () => key;
export const tipPinned = () => pinned;

export function hideTip() {
  pinned = false;
  key = '';
  anchor = null;
  const b = box();
  b.innerHTML = '';
  b.classList.remove('ghim');
}

/** Đặt bảng cạnh món: ưu tiên bên phải, không đủ chỗ thì bên trái, hẹp quá thì nằm dưới đáy màn */
function place(tip: HTMLElement[], at: HTMLElement) {
  const r = at.getBoundingClientRect();
  const W = innerWidth;
  const H = innerHeight;
  const G = 14;
  const w = tip[0].offsetWidth;
  let list = tip;
  const room = (n: number) => n * (w + G);
  // không đủ chỗ cho cả hai bảng thì chỉ giữ bảng của món đang xem
  if (list.length > 1 && r.right + G + room(2) > W && r.left - G - room(2) < 0 && r.left - room(1) < 0 && W - r.right < room(1)) {
    list.slice(1).forEach((t) => t.remove());
    list = [list[0]];
  }
  const both = room(list.length);
  const right = r.right + G + both <= W;
  const left = !right && r.left - G - both >= 0;
  list.forEach((t, i) => {
    let x: number;
    if (right) {
      x = r.right + G + i * (w + G);
    } else if (left) {
      x = r.left - G - w - i * (w + G);
    } else if (list.length > 1) {
      // hai bảng kẹp hai bên món
      x = i ? r.left - G - w : r.right + G;
      if (r.right + G + w > W) {
        x = i ? r.left - G - w - (w + G) : r.left - G - w;
      }
    } else {
      x = r.right + G + w <= W ? r.right + G : r.left - G - w >= 0 ? r.left - G - w : (W - w) / 2;
    }
    const h = t.offsetHeight;
    t.style.left = Math.max(8, Math.min(W - w - 8, x)) + 'px';
    t.style.top = Math.max(16, Math.min(r.top - 10, H - h - 14)) + 'px';
  });
}

export function showTip(k: string, tip: Tip, at: HTMLElement, pin = false) {
  const b = box();
  b.innerHTML = tip.html + (tip.side ?? '');
  key = k;
  anchor = at;
  pinned = pin;
  b.classList.toggle('ghim', pin);
  const tips = [...b.children] as HTMLElement[];
  if (tip.acts?.length) {
    if (pin) {
      const s = document.createElement('section');
      s.className = 's-viec';
      for (const [label, fn] of tip.acts) {
        const q = document.createElement('button');
        q.type = 'button';
        q.className = 's-nut';
        q.textContent = label;
        q.onclick = (e) => {
          e.stopPropagation();
          hideTip();
          fn();
        };
        s.append(q);
      }
      tips[0].append(s);
    } else {
      const s = document.createElement('section');
      s.className = 'tay';
      s.textContent = `Bấm đúp hoặc chuột phải: ${tip.acts[0][0].toLowerCase()}`;
      tips[0].append(s);
    }
  }
  place(tips, at);
}

/** Sau khi vẽ lại trang: món còn đó thì bảng bám theo, mất rồi thì đóng */
export function reanchor(root: HTMLElement, make: (k: string) => Tip | null) {
  if (!key || (anchor && anchor.isConnected)) {
    return;
  }
  const at = root.querySelector(`[data-tip="${CSS.escape(key)}"]`) as HTMLElement | null;
  const t = at ? make(key) : null;
  if (at && t) {
    showTip(key, t, at, pinned);
  } else {
    hideTip();
  }
}
