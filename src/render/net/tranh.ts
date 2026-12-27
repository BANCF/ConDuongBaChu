// Lớp tranh động vẽ tay cho chiêu thức (T89, docs/107): mỗi linh căn một tấm, nạp lười, vẽ theo lô riêng từng tấm.
// VFX: KanaWorks_AI (@KanaWorks_AI), giấy phép ở docs/06.
import { assetUrl } from '../../assets';
import { TRANH_DONG, type CanhDong } from '../../data/tranh-dong';
import { linkProgram, type CapMa } from './dich-som';
import { INST_FLOATS } from './loai';
import type { Rgb3 } from './mau';
import { VS_INSTANCED } from './shader-chung';
import { FS_TRANH } from './shader-tranh';
import type { KhungNhin } from './toa-do';

/** Số cảnh tối đa mỗi tấm trong một khung hình */
export const MAX_TRANH = 96;
export const MA_TRANH: CapMa = [VS_INSTANCED, FS_TRANH];

/** Tấm của từng biến thể hệ, theo đúng thứ tự BienTheHe; trống là màu tự do */
const TAM_BIEN_THE = ['', 'hoa', 'thuy', 'bang', 'phong', 'tho', 'loi', 'kim', 'moc'];

export type ViecTranh = 'no' | 'cot' | 'dan';
/** Cảnh dùng chung, nhuộm được màu bất kỳ: hào quang quanh chân, tụ khí, khiên, vệt chém, hố tối */
export type CanhChung = 'hao' | 'tu' | 'khien' | 'chem' | 'toi';

export interface ChonTranh {
  tam: string;
  canh: string;
  /** lượng nhuộm sang màu của chiêu */
  nhuom: number;
}

/** Đạn của từng hệ; hệ không có tranh đạn riêng thì mượn dáng gần nhất rồi nhuộm */
const DAN: Record<string, readonly [string, string]> = {
  hoa: ['hoa', 'dan'],
  thuy: ['moc', 'dan'],
  bang: ['bang', 'dan'],
  phong: ['bang', 'dan'],
  tho: ['hoa', 'dan'],
  loi: ['bang', 'dan'],
  kim: ['hoa', 'dan'],
  moc: ['moc', 'dan'],
};
/** Đạn đuôi dài: hình có đầu có đuôi, bay theo hướng */
const DAN_DAI: Record<string, readonly [string, string]> = { hoa: ['hoa', 'sao'], tho: ['hoa', 'sao'], bang: ['bang', 'ten'] };
/** Màu tự do không thuộc hệ nào: chớp sáng trung tính, nhuộm lại */
const TU_DO: Record<ViecTranh, readonly [string, string]> = { no: ['kim', 'no'], cot: ['kim', 'cot'], dan: ['hoa', 'dan'] };

/**
 * Chọn cảnh cho một nhịp của chiêu. el là linh căn, tông phụ hoặc mã màu; bienThe là hình hệ được chỉ định riêng.
 * lon: nổ lớn, cột thấp mà rộng, hoặc đạn đuôi dài.
 */
export function chonTranh(viec: ViecTranh, el: string | undefined, bienThe: number, lon: boolean): ChonTranh {
  const he = TAM_BIEN_THE[bienThe] || (el && el in DAN ? el : '');
  if (!he) {
    const [tam, canh] = viec === 'no' && (el === 'tim' || el === 'huyet') ? ['chung', 'toi'] : TU_DO[viec];
    return { tam, canh, nhuom: el === 'tim' ? 0 : 0.9 };
  }
  // tranh hệ kim gốc vàng nhạt gần trắng: nhuộm thêm cho ra vàng kim loại
  const nhuom = el === he || !el ? (he === 'kim' ? 0.55 : 0) : 0.85;
  if (viec === 'dan') {
    const [tam, canh] = (lon && DAN_DAI[he]) || DAN[he];
    return { tam, canh, nhuom: tam === he ? nhuom : 0.9 };
  }
  const canh = TRANH_DONG[he].canh;
  if (viec === 'no') {
    return { tam: he, canh: lon && canh.lon && !canh.lon[7] ? 'lon' : 'no', nhuom };
  }
  return { tam: he, canh: canh.gai && (lon || !canh.cot) ? 'gai' : 'cot', nhuom };
}

/** Những tấm một linh căn sẽ dùng tới, để nạp trước */
export const tamCuaHe = (el: string): string[] => (DAN[el] ? [el, DAN[el][0]] : []);

interface Tam {
  tex: WebGLTexture | null;
  dem: Float32Array | null;
  so: number;
}

