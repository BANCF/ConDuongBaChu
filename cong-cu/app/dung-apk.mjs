// Dựng file APK để thử trên điện thoại Android (T94, docs/101). Không cần Android Studio hay SDK.
// Chạy: node cong-cu/app/dung-apk.mjs <thư mục 4 gói> <thư mục khóa> <file .apk ra>
// 4 gói mã nguồn mở: aapt2-*-windows.jar, r8-*.jar, apksig-*.jar, android-all-*.jar (số bản, nơi tải ở docs/101).
// Thư mục khóa nằm NGOÀI kho: thu.p12 và mat-khau.txt; chưa có thì tạo. Mất khóa thì bản mới không cài đè lên bản cũ được.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [goi, khoa, ra] = process.argv.slice(2).map((p) => resolve(p));
if (!ra) throw new Error('Thiếu tham số: <thư mục 4 gói> <thư mục khóa> <file .apk ra>');
const DAY = dirname(fileURLToPath(import.meta.url));
const GOC = resolve(DAY, '../..');
if (khoa.startsWith(GOC)) throw new Error('Thư mục khóa phải nằm ngoài kho mã');
const tim = (dau) => {
  const f = readdirSync(goi).find((n) => n.startsWith(dau) && n.endsWith('.jar'));
  if (!f) throw new Error(`Thiếu gói ${dau}*.jar trong ${goi}`);
  return join(goi, f);
};
const chay = (f, a, opt = {}) => {
  const r = spawnSync(f, a, { stdio: ['ignore', 'inherit', 'inherit'], cwd: GOC, ...opt });
  if (r.status) throw new Error(`${f} hỏng, mã ${r.status ?? r.error}`);
};
// máy có thể còn java 8 đứng trước trong PATH, mà D8 cần bản mới: lấy java nằm cùng thư mục với javac
const timLenh = process.platform === 'win32' ? 'where' : 'which';
const JDK = process.env.JAVA_HOME
  ? join(process.env.JAVA_HOME, 'bin')
  : dirname(execFileSync(timLenh, ['javac'], { encoding: 'utf8' }).split(/\r?\n/)[0]);
const jdk = (ten) => join(JDK, ten);
const [ANDROID, R8, APKSIG] = [tim('android-all-'), tim('r8-'), tim('apksig-')];
const TAM = join(goi, 'tam');
rmSync(TAM, { recursive: true, force: true });
mkdirSync(join(TAM, 'lop'), { recursive: true });

// aapt2 nằm trong file jar
const aapt2 = join(goi, 'aapt2.exe');
if (!existsSync(aapt2)) chay(jdk('jar'), ['xf', tim('aapt2-'), 'aapt2.exe'], { cwd: goi });

// bản chơi thử: không có máy chủ tài khoản, vì Google chặn đăng nhập trong khung web của app
chay(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', join(TAM, 'ruot/www'), '--emptyOutDir'], {
  env: { ...process.env, VITE_SUPABASE_URL: '', VITE_SUPABASE_KEY: '', VITE_GIA_LAP: '' },
});

const { version } = JSON.parse(readFileSync(join(GOC, 'package.json'), 'utf8'));
const git = (...a) => execFileSync('git', a, { cwd: GOC, encoding: 'utf8' }).trim();
const soBan = git('rev-list', '--count', 'HEAD');
const tenBan = `${version}.${soBan}-${git('rev-parse', '--short', 'HEAD')}`;

cpSync(join(DAY, 'res'), join(TAM, 'res'), { recursive: true });
chay(aapt2, ['compile', '--dir', join(TAM, 'res'), '-o', join(TAM, 'res.zip')]);
chay(aapt2, [
  'link',
  '-I', ANDROID,
  '--manifest', join(DAY, 'AndroidManifest.xml'),
  '-A', join(TAM, 'ruot'),
  '--min-sdk-version', '26',
  '--target-sdk-version', '34',
  '--version-code', soBan,
  '--version-name', tenBan,
  '-0', 'webp', '-0', 'png', '-0', 'mp3',
  '-o', join(TAM, 'tho.apk'),
  join(TAM, 'res.zip'),
]);
chay(jdk('javac'), ['--release', '11', '-Xlint:-options', '-encoding', 'UTF-8', '-cp', ANDROID, '-d', join(TAM, 'lop'), join(DAY, 'ManGame.java')]);
const lop = readdirSync(join(TAM, 'lop'), { recursive: true }).filter((f) => f.endsWith('.class'));
chay(jdk('java'), ['-cp', R8, 'com.android.tools.r8.D8', '--release', '--min-api', '26', '--lib', ANDROID, '--output', TAM, ...lop.map((f) => join(TAM, 'lop', f))]);

const p12 = join(khoa, 'thu.p12');
const mk = join(khoa, 'mat-khau.txt');
if (!existsSync(p12)) {
  mkdirSync(khoa, { recursive: true });
  writeFileSync(mk, randomBytes(18).toString('hex'));
  chay(jdk('keytool'), ['-genkeypair', '-keystore', p12, '-storetype', 'PKCS12', '-storepass:file', mk, '-alias', 'thu', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000', '-dname', 'CN=Con Duong Ba Chu, OU=Ban thu']);
}
mkdirSync(dirname(ra), { recursive: true });
chay(jdk('java'), ['-Dstdout.encoding=UTF-8', '-cp', APKSIG, join(DAY, 'KyApk.java'), join(TAM, 'tho.apk'), join(TAM, 'classes.dex'), p12, mk, ra]);
rmSync(TAM, { recursive: true, force: true });
console.log(`${ra}\nbản ${tenBan}, ${(statSync(ra).size / 1e6).toFixed(1)} MB`);
