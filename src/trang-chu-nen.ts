// Nền động WebGL thuần cho màn đầu trang chủ (T113) và màn đăng nhập (T117): tự thích ứng dọc ngang, máy yếu và giảm chuyển động.
import { taoChuongTrinhNen, taoTextureNen, type UniformMap } from './trang-chu-shader';

interface BoAnhNen {
  tranh: HTMLImageElement;
  matNa: HTMLImageElement;
  doc: boolean;
}

interface ChoDatNen {
  /** màn chứa nền, lớp nền, và lớp phủ tối nằm ngay trên canvas */
  man: string;
  nen: string;
  phu: string;
  /** phần dọc của object-position, để canvas trùng khít ảnh tĩnh bên dưới */
  canY: number;
  /** đo máy yếu sau chừng này giây: lúc game còn nạp hình thì khung nào cũng chậm */
  doSau: number;
}
export interface NenDong {
  mo(): void;
  /** gỡ hẳn canvas, trả bộ nhớ hình cho game */
  dong(): void;
}

const KHUNG_VAI_NGANG: readonly [number, number, number, number] = [0.535, 0.44, 0.628, 0.635];
const KHUNG_VAI_DOC: readonly [number, number, number, number] = [0.21, 0.638, 0.46, 0.79];
const CHU_KY_KHUNG_MS = 1000 / 30;
const SO_KHUNG_DO = 40;
const NGUONG_CHAM_MS = 28;

