// Nhân WebGL2 của lớp hiệu ứng chiêu thức nét cao: quản lý canvas #hd, nạp lười ảnh, vẽ theo lô và bloom.
import { assetUrl } from '../../assets';
import { BloomPipeline, MA_BLOOM } from './bloom';
import { dichSan, linkProgram, type CapMa } from './dich-som';
import { KieuDenLua, LopKhongKhi, MA_KHONG_KHI, type CauHinhKhongKhi } from './khong-khi';
import { INST_FLOATS, KieuPhanTu, PART_FLOATS, SO_KIEU_PHAN_TU } from './loai';
import type { MauBaTang } from './mau';
import { SHADER_PHAN_TU } from './shader-chieu';
import { VS_INSTANCED } from './shader-chung';
import { BeHat, FS_HAT, MAX_HAT, VS_HAT } from './shader-hat';
import type { KhungNhin } from './toa-do';
import { LopTranh, MA_TRANH } from './tranh';
import { BoDieuChinhChatLuong, tinhCoDem } from './toa-do';

/** Số phần tử tối đa mỗi loại trong một khung hình */
const MAX_PER_BATCH = 320;

const QUAD_VERTS = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

/** Phát hiện GPU phần mềm để tắt lớp nét cao và về đường vẽ cũ */
export function laGpuPhanMem(rendererName: string): boolean {
  const s = rendererName.toLowerCase();
  return s.includes('swiftshader') || s.includes('llvmpipe') || s.includes('basic render') || s.includes('software');
}

interface BatchProg {
  prog: WebGLProgram;
  uScreen: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uMotion: WebGLUniformLocation | null;
  uSheet: WebGLUniformLocation | null;
  uPass: WebGLUniformLocation | null;
}

export interface ThongKeNet {
  bat: boolean;
  coWebGL2: boolean;
  lyDoTat: string;
  buferW: number;
  buferH: number;
  qualityScale: number;
  cpuMs: number;
  cpuAvgMs: number;
  kkCpuMs: number;
  kkBat: boolean;
  tongPhanTu: number;
  soHat: number;
  anhSanSang: boolean;
}

/** Lớp quản lý WebGL2 thuần cho hiệu ứng chiêu thức nét cao */
export class HeNetWebGL {
  canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private glSom: WebGL2RenderingContext | null = null;
  private bloom: BloomPipeline | null = null;
  private kk: LopKhongKhi | null = null;
  /** tranh động vẽ tay của từng linh căn (T89) */
  tranh: LopTranh | null = null;
  private progs: (BatchProg | null)[] = Array(SO_KIEU_PHAN_TU).fill(null);
  private hatProg: WebGLProgram | null = null;
  private uHatScreen: WebGLUniformLocation | null = null;

  private quadVbo: WebGLBuffer | null = null;
  private instVbo: WebGLBuffer | null = null;
  private instVao: WebGLVertexArrayObject | null = null;
  private hatVbo: WebGLBuffer | null = null;
  private hatVao: WebGLVertexArrayObject | null = null;

  private sheetTex: WebGLTexture | null = null;
  private sheetLoading = false;
  private sheetReady = false;
  /** tấm binh khí nét cao (binh-khi.webp), có mip để làm quầng sáng */
  private binhTex: WebGLTexture | null = null;
  private binhReady = false;
  /** độ sáng nền vùng đất 0..1, đặt khi vào khu */
  nenSang = 0;
  /** mức hạ sáng cảnh: đích của khung này và giá trị đang chạy mượt */
  private toiDich = 0;
  private toi = 0;
  /** khung thân nhân vật trong khung hình hiện tại [wx, wy, z, rxPx, ryPx] để tránh lóa đè người */
  private readonly than = new Float32Array(5);

  private readonly batches: Float32Array[] = Array.from(
    { length: SO_KIEU_PHAN_TU },
    () => new Float32Array(MAX_PER_BATCH * INST_FLOATS),
  );
  private readonly counts = new Int32Array(SO_KIEU_PHAN_TU);
  /** số phần tử của khung vừa vẽ, theo loại; bộ đệm chưa bị ghi đè nên bài kiểm đọc lại được */
  private readonly vuaVe = new Int32Array(SO_KIEU_PHAN_TU);
  readonly hat = new BeHat();
  private readonly scaler = new BoDieuChinhChatLuong();

