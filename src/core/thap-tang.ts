// Dựng từng tầng Vấn Tâm Tháp từ số tuần (T43, docs/48): cùng tuần thì ai leo cũng gặp như nhau. Không đụng tới ván đang chơi.
import { LORDS } from '../data/chua-vung';
import { FOES } from '../data/foes';
import { QUAI } from '../data/quai';
import { AI, BAY_BONG, THAP_ANH, THAP_DINH, THAP_LUC as L, THAP_MOC, THAP_TINH, type AiId } from '../data/van-tam-thap';

export interface Tang {
  so: number;
  ai: AiId;
  /** từng đợt, mỗi đợt là mã các loài */
  dot: string[][];
  /** chúa vùng hoặc Tâm Ảnh; có thì không có đợt nào khác */
  chua?: string;
}

export const TAM_ANH = 'tam_anh';
export const laMoc = (t: number): boolean => t > 0 && t % THAP_MOC == 0;

/** Số giả ngẫu nhiên từ mấy con số, 0 tới 1 */
function gieo(...a: number[]): () => number {
  let h = 2166136261;
  for (const v of a) {
    h = Math.imul(h ^ v, 16777619);
    h ^= h >>> 15;
  }
  let s = ((h >>> 0) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function xao<T>(list: readonly T[], r: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const AI_LA = (Object.keys(AI) as AiId[]).filter((k) => k != 'tinh');
const CHUA = Object.keys(LORDS).filter((k) => k != TAM_ANH);

/** Mỗi chặng năm tầng có bốn ải khác nhau, không lặp trong chặng */
export function aiOf(tuan: number, t: number): AiId {
  if (t <= THAP_TINH || laMoc(t)) {
    return 'tinh';
  }
  const chang = Math.floor((t - 1) / THAP_MOC);
  return xao(AI_LA, gieo(tuan, chang, 77))[(t - 1) % THAP_MOC];
}

/** Ai giữ mốc: tầng 10, 20, 30 là Tâm Ảnh, các mốc khác là chúa vùng, hết một lượt mười hai con mới lặp */
export function chuaOf(tuan: number, t: number): string | undefined {
  if (!laMoc(t)) {
    return undefined;
  }
  if (t % THAP_ANH == 0) {
    return TAM_ANH;
  }
  const i = Math.floor(t / THAP_ANH);
  return xao(CHUA, gieo(tuan, 5, Math.floor(i / CHUA.length)))[i % CHUA.length];
}

/** Sinh lực gốc một loài, tính bằng số bóng thường */
export const nangOf = (loai: string): number => (FOES[QUAI[loai].base].hp * QUAI[loai].hpMul) / FOES.da.hp;

export function tangOf(tuan: number, t: number): Tang {
  const ai = aiOf(tuan, t);
  const chua = chuaOf(tuan, t);
  if (chua) {
    return { so: t, ai, dot: [], chua };
  }
  const r = gieo(tuan, t, 13);
  const bay = BAY_BONG[Math.floor(r() * BAY_BONG.length)];
  const truoc = xao(bay.truoc, r);
  const sau = xao(bay.sau, r)[0];
  const kieu = AI[ai].bay;
  const lon = kieu == 'lon' ? [bay.lon] : [];
  // bầy đông thì mỗi con nhẹ nửa cân nên cùng ngân sách ra gấp đôi
  const can = kieu == 'dong' ? 0.45 : 1;
  const ngan = (L.dot + L.dotTang * Math.min(t, THAP_DINH)) * (kieu == 'dong' ? 1.15 : kieu == 'lon' ? 0.35 : 1);
  const toi = kieu == 'dong' ? L.dongToiDa : L.toiDa;
  const dot = [0, 1].map((k) => {
    const ra: string[] = [...lon];
    let con = ngan * (k ? 1.1 : 0.9);
    // hai loài đi trước xen một loài đứng sau
    for (let i = 0; con > 0.35 && ra.length < toi; i++) {
      const loai = i % 3 == 2 ? sau : truoc[(i + k) % 2];
      ra.push(loai);
      con -= Math.max(0.45, nangOf(loai)) * can;
    }
    return ra;
  });
  return { so: t, ai, dot };
}

/** Bóng ở tầng t dày và đánh đau gấp mấy tầng 1 */
export const mauOf = (t: number): number => (1 + L.mau * (t - 1)) * L.vuot ** Math.max(0, t - THAP_DINH);
export const danhOf = (t: number): number => (1 + L.danh * (t - 1)) * L.vuot ** Math.max(0, t - THAP_DINH);
