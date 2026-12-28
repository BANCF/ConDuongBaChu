// Khí ấn của bộ binh khí riêng tự làm gì mỗi khung hình (T111, docs/117).
import type { DangId, Seal } from '../types';
import { anCamBuoc } from './an-bo-cam';
import { anLiemBuoc } from './an-bo-liem';
import { anPhatTranBuoc } from './an-bo-phattran';
import { anPhienBuoc } from './an-bo-phien';

/** dt: giây của khung hình, l: các ấn đang có của bộ, luôn có ít nhất một. Chỉ chạy khi đang cầm đúng bộ. */
export type AnBuoc = (dt: number, l: Seal[]) => void;

export const AN_BO: Partial<Record<DangId, AnBuoc>> = {
  phien: anPhienBuoc,
  liem: anLiemBuoc,
  cam: anCamBuoc,
  phat_tran: anPhatTranBuoc,
};