function taiAnh(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Cường độ hai nhịp chớp sét an toàn (cách đỉnh 0,40 giây, dưới 3 lần mỗi giây) */
function tinhCuongDoSet(dt: number): number {
  if (dt < 0 || dt > 0.68) return 0;
  if (dt < 0.06) return (dt / 0.06) * 0.76;
  if (dt < 0.2) return 0.76 - ((dt - 0.06) / 0.14) * 0.66;
  if (dt < 0.34) return 0.1;
  if (dt < 0.41) return 0.1 + ((dt - 0.34) / 0.07) * 0.9;
  const k = 1 - (dt - 0.41) / 0.27;
  return Math.max(0, k * k);
}

export function khoiTaoNenDongTrangChu(): void {
  taoNenDong({ man: '.man-dau', nen: '.md-nen', phu: '.md-phu', canY: 0.42, doSau: 0 })?.mo();
}

export function taoNenDong(cho: ChoDatNen): NenDong | null {
  const manDau = document.querySelector<HTMLElement>(cho.man);
  const khungNen = manDau?.querySelector<HTMLElement>(cho.nen);
  const lopPhu = khungNen?.querySelector<HTMLElement>(cho.phu);
  if (!manDau || !khungNen || !lopPhu) return null;

  const giamDong = window.matchMedia('(prefers-reduced-motion: reduce)');
  const huongDoc = window.matchMedia('(orientation: portrait)');
  const laManCham = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const dungChuot = !laManCham && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGLRenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vbo: WebGLBuffer | null = null;
  let texTranh: WebGLTexture | null = null;
  let texMatNa: WebGLTexture | null = null;
  let u: UniformMap | null = null;
  let resizeObs: ResizeObserver | null = null;
  let interObs: IntersectionObserver | null = null;

  // Trạng thái khung hình, hiệu năng, sét (lần đầu ~1,9s rồi cách nhau 4,3..8,8s) và chuột
  const st = {
    dangMo: false,
    rafId: 0,
    loadToken: 0,
    thatBai: false,
    sanSang: false,
    trongKhung: true,
    doc: huongDoc.matches,
    anhW: 1344,
    anhH: 756,
    matNaH: 756,
    cssW: 1,
    cssH: 1,
    cover: [0, 0, 1, 1] as [number, number, number, number],
    t: 0,
    khung: 0,
    mocVe: 0,
    mocBatDau: 0,
    choDo: false,
    tongMs: 0,
    demDo: 0,
    mucNet: 0,
    daDo: false,
    setKe: 1.9,
    setDau: -10,
    tx: 0,
    ty: 0,
    mx: 0,
    my: 0,
  };
  const khoAnh = new Map<boolean, BoAnhNen>();

  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    const r = manDau.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    st.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    st.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const onPointerLeave = (): void => {
    st.tx = st.ty = 0;
  };
  const onVisibility = (): void => capNhatVongLap();
  const onOrientation = (): void => {
    if (gl && !st.thatBai && !giamDong.matches && huongDoc.matches !== st.doc) void napBoAnh(huongDoc.matches);
  };
  const onContextLost = (e: Event): void => {
    e.preventDefault();
    veAnhTinh(true);
  };

  function dungVongLap(): void {
    if (st.rafId) cancelAnimationFrame(st.rafId);
    st.rafId = 0;
    st.mocVe = 0;
    st.choDo = false;
    if (canvas) canvas.dataset.trangThai = 'dung';
  }

  function capNhatCo(): void {
    if (!canvas || !gl) return;
    const rect = khungNen.getBoundingClientRect();
    st.cssW = Math.max(1, rect.width);
    st.cssH = Math.max(1, rect.height);
    const tiLe = Math.max(0.65, Math.min(window.devicePixelRatio || 1, laManCham ? 1.25 : 1.5) * (st.mucNet ? 0.72 : 1));
    const bw = Math.max(1, Math.round(st.cssW * tiLe));
    const bh = Math.max(1, Math.round(st.cssH * tiLe));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    gl.viewport(0, 0, bw, bh);

    // Khớp đúng object-fit: cover và object-position của thẻ img bên dưới
    const rc = st.cssW / st.cssH;
    const ri = st.anhW / Math.max(1, st.anhH);
    if (rc > ri) {
      const sy = ri / rc;
      st.cover = [0, cho.canY * (1 - sy), 1, sy];
    } else {
      const sx = rc / ri;
      st.cover = [0.5 * (1 - sx), 0, sx, 1];
    }
  }

  function veKhung(dt: number): void {
    if (!gl || !program || !u || !canvas || !st.sanSang) return;
    st.t += dt;
    if (st.t >= st.setKe) {
      st.setDau = st.t;
      st.setKe = st.t + 4.3 + Math.random() * 4.5;
    }
    if (dungChuot) {
      const k = 1 - Math.exp(-dt * 4.8);
      st.mx += (st.tx - st.mx) * k;
      st.my += (st.ty - st.my) * k;
    }

    const [cx, cy, csx, csy] = st.cover;
    const hv = st.doc ? KHUNG_VAI_DOC : KHUNG_VAI_NGANG;
    gl.useProgram(program);
    gl.uniform4f(u.uCover, cx, cy, csx, csy);
    gl.uniform1f(u.uTime, st.t);
    gl.uniform1f(u.uLightning, tinhCuongDoSet(st.t - st.setDau));
    gl.uniform1f(u.uAspect, st.cssW / Math.max(1, st.cssH));
    gl.uniform1f(u.uWindDir, st.doc ? -1 : 1);
    gl.uniform1f(u.uMaskHalfTexelY, 0.5 / Math.max(2, st.matNaH));
    gl.uniform2f(u.uMouse, dungChuot ? st.mx : 0, dungChuot ? st.my : 0);
    gl.uniform2f(u.uUvPerCssPx, csx / Math.max(1, st.cssW), csy / Math.max(1, st.cssH));
    gl.uniform4f(u.uClothBox, hv[0], hv[1], hv[2], hv[3]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    st.khung += 1;
    canvas.dataset.khung = String(st.khung);
    if (st.khung === 1) {
      canvas.classList.add('san-sang');
      khungNen.classList.add('co-nen-dong');
    }
  }

  function vongLap(now: number): void {
    st.rafId = 0;
    // Chrome không bắn sự kiện change khi matches vừa được đọc trong vòng vẽ, nên thấy bật giảm chuyển động thì gỡ nền ngay tại đây
    if (giamDong.matches) return veAnhTinh(false);
    if (!gl || !st.sanSang || !st.trongKhung || document.hidden) return;

    // Đo 40 khung đầu: trung bình quá 28 ms thì hạ độ phân giải một nấc, vẫn chậm thì về ảnh tĩnh
    if (st.choDo && !st.daDo && st.t >= cho.doSau) {
      const matMs = now - st.mocBatDau;
      st.choDo = false;
      if (matMs > 0 && matMs < 250) {
        st.tongMs += matMs;
        st.demDo += 1;
        if (st.demDo >= SO_KHUNG_DO) {
          const avg = st.tongMs / st.demDo;
          st.tongMs = st.demDo = 0;
          if (avg > NGUONG_CHAM_MS) {
            if (st.mucNet === 0) {
              st.mucNet = 1;
              capNhatCo();
            } else {
              veAnhTinh(true);
              return;
            }
          } else st.daDo = true;
        }
      }
    }

    if (st.mocVe === 0 || now - st.mocVe >= CHU_KY_KHUNG_MS - 1.5) {
      const dt = st.mocVe === 0 ? 1 / 30 : Math.min(0.1, (now - st.mocVe) / 1000);
      st.mocVe = st.mocBatDau = now;
      st.choDo = true;
      veKhung(dt);
    }
    st.rafId = requestAnimationFrame(vongLap);
  }

  function capNhatVongLap(): void {
    const nenChay = Boolean(gl && st.sanSang && st.trongKhung && !document.hidden && !giamDong.matches);
    if (nenChay && !st.rafId) {
      if (canvas) canvas.dataset.trangThai = 'chay';
      st.mocVe = 0;
      st.rafId = requestAnimationFrame(vongLap);
    } else if (!nenChay) dungVongLap();
  }

  function ganBoAnh(bo: BoAnhNen): void {
    if (!gl || !program || !u) return;
    if (texTranh) gl.deleteTexture(texTranh);
    if (texMatNa) gl.deleteTexture(texMatNa);
    texTranh = taoTextureNen(gl, 0, bo.tranh);
    texMatNa = taoTextureNen(gl, 1, bo.matNa);
    if (!texTranh || !texMatNa) return veAnhTinh(true);
    gl.useProgram(program);
    gl.uniform1i(u.uImage, 0);
    gl.uniform1i(u.uMask, 1);

    st.anhW = bo.tranh.naturalWidth || (bo.doc ? 756 : 1344);
    st.anhH = bo.tranh.naturalHeight || (bo.doc ? 1344 : 756);
    st.matNaH = bo.matNa.naturalHeight || st.anhH;
    st.doc = bo.doc;
    st.sanSang = true;
    capNhatCo();
    veKhung(0);
    capNhatVongLap();
  }

  async function napBoAnh(doc: boolean): Promise<void> {
    const token = ++st.loadToken;
    const coSan = khoAnh.get(doc);
    if (coSan) return ganBoAnh(coSan);
    const duoi = doc ? 'doc' : 'ngang';
    const [tranh, matNa] = await Promise.all([
      taiAnh(`./assets/hinh/dang-nhap/nen-${duoi}.webp`),
      taiAnh(`./assets/hinh/dang-nhap/dong-${duoi}.webp`),
    ]);
    if (token !== st.loadToken || !gl || giamDong.matches) return;
    if (!tranh || !matNa) return veAnhTinh(true);
    const bo: BoAnhNen = { tranh, matNa, doc };
    khoAnh.set(doc, bo);
    ganBoAnh(bo);
  }

  function veAnhTinh(vinhVien: boolean): void {
    st.loadToken += 1;
    dungVongLap();
    st.sanSang = false;
    st.khung = 0;
    if (vinhVien) st.thatBai = true;

    resizeObs?.disconnect();
    interObs?.disconnect();
    resizeObs = interObs = null;
    document.removeEventListener('visibilitychange', onVisibility);
    huongDoc.removeEventListener('change', onOrientation);
    if (dungChuot) {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    }
    if (gl) {
      if (texTranh) gl.deleteTexture(texTranh);
      if (texMatNa) gl.deleteTexture(texMatNa);
      if (vbo) gl.deleteBuffer(vbo);
      if (program) gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      texTranh = texMatNa = null;
      vbo = null;
      program = null;
      gl = null;
    }
    if (canvas) {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.remove();
      canvas = null;
    }
    khungNen.classList.remove('co-nen-dong', 'dang-tai-nen');
  }

  function batDau(): void {
    if (!st.dangMo || st.thatBai || giamDong.matches || canvas) return;
    const el = document.createElement('canvas');
    el.className = 'md-canvas';
    el.setAttribute('aria-hidden', 'true');
    el.dataset.khung = '0';
    el.dataset.trangThai = 'tai';

    const ctx = el.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    const ketQua = ctx ? taoChuongTrinhNen(ctx) : null;
    const buf = ctx && ketQua ? ctx.createBuffer() : null;
    if (!ctx || !ketQua || !buf) {
      if (ctx && ketQua) ctx.deleteProgram(ketQua.program);
      if (ctx && buf) ctx.deleteBuffer(buf);
      st.thatBai = true;
      return;
    }

    ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), ctx.STATIC_DRAW);
    const posLoc = ctx.getAttribLocation(ketQua.program, 'aPos');
    ctx.enableVertexAttribArray(posLoc);
    ctx.vertexAttribPointer(posLoc, 2, ctx.FLOAT, false, 0, 0);

    canvas = el;
    gl = ctx;
    program = ketQua.program;
    vbo = buf;
    u = ketQua.u;
    st.tongMs = st.demDo = st.mucNet = 0;
    st.daDo = false;

    khungNen.classList.add('dang-tai-nen');
    khungNen.insertBefore(el, lopPhu);
    el.addEventListener('webglcontextlost', onContextLost);

    if ('ResizeObserver' in window) {
      resizeObs = new ResizeObserver(() => {
        if (st.sanSang && huongDoc.matches !== st.doc) return void napBoAnh(huongDoc.matches);
        capNhatCo();
        if (st.sanSang && st.trongKhung && !document.hidden) veKhung(0);
      });
      resizeObs.observe(khungNen);
    }
    if ('IntersectionObserver' in window) {
      interObs = new IntersectionObserver(
        (muc) => {
          st.trongKhung = muc.some((m) => m.isIntersecting);
          capNhatVongLap();
        },
        { threshold: 0.01 },
      );
      interObs.observe(manDau);
    }

    document.addEventListener('visibilitychange', onVisibility);
    huongDoc.addEventListener('change', onOrientation);
    if (dungChuot) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }
    void napBoAnh(huongDoc.matches);
  }

  giamDong.addEventListener('change', () => (giamDong.matches ? veAnhTinh(false) : batDau()));
  return {
    mo() {
      st.dangMo = true;
      batDau();
    },
    dong() {
      if (st.dangMo) {
        st.dangMo = false;
        veAnhTinh(false);
        khoAnh.clear();
      }
    },
  };
}
