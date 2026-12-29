// Phần giao diện vẽ lại mỗi khung hình, đúng thứ tự chồng lên nhau. main.ts chỉ gọi drawUi() một lần mỗi khung.
import { drawBigMap } from './ban-do';
import { drawBangHoiSinh } from './bang-hoi-sinh';
import { drawDongDaoHud } from './dong-dao';
import { drawGuide } from './chi-dan-hud';
import { drawTalk } from './hop-thoai';
import { drawHud } from './hud';
import { drawKnHud } from './ky-ngo-hud';
import { drawMinimap } from './minimap';
import { drawBook } from './sach';
import { tickNhacNghi } from './nhac-nghi';
import { drawNhan } from './nhan-nut';
import { drawTheNhanh } from './the-nhanh';
import { drawToDoi } from './to-doi';
import { drawThienButton } from './thien-nut';
import { drawThuButton } from './thu-nut';
import { drawKiepPanel } from './thien-kiep';
import { drawSmith } from './tho-ren';
import { drawWalkButton } from './tu-di-nut';
import { drawTrack } from './viec-hud';

export function drawUi(): void {
  drawHud();
  drawDongDaoHud();
  drawToDoi();
  drawMinimap();
  drawBigMap();
  drawTrack();
  drawGuide();
  drawKnHud();
  drawWalkButton();
  drawSmith();
  drawTheNhanh();
  drawBangHoiSinh();
  drawKiepPanel();
  drawTalk();
  drawBook();
  drawThienButton();
  drawThuButton();
  drawNhan();
  tickNhacNghi();
}
