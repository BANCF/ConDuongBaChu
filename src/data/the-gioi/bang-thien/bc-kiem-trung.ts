// Bí cảnh Tuyết Vực Kiếm Trủng (T28, docs/32): sân tuyết đêm quanh gò mộ, kiếm cũ cắm khắp đất.
// Bốn kiếm bia quanh mộ, phá mỗi bia gọi một đợt kiếm hồn; phá đủ bốn thì Kiếm Hồn cổ hiện ở gò mộ.
import type { Zone } from '../../../types';

export const BC_KIEM_TRUNG: Zone = {
  id: 'bc_kiem_trung',
  name: 'Tuyết Vực Kiếm Trủng',
  region: 'tuyet',
  instance: true,
  w: 960,
  h: 720,
  amb: 0x8290b4,
  spawn: { x: 480, y: 600 },
  // cửa ra: bước vào là bỏ cuộc, về lại Bí Cảnh Môn ở Hàn Vụ Lâm
  gates: [{ id: 'ra', x: 480, y: 628, to: 'bt_lam', at: 'bc_kiem_trung' }],
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  pickups: [],
  spots: [{ id: 'ruong', x: 480, y: 420, r: 30 }],
  props: [
    { f: 'p/grave', x: 440, y: 300, r: 8 },
    { f: 'p/grave', x: 520, y: 300, r: 8, fx: true },
    { f: 'p/cot_bang', x: 170, y: 330, r: 11, light: true },
    { f: 'p/cot_bang', x: 790, y: 330, r: 11, light: true },
    { f: 'p/icicle', x: 250, y: 150, r: 10 },
    { f: 'p/icicle', x: 710, y: 150, r: 10 },
    { f: 'p/icicle', x: 150, y: 470, r: 10 },
    { f: 'p/icicle', x: 810, y: 470, r: 10 },
    { f: 'p/grave', x: 380, y: 130, r: 8 },
    { f: 'p/grave', x: 580, y: 130, r: 8, fx: true },
    { f: 'p/lamp', x: 440, y: 560, r: 7 },
    { f: 'p/lamp', x: 520, y: 560, r: 7 },
  ],
};
