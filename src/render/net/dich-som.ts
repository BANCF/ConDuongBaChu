// Dịch chương trình của card đồ họa song song, giao từ lúc mở trang (T68): lần đầu vào game khỏi bị chặn vài giây.
// Giao thì không hỏi kết quả; lúc cần dùng mới hỏi, khi đó thường đã xong.
interface Dang {
  p: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
}
export type CapMa = readonly [vs: string, fs: string];

const kho = new WeakMap<WebGL2RenderingContext, Map<string, Dang>>();

function giao(gl: WebGL2RenderingContext, [vsMa, fsMa]: CapMa): Dang {
  const tao = (loai: number, ma: string): WebGLShader => {
    const s = gl.createShader(loai);
    if (!s) {
      throw new Error('Không tạo được shader');
    }
    gl.shaderSource(s, ma);
    gl.compileShader(s);
    return s;
  };
  const vs = tao(gl.VERTEX_SHADER, vsMa);
  const fs = tao(gl.FRAGMENT_SHADER, fsMa);
  const p = gl.createProgram();
  if (!p) {
    throw new Error('Không tạo được program');
  }
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  return { p, vs, fs };
}

const khoa = (m: CapMa): string => m[0] + '\u0000' + m[1];

/** Giao dịch sẵn một loạt chương trình, không chờ */
export function dichSan(gl: WebGL2RenderingContext, ds: readonly CapMa[]): void {
  gl.getExtension('KHR_parallel_shader_compile');
  let m = kho.get(gl);
  if (!m) {
    kho.set(gl, (m = new Map()));
  }
  for (const c of ds) {
    if (!m.has(khoa(c))) {
      m.set(khoa(c), giao(gl, c));
    }
  }
}

/** Lấy chương trình để dùng ngay: đã giao sẵn thì lấy ra, chưa thì dịch tại chỗ. Hỏng thì ném lỗi */
export function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const c: CapMa = [vsSrc, fsSrc];
  const m = kho.get(gl);
  const d = m?.get(khoa(c)) ?? giao(gl, c);
  m?.delete(khoa(c));
  if (!gl.getProgramParameter(d.p, gl.LINK_STATUS)) {
    const info = [gl.getShaderInfoLog(d.vs), gl.getShaderInfoLog(d.fs), gl.getProgramInfoLog(d.p)].filter(Boolean).join('\n');
    gl.deleteProgram(d.p);
    throw new Error('Lỗi dịch shader: ' + info);
  }
  gl.deleteShader(d.vs);
  gl.deleteShader(d.fs);
  return d.p;
}