  private ready = false;
  private lost = false;
  /** loại nào đã vẽ mồi: 1 ở lớp đè, 2 ở lớp phát sáng */
  private readonly nong = new Uint8Array(SO_KIEU_PHAN_TU);
  private enabled = true;
  private disableReason = 'chua_khoi_tao';
  private visible = false;
  private lastCpuMs = 0;
  private avgCpuMs = 0;
  private kkCpuAvgMs = 0;
  private kkCo = false;
  private lastItems = 0;
  private lastNow = 0;
  private cssW = 1280;
  private cssH = 720;
  private curDpr = 1;

  /** Mở canvas #hd ngay sau #cv và lấy ngữ cảnh WebGL2; trống là máy không dùng được */
  private moNguCanh(): WebGL2RenderingContext | null {
    if (this.glSom || typeof document === 'undefined') {
      return this.glSom;
    }
    const cv = document.getElementById('cv');
    if (!cv) {
      this.disableReason = 'khong_co_cv';
      return null;
    }
    const exist = document.getElementById('hd');
    const canvas = exist instanceof HTMLCanvasElement ? exist : document.createElement('canvas');
    canvas.id = 'hd';
    canvas.setAttribute('aria-hidden', 'true');
    // Style đặt thẳng trong JS, nằm trên #cv và dưới #tx + HUD (nhờ vị trí DOM ngay sau #cv và z-index 0)
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '0';
    canvas.style.display = 'none';
    if (!exist) {
      cv.after(canvas);
    }
    this.canvas = canvas;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      this.disableReason = 'khong_co_webgl2';
      return null;
    }

