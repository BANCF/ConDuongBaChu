// Hình khí ấn Song Kiếm Ảnh của bộ Song kiếm (T111, docs/117): cặp kiếm ảnh nhỏ một sáng một tối bay đối xứng quanh thân.
import { songKiemThongKe } from '../combat/an-bo-songkiem';
import { BODY_Y } from '../core/constants';
import { TAU } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnSongKiem: VeAn = (o, k, el, i, n) => {
  const p = game.p;
  const T = game.t;
  const c = ELEMENTS[el].c;
  const st = songKiemThongKe();
  const luan = st.conHan;
  const z = T * (luan ? 3.2 : 2.2) + (i * TAU) / Math.max(1, n);
  const rx = 28;
  const ry = 16;
  const laDuong = i % 2 === 0;
  const x = p.x + Math.cos(z) * rx;
  const y = p.y - BODY_Y * 0.85 + Math.sin(z) * ry;
  const rot = z + Math.PI * 0.5;
  // Lót tối nhẹ để cặp kiếm sáng tối luôn rõ trên nền tuyết sáng
  if (net.bat()) {
    net.toiNen(x, y, laDuong ? 11 : 14, 0.3, (laDuong ? 0.28 : 0.46) * k);
  }
  if (net.bat()) {
    veBinhBo('songkiem', el, x, y, rot, laDuong ? 24 : 23, (laDuong ? 0.96 : 0.84) * k, laDuong ? 1.15 : 0.3, !laDuong);
  } else {
    const dx = Math.cos(rot) * 9;
    const dy = Math.sin(rot) * 9;
    gfx.line(1, laDuong ? c : '#141524', x - dx, y - dy, x + dx, y + dy, laDuong ? 2.6 : 3.2, 0.92 * k);
    gfx.line(1, laDuong ? '#ffffff' : c, x - dx * 0.8, y - dy * 0.8, x + dx * 0.8, y + dy * 0.8, 1.1, 0.95 * k);
  }
  if (i === 0 && luan && net.bat()) {
    net.song(p.x, p.y - 4, rx + 4, (T * 1.3) % 1, {
      el: st.theTruoc === 'duong' ? el : 'am',
      el2: el,
      alpha: 0.46 * k,
    });
  }
  void o;
};
