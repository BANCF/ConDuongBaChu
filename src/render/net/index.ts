// Giao diện tức thời của lớp hiệu ứng chiêu thức nét cao (WebGL2) cho view.ts, fx.ts, vfx.ts, shots.ts và skills.
import { HeNetWebGL, type ThongKeNet } from './he';
import { KieuDenLua, KieuHatTroi, guiDenLua, napLopHatTroi, veDoRoiGoi, type CauHinhKhongKhi } from './khong-khi';
import { BienTheHe, HAT_CUA_HE, HU_ANH_CUA_HE, KieuPhanTu, LoaiHat, OAnh, VFX_MAP, bienTheTuHe } from './loai';
import { BINH_LE, binhCuaKhung, oBinh, tenBinh, thuCuaKhung } from './binh';
import { hashPos, layMau, phaMau, type MauBaTang } from './mau';
import type { ThamSoHat } from './shader-hat';
import type { KhungNhin } from './toa-do';
import { worldLenToPx, worldToScreenPx } from './toa-do';
import { bo, datCanh, tranhChem, tranhChieu, tranhDan, type ThamSoChung } from './dat-tranh';
import { tamCuaHe, type CanhChung } from './tranh';
import type { ElementId } from '../../types';

export { BienTheHe, HU_ANH_CUA_HE, KieuDenLua, KieuHatTroi, KieuPhanTu, LoaiHat, OAnh, VFX_MAP, bienTheTuHe };
export { conGio, gocLacCay, gocRungCo } from './gio';
export { BANG_MAU_HE, layMau, netRand, netRange } from './mau';
export { BoDieuChinhChatLuong, tinhCoDem, worldLenToPx, worldToScreenPx, type KhungNhin } from './toa-do';
export { laGpuPhanMem, type ThongKeNet } from './he';
export type { CauHinhKhongKhi } from './khong-khi';

export type { ThamSoChung };

const he = new HeNetWebGL();
bo.lop = () => he.tranh;
const putDenLua = he.themDenLua.bind(he);

let curVp: KhungNhin = {
  padX: 192,
  padY: 176,
  unit: 1.6,
  camX: 0,
  camY: 0,
  zoom: 2,
  dpr: 1,
  screenW: 1280,
  screenH: 720,
};

let curMo = 1;
let forceDisabled = false;
let liteMode = false;

function syncEnabled(): void {
  if (forceDisabled) {
    he.datBat(false, 'tat_thu_cong');
  } else if (liteMode) {
    he.datBat(false, 'che_do_gon');
  } else {
    he.datBat(true);
  }
}

/** Màu mượn để đưa ô hình vào shader, dùng lại cho đỡ rác */
const mauHinh: { loi: MauBaTang['loi']; sang: MauBaTang['sang']; dam: MauBaTang['dam'] } = {
  loi: [0, 0, 0],
  sang: [1, 1, 1],
  dam: [1, 1, 1],
};

function chonMau(el?: string, el2?: string) {
  const m1 = layMau(el);
  if (!el2 || el2 === el) {
    return m1;
  }
  return phaMau(m1, layMau(el2), 0.45);
}

