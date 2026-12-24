// Đo lần mở game đầu tiên trên mạng điện thoại giả lập, tới lúc bấm được nút ở màn mở đầu (O03).
// Cần bản dựng để kiểm: VITE_GIA_LAP=1 npm run build. Chạy: node cong-cu/do-tai.mjs [số lượt]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const DIST = 'dist';
const RUNS = Number(process.argv[2] ?? 3);
// 4G thường: 9 Mbit/giây, trễ 170 ms. 4G yếu: 1,6 Mbit/giây, trễ 300 ms. Máy tính chậm đi 4 lần cho giống điện thoại tầm trung.
const NETS = [
  ['4G thường', 9, 170],
  ['4G yếu', 1.6, 300],
];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
  const file = join(DIST, path);
  if (path.startsWith('..') || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  const type = MIME[extname(file)] ?? 'application/octet-stream';
  // nơi đặt trang thật nén chữ, không nén ảnh
  if (/html|javascript|css|json/.test(type)) {
    res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip' }).end(gzipSync(readFileSync(file)));
  } else {
    res.writeHead(200, { 'content-type': type, 'content-length': statSync(file).size });
    createReadStream(file).pipe(res);
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/?thu&auth=guest`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--ignore-gpu-blocklist'],
});
try {
  for (const [name, mbps, latency] of NETS) {
    const times = [];
    const full = [];
    let bytes = 0;
    const top = new Map();
    for (let i = 0; i < RUNS; i++) {
      const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency,
        downloadThroughput: (mbps * 1e6) / 8,
        uploadThroughput: 1e6 / 8,
      });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const urls = new Map();
      bytes = 0;
      cdp.on('Network.responseReceived', (e) => urls.set(e.requestId, e.response.url));
      cdp.on('Network.loadingFinished', (e) => {
        bytes += e.encodedDataLength;
        top.set(urls.get(e.requestId)?.split('?')[0].split('/').slice(3).join('/'), e.encodedDataLength);
      });
      const t = Date.now();
      await page.goto(url, { waitUntil: 'commit' });
      await page.locator('#loginBtns button').first().click({ trial: true, timeout: 120000 });
      times.push((Date.now() - t) / 1000);
      await page.waitForSelector('body.ready', { timeout: 120000 });
      full.push((Date.now() - t) / 1000);
      await ctx.close();
    }
    const show = (a) => a.sort((x, y) => x - y).map((x) => x.toFixed(1)).join(', ');
    console.log(
      `${name} (${mbps} Mbit/giây, trễ ${latency} ms): bấm được nút sau ${show(times)} giây, tải xong hết sau ${show(full)} giây, ${(bytes / 1e6).toFixed(2)} MB`,
    );
    if (name === NETS[0][0]) {
      const big = [...top].sort((a, b) => b[1] - a[1]).slice(0, 14);
      console.log(big.map(([f, n]) => `  ${(n / 1e3).toFixed(0).padStart(6)} KB  ${f}`).join('\n'));
    }
  }
} finally {
  await browser.close();
  server.close();
}
