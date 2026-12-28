// Hình khí ấn của bộ binh khí riêng (T111, docs/117).
import { ELEMENTS } from '../data/elements';
import { game } from '../core/state';
import type { DangId, ElementId, Seal } from '../types';
import { veAnCam } from './an-bo-cam';
import { veAnCon } from './an-bo-con';
import { veAnDinhBa } from './an-bo-dinhba';
import { veAnHoan } from './an-bo-hoan';
import { veAnKich } from './an-bo-kich';
import { veAnLiem } from './an-bo-liem';
import { veAnLoanDao } from './an-bo-loandao';
import { veAnNhuyenKiem } from './an-bo-nhuyenkiem';
import { veAnNo } from './an-bo-no';
import { veAnPhatTran } from './an-bo-phattran';
import { veAnPhiDao } from './an-bo-phidao';
import { veAnPhien } from './an-bo-phien';
import { veAnPhu } from './an-bo-phu';
import { veAnSongKiem } from './an-bo-songkiem';
import { veAnTrao } from './an-bo-trao';
import { veAnTrongKiem } from './an-bo-trongkiem';
import { gfx, net } from './view';

/** k: độ rõ 0 tới 1 (hiện dần, tan dần), i trên n: thứ tự trong các ấn đang có. net.bat() sai là máy đang ở mức Gọn: phải vẽ nhẹ bằng gfx. */
export type VeAn = (o: Seal, k: number, el: ElementId, i: number, n: number) => void;

export const VE_AN_BO: Partial<Record<DangId, VeAn>> = {
  phien: veAnPhien,
  liem: veAnLiem,
  cam: veAnCam,
  phat_tran: veAnPhatTran,
  trao: veAnTrao,
  hoan: veAnHoan,
  no: veAnNo,
  phi_dao: veAnPhiDao,
  song_kiem: veAnSongKiem,
  trong_kiem: veAnTrongKiem,
  nhuyen_kiem: veAnNhuyenKiem,
  loan_dao: veAnLoanDao,
  phu: veAnPhu,
  con: veAnCon,
  kich: veAnKich,
  dinh_ba: veAnDinhBa,
};

/** Bộ chưa vẽ riêng: một đốm sáng theo hệ nằm trên vòng nhỏ */
export const anThuong: VeAn = (o, k, el) => {
  const z = Math.sin(game.t * 3 + o.id) * 2;
  if (net.bat()) {
    net.cau(o.x, o.y - 12 + z, 4.6, -Math.PI / 2, { el, alpha: k, duoi: 1.6 });
  } else {
    gfx.glow(o.x, o.y - 12 + z, 12, ELEMENTS[el].c, 0.6 * k);
  }
};