/** Giao diện tức thời để các hàm draw() nộp phần tử nét cao trong khung hình */
export const net = {
  moSom: (): void => he.moSom(),
  khoiTao(): boolean {
    const ok = he.khoiTao();
    syncEnabled();
    return ok;
  },
  napAnh: (): void => he.napAnhLuoi(),
  bat: (): boolean => !forceDisabled && !liteMode && he.dangChay(),
  coAnh: (): boolean => he.coAnh(),
  datGon(v: boolean): void {
    liteMode = v;
    syncEnabled();
  },
  datTatThuCong(v: boolean): void {
    forceDisabled = v;
    syncEnabled();
  },
  datMo(v: number): void {
    curMo = v;
    bo.mo = v;
  },
  doiCo: (cssW: number, cssH: number, dpr: number): void => he.doiCo(cssW, cssH, dpr),
  /** Báo vị trí thân nhân vật để lớp chiêu không lóa trắng đè kín người (T122) */
  datThanNguoi(wx: number, wy: number, z: number, rxPx: number, ryPx: number): void {
    he.datThanNguoi(wx, wy, z, rxPx, ryPx);
  },
  capNhatKhungNhin(vp: KhungNhin): void {
    curVp = vp;
  },
  ketKhung(vp: KhungNhin, timeSec: number, reducedMotion: boolean): void {
    curVp = vp;
    bo.nhip = reducedMotion ? 0 : timeSec;
    he.ketKhung(vp, timeSec, reducedMotion);
  },
  /** Nạp trước tấm tranh của vài linh căn và tấm dùng chung */
  napTranh(ds: readonly string[]): void {
    he.tranh?.nap('chung');
    ds.flatMap(tamCuaHe).forEach((t) => he.tranh?.nap(t));
  },
  /** Một cảnh dùng chung nhuộm theo màu: r là nửa bề cao, theo đơn vị của sân */
  chung(
    canh: CanhChung,
    x: number,
    y: number,
    r: number,
    age: number,
    o: ThamSoChung & { sang?: number; goc?: number; ngang?: number } = {},
  ): boolean {
    if (!this.bat()) {
      return false;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    return datCanh('chung', canh, pt.x, pt.y, worldLenToPx(r * 2, curVp), age, { nhuom: 0.88, ...o });
  },
  soTranh: (): number => he.tranh?.vuaVe ?? 0,
  mauVuaVe: (kieu: KieuPhanTu): number[] => he.mauVuaVe(kieu),
  thongKe: (): ThongKeNet => he.thongKe(),
  napMatNaNuoc: (key: string, mask: Uint8Array | undefined, worldPxW: number, worldPxH: number): void =>
    he.napMatNaNuoc(key, mask, worldPxW, worldPxH),
  khongKhi(): CauHinhKhongKhi | null {
    return this.bat() ? he.khongKhiCfg() : null;
  },
  themHatTroi(
    mode: KieuHatTroi,
    count: number,
    strength: number,
    alpha: number,
    c1: string | number,
    c2: string | number,
    additive: boolean,
  ): void {
    napLopHatTroi(this.khongKhi(), mode, count, strength, alpha, c1, c2, additive);
  },
  denLua(
    kind: KieuDenLua,
    wx: number,
    wy: number,
    z: number,
    rw: number,
    rh: number,
    phase: number,
    intensity: number,
    extra: number,
    col: string | number,
    alpha: number,
  ): void {
    if (this.bat()) {
      guiDenLua(putDenLua, kind, wx, wy, z, rw, rh, phase, intensity, extra, col, alpha * curMo, curVp);
    }
  },
  doRoi(
    x: number,
    y: number,
    bob: number,
    c: string,
    pham: number,
    t: number,
    pulled: boolean,
    px: number,
    py: number,
    hasIcon: boolean,
  ): void {
    if (this.bat()) {
      veDoRoiGoi(this, x, y, bob, c, pham, t, pulled, px, py, hasIcon);
    }
  },

  /** Đốm sáng vọt lên khi nhặt đồ thành công */
  nhatDo(px: number, py: number, c: string, pham = 1): void {
    if (!this.bat()) return;
    const p = Math.max(0, Math.min(4, pham));
    this.hat({
      x: px,
      y: py - 12,
      el: c,
      loai: LoaiHat.DOM,
      soLuong: 6 + p * 3,
      tocDo: 68 + p * 14,
      co: 3.2 + p * 0.35,
      doi: 0.42,
      bayLen: 54,
      trongLuc: -20,
      alpha: 0.9,
    });
  },

  /** Vệt chém trăng khuyết sắc nét kèm 2-3 vệt kiếm khí lệch pha. tranh: phần nét kiếm khí vẽ tay phủ lên, 1 là đủ, 0 là bỏ */
  chem(
    x: number,
    y: number,
    r: number,
    rot: number,
    age: number,
    o: ThamSoChung & { cung?: number; lat?: number; day?: number } = {},
  ): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rr = worldLenToPx(r, curVp);
    const mau = chonMau(o.el, o.el2);
    if (r >= 34 && o.tranh !== 0) {
      tranhChem(pt.x, pt.y, rr, rot, age, o);
    }
    he.themPhanTu(
      KieuPhanTu.CHEM,
      pt.x,
      pt.y,
      rr,
      rr,
      rot,
      age,
      (o.alpha ?? 1) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      o.cung ?? 2.6,
      ((o.lat ?? 1) < 0 ? -1 : 1) * (o.day ?? 1),
    );
  },

  /** Vòng sóng xung kích elip trên mặt đất (tỉ lệ 0.7) */
  song(x: number, y: number, r: number, age: number, o: ThamSoChung & { det?: number; manh?: number } = {}): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rx = worldLenToPx(r, curVp);
    const ry = rx * (o.det ?? 0.7);
    const mau = chonMau(o.el, o.el2);
    he.themPhanTu(
      KieuPhanTu.SONG,
      pt.x,
      pt.y,
      rx,
      ry,
      o.rot ?? 0,
      age,
      (o.alpha ?? 1) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      o.det ?? 0.7,
      o.manh ?? 1.0,
    );
  },

  /** Cầu nổ đa hệ. mem: chỉ là quầng sáng đứng yên, không kèm tranh nổ */
  no(
    x: number,
    y: number,
    r: number,
    age: number,
    o: ThamSoChung & { manh?: number; toiNen?: number; mem?: boolean } = {},
  ): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rr = worldLenToPx(r, curVp);
    const mau = chonMau(o.el, o.el2);
    if (o.toiNen && o.toiNen > 0) {
      he.themPhanTu(KieuPhanTu.KHOI, pt.x, pt.y, rr * 1.35, rr * 1.1, 0, age, o.toiNen * curMo, 0, mau, 9, 0, 0);
    }
    const con = r < 16 || o.mem || o.tranh === 0 ? 1 : tranhChieu('no', pt.x, pt.y, rr * 2.15, age, r >= 58, o);
    he.themPhanTu(
      KieuPhanTu.NO,
      pt.x,
      pt.y,
      rr,
      rr,
      o.rot ?? 0,
      age,
      (o.alpha ?? 1) * con * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      1,
      o.manh ?? 1.15,
    );
  },

  /** Cột sáng, cột lửa, cột băng, gai mọc từ mặt đất (x, y là chân cột trên đất) */
  cot(
    x: number,
    y: number,
    rong: number,
    cao: number,
    age: number,
    o: ThamSoChung & { manh?: number; toiNen?: number } = {},
  ): void {
    if (!this.bat()) {
      return;
    }
    const wPx = worldLenToPx(rong, curVp);
    const hPx = worldLenToPx(cao, curVp);
    const base = worldToScreenPx(x, y, o.z ?? 0, curVp);
    // Chân cột nằm ở vUv.y = +0.82 trong shader -> đẩy tâm quad lên 0.82 * halfH
    const cy = base.y - hPx * 0.41;
    const mau = chonMau(o.el, o.el2);
    if (o.toiNen && o.toiNen > 0) {
      he.themPhanTu(KieuPhanTu.KHOI, base.x, base.y, wPx * 1.25, wPx * 0.85, 0, age, o.toiNen * curMo, 0, mau, 9, 0, 0);
    }
    const con = o.tranh === 0 ? 1 : tranhChieu('cot', base.x, base.y, hPx * 1.05, age, cao < rong * 1.7, o, wPx * 1.35);
    he.themPhanTu(
      KieuPhanTu.COT,
      base.x,
      cy,
      wPx * 0.62,
      hPx * 0.5,
      o.rot ?? 0,
      age,
      (o.alpha ?? 1) * con * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      cao / Math.max(1, rong),
      o.manh ?? 1.15,
    );
  },

  /** Tia sét nhiều nhánh gãy khúc từ (x0, y0) tới (x1, y1), đổi hình mỗi 40 ms */
  set(x0: number, y0: number, x1: number, y1: number, age: number, o: ThamSoChung & { day?: number } = {}): void {
    if (!this.bat()) {
      return;
    }
    const p0 = worldToScreenPx(x0, y0, o.z ?? 0, curVp);
    const p1 = worldToScreenPx(x1, y1, o.z ?? 0, curVp);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy);
    if (len < 2) {
      return;
    }
    const rot = Math.atan2(dy, dx);
    const halfW = len * 0.52;
    const halfH = Math.max(18 * curVp.dpr, Math.min(len * 0.42, worldLenToPx(24, curVp) * (o.day ?? 1)));
    const mau = chonMau(o.el ?? 'loi', o.el2);
    he.themPhanTu(
      KieuPhanTu.SET,
      (p0.x + p1.x) * 0.5,
      (p0.y + p1.y) * 0.5,
      halfW,
      halfH,
      rot,
      age,
      (o.alpha ?? 1) * curMo,
      o.seed ?? hashPos(x0 + x1, y0 + y1),
      mau,
      BienTheHe.LOI,
      len,
      o.day ?? 1,
    );
  },

  /** Đường kiếm khí hoặc tia thương dài từ (x0, y0) hướng rot, chiều dài dai, bề rộng rong */
  tia(x0: number, y0: number, dai: number, rong: number, rot: number, age: number, o: ThamSoChung & { day?: number } = {}): void {
    if (!this.bat()) {
      return;
    }
    const cx = x0 + Math.cos(rot) * dai * 0.5;
    const cy = y0 + Math.sin(rot) * dai * 0.5;
    const pt = worldToScreenPx(cx, cy, o.z ?? 0, curVp);
    const halfW = worldLenToPx(dai * 0.54, curVp);
    const halfH = worldLenToPx(rong * 0.65, curVp);
    const mau = chonMau(o.el, o.el2);
    he.themPhanTu(
      KieuPhanTu.TIA,
      pt.x,
      pt.y,
      halfW,
      halfH,
      rot,
      age,
      (o.alpha ?? 1) * curMo,
      o.seed ?? hashPos(x0, y0),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      1,
      o.day ?? 1,
    );
  },

  /** Tia nối thẳng hai điểm (x0, y0) -> (x1, y1) (dùng thay thế nét gfx.line lớp trên) */
  doanTia(x0: number, y0: number, x1: number, y1: number, rong: number, o: ThamSoChung = {}): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dai = Math.hypot(dx, dy);
    if (dai < 1) {
      return;
    }
    this.tia(x0, y0, dai, Math.max(4, rong * 2.4), Math.atan2(dy, dx), o.age ?? 0.25, o);
  },

  /** Trận pháp SDF trên mặt đất (vòng lồng nhau, bát quái, sao đa giác, chữ triện) */
  tran(x: number, y: number, r: number, age: number, o: ThamSoChung & { det?: number; kieu?: number } = {}): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rx = worldLenToPx(r, curVp);
    const ry = rx * (o.det ?? 0.7);
    const mau = chonMau(o.el, o.el2);
    he.themPhanTu(
      KieuPhanTu.TRAN,
      pt.x,
      pt.y,
      rx,
      ry,
      o.rot ?? 0,
      age,
      (o.alpha ?? 0.92) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      o.kieu ?? 1,
      o.det ?? 0.7,
    );
  },

  /** Cầu năng lượng bay (đạn) có lõi sáng, vỏ cuộn và đuôi dài theo hướng bay */
  cau(x: number, y: number, r: number, rot: number, o: ThamSoChung & { duoi?: number } = {}): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rr = worldLenToPx(r, curVp);
    const tail = o.duoi ?? 2.3;
    // Dời tâm quad lùi lại một chút để đầu cầu (x=+0.42 trong shader) nằm đúng vị trí (x, y)
    const shift = rr * tail * 0.42;
    const cx = pt.x - Math.cos(rot) * shift;
    const cy = pt.y - Math.sin(rot) * shift;
    const mau = chonMau(o.el, o.el2);
    if (r >= 4) {
      tranhDan(pt.x, pt.y, rr, rot, r > 16, tail > 2.5, o);
    }
    he.themPhanTu(
      KieuPhanTu.CAU,
      cx,
      cy,
      rr * tail,
      rr * 1.25,
      rot,
      o.age ?? 0.3,
      (o.alpha ?? 1) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      tail,
      1,
    );
  },

  /** Khói mềm, bụi (vẽ đè premultiplied alpha) */
  khoi(x: number, y: number, r: number, age: number, o: ThamSoChung = {}): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rr = worldLenToPx(r, curVp);
    const mau = chonMau(o.el ?? 'khoi', o.el2);
    he.themPhanTu(
      KieuPhanTu.KHOI,
      pt.x,
      pt.y,
      rr,
      rr * 0.82,
      o.rot ?? 0,
      age,
      (o.alpha ?? 0.55) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      o.bienThe ?? bienTheTuHe(o.el),
      1,
      1,
    );
  },

  /** Làm tối nhẹ vùng nền quanh tâm nổ lớn để chiêu nổi rực */
  toiNen(x: number, y: number, r: number, age: number, alpha = 0.34): void {
    if (!this.bat()) {
      return;
    }
    const pt = worldToScreenPx(x, y, 0, curVp);
    const rr = worldLenToPx(r, curVp);
    he.themPhanTu(KieuPhanTu.KHOI, pt.x, pt.y, rr, rr * 0.78, 0, age, alpha * curMo, 0, layMau('khoi'), 9, 0, 0);
  },

  /** Vẽ hư ảnh từ tấm hieu-ung.webp (ba cột chín hàng), tự nạp lười nếu chưa tải */
  anh(
    oAnh: OAnh,
    x: number,
    y: number,
    r: number,
    age: number,
    o: ThamSoChung & { nhuom?: number; sang?: number; det?: number; lat?: boolean; catDuoi?: number } = {},
  ): void {
    if (!this.bat()) {
      return;
    }
    if (!he.coAnh()) {
      he.napAnhLuoi();
      return;
    }
    const pt = worldToScreenPx(x, y, o.z ?? 0, curVp);
    const rx = worldLenToPx(r, curVp);
    const ry = rx * (o.det ?? 1);
    const mau = chonMau(o.el, o.el2);
    const nhuom = Math.min(0.9, Math.max(0, o.nhuom ?? 0.25));
    const p1 = nhuom + (o.catDuoi ? Math.round(Math.min(0.95, Math.max(0, o.catDuoi)) * 100) : 0);
    he.themPhanTu(
      KieuPhanTu.ANH,
      pt.x,
      pt.y,
      o.lat ? -rx : rx,
      ry,
      o.rot ?? 0,
      age,
      (o.alpha ?? 0.95) * curMo,
      o.seed ?? hashPos(x, y),
      mau,
      oAnh,
      p1,
      o.sang ?? 0.85,
    );
  },

  /** Độ sáng nền vùng đất 0..1: nền càng sáng chiêu càng đậm màu */
  datNen(v: number): void {
    he.nenSang = Math.max(0, Math.min(1, v));
  },

  /** Hạ sáng cảnh cho chiêu cuối nổi rực; gọi mỗi khung khi còn cần. Nền sáng hạ nhiều, nền tối hạ ít */
  haSang(v = 1): void {
    if (this.bat()) {
      he.xinToi(v * (0.16 + he.nenSang * 0.3) * curMo);
    }
  },

  coBinh(): boolean {
    return he.coBinh();
  },

  /** Khung điểm ảnh này có hình nét cao thay thế không */
  coHinh(f: string): boolean {
    return binhCuaKhung(f) !== undefined;
  },

  coThu(f: string): boolean {
    return thuCuaKhung(f) !== undefined;
  },

  /** Thay bóng linh thú điểm ảnh trong chiêu bằng hư ảnh nét cao */
  thuThay(f: string, x: number, y: number, r: number, alpha: number, lat: boolean): boolean {
    const o = thuCuaKhung(f);
    if (o === undefined || !this.bat() || !he.coAnh()) {
      return false;
    }
    this.anh(o, x, y, r, 0.34, { alpha, lat, nhuom: 0.08, sang: 0.7, seed: 0.4 });
    return true;
  },

  /** Vẽ một hình trong tấm binh khí; px, py, dai theo điểm ảnh của cảnh (chưa nhân zoom) */
  hinh(
    ten: string,
    px: number,
    py: number,
    dai: number,
    rot: number,
    o: { el?: string; alpha?: number; lat?: boolean; nhuom?: number; quang?: number } = {},
  ): boolean {
    const b = oBinh(ten);
    if (!b || !this.bat() || !he.coBinh()) {
      return false;
    }
    const k = (dai * curVp.zoom) / Math.max(b.w, b.h);
    const m = layMau(o.el);
    mauHinh.loi = b.goc;
    mauHinh.sang = m.sang;
    mauHinh.dam = m.dam;
    he.themPhanTu(
      KieuPhanTu.HINH,
      (px - curVp.camX) * curVp.zoom,
      (py - curVp.camY) * curVp.zoom,
      (b.w * 0.5 + BINH_LE) * k,
      (b.h * 0.5 + BINH_LE) * k,
      rot,
      hashPos(px, 1),
      (o.alpha ?? 1) * curMo,
      b.cao,
      mauHinh,
      o.lat ? 1 : 0,
      o.nhuom ?? 0,
      o.quang ?? 1,
    );
    return true;
  },

  /** Thay khung binh khí điểm ảnh bằng hình nét cao. Trả về false nếu khung không có hình thay hoặc tấm chưa nạp xong */
  binhThay(
    f: string,
    px: number,
    py: number,
    rong: number,
    rot: number,
    el: string | undefined,
    alpha: number,
    lat: boolean,
  ): boolean {
    const b = binhCuaKhung(f);
    if (!b || !this.bat() || !he.coBinh()) {
      return false;
    }
    return this.hinh(tenBinh(b.loai, el), px, py, rong * b.co, rot + (b.lech ?? 0), { el: el ?? 'trang', alpha, lat });
  },

  /** Bắn hạt nét cao (tối đa 3000 hạt) */
  hat(o: ThamSoHat): void {
    if (!this.bat()) {
      return;
    }
    const loai = o.loai ?? (o.el && o.el in HAT_CUA_HE ? HAT_CUA_HE[o.el as ElementId] : LoaiHat.DOM);
    he.hat.sinh({ ...o, loai }, curMo);
  },

  /** Vẽ một mục theo bảng ánh xạ VFX_MAP (dùng trong combat/vfx.ts) */
  veVfx(
    name: string,
    x: number,
    y: number,
    rad: number,
    age: number,
    o: ThamSoChung & { sx?: number; sy?: number; fx?: boolean; fy?: boolean; seed?: number } = {},
  ): boolean {
    if (!this.bat()) {
      return false;
    }
    const m = VFX_MAP[name];
    if (!m) {
      return false;
    }
    const r = Math.max(8, rad * (m.co ?? 1));
    const bt = m.bienThe ?? bienTheTuHe(o.el);
    const baseOpts: ThamSoChung = { el: o.el, el2: o.el2, alpha: o.alpha, rot: o.rot, z: o.z, seed: o.seed, bienThe: bt };
    if (m.kieu === KieuPhanTu.CHEM) {
      this.chem(x, y, r, o.rot ?? 0, age, { ...baseOpts, cung: m.p1, lat: o.fy ? -1 : 1, day: m.p2 });
    } else if (m.kieu === KieuPhanTu.SONG) {
      this.song(x, y, r, age, { ...baseOpts, det: m.p1 ?? 0.7, manh: m.p2 ?? 1 });
    } else if (m.kieu === KieuPhanTu.NO) {
      const dom = name === 'trung' || name === 'bao_kich';
      this.no(x, y, dom ? Math.min(16, r) : r, age, {
        ...baseOpts,
        manh: m.p2 ?? 1.15,
        toiNen: m.toiNen,
        tranh: dom ? 0 : undefined,
      });
      if (m.song && !dom && age < 0.75) {
        this.song(x, y + r * 0.2, r * m.song, age / 0.75, { ...baseOpts, alpha: (o.alpha ?? 1) * 0.7 });
      }
    } else if (m.kieu === KieuPhanTu.COT) {
      const cao = r * (m.p1 ?? 2.4);
      this.cot(x, y, r * 1.15, cao, age, { ...baseOpts, manh: m.p2 ?? 1.15, toiNen: m.toiNen });
      if (m.song && age < 0.7) {
        this.song(x, y, r * m.song * 1.25, age / 0.7, { ...baseOpts, alpha: (o.alpha ?? 1) * 0.75 });
      }
    } else if (m.kieu === KieuPhanTu.TIA) {
      const dai = r * 2.2 * (o.sx ?? 1);
      const rong = Math.max(10, r * 0.65 * (o.sy ?? 1));
      this.tia(x, y, dai, rong, o.rot ?? 0, age, { ...baseOpts, day: m.p2 ?? 1 });
    } else if (m.kieu === KieuPhanTu.TRAN) {
      this.tran(x, y, r, age, { ...baseOpts, kieu: m.p1 ?? 1, det: m.p2 ?? 0.7 });
    } else if (m.kieu === KieuPhanTu.KHOI) {
      this.khoi(x, y, r, age, { ...baseOpts, alpha: (o.alpha ?? 0.55) * 0.85 });
    } else {
      this.no(x, y, r, age, baseOpts);
    }
    return true;
  },
};