    // Kiểm tra GPU phần mềm
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const ren = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (laGpuPhanMem(ren)) {
        this.disableReason = 'gpu_phan_mem:' + ren;
        return null;
      }
    }
    return (this.glSom = gl);
  }

  /** Gọi lúc vừa mở trang: giao card đồ họa dịch mọi chương trình trong khi hình còn đang tải */
  moSom(): void {
    const gl = this.moNguCanh();
    if (gl) {
      const chieu: CapMa[] = Array.from({ length: SO_KIEU_PHAN_TU }, (_, i) => [VS_INSTANCED, SHADER_PHAN_TU[i as KieuPhanTu]]);
      dichSan(gl, [...MA_BLOOM, ...MA_KHONG_KHI, ...chieu, MA_TRANH, [VS_HAT, FS_HAT]]);
    }
  }

  /** Dựng chương trình WebGL2 và sẵn sàng vẽ */
  khoiTao(): boolean {
    if (this.ready) {
      return true;
    }
    const gl = this.moNguCanh();
    const canvas = this.canvas;
    if (!gl || !canvas) {
      return false;
    }

    try {
      this.setupGl(gl);
    } catch (e) {
      this.disableReason = 'loi_shader:' + String(e);
      return false;
    }

    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      this.lost = true;
      this.disableReason = 'mat_ngu_canh';
      this.anCanvas();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      this.disableReason = '';
      try {
        this.setupGl(gl);
        this.doiCo(this.cssW, this.cssH, this.curDpr);
        this.napAnhLuoi();
      } catch {
        this.lost = true;
      }
    });

    this.gl = gl;
    this.ready = true;
    this.disableReason = '';
    (canvas as HTMLCanvasElement & { __netStat?: () => ThongKeNet }).__netStat = () => this.thongKe();
    this.doiCo(window.innerWidth || 1280, window.innerHeight || 720, Math.min(3, window.devicePixelRatio || 1));
    return true;
  }

  private setupGl(gl: WebGL2RenderingContext): void {
    this.bloom = new BloomPipeline(gl);
    this.kk = new LopKhongKhi(gl);
    this.tranh = new LopTranh(gl);
    for (let i = 0; i < SO_KIEU_PHAN_TU; i++) {
      const prog = linkProgram(gl, VS_INSTANCED, SHADER_PHAN_TU[i as KieuPhanTu]);
      this.progs[i] = {
        prog,
        uScreen: gl.getUniformLocation(prog, 'uScreen'),
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uMotion: gl.getUniformLocation(prog, 'uMotion'),
        uSheet: i === KieuPhanTu.ANH || i === KieuPhanTu.HINH ? gl.getUniformLocation(prog, 'uSheet') : null,
        uPass: i === KieuPhanTu.ANH || i === KieuPhanTu.HINH ? gl.getUniformLocation(prog, 'uPass') : null,
      };
    }
    this.hatProg = linkProgram(gl, VS_HAT, FS_HAT);
    this.uHatScreen = gl.getUniformLocation(this.hatProg, 'uScreen');

    // Quad chung
    this.quadVbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, QUAD_VERTS, gl.STATIC_DRAW);

    // VAO + VBO cho phần tử chiêu thức
    this.instVao = gl.createVertexArray()!;
    this.instVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.instVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instVbo);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_PER_BATCH * INST_FLOATS * 4, gl.DYNAMIC_DRAW);
    const stride = INST_FLOATS * 4;
    for (let loc = 1; loc <= 5; loc++) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, stride, (loc - 1) * 16);
      gl.vertexAttribDivisor(loc, 1);
    }

    // VAO + VBO cho hệ hạt
    this.hatVao = gl.createVertexArray()!;
    this.hatVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.hatVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.hatVbo);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_HAT * PART_FLOATS * 4, gl.DYNAMIC_DRAW);
    const hStride = PART_FLOATS * 4;
    for (let loc = 1; loc <= 3; loc++) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, hStride, (loc - 1) * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);

    // Tạo texture 1x1 đen tạm cho tấm ANH cho tới khi nạp lười xong
    this.sheetTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.sheetTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    this.sheetReady = false;
    this.sheetLoading = false;
    this.binhReady = false;
    this.nong.fill(0);
  }

  /**
   * Hâm nóng: card đồ họa chỉ thật sự dựng chương trình và chép ảnh ở lần vẽ đầu tiên, làm khựng đúng lúc ra chiêu đầu.
   * Vẽ trước mỗi loại một phần tử nằm ngoài màn hình, vào đúng khung đệm mà loại đó sẽ dùng.
   */
  private hamNong(vp: KhungNhin, solid: boolean): void {
    for (let k: KieuPhanTu = 0; k < SO_KIEU_PHAN_TU; k++) {
      const lop = k === KieuPhanTu.HINH ? 3 : k === KieuPhanTu.KHOI ? 1 : 2;
      const viec = lop & (solid ? 1 : 2) & ~this.nong[k];
      const cho = (k === KieuPhanTu.ANH && !this.sheetReady) || (k === KieuPhanTu.HINH && !this.binhReady);
      if (!viec || cho || this.counts[k] > 0) {
        continue;
      }
      this.nong[k] |= viec;
      this.batches[k].fill(0, 0, INST_FLOATS);
      this.batches[k].set([-9999, -9999, 4, 4, 0, 0.5, 1], 0);
      this.counts[k] = 1;
      this.drawBatch(k, vp, 0, 1, solid ? 0 : 1);
      this.counts[k] = 0;
    }
  }

  /** Nạp lười tấm hư ảnh và tấm binh khí sau khi đã vào chơi */
  napAnhLuoi(): void {
    if (this.sheetLoading || this.sheetReady || !this.gl || typeof Image === 'undefined') {
      return;
    }
    this.sheetLoading = true;
    this.napTam('hinh/hieu-ung.webp', (gl, img) => {
      gl.bindTexture(gl.TEXTURE_2D, this.sheetTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      this.sheetReady = true;
    });
    this.napTam('hinh/binh-khi.webp', (gl, img) => {
      this.binhTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.binhTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.binhReady = true;
    });
  }

  private napTam(duong: string, xong: (gl: WebGL2RenderingContext, img: HTMLImageElement) => void): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = assetUrl(duong);
    img
      .decode()
      .then(() => {
        if (this.gl && !this.lost) {
          xong(this.gl, img);
        }
      })
      .catch(() => {
        this.sheetLoading = false;
      });
  }

  datBat(v: boolean, lyDo = ''): void {
    this.enabled = v;
    if (!v) {
      this.disableReason = lyDo || 'tat';
      this.xoaDanhSach();
      this.hat.xoaHet();
      this.anCanvas();
    } else if (this.ready && !this.lost) {
      this.disableReason = '';
    }
  }

  dangChay(): boolean {
    return this.ready && !this.lost && this.enabled;
  }

  coAnh(): boolean {
    return this.sheetReady;
  }

  coBinh(): boolean {
    return this.binhReady;
  }

  /** Xin hạ sáng cảnh trong khung này; lấy mức cao nhất, tự mượt khi vào và ra */
  xinToi(v: number): void {
    this.toiDich = Math.max(this.toiDich, v);
  }

  doiCo(cssW: number, cssH: number, dpr: number): void {
    this.cssW = Math.max(1, cssW);
    this.cssH = Math.max(1, cssH);
    this.curDpr = Math.max(1, Math.min(3, dpr));
    if (!this.canvas || !this.bloom || !this.ready || this.lost) {
      return;
    }
    const { w, h } = tinhCoDem(this.cssW, this.cssH, this.curDpr, this.scaler.scale);
    // `hdr` trống: card đồ họa vừa khởi động lại, khung đệm cũ mất theo
    if (this.canvas.width !== w || this.canvas.height !== h || !this.bloom.hdr) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.bloom.resize(w, h);
    }
  }

  /** Ghi nhận vị trí thân nhân vật trong khung hình này (reset cuối mỗi khung) */
  datThanNguoi(wx: number, wy: number, z: number, rxPx: number, ryPx: number): void {
    this.than[0] = wx;
    this.than[1] = wy;
    this.than[2] = z;
    this.than[3] = rxPx;
    this.than[4] = ryPx;
  }

  xoaDanhSach(): void {
    this.counts.fill(0);
    this.tranh?.xoa();
    this.kk?.xoaKhung();
    this.than[3] = 0;
  }

  khongKhiCfg(): CauHinhKhongKhi | null {
    return this.kk ? this.kk.cfg : null;
  }

  napMatNaNuoc(key: string, mask: Uint8Array | undefined, worldPxW: number, worldPxH: number): void {
    this.kk?.napMatNaNuoc(key, mask, worldPxW, worldPxH);
  }

  themDenLua(
    kind: KieuDenLua,
    wx: number,
    wy: number,
    z: number,
    rw: number,
    rh: number,
    phase: number,
    intensity: number,
    extra: number,
    r: number,
    g: number,
    b: number,
    alpha: number,
    vp: KhungNhin,
  ): void {
    if (!this.dangChay() || !this.kk) {
      return;
    }
    this.kk.themDenLua(kind, wx, wy, z, rw, rh, phase, intensity, extra, r, g, b, alpha, vp);
  }

  /** Nộp một phần tử vào lô tương ứng (không tạo rác bộ nhớ) */
  themPhanTu(
    kieu: KieuPhanTu,
    cx: number,
    cy: number,
    halfW: number,
    halfH: number,
    rot: number,
    age: number,
    alpha: number,
    seed: number,
    mau: MauBaTang,
    variant: number,
    p1: number,
    p2: number,
  ): void {
    if (!this.dangChay() || alpha <= 0.002) {
      return;
    }
    const count = this.counts[kieu];
    if (count >= MAX_PER_BATCH) {
      return;
    }
    const buf = this.batches[kieu];
    const o = count * INST_FLOATS;
    buf[o] = cx;
    buf[o + 1] = cy;
    buf[o + 2] = halfW;
    buf[o + 3] = halfH;
    buf[o + 4] = rot;
    buf[o + 5] = age;
    buf[o + 6] = alpha;
    buf[o + 7] = seed;
    buf[o + 8] = mau.loi[0];
    buf[o + 9] = mau.loi[1];
    buf[o + 10] = mau.loi[2];
    buf[o + 11] = mau.sang[0];
    buf[o + 12] = mau.sang[1];
    buf[o + 13] = mau.sang[2];
    buf[o + 14] = mau.dam[0];
    buf[o + 15] = mau.dam[1];
    buf[o + 16] = mau.dam[2];
    buf[o + 17] = variant;
    buf[o + 18] = p1;
    buf[o + 19] = p2;
    this.counts[kieu] = count + 1;
  }

  private anCanvas(): void {
    if (this.canvas && this.visible) {
      this.canvas.style.display = 'none';
      this.visible = false;
    }
  }

  private hienCanvas(): void {
    if (this.canvas && !this.visible) {
      this.canvas.style.display = 'block';
      this.visible = true;
    }
  }

  /** Vẽ toàn bộ phần tử đã nộp trong khung hình hiện tại, rồi xóa danh sách */
  ketKhung(vp: KhungNhin, timeSec: number, reducedMotion: boolean): void {
    if (!this.dangChay() || !this.gl || !this.bloom || !this.bloom.hdr || !this.bloom.solid) {
      this.xoaDanhSach();
      this.anCanvas();
      return;
    }

    const t0 = performance.now();
    const dt = this.lastNow > 0 ? Math.min(0.05, Math.max(0.001, (t0 - this.lastNow) / 1000)) : 1 / 60;
    if (this.lastNow > 0 && this.scaler.ghiNhan(t0 - this.lastNow)) {
      this.doiCo(this.cssW, this.cssH, this.curDpr);
    }
    this.lastNow = t0;

    this.vuaVe.set(this.counts);
    let totalItems = this.tranh?.dangCo ?? 0;
    for (let i = 0; i < SO_KIEU_PHAN_TU; i++) {
      totalItems += this.counts[i];
    }

    if (this.hat.conSong() > 0) {
      this.hat.capNhat(dt, vp);
    } else {
      this.hat.addCount = 0;
      this.hat.solidCount = 0;
    }

    this.toi += (this.toiDich - this.toi) * (1 - Math.exp(-dt * (this.toiDich > this.toi ? 13 : 5)));
    this.toiDich = 0;

    const coKk = !!this.kk?.coNoiDung();
    this.kkCo = coKk;
    const totalAll = totalItems + this.hat.addCount + this.hat.solidCount;
    this.lastItems = totalItems;
    if (totalAll === 0 && !coKk && this.toi < 0.01) {
      this.toi = 0;
      this.anCanvas();
      this.lastCpuMs = performance.now() - t0;
      return;
    }

    this.hienCanvas();
    const gl = this.gl;
    const motion = reducedMotion ? 0 : 1;

    // 0. Lượt nền không khí nửa độ phân giải (nước, dung nham, biển mây, sương, bóng mây, tia nắng)
    const tk0 = performance.now();
    const hasHalf = coKk && this.kk ? this.kk.chuanBiNen(this.bloom.width, this.bloom.height, vp, timeSec, motion) : false;

    // 1. Vẽ lớp đè premultiplied (không khí đè + khói, bụi, tối nền tâm nổ lớn, hạt đá bụi) vào solidFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloom.solid.fbo);
    gl.viewport(0, 0, this.bloom.width, this.bloom.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (coKk && this.kk) {
      this.kk.veVaoSolid(hasHalf, vp, timeSec, motion);
    }
    this.hamNong(vp, true);
    this.drawBatch(KieuPhanTu.KHOI, vp, timeSec, motion);
    if (this.sheetReady) {
      this.drawBatch(KieuPhanTu.ANH, vp, timeSec, motion, 0);
    }
    this.drawBatch(KieuPhanTu.HINH, vp, timeSec, motion, 0);
    this.tranh?.ve(vp, this.instVao!, this.instVbo!, 0);
    if (this.hat.solidCount > 0) {
      this.drawParticles(this.hat.solidBuf, this.hat.solidCount, vp);
    }

    // 2. Vẽ toàn bộ lớp phát sáng cộng sáng HDR vào hdrFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloom.hdr.fbo);
    gl.viewport(0, 0, this.bloom.width, this.bloom.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE);

    if (coKk && this.kk) {
      this.kk.veVaoHdr(hasHalf, vp, timeSec, motion);
    }
    const kkMs = coKk ? performance.now() - tk0 : 0;
    this.kkCpuAvgMs = this.kkCpuAvgMs === 0 ? kkMs : this.kkCpuAvgMs * 0.9 + kkMs * 0.1;

    this.hamNong(vp, false);
    // Thứ tự vẽ: trận pháp -> sóng -> cột -> nổ -> chém -> tia -> cầu -> sét -> hư ảnh ANH -> hạt phát sáng
    this.drawBatch(KieuPhanTu.TRAN, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.SONG, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.HINH, vp, timeSec, motion, 1);
    this.drawBatch(KieuPhanTu.COT, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.NO, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.CHEM, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.TIA, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.CAU, vp, timeSec, motion);
    this.drawBatch(KieuPhanTu.SET, vp, timeSec, motion);
    if (this.sheetReady) {
      this.drawBatch(KieuPhanTu.ANH, vp, timeSec, motion, 1);
    }
    this.tranh?.ve(vp, this.instVao!, this.instVbo!, 1);
    if (this.hat.addCount > 0) {
      this.drawParticles(this.hat.addBuf, this.hat.addCount, vp);
    }

    // 3. Lọc hào quang Dual-Kawase 5 tầng và tone mapping mềm ra canvas #hd
    this.bloom.finish(reducedMotion ? 0.2 : 0.3, this.nenSang, this.toi, vp, this.than, this.counts, this.tranh?.dangCo ?? 0);

    this.xoaDanhSach();
    this.lastCpuMs = performance.now() - t0;
    this.avgCpuMs = this.avgCpuMs === 0 ? this.lastCpuMs : this.avgCpuMs * 0.9 + this.lastCpuMs * 0.1;
  }

  private drawBatch(kieu: KieuPhanTu, vp: KhungNhin, timeSec: number, motion: number, luot = 0): void {
    const count = this.counts[kieu];
    const p = this.progs[kieu];
    if (count <= 0 || !p || !this.gl || !this.instVao || !this.instVbo) {
      return;
    }
    const gl = this.gl;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uScreen, vp.screenW, vp.screenH);
    gl.uniform1f(p.uTime, timeSec);
    gl.uniform1f(p.uMotion, motion);
    if (p.uSheet) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, kieu === KieuPhanTu.HINH ? this.binhTex : this.sheetTex);
      gl.uniform1i(p.uSheet, 0);
      gl.uniform1f(p.uPass, luot);
    }

    gl.bindVertexArray(this.instVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.batches[kieu].subarray(0, count * INST_FLOATS));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  private drawParticles(buf: Float32Array, count: number, vp: KhungNhin): void {
    if (!this.gl || !this.hatProg || !this.hatVao || !this.hatVbo) {
      return;
    }
    const gl = this.gl;
    gl.useProgram(this.hatProg);
    gl.uniform2f(this.uHatScreen, vp.screenW, vp.screenH);
    gl.bindVertexArray(this.hatVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.hatVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, count * PART_FLOATS));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  /** Màu sáng (0xrrggbb) của các phần tử một loại trong khung vừa vẽ, cho bài kiểm */
  mauVuaVe(kieu: KieuPhanTu): number[] {
    const b = this.batches[kieu];
    const so = (v: number) => Math.round(v * 255);
    return Array.from({ length: this.vuaVe[kieu] }, (_, i) => {
      const o = i * INST_FLOATS + 11;
      return (so(b[o]) << 16) | (so(b[o + 1]) << 8) | so(b[o + 2]);
    });
  }

  thongKe(): ThongKeNet {
    return {
      bat: this.dangChay(),
      coWebGL2: this.ready,
      lyDoTat: this.disableReason,
      buferW: this.canvas?.width ?? 0,
      buferH: this.canvas?.height ?? 0,
      qualityScale: this.scaler.scale,
      cpuMs: Math.round(this.lastCpuMs * 100) / 100,
      cpuAvgMs: Math.round(this.avgCpuMs * 100) / 100,
      kkCpuMs: Math.round(this.kkCpuAvgMs * 1000) / 1000,
      kkBat: this.kkCo,
      tongPhanTu: this.lastItems,
      soHat: this.hat.conSong(),
      anhSanSang: this.sheetReady,
    };
  }
}
