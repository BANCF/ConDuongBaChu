// Luật linh lực (T85, docs/94): đủ tu vi hay phải cưỡng vận, một chiêu hay một thần thông tốn bao nhiêu, phản phệ.
import { ARTS } from '../data/cong-phap';
import {
  CUONG_VAN,
  KHI_DU,
  NAP_KHI,
  NAP_SAN,
  PHAN_PHE,
  TON_DO_VUOT,
  TON_NOI_TAI,
  TON_THAN_THONG,
  TON_THUA,
  TU_VI_CAN,
} from '../data/linh-luc';
import { REALM_NAMES, STAGE_NAMES } from '../data/realms';
import { SKILLS } from '../data/skills';
import { floatText } from './effects';
import { clamp } from './math';
import { capForRealm, capOf } from './pham-cap';
import { kyIndex, linhLucMax, prog } from './progress';
import { game, napLinh } from './state';

const can = (g: number) => TU_VI_CAN[clamp(Math.floor(g), 0, TU_VI_CAN.length - 1)];

/** Còn thiếu mấy kỳ mới đủ tu vi cho bậc g, 0 là đủ */
export const thieuKy = (g: number): number => Math.max(0, kyIndex(...can(g)) - kyIndex(prog.realm, prog.stage));

/** "Kim Đan Hậu kỳ" */
export const tuViCan = (g: number): string => `${REALM_NAMES.linh[can(g)[0] - 1]} ${STAGE_NAMES[can(g)[1] - 1]}`;

/** Phần sức ra được khi thiếu tu vi */
export const cuongSuc = (g: number): number => Math.max(CUONG_VAN.sucDay, CUONG_VAN.suc ** thieuKy(g));

/** Vận một quyển bậc g ở ô chủ tu thì mọi thứ tốn thêm mấy phần */
export const tonCuong = (g: number): number => Math.min(CUONG_VAN.tonMax, thieuKy(g) * CUONG_VAN.ton);

/** Phần linh lực phải tốn thêm vì đang cưỡng vận công pháp và cầm đồ vượt cảnh giới, 0 là không */
export function ganh(): number {
  const a = prog.arts;
  let them = 0;
  for (const [id, phan] of [[a.chu, 1] as const, [a.phu[0], CUONG_VAN.phu] as const, [a.phu[1], CUONG_VAN.phu] as const]) {
    if (id && ARTS[id]) {
      them += thieuKy(ARTS[id].g) * CUONG_VAN.ton * phan;
    }
  }
  const cap = capForRealm(prog.realm);
  for (const i of [prog.gear.eq.wp, prog.gear.eq.phapBao]) {
    them += i ? Math.max(0, capOf(i.g) - cap) * TON_DO_VUOT : 0;
  }
  return Math.min(CUONG_VAN.tonMax, them);
}

/** Đang cưỡng vận công pháp nặng nhất thiếu mấy kỳ */
export const kyCuong = (): number =>
  Math.max(0, ...[prog.arts.chu, ...prog.arts.phu].map((id) => (id && ARTS[id] ? thieuKy(ARTS[id].g) : 0)));

/** Hồi linh lực chậm đi khi cưỡng vận */
export function cuongHoi(): number {
  const chu = prog.arts.chu ? ARTS[prog.arts.chu] : null;
  return chu ? Math.max(CUONG_VAN.hoiDay, 1 - CUONG_VAN.hoi * thieuKy(chu.g)) : 1;
}

/** Khí hải làm mốc cho bậc g: của người vừa đủ tu vi, hoặc của mình nếu đã vượt qua */
const moc = (g: number | undefined): number => {
  const minh = game?.p.mpMax ?? linhLucMax(prog.realm, prog.stage);
  return g === undefined ? minh : Math.max(minh, linhLucMax(...can(g)));
};
const theGioi = () => game?.mode == 'world';

/** Phần khí hải một chiêu rút đi ở người vừa đủ tu vi */
export const phanChieu = (k: string): number => {
  const g = SKILLS[k].g;
  return SKILLS[k].mp / (g === undefined ? 100 : linhLucMax(...can(g)));
};

/** Linh lực thật phải trả cho chiêu k, chưa tính cảnh giới vũ kỹ. Ngoài thế giới (sân tập, đánh đợt) giữ số gốc */
export const tonChieu = (k: string): number => (theGioi() ? phanChieu(k) * moc(SKILLS[k].g) * (1 + ganh()) : SKILLS[k].mp);

/** Vũ kỹ từ sách khi thiếu tu vi thì chưa ra hết sức */
export const sucChieu = (k: string | null): number => {
  const g = k ? SKILLS[k]?.g : undefined;
  return g !== undefined && theGioi() ? cuongSuc(g) : 1;
};

/** Trả linh lực cho một thần thông hay nội tại tự vận. Không đủ khí thì không trả gì và báo false */
function traTuVan(ton: number, chua = KHI_DU): boolean {
  const p = game.p;
  const phaiTra = Math.min(ton * (1 + ganh()), p.mpMax * 0.9);
  if (p.mp < Math.max(phaiTra, p.mpMax * chua)) {
    return false;
  }
  p.mp -= phaiTra;
  return true;
}
const thua = (cd: number) => clamp(cd / TON_THUA.giay, TON_THUA.day, 1);

/** Linh lực một lần thần thông của công pháp bậc g, hồi cd giây */
export const tonThan = (g: number, cd: number, phu = false): number =>
  moc(g) * TON_THAN_THONG[capOf(g)] * thua(cd) * (phu ? CUONG_VAN.phu : 1);
export const traThan = (g: number, cd: number, phu: boolean): boolean => traTuVan(tonThan(g, cd, phu));

/** Khí hải còn đủ dày để thần thông tự vận không */
export const duKhi = (): boolean => game.p.mp >= game.p.mpMax * KHI_DU;

/** Nội tại của món bậc g mỗi lần chạy, hồi cd giây. Tốn ít nên chỉ cần đủ trả, không nhường khí cho chiêu: không thì người ra chiêu dày mất hẳn nội tại */
export const traNoiTai = (g: number, cd: number): boolean => {
  const phan = TON_NOI_TAI[capOf(g)];
  return !phan || traTuVan(game.p.mpMax * phan * thua(cd), 0);
};

/** Đánh trúng, hạ quái thì nạp lại một phần khí hải */
export const napKhi = (loai: keyof typeof NAP_KHI, he = 1): void =>
  napLinh(game.p.mpMax * (theGioi() ? NAP_KHI : NAP_SAN)[loai] * he);

let phe: { of: unknown; t: number } = { of: null, t: 0 };
/** Gọi sau mỗi lần tốn linh lực: cưỡng vận tới cạn khí thì phản phệ. Không giết người, chỉ để lại một chút sinh lực */
export function xetPhanPhe(): void {
  const p = game.p;
  if (!theGioi() || p.mp > p.mpMax * PHAN_PHE.nguong || !kyCuong()) {
    return;
  }
  if (phe.of !== game) {
    phe = { of: game, t: -99 };
  }
  if (game.t - phe.t < PHAN_PHE.nghi) {
    return;
  }
  phe.t = game.t;
  p.hp = Math.max(1, p.hp - p.max * PHAN_PHE.mau);
  p.flash = 0.12;
  floatText(p.x, p.y - 46, 'công pháp phản phệ', '#ff8a6a', 1.1);
}
