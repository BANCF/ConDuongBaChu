// Tọa kỵ và linh thú (T59, docs/87): gom duyên khi hạ yêu thú, ký khế ước hoặc đổi Duyên Ngọc, lên xuống lưng thú.
// Muốn cưỡi thì bật một lần: ngoài trận tự lên, vào trận tự xuống. Phần vẽ ở render/thu-cuoi.ts.
import { ringFx } from '../combat/fx';
import { hienBay, tanBay } from '../combat/thu-bay';
import { DUYEN_NGOC, NT_PHAM } from '../data/ngoai-trang';
import { BAY_NHIP } from '../data/thu-bay';
import { CUOI_YEN, THU, THU_DUYEN, THU_IDS, type LinhId, type ThuId } from '../data/thu-cuoi';
import type { Foe } from '../types';
import { playSound } from './audio';
import { addSparks, floatText } from './effects';
import { emit, on } from './events';
import { prog, type FoeClass } from './progress';
import { refreshHeroStats } from './rules';
import { game } from './state';
import { isHoiSinhChan } from './hoi-sinh';
import { isMeditating } from './thien';
import { pushNews } from './tin';
import { currentRegion, world } from './world';

export const coThu = (id: ThuId): boolean => prog.thu.co.includes(id);
export const mauThu = (id: ThuId): string => NT_PHAM[THU[id].ph].c;
export const duyenThu = (id: ThuId): number => prog.thu.duyen[id] ?? 0;

/** Hạ một con: thêm duyên với những con ở đại lục này còn chưa ký */
export function noteThu(cls: FoeClass): void {
  const dat = currentRegion();
  for (const id of THU_IDS) {
    const d = THU[id];
    const cu = duyenThu(id);
    if (d.nap || coThu(id) || cu >= d.can || (d.dat && d.dat !== dat)) {
      continue;
    }
    const moi = Math.min(d.can, cu + THU_DUYEN.diem[cls]);
    prog.thu.duyen[id] = moi;
    if (THU_DUYEN.bao.some((k) => cu < d.can * k && moi >= d.can * k)) {
      pushNews(
        moi >= d.can ? `${d.n} chịu theo, mở trang Thú để ký khế ước` : `Duyên với ${d.n}: ${moi}/${d.can}`,
        mauThu(id),
        d.ic,
      );
    }
  }
}

function nhanThu(id: ThuId): void {
  const d = THU[id];
  prog.thu.co.push(id);
  delete prog.thu.duyen[id];
  // chỗ đang trống thì dùng luôn để thấy ngay
  if (d.loai == 'ky' && !prog.thu.ky) {
    prog.thu.ky = id;
    prog.thu.cuoi = true;
  } else if (d.loai == 'linh' && !prog.thu.linh) {
    prog.thu.linh = id as LinhId;
    refreshHeroStats();
  }
  pushNews(`Ký khế ước với ${d.n}`, mauThu(id), d.ic);
  playSound('level_up', 1.1, 0.5);
  emit('progress');
}

/** Đường cày: đủ duyên và đủ linh thạch làm lễ */
export const kyDuoc = (id: ThuId): boolean =>
  !THU[id].nap && !coThu(id) && duyenThu(id) >= THU[id].can && prog.coin >= THU[id].le;
export function kyThu(id: ThuId): boolean {
  if (!kyDuoc(id)) {
    return false;
  }
  prog.coin -= THU[id].le;
  nhanThu(id);
  return true;
}

/** Đường đổi: Duyên Ngọc */
export const doiDuoc = (id: ThuId): boolean => !THU[id].nap && !coThu(id) && prog.pl.ngoc >= THU[id].gia;
export function doiThu(id: ThuId): boolean {
  if (!doiDuoc(id)) {
    return false;
  }
  prog.pl.ngoc -= THU[id].gia;
  pushNews(`Đổi ${THU[id].gia} ${DUYEN_NGOC.n}`, DUYEN_NGOC.c, DUYEN_NGOC.ic);
  nhanThu(id);
  return true;
}

/** Chọn con để cưỡi hoặc để theo; chọn lại đúng con đó thì cho nghỉ */
export function chonThu(id: ThuId): boolean {
  if (!coThu(id)) {
    return false;
  }
  if (THU[id].loai == 'ky') {
    const nghi = prog.thu.ky == id;
    prog.thu.ky = nghi ? null : id;
    prog.thu.cuoi = !nghi;
  } else {
    prog.thu.linh = prog.thu.linh == id ? null : (id as LinhId);
    refreshHeroStats();
  }
  emit('progress');
  return true;
}

let yen = 0;
on('mode', () => {
  yen = 0;
});

/** Vì sao lúc này không cưỡi được; null là cưỡi được */
export function saoKhongCuoi(): string | null {
  const p = game?.p;
  if (!p || game.mode != 'world' || !prog.thu.ky) {
    return 'Chưa có tọa kỵ';
  }
  if (world.zone?.instance || game.kiep) {
    return 'Chỗ này không cưỡi được';
  }
  if (p.form > 0) {
    return 'Đang hóa yêu thân';
  }
  return game.foes.some((e: Foe) => !e.dead && e.aggro && !e.retreat) ? 'Đang trong trận' : null;
}

function len(): void {
  game.cuoi = true;
  const p = game.p;
  if (BAY_NHIP[prog.thu.ky!]) {
    hienBay();
    return;
  }
  ringFx(p.x, p.y, 34, mauThu(prog.thu.ky!), 0.45, 0);
  addSparks(p.x, p.y, '#cdbfa6', 10, 60, { up: 24, b: 1 });
  playSound('dash', 0.7, 0.4);
}
function xuong(): void {
  game.cuoi = false;
  if (prog.thu.ky && BAY_NHIP[prog.thu.ky]) {
    tanBay();
    return;
  }
  addSparks(game.p.x, game.p.y, '#cdbfa6', 8, 50, { up: 18, b: 1 });
}

/** Phím X, nút yên ngựa: bật hoặc tắt việc cưỡi */
export function batCuoi(): void {
  if (!game || game.mode != 'world' || game.over || isHoiSinhChan()) {
    return;
  }
  if (prog.thu.cuoi && prog.thu.ky) {
    prog.thu.cuoi = false;
    emit('progress');
    return;
  }
  const sao = saoKhongCuoi();
  if (sao && !prog.thu.ky) {
    floatText(game.p.x, game.p.y - 56, sao, '#c3b6a4', 0.9);
    return;
  }
  prog.thu.cuoi = true;
  yen = CUOI_YEN;
  if (sao) {
    floatText(game.p.x, game.p.y - 56, sao, '#c3b6a4', 0.9);
  }
  emit('progress');
}

/** Gọi mỗi bước: đánh, lướt, trúng đòn hay bị yêu thú nhắm thì xuống; yên rồi thì lên */
export function stepThu(dt: number): void {
  const p = game.p;
  const dong = !!(
    p.swing ||
    p.dash ||
    p.charging ||
    p.castT > 0 ||
    p.flash > 0 ||
    p.dead ||
    game.gio ||
    game.over ||
    isHoiSinhChan()
  );
  const duoc = prog.thu.cuoi && !dong && !isMeditating() && !saoKhongCuoi();
  yen = duoc ? yen + dt : 0;
  if (!duoc) {
    if (game.cuoi) {
      xuong();
    }
  } else if (!game.cuoi && yen >= CUOI_YEN) {
    len();
  }
}

/** Tốc chạy khi đang ở trên lưng thú */
export const cuoiToc = (): number => (game.cuoi && prog.thu.ky ? 1 + (THU[prog.thu.ky].toc ?? 0) : 1);
