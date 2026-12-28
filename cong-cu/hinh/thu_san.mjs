// node cong-cu/hinh/thu_san.mjs <nền> <ra.png> x y w h [0: gạch cũ, 1: lát đá]: dựng thử một mảng nền bằng shader thật, đo giờ dịch và giờ vẽ
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const [nen, ra, x, y, w, h, coDa = '1'] = process.argv.slice(2);
const cd = readFileSync('src/render/chat-dat.ts', 'utf8'), ln = readFileSync('src/render/lam-net.ts', 'utf8');
const chat = cd.match(/GLSL_CHAT = `([\s\S]*?)`;/)[1];
const fs = ln.match(/const FS = `([\s\S]*?)`;/)[1].replace('${GLSL_CHAT}', chat), vs = ln.match(/const VS = `([\s\S]*?)`;/)[1];
const mauTs = readFileSync('src/data/chat-dat.ts', 'utf8');
const m = mauTs.match(new RegExp(`  ${nen}: \\{([\\s\\S]*?)\\n  \\},`))[1];
const lay = (k) => (m.match(new RegExp(`\\b${k}: \\[([^\\]]*)`))?.[1] ?? '').split(',').filter((q) => q.trim()).map(Number);
const loai = m.match(/loai: '(\w+)'/)[1];
const b64 = (f) => 'data:image/webp;base64,' + readFileSync(f).toString('base64');
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu'] });
const p = await b.newPage();
p.on('console', (q) => console.log(q.text().slice(0, 1500)));
const kq = await p.evaluate(async (o) => {
  const anh = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const [t, c, d] = await Promise.all([anh(o.t), anh(o.c), anh(o.d)]);
  const cv = document.createElement('canvas'); const K = 2;
  cv.width = o.w * K; cv.height = o.h * K;
  const g = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false });
  const t0 = performance.now();
  const sh = (l, s) => { const q = g.createShader(l); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) console.log(g.getShaderInfoLog(q)); return q; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, o.vs)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, '#version 300 es\n#define NEN\n' + o.fs)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) console.log(g.getProgramInfoLog(pr));
  const dich = performance.now() - t0;
  g.useProgram(pr); const u = (n) => g.getUniformLocation(pr, n);
  const tex = (n, i, loc) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, loc); for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE); };
  tex(0, t, g.NEAREST); tex(1, c, g.NEAREST); tex(2, d, g.LINEAR);
  g.uniform1i(u('uT'), 0); g.uniform1i(u('uChat'), 1); g.uniform1i(u('uDa'), 2); g.uniform1f(u('uCoChat'), 1); g.uniform1f(u('uCoDa'), o.coDa);
  g.uniform3fv(u('uMau'), o.mau); g.uniform3f(u('uO'), ...o.o); g.uniform3f(u('uDam'), 1, 0.95, 1);
  g.uniform2f(u('uCo'), t.width, t.height); g.uniform2f(u('uLech'), 0, 0); g.uniform1f(u('uK'), K); g.uniform1f(u('uSig'), 0.85); g.uniform1f(u('uTol'), 0.15);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.vertexAttrib4f(1, 0, 0, t.width, t.height); g.vertexAttrib1f(2, 0);
  g.viewport(-o.x * K, -(t.height - o.y - o.h) * K, t.width * K, t.height * K);
  const px = new Uint8Array(4); const t1 = performance.now();
  g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const t2 = performance.now();
  g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
  return { dich, dau: t2 - t1, ve: performance.now() - t2, loi: g.getError(), png: cv.toDataURL() };
}, { vs, fs, t: b64(`public/assets/nen/${nen}.webp`), c: b64('public/assets/hinh/chat-dat.webp'), d: b64(`public/assets/nen/da/${nen}.webp`), coDa: +coDa, x: +x, y: +y, w: +w, h: +h,
  mau: (() => { const r = Array(48).fill(-9); const dat = (tu, n, c) => { for (let i = 0; i < n && c.length; i++) { const v = c[Math.min(i, c.length - 1)]; r.splice((tu + i) * 3, 3, ((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255); } }; dat(0, 4, lay('g')); dat(4, 3, lay('d')); dat(7, 4, lay('s')); dat(11, 5, lay('w')); return r; })(),
  o: [{ co: 0, tuyet: 1, cat: 4, dat: 5, bang: 6 }[loai], loai == 'tuyet' ? 1 : 2, 3] });
writeFileSync(ra, Buffer.from(kq.png.split(',')[1], 'base64')); delete kq.png; console.log(JSON.stringify(kq));
await b.close();
