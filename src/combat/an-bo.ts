// Khí ấn của bộ binh khí riêng tự làm gì mỗi khung hình (T111, docs/117).
import type { DangId, Seal } from '../types';
import { anCamBuoc } from './an-bo-cam';
import { anConBuoc } from './an-bo-con';
import { anDinhBaBuoc } from './an-bo-dinhba';
import { anHoanBuoc } from './an-bo-hoan';
import { anKichBuoc } from './an-bo-kich';
import { anLiemBuoc } from './an-bo-liem';
import { anLoanDaoBuoc } from './an-bo-loandao';
import { anNhuyenKiemBuoc } from './an-bo-nhuyenkiem';
import { anNoBuoc } from './an-bo-no';
import { anPhatTranBuoc } from './an-bo-phattran';
import { anPhiDaoBuoc } from './an-bo-phidao';
import { anPhienBuoc } from './an-bo-phien';
import { anPhuBuoc } from './an-bo-phu';
import { anSongKiemBuoc } from './an-bo-songkiem';
import { anTraoBuoc } from './an-bo-trao';
import { anTrongKiemBuoc } from './an-bo-trongkiem';

/** dt: giây của khung hình, l: các ấn đang có của bộ, luôn có ít nhất một. Chỉ chạy khi đang cầm đúng bộ. */
export type AnBuoc = (dt: number, l: Seal[]) => void;

export const AN_BO: Partial<Record<DangId, AnBuoc>> = {
  phien: anPhienBuoc,
  liem: anLiemBuoc,
  cam: anCamBuoc,
  phat_tran: anPhatTranBuoc,
  trao: anTraoBuoc,
  hoan: anHoanBuoc,
  no: anNoBuoc,
  phi_dao: anPhiDaoBuoc,
  song_kiem: anSongKiemBuoc,
  trong_kiem: anTrongKiemBuoc,
  nhuyen_kiem: anNhuyenKiemBuoc,
  loan_dao: anLoanDaoBuoc,
  phu: anPhuBuoc,
  con: anConBuoc,
  kich: anKichBuoc,
  dinh_ba: anDinhBaBuoc,
};
