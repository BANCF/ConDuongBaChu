// Bóng đổ theo nắng (T75, docs/82): mọi vật đứng trên đất in một bóng đen đúng dáng của nó, ngả về một phía theo giờ trong ngày.
// Phaser không cho kéo xiên từng hình, nên đặt cả lớp bóng vào một khung có phép biến đổi chung; mỗi bóng chỉ thêm góc và cỡ của mình.
import type { SpriteOptions } from '../types';

/** Sâu hơn bóng mềm dưới chân (20), nông hơn vệt trên đất (10) */
const DEPTH = 18;
/** Vật thấp hơn chừng này điểm nền thì bóng không đáng vẽ */
const THAP = 13;
const TINT_FILL = 1;

let khung: any = null;
let scene: any = null;
const be: any[] = [];
let so = 0;
let dam = 0;
// phép biến đổi: điểm cao h so với chân thì bóng rơi ở (h * ngang, -h * doc)
let ngang = 0;
let doc = 0;
let gocCon = 0;
let gocKhung = 0;
let s1 = 1;
let s2 = 1;

/** Tách ma trận [1, -ngang; 0, doc] thành xoay, co giãn, xoay để khung cha và hình con chia nhau */
function tach(): void {
  const a = 1;
  const b = 0;
  const c = -ngang;
  const d = doc;
  const e = (a + d) / 2;
  const f = (a - d) / 2;
  const g = (b + c) / 2;
  const h = (b - c) / 2;
  const q = Math.hypot(e, h);
  const r = Math.hypot(f, g);
  s1 = q + r;
  s2 = q - r;
  const a1 = Math.atan2(g, f);
  const a2 = Math.atan2(h, e);
  gocCon = (a2 - a1) / 2;
  gocKhung = (a2 + a1) / 2;
}

/**
 * Đầu mỗi khung hình. gio: giờ trong ngày 0..24; dem: 0 ngày, 1 đêm; may: trời che 0..1; toi: khu trong hang.
 * Sáng sớm và chiều muộn bóng dài, trưa bóng ngắn; đêm còn bóng trăng nhạt.
 */
export function moBong(sc: any, gio: number, dem: number, may: number, toi: boolean): void {
  so = 0;
  dam = toi ? 0 : (0.4 - 0.22 * dem) * (1 - 0.62 * may);
  if (dam < 0.03) {
    dam = 0;
    khung?.setVisible(false);
    return;
  }
  if (!khung) {
    scene = sc;
    khung = sc.add.container(0, 0).setDepth(DEPTH);
  }
  const xa = Math.min(1, Math.abs(gio - 12) / 6.5);
  const n = dem > 0.6 ? 0.5 : 0.46 + 0.46 * xa * xa;
  const c = dem > 0.6 ? 0.34 : 0.3 + 0.1 * xa;
  if (Math.abs(n - ngang) > 0.002 || Math.abs(c - doc) > 0.002) {
    ngang = n;
    doc = c;
    tach();
    khung.setRotation(gocKhung).setScale(s1, s2);
  }
  khung.setVisible(true);
}

/** Thêm bóng cho hình s vừa vẽ, chân đặt ở (X, Y) điểm nền, nhấc khỏi đất z */
export function doBong(s: any, X: number, Y: number, o: SpriteOptions): void {
  if (!dam || !khung || !s.frame || Math.abs(s.scaleY) * s.frame.height < THAP) {
    return;
  }
  let b = be[so];
  if (!b) {
    b = scene.make.image({ key: 'a', frame: 'px', add: false });
    b.setTint(0x0b1024).setTintMode(TINT_FILL);
    be.push(b);
    khung.add(b);
  }
  so++;
  if (b.fr !== s.fr || b.tk !== s.tk) {
    b.setTexture(s.texture, s.frame.name);
    b.fr = s.fr;
    b.tk = s.tk;
  }
  const z = o.z || 0;
  const x = X + z * ngang;
  const y = Y - z * doc;
  // vị trí trong khung cha: nghịch đảo của [1, -ngang; 0, doc] rồi xoay về hệ của con
  const v = y / doc;
  const u = x + ngang * v;
  const cs = Math.cos(gocCon);
  const sn = Math.sin(gocCon);
  b.setPosition(u * cs - v * sn, u * sn + v * cs);
  b.setRotation(gocCon + s.rotation);
  b.setScale(s.scaleX, s.scaleY);
  b.setAlpha(dam * s.alpha);
  if (!b.visible) {
    b.setVisible(true);
  }
}

/** Cuối khung hình: giấu bóng thừa của khung trước */
export function dongBong(): void {
  for (let i = so; i < be.length; i++) {
    if (!be[i].visible) {
      break;
    }
    be[i].setVisible(false);
  }
}

/** Đếm cho bài kiểm */
export const demBong = (): number => so;
