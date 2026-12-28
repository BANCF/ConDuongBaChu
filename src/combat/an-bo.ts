// Khí ấn của bộ binh khí riêng tự làm gì mỗi khung hình (T111, docs/117).
import type { DangId, Seal } from '../types';

/** dt: giây của khung hình, l: các ấn đang có của bộ, luôn có ít nhất một. Chỉ chạy khi đang cầm đúng bộ. */
export type AnBuoc = (dt: number, l: Seal[]) => void;

export const AN_BO: Partial<Record<DangId, AnBuoc>> = {};