export class LopTranh {
  private prog: WebGLProgram | null = null;
  private uScreen: WebGLUniformLocation | null = null;
  private uSheet: WebGLUniformLocation | null = null;
  private uPass: WebGLUniformLocation | null = null;
  private tam = new Map<string, Tam>();
  private cho: string[] = [];
  private dangNap = false;
  /** số cảnh của khung vừa vẽ, cho bài kiểm */
  vuaVe = 0;
  dangCo = 0;

  constructor(private gl: WebGL2RenderingContext) {
    this.prog = linkProgram(gl, VS_INSTANCED, FS_TRANH);
    this.uScreen = gl.getUniformLocation(this.prog, 'uScreen');
    this.uSheet = gl.getUniformLocation(this.prog, 'uSheet');
    this.uPass = gl.getUniformLocation(this.prog, 'uPass');
  }

  /** Xin nạp một tấm; các tấm nạp lần lượt để không dồn việc chép ảnh vào một khung hình */
  nap(ten: string): void {
    if (this.tam.has(ten) || !(ten in TRANH_DONG) || typeof Image === 'undefined') {
      return;
    }
    this.tam.set(ten, { tex: null, dem: null, so: 0 });
    this.cho.push(ten);
    this.napTiep();
  }

  private napTiep(): void {
    const ten = this.dangNap ? undefined : this.cho.shift();
    if (!ten) {
      return;
    }
    this.dangNap = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = assetUrl(`hinh/tranh/${ten}.webp`);
    img
      .decode()
      .then(() => this.chep(ten, img))
      .catch(() => {
        // rớt mạng: cho phép xin lại sau
        this.tam.delete(ten);
      })
      .finally(() => {
        this.dangNap = false;
        this.napTiep();
      });
  }

  private chep(ten: string, img: HTMLImageElement): void {
    const gl = this.gl;
    const t = this.tam.get(ten);
    if (!t || gl.isContextLost()) {
      return;
    }
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    t.dem = new Float32Array(MAX_TRANH * INST_FLOATS);
    t.tex = tex;
  }

  co(ten: string): boolean {
    return !!this.tam.get(ten)?.tex;
  }

  /** Nộp một cảnh; tâm ô và nửa cỡ theo điểm ảnh màn hình. false là tấm chưa nạp xong hoặc đã đầy */
  them(
    ten: string,
    c: CanhDong,
    cx: number,
    cy: number,
    halfW: number,
    halfH: number,
    rot: number,
    age: number,
    alpha: number,
    mau: Rgb3,
    nhuom: number,
    sang: number,
    lat: boolean,
  ): boolean {
    const t = this.tam.get(ten);
    if (!t) {
      this.nap(ten);
      return false;
    }
    if (!t.dem || t.so >= MAX_TRANH) {
      return false;
    }
    const { w, h } = TRANH_DONG[ten];
    const b = t.dem;
    const o = t.so++ * INST_FLOATS;
    b[o] = cx;
    b[o + 1] = cy;
    b[o + 2] = halfW;
    b[o + 3] = halfH;
    b[o + 4] = rot;
    b[o + 5] = age;
    b[o + 6] = alpha;
    b[o + 7] = c[8];
    b[o + 8] = c[0] / w;
    b[o + 9] = c[1] / h;
    b[o + 10] = c[2] / w;
    b[o + 11] = mau[0];
    b[o + 12] = mau[1];
    b[o + 13] = mau[2];
    b[o + 14] = c[3] / h;
    b[o + 15] = c[4];
    b[o + 16] = c[5];
    b[o + 17] = lat ? 1 : 0;
    b[o + 18] = nhuom;
    b[o + 19] = sang;
    this.dangCo++;
    return true;
  }

  /** luot 0: thân tranh vào lớp đè; luot 1: phần sáng vào lớp cộng */
  ve(vp: KhungNhin, vao: WebGLVertexArrayObject, vbo: WebGLBuffer, luot: number): void {
    if (!this.dangCo) {
      return;
    }
    const gl = this.gl;
    gl.useProgram(this.prog);
    gl.uniform2f(this.uScreen, vp.screenW, vp.screenH);
    gl.uniform1i(this.uSheet, 0);
    gl.uniform1f(this.uPass, luot);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    for (const t of this.tam.values()) {
      if (t.so && t.tex && t.dem) {
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, t.dem.subarray(0, t.so * INST_FLOATS));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, t.so);
      }
    }
  }

  xoa(): void {
    this.vuaVe = this.dangCo;
    this.dangCo = 0;
    for (const t of this.tam.values()) {
      t.so = 0;
    }
  }
}
