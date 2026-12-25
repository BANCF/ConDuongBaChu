// Mở Chrome không cửa sổ, dựng khối thành ảnh. import { moMay } rồi may.ve(khoi, tuyChon) trả về hai ảnh PNG (màu, mã khối và độ sâu).
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const day = dirname(fileURLToPath(import.meta.url));
/** xếp khối theo nhóm, tính cầu bao từng nhóm */
function bao(k) {
  const g = new Map();
  for (const h of k) { if (!g.has(h[11])) g.set(h[11], []); g.get(h[11]).push(h); }
  const ra = [];
  for (const ds of g.values()) {
    const c = [0, 1, 2].map((i) => { const v = ds.flatMap((h) => [h[i], h[4 + i]]); return (Math.min(...v) + Math.max(...v)) / 2; });
    const R = Math.max(...ds.map((h) => Math.max(Math.hypot(h[0] - c[0], h[1] - c[1], h[2] - c[2]) + h[3], Math.hypot(h[4] - c[0], h[5] - c[1], h[6] - c[2]) + h[7]) + h[17] + h[9]));
    const cuoi = ra.length + ds.length;
    for (const h of ds) { const x = h.slice(); x[19] = cuoi; ra.push([...x, ...c, R]); }
  }
  return ra;
}
export async function moMay() {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=' + (process.env.ANGLE || 'd3d11')] });
  const p = await b.newPage();
  p.on('console', (m) => console.log('  [trang]', m.text()));
  await p.setContent('<canvas id=c></canvas>');
  await p.evaluate((fs) => {
    const cv = document.getElementById('c');
    const g = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    g.getExtension('EXT_color_buffer_float');
    const s = (t, x) => { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.log(g.getShaderInfoLog(h)); return h; };
    const pr = g.createProgram();
    g.attachShader(pr, s(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(pr, s(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) console.log('link', g.getProgramInfoLog(pr));
    g.useProgram(pr);
    const bu = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bu); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const la = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
    const tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx);
    for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, g.NEAREST);
    const u = (n) => g.getUniformLocation(pr, n);
    window.ve = (D, n, o) => {
      cv.width = o.w * o.ss; cv.height = o.h * o.ss; g.viewport(0, 0, cv.width, cv.height);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 9, n, 0, g.RGBA, g.FLOAT, new Float32Array(D));
      g.uniform1i(u('N'), n); g.uniform2f(u('R'), cv.width, cv.height); g.uniform1f(u('S'), o.dv / o.ss);
      g.uniformMatrix3fv(u('M'), false, new Float32Array(o.M)); g.uniform3f(u('C'), ...o.C); g.uniform3f(u('Lc'), ...o.L); g.uniform1i(u('hu'), o.hu ? 1 : 0);
      const ra = [];
      // khung to thì vẽ từng dải: một lệnh vẽ quá hai giây là Windows ngắt card hình, ảnh ra trống
      const dai = Math.max(16, Math.round(90000 / cv.width)), px = new Uint8Array(4);
      g.enable(g.SCISSOR_TEST);
      for (const l of [0, 1]) {
        g.uniform1i(u('luot'), l);
        for (let y = 0; y < cv.height; y += dai) { g.scissor(0, y, cv.width, dai); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, y, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); }
        ra.push(cv.toDataURL('image/png').slice(22));
      }
      if (g.isContextLost()) throw new Error('card hình bị ngắt giữa chừng');
      return ra;
    };
    console.log(g.getParameter(g.VERSION), g.getExtension('WEBGL_debug_renderer_info') ? g.getParameter(37446) : '');
  }, readFileSync(join(day, 'dung.glsl'), 'utf8'));
  return {
    async ve(k, o) { k = bao(k); const r = await p.evaluate(([D, n, o]) => window.ve(D, n, o), [k.flat(), k.length, o]); return r.map((x) => Buffer.from(x, 'base64')); },
    dong: () => b.close(),
  };
}
