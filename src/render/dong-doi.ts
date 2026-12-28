// Phần nhìn của đồng đội trong ván (O07B, docs/58): vòng cứu quanh người gục, thanh sinh lực dưới tên, mũi tên chỉ người đang ở ngoài màn.
import { dangCuu } from '../core/cuu';
import type { DongDao } from '../core/dong-dao';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { dangGuc, doiCungKhu, nguoiTo, type NguoiTo } from '../core/to-doi';
import { TO_CUU, TO_MAU } from '../data/to-doi';
import { cam, dpr, gfx, toPxX, toPxY, viewH, viewW, zoom } from './view';

/** Màu của người đang nằm chờ cứu */
export const MAU_GUC = '#ff9a7a';
/** Mặt đất nhìn nghiêng: vòng tròn dưới đất dẹt chừng này */
const DET = 0.68;
const DOT = 40;

/** Vòng dưới đất quanh người nằm chờ: nét mờ là chỗ phải đứng vào, nét sáng chạy dần là đã cứu được bao nhiêu */
function vongCuu(x: number, y: number, k: number): void {
  const r = TO_CUU.xa;
  const nhip = 0.5 + 0.5 * Math.sin(game.t * 5);
  gfx.ell(0, TO_MAU, x, y + 2, r, r * DET, 0.07 + 0.05 * nhip);
  gfx.ring(0, TO_MAU, x, y + 2, r, r * DET, 2, 0.35 + 0.3 * nhip);
  const n = Math.round(DOT * clamp(k, 0, 1));
  const cho = (i: number) => {
    const g = (i / DOT) * Math.PI * 2 - Math.PI / 2;
    return [x + Math.cos(g) * r, y + 2 + Math.sin(g) * r * DET] as const;
  };
  for (let i = 0; i < n; i++) {
    gfx.line(0, '#eafff0', ...cho(i), ...cho(i + 1), 4, 0.95);
  }
}

export function drawVongCuu(): void {
  if (game.guc) {
    vongCuu(game.p.x, game.p.y, game.guc.k);
  }
  const c = dangCuu();
  for (const o of doiCungKhu()) {
    if (o.gan && dangGuc(o)) {
      vongCuu(o.van.game.p.x, o.van.game.p.y, c?.[0] === o.id ? c[1] : 0);
    }
  }
}

/** Đồng đội theo mã phiên, để tra khi vẽ tên */
export function doiTheoPhien(): Map<string, NguoiTo> {
  return new Map(nguoiTo().map((n) => [n.phien, n]));
}

/** Thanh sinh lực mỏng dưới tên đồng đội. x, y theo điểm ảnh thật của màn hình, y là mép trên. */
export function thanhMau(g: CanvasRenderingContext2D, x: number, y: number, k: number, a: number): void {
  const w = Math.round(38 * dpr);
  const h = Math.round(4 * dpr);
  const v = Math.max(1, Math.round(dpr));
  const l = Math.round(x - w / 2);
  const t = Math.round(y);
  g.globalAlpha = a;
  g.fillStyle = '#140f1e';
  g.fillRect(l - v, t - v, w + v * 2, h + v * 2);
  g.fillStyle = k < 0.3 ? '#ff6a4a' : TO_MAU;
  g.fillRect(l, t, Math.round(w * clamp(k, 0, 1)), h);
}

/** Vòng quanh nhân vật mà mũi tên chạy trên đó, tính theo điểm ảnh của trang: đủ xa người, chưa tới các thanh ở mép màn */
const banKinh = () => clamp(0.3 * Math.min(innerWidth, innerHeight), 96, 200);

const ngoaiMan = (x: number, y: number) => x < cam.sx - 6 || x > cam.sx + viewW + 6 || y < cam.sy - 4 || y > cam.sy + viewH + 26;

/** Đồng đội cùng khu mà ở ngoài màn hình: mũi tên lục quanh mình chỉ về phía họ, đang gục thì đổi màu và nhấp nháy */
export function drawMuiTen(g: CanvasRenderingContext2D): void {
  const x0 = (toPxX(game.p.x) - cam.sx) * zoom;
  const y0 = (toPxY(game.p.y - 12) - cam.sy) * zoom;
  for (const o of doiCungKhu() as DongDao[]) {
    const q = o.van.game.p;
    if (!ngoaiMan(toPxX(q.x), toPxY(q.y))) {
      continue;
    }
    const guc = dangGuc(o);
    const huong = Math.atan2(q.y - game.p.y, q.x - game.p.x);
    const r = banKinh() * dpr;
    g.save();
    g.translate(x0 + Math.cos(huong) * r, y0 + Math.sin(huong) * r);
    g.rotate(huong);
    g.scale(dpr, dpr);
    g.globalAlpha = guc ? 0.65 + 0.35 * Math.sin(game.t * 9) : 0.92;
    g.beginPath();
    g.moveTo(13, 0);
    g.lineTo(-8, 9);
    g.lineTo(-3, 0);
    g.lineTo(-8, -9);
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = 4;
    g.strokeStyle = '#140f1e';
    g.stroke();
    g.fillStyle = guc ? MAU_GUC : TO_MAU;
    g.fill();
    g.restore();
  }
}
