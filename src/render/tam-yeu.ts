// Tấm hình yêu thân (T51, docs/57): mỗi con một tấm 14 cột 3 hàng, chỉ tải khi có người cần. Chưa có thì nơi gọi dùng khung chân dung trong atlas.
import { taiHinh } from '../assets';
import { YEU_TAM } from '../data/yeu-tam';
import { scene } from './view';

const COT = 14;
const HANG = 3;
/** Tải hỏng thì đợi bấy nhiêu mili giây rồi mới thử lại */
const NGHI = 15000;
/** Tấm đang tải hoặc vừa hỏng: trước giờ này thì chưa gọi tải nữa */
const hen: Record<string, number> = {};

function gan(ten: string, img: HTMLImageElement): void {
  const T = scene.textures;
  const key = 'Y' + ten;
  if (T.exists(key)) {
    return;
  }
  const [w, h, ax, ay] = YEU_TAM[ten];
  const t = T.addImage(key, img);
  for (let r = 0; r < HANG; r++) {
    for (let i = 0; i < COT; i++) {
      const f = t.add(`Y/${ten}/${r}/${i}`, 0, i * w, r * h, w, h);
      f.customPivot = true;
      f.pivotX = ax / w;
      f.pivotY = ay / h;
    }
  }
}

/** Tấm `ten` đã sẵn sàng để vẽ chưa; chưa thì bắt đầu tải */
export function tamYeu(ten: string): boolean {
  const T = scene?.textures;
  if (!T || !YEU_TAM[ten]) {
    return false;
  }
  if (T.exists('Y' + ten)) {
    return true;
  }
  if ((hen[ten] ?? 0) <= performance.now()) {
    hen[ten] = Infinity;
    taiHinh(`hinh/yeu/${ten}.webp`)
      .then((img) => gan(ten, img))
      .catch(() => (hen[ten] = performance.now() + NGHI));
  }
  return false;
}
