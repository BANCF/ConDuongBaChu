// Khí ấn Huyền Âm của bộ Cầm (T111, docs/117): 5 dây ngũ âm quanh người, hai chiêu khác nhau liền nhau thành hòa âm, lặp chiêu thành lạc điệu.
import type { Seal } from '../types';
import { sealsOf } from './seals';
import { floatText } from '../core/effects';
import { game } from '../core/state';

export type LoaiAm = 'thuong' | 'hoa' | 'lac';

interface CamBoState {
  chieuTruoc: string;
  lucGay: number;
  soHoaAm: number;
  soLacDieu: number;
  /** Cờ tạm thời báo vừa đạt hòa âm (cho thần thông đọc) */
  dangHoaAm: boolean;
}

let camGame: unknown = null;
let camSt: CamBoState = { chieuTruoc: '', lucGay: -9, soHoaAm: 0, soLacDieu: 0, dangHoaAm: false };

function layCam(): CamBoState {
  if (camGame !== game) {
    camGame = game;
    camSt = { chieuTruoc: '', lucGay: -9, soHoaAm: 0, soLacDieu: 0, dangHoaAm: false };
  }
  return camSt;
}

/** Số liệu theo dõi hòa âm / lạc điệu của Cầm cho bài kiểm luật */
export function camThongKe(): Readonly<CamBoState> {
  return layCam();
}

/**
 * Gảy một âm khi tung chiêu Cầm:
 * - Khác chiêu Cầm liền trước (trong 6 giây) và đủ số dây Huyền Âm yêu cầu: Hòa âm (+42..45%).
 * - Trùng chiêu Cầm liền trước (trong 6 giây): Lạc điệu (-25%).
 * - Lần đầu gảy hoặc đã quá 6 giây: Bình thường (1.0).
 */
export function gayAmCam(maChieu: string, o: { bonus?: number; canAn?: number } = {}): { he: number; loai: LoaiAm } {
  const st = layCam();
  const trongNhip = st.chieuTruoc !== '' && game.t - st.lucGay <= 6;
  let loai: LoaiAm = 'thuong';
  let he = 1;
  if (trongNhip) {
    if (st.chieuTruoc === maChieu) {
      loai = 'lac';
      he = 0.75;
      st.soLacDieu++;
      st.dangHoaAm = false;
      if (game.mode === 'world') {
        floatText(game.p.x, game.p.y - 48, 'lạc điệu', '#ff9890', 0.95);
      }
    } else {
      const duAn = !o.canAn || sealsOf('cam').length >= o.canAn;
      st.dangHoaAm = true;
      if (duAn) {
        loai = 'hoa';
        he = o.bonus ?? 1.42;
        st.soHoaAm++;
        if (game.mode === 'world') {
          floatText(game.p.x, game.p.y - 48, 'hòa âm', '#ffe99c', 1.05);
        }
      }
    }
  } else {
    st.dangHoaAm = false;
  }
  st.chieuTruoc = maChieu;
  st.lucGay = game.t;
  return { he, loai };
}

/** Bước khung hình của Huyền Âm: cập nhật độ rung nhẹ cho các dây đàn quanh người */
export function anCamBuoc(dt: number, l: Seal[]): void {
  layCam();
  for (const o of l) {
    o.a += dt * 3.2;
  }
}
