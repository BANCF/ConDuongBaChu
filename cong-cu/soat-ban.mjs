// Soát bản dựng trước khi đưa lên mạng (O03): không có cửa sổ thử window.T, đăng nhập giả, khóa bí mật; đủ các file cần có.
// Chạy: node cong-cu/soat-ban.mjs dist
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'dist';
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const BAD = [
  [/window\.T\s*=/, 'cửa sổ thử window.T'],
  [/__LKK_GIA_LAP_AUTH__|lkk\.gia-lap/, 'đăng nhập giả'],
  [/sb_secret_[A-Za-z0-9]{8,}/, 'khóa bí mật sb_secret_'],
  [/\beyJ[\w-]{20,}\.[\w-]{20,}\.[\w-]{20,}/, 'mã đăng nhập'],
];
const errors = [];
for (const f of ['index.html', 'rieng-tu.html', 'ban.json']) {
  if (!existsSync(join(dir, f))) {
    errors.push(`thiếu ${f}`);
  }
}
for (const f of walk(dir).filter((x) => /\.(js|mjs|html|css|json|map)$/.test(x))) {
  const text = readFileSync(f, 'utf8');
  for (const [re, name] of BAD) {
    if (re.test(text)) {
      errors.push(`${f}: có ${name}`);
    }
  }
}
if (errors.length) {
  console.error(`Bản dựng này không được đưa lên:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Bản dựng sạch: ${JSON.parse(readFileSync(join(dir, 'ban.json'), 'utf8')).ban}`);
