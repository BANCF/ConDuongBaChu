// Tổ đội (O07B, docs/58): ai đang trong tổ, ai đứng cùng khu, chia phần khi cùng hạ một con. Truyền tin ở net/noi-to.ts, giữ và nhường yêu thú ở cung-san.ts.
// Đi một mình thì mọi hàm ở đây trả về "không có ai", phần còn lại của game chạy y như trước.
import { LORDS } from '../data/chua-vung';
import { TO_CHIA, TO_TRUM, TO_XA } from '../data/to-doi';
import type { Foe, Point } from '../types';
import { CO, timDongDao, type DongDao } from './dong-dao';
import { emit } from './events';
import { clamp, dist } from './math';
import { game } from './state';
import { world } from './world';

export interface NguoiTo {
  /** mã giữ suốt lần mở game; khác mã phiên, mã phiên đổi mỗi lần sang khu */
  id: string;
  ten: string;
  realm: number;
  stage: number;
  /** đường chính là luyện thể: tên cảnh giới gọi khác */
  the: boolean;
  khu: string;
  phien: string;
  x: number;
  y: number;
  /** phần sinh lực còn lại, 0 tới 1 */
  hp: number;
  guc: boolean;
  /** vào tổ lúc nào theo đồng hồ thật: đông quá thì người vào sau tự rời */
  lau: number;
  /** nghe tin lần cuối, giờ của lớp mạng */
  nghe: number;
}

let ma = '';
const ds = new Map<string, NguoiTo>();

/** Mã tổ đang ở, '' là không có tổ */
export const maTo = (): string => ma;
/** Đồng đội, người vào trước đứng trước. Không kể mình. */
export const nguoiTo = (): NguoiTo[] => [...ds.values()].sort((a, b) => a.lau - b.lau || (a.id < b.id ? -1 : 1));
export const timNguoiTo = (id: string): NguoiTo | undefined => ds.get(id);
export const laDongDoi = (phien: string): boolean => [...ds.values()].some((n) => n.phien === phien);

/** Vào tổ có mã này; '' là rời tổ */
export function datTo(m: string): void {
  ma = m;
  ds.clear();
  emit('to');
}

/** Có tin của một đồng đội: thêm người mới hoặc cập nhật */
export function gapNguoiTo(n: NguoiTo): void {
  const cu = ds.get(n.id);
  ds.set(n.id, n);
  if (!cu || cu.phien !== n.phien || cu.ten !== n.ten) {
    emit('to');
  }
}
export function quenNguoiTo(id: string): void {
  if (ds.delete(id)) {
    emit('to');
  }
}

/** Đồng đội đứng cùng khu mà máy mình đã dựng được hình */
export function doiCungKhu(): DongDao[] {
  const out: DongDao[] = [];
  if (ds.size && world.zone) {
    for (const n of ds.values()) {
      const o = n.khu === world.zone.id ? timDongDao(n.phien) : undefined;
      if (o && !o.roi && o.moc.length) {
        out.push(o);
      }
    }
  }
  return out;
}

/** Chỗ đứng mới nhất theo tin, không trễ như hình đang vẽ */
export const choMoi = (o: DongDao): Point => o.moc[o.moc.length - 1] ?? o.van.game.p;
/** Đang gục chờ cứu */
export const dangGuc = (o: DongDao): boolean => !!((o.moc[o.moc.length - 1]?.co ?? 0) & CO.guc);

/** Mã phiên của những đồng đội đứng đủ gần để có phần khi con thú gục */
export const aiDuocChia = (e: Point): string[] =>
  doiCungKhu()
    .filter((o) => dist(choMoi(o), e) <= TO_XA)
    .map((o) => o.id);

/** Mỗi người được mấy phần khi `n` người cùng hạ */
export const phanChia = (n: number): number => TO_CHIA[clamp(n, 1, TO_CHIA.length) - 1];

/** Linh thú, chúa vùng dai hơn khi đông người cùng đánh: sát thương chia cho số này */
export function heTrum(e: Foe): number {
  if (!ds.size || game.khung || !(e.k == 'boss' || (e.loai && LORDS[e.loai])) || !e.ma) {
    return 1;
  }
  return 1 + TO_TRUM * aiDuocChia(e).length;
}
