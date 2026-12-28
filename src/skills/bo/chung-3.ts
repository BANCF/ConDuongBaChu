// Hình kết riêng của bốn bộ đợt 3 T111 (docs/117): mỗi món một dáng khi chiêu lớn dứt, quầng nổ chung thu nhỏ để không che người.
import type { ElementId, Foe } from '../../types';
import { addFx } from '../../core/effects';
import { TAU, clamp } from '../../core/math';
import { net, OAnh } from '../../render/view';
import { hien, quaDa } from '../dai-chieu';
import { noLonBo, veBinhBo } from './chung';
import { daiUonChuS, dauRanMo, songKiemAmDuong } from './chung-2';

type BoKet = 'songkiem' | 'trongkiem' | 'nhuyenkiem' | 'loandao';
/** x, y, bán kính, linh căn, u: 0..1 cả nhịp kết, k: độ hiện */
type VeKet = (x: number, y: number, r: number, el: ElementId, u: number, k: number) => void;

const KET: Record<BoKet, VeKet> = {
  // thái cực xoáy nhanh rồi bung: sáu kiếm ảnh sáng tối xen kẽ bay tỏa ra
  songkiem(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 1.8, 0, 1));
    songKiemAmDuong(x, y - 8, r * (0.4 + 0.5 * no), u * 5.2, clamp(u * 1.15, 0, 1), el, {
      doiXung: true,
      day: 0.5,
      alpha: 0.9 * k,
    });
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + 0.4 + u * 0.7;
      const d = r * (0.2 + 0.82 * no);
      const sang = i % 2 == 0;
      veBinhBo(
        'songkiem',
        el,
        x + Math.cos(g) * d,
        y - 8 + Math.sin(g) * d * 0.72,
        g,
        54,
        (sang ? 0.95 : 0.8) * k,
        sang ? 1.1 : 0.25,
        !sang,
      );
    }
  },
  // cự kiếm cắm lút giữa vòng núi đá trồi lên lần lượt
  trongkiem(x, y, r, el, u, k) {
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + 0.5;
      const len = quaDa(clamp((u - 0.04 - i * 0.035) / 0.22, 0, 1));
      if (len > 0.02) {
        const d = r * 0.8;
        net.anh(OAnh.NUI, x + Math.cos(g) * d, y + Math.sin(g) * d * 0.64 - 16 * len, 38 * len, 0.5, {
          el,
          alpha: 0.9 * k,
          nhuom: 0.12,
          sang: 1.05,
        });
      }
    }
    net.song(x, y + 2, r * 1.1, clamp(u * 1.5, 0, 1), { el, manh: 1.1, alpha: 0.8 * k });
    const cam = quaDa(clamp(u / 0.14, 0, 1));
    veBinhBo('trongkiem', el, x, y - 34 - 40 * (1 - cam), Math.PI / 2, 112, 0.96 * k, 0.8);
  },
  // sáu dải lụa thép chữ S bung từ tâm ra, đầu rắn ngóc ở giữa
  nhuyenkiem(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 1.9, 0, 1));
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + u * 0.9;
      daiUonChuS(x + Math.cos(g) * 14, y - 10 + Math.sin(g) * 10, r * 0.98 * no, g, clamp(u * 0.9, 0, 1), el, {
        soCung: 2,
        bien: 24,
        day: 0.2,
        alpha: 0.9 * k,
        lat: i % 2 ? -1 : 1,
      });
    }
    dauRanMo(x, y - 30 - 22 * no, 52, -Math.PI / 2 + Math.sin(u * 7) * 0.25, el, 0.85 * k);
  },
  // bốn vành trăng khuyết xoáy tỏa như chong chóng, bốn loan đao lượn theo mép, cát cuộn phía dưới
  loandao(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 1.7, 0, 1));
    net.khoi(x, y + 8, r * (0.5 + 0.35 * no), u, { el: 'tho', alpha: 0.4 * k });
    for (let i = 0; i < 4; i++) {
      const g = (i / 4) * TAU + u * 3.4;
      const d = r * 0.42 * no;
      net.chem(x + Math.cos(g) * d, y - 8 + Math.sin(g) * d * 0.74, r * 0.46, g + 0.7, clamp(u * 1.1, 0, 1), {
        el,
        el2: 'trang',
        cung: 2.5,
        day: 0.62,
        alpha: 0.92 * k,
        tranh: 0,
      });
      const h = g + 0.9;
      veBinhBo('loandao', el, x + Math.cos(h) * r * 0.92 * no, y - 8 + Math.sin(h) * r * 0.68 * no, h + 1.7, 46, 0.92 * k, 0.9);
    }
  },
};

/** Vụ nổ kết của chiêu lớn: sát thương như noLonBo, hình thì mỗi bộ một dáng */
export function noKet(
  bo: BoKet,
  x: number,
  y: number,
  r: number,
  el: ElementId,
  co: number,
  o: Parameters<typeof noLonBo>[5] = {},
): Foe[] {
  const trung = noLonBo(x, y, r, el, co, net.bat() ? { ...o, nho: 0.2, anh: undefined } : o);
  if (!net.bat()) {
    return trung;
  }
  const L = 1.15;
  addFx({
    l: L,
    draw() {
      KET[bo](x, y, r, el, clamp(this.t / L, 0, 1), hien(this.t, L, 0.05, 0.4));
    },
  });
  return trung;
}
