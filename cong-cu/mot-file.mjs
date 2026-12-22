// Gộp bản dựng trong dist/ thành một file HTML duy nhất, mở được không cần máy chủ.
// Chạy: npm run build:mot-file
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
let html = readFileSync(join(dist, 'index.html'), 'utf8');

const data = {};
for (const dir of ['hinh', 'nen', 'am-thanh'])
  for (const f of walk(join(dist, 'assets', dir)))
    data[relative(join(dist, 'assets'), f).replaceAll('\\', '/')] = readFileSync(f).toString('base64');

const read = (src) => readFileSync(join(dist, src), 'utf8');
let code = '';
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+)"[^>]*>/g, (_, f) => `<style>${read(f)}</style>`);
html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+)"[^>]*><\/script>/g, (_, f) => {
  code = read(f).replaceAll('</script', '<\\/script');
  return '';
});
if (!code || !html.includes('<style>'))
  throw new Error('Không thấy mã hoặc CSS trong dist/index.html. Chạy npm run build trước.');
html = html.replace(
  '</body>',
  () => `<script>window.__TAI_NGUYEN__=${JSON.stringify(data)}</script>\n<script type="module">${code}</script>\n</body>`,
);
const out = join(dist, 'linh-khu-ky.html');
writeFileSync(out, html);
console.log(`${out}: ${(statSync(out).size / 1e6).toFixed(2)} MB`);
