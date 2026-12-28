// Quay phim cho trang giới thiệu (T120). FFMPEG=<đường dẫn> GOC=<trang game> node quay.mjs <canh.json> <thư mục ra> [thu]: quay từ game, đồng hồ game do máy quay giữ nên khung nào cũng đủ.
// thu: chỉ ra tấm ghép các khung để chọn cảnh; không có thì ra <ten>.mkv (không mất nét) để nén sau.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const FF = process.env.FFMPEG ?? 'ffmpeg';
const GOC = process.env.GOC ?? 'http://localhost:5180/';
// Nén: ffmpeg -vf scale=960:540:out_range=tv:out_color_matrix=bt709,format=yuv420p -color_range tv (kèm ba cờ bt709) -c:v libvpx-vp9 hai lượt,
// crf 47 cho binh khí, 45 cho công pháp, không tiếng. Để dải màu pc thì card đồ họa báo lỗi giải mã.
const [file, ra, che] = process.argv.slice(2);
const thu = che === 'thu';
let canh = JSON.parse(readFileSync(file, 'utf8'));
if (process.env.K) canh = canh.filter((c) => process.env.K.split(',').includes(c.ten));
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11'] });
for (const c of canh) {
  const cx = await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
  const p = await cx.newPage();
  const t0 = Date.now();
  p.on('pageerror', (e) => console.log(c.ten, 'LỖI', e.message));
  await p.addInitScript(
    ({ chon }) => {
      localStorage.setItem('thu.chon', JSON.stringify(chon));
      CanvasRenderingContext2D.prototype.fillText = () => {};
      CanvasRenderingContext2D.prototype.strokeText = () => {};
      const pn = performance.now.bind(performance),
        dn = Date.now.bind(Date),
        raf = window.requestAnimationFrame.bind(window),
        caf = window.cancelAnimationFrame.bind(window);
      let giu = false,
        v = 0,
        g = 0,
        d = 0,
        hang = new Map(),
        id = 1e9;
      performance.now = () => (giu ? g + v : pn());
      Date.now = () => (giu ? d + v : dn());
      window.requestAnimationFrame = (f) => {
        if (!giu) return raf((t) => (giu ? hang.set(++id, f) : f(t)));
        hang.set(++id, f);
        return id;
      };
      window.cancelAnimationFrame = (i) => {
        hang.delete(i);
        caf(i);
      };
      window.__giu = () => {
        g = pn();
        d = dn();
        giu = true;
      };
      window.__buoc = (ms) => {
        v += ms;
        const h = [...hang.values()];
        hang.clear();
        for (const f of h) f(g + v);
      };
    },
    {
      chon: {
        realm: 8,
        stage: 4,
        muc: 'full',
        org: c.org ?? 'tien',
        beast: 'ho_ly',
        path: ['linh', 'the', 'hon'],
        root: c.root,
        wp: c.wp,
      },
    },
  );
  await p.goto(GOC + '?thu&nhanvat');
  p.setDefaultTimeout(12000);
  await p.getByRole('button', { name: 'Vào bằng nhân vật thử' }).click();
  await p.waitForSelector('#game:not([hidden])');
  await p.waitForTimeout(900);
  await p.evaluate(({ khu, x, y }) => window.T.enterZone(khu, null, '', x ? { x, y } : undefined), c);
  await p
    .waitForFunction(
      (z) => window.T.world?.zone?.id === z && !window.T.game?.travel?.loading && !window.T.game?.travel?.fade,
      c.khu,
      { timeout: 15000 },
    )
    .catch(() => console.log('chậm', c.khu));
  await p.addStyleTag({
    content:
      '#game>*:not(#cv):not(canvas),.hud,#hit,#stick,#tips,#viec,#news,#fade,dialog{opacity:0!important}*{cursor:none!important}',
  });
  const o = await p.evaluate(({ gio, art, x, quai, mac, giuDo }) => {
    const T = window.T,
      g = T.game;
    if (!giuDo)
      for (const k of Object.keys(T.prog.gear.eq))
        if (!/^wp/.test(k)) T.unequipGear(k);
        else T.prog.gear.eq[k].g = (T.prog.gear.eq[k].g >> 2) * 4 + 1;
    T.prog.nt.mac = {};
    for (const m of mac ?? []) T.wearNt(m);
    const zo = T.getZoomOptions().find((z) => z.zoom === 3);
    if (zo) T.setZoomLevel(zo.level);
    T.fixSky(gio ?? { h: 20, n: 'trời quang' });
    const a = T.prog.arts;
    a.chu = art ?? null;
    a.phu = [null, null];
    T.build.root.length > 1 && 0;
    g.p.thu = null;
    T.prog.thu && ((T.prog.thu.linh = null), (T.prog.thu.cuoi = false));
    T.prog.di && (T.prog.di.dung = null);
    T.emit('loadout');
    T.emit('progress');
    if (!x) {
      const f = g.foes.find((e) => !e.dead);
      if (f) {
        g.p.x = f.x;
        g.p.y = f.y + 30;
      }
    }
    const co = [...new Set(g.foes.filter((e) => e.loai && !/boss/.test(e.k) && e.r < 16).map((e) => e.loai))];
    const lo = quai ?? (co.length ? co : ['tuyet_vien']);
    g.foes.length = 0;
    window.__bay = (n, R, dx = 0, dy = 0) => {
      g.foes.length = 0;
      for (let i = 0; i < n; i++) {
        const a = (i * 6.283) / n + 0.4;
        const e = T.spawnFoe('da', g.p.x + dx + Math.cos(a) * R, g.p.y + dy + Math.sin(a) * R * 0.62, lo[i % lo.length]);
        e.born = 0;
        e.aggro = true;
        e.hp = e.max = 1e9;
        e.at = 0;
      }
    };
    return [
      T.getZoomOptions()
        .map((z) => JSON.stringify(z))
        .join(),
      T.world.zone.name,
      lo.join(),
      g.p.x | 0,
      g.p.y | 0,
    ];
  }, c);
  await p.waitForTimeout(700);
  console.log(c.ten, o.join(' | '));
  await p.evaluate(() => window.__giu());
  let ff,
    ghi = [];
  const cao = [];
  if (!thu) {
    ff = spawn(
      FF,
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libx264',
        '-qp',
        '8',
        '-preset',
        'veryfast',
        '-pix_fmt',
        'yuv444p',
        `${ra}/${c.ten}.mkv`,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
  }
  let k = 0;
  const moc = [];
  for (const s of c.shot) {
    if (s.nut) moc.push([+(k / 30).toFixed(2), s.nut]);
    await p.evaluate((s) => {
      const T = window.T,
        g = T.game,
        q = g.p;
      q.cd = {};
      q.mp = q.mpMax;
      q.hp = q.max;
      if (s.bay) window.__bay(...s.bay);
      if (s.huong !== undefined) q.aim = s.huong;
      window.__lam = s;
      window.__dem = 0;
    }, s);
    if (k || s.doi)
      await p.evaluate(async (d) => {
        const T = window.T,
          g = T.game,
          bs = g.foes.slice();
        g.foes.length = 0;
        for (let i = 0; i < d * 60; i++) {
          g.p.hp = g.p.max;
          window.__buoc(1000 / 60);
        }
        g.foes.push(...bs);
        for (const e of bs) e.stun = 0;
      }, s.doi ?? 4);
    const n = Math.round(s.giay * 30);
    for (let i = 0; i < n; i++) {
      await p.evaluate(
        ({ i, cham, nhanh }) => {
          const T = window.T,
            g = T.game,
            q = g.p,
            s = window.__lam;
          q.hp = q.max;
          q.mp = q.mpMax;
          q.guc = 0;
          for (const e of g.foes) {
            e.hp = e.max = 1e9;
            e.st = 'go';
            e.t = 9;
          }
          const T0 = () => {
            let m = null,
              md = 1e9;
            for (const e of g.foes) {
              const d = Math.hypot(e.x - q.x, e.y - q.y);
              if (d < md) {
                md = d;
                m = e;
              }
            }
            return m ?? { x: q.x + 60, y: q.y, r: 0, none: true };
          };
          for (const [t, viec, ...a] of s.lam ?? [])
            if (i === Math.round(t * 30)) {
              if (viec === 'chieu') {
                const m = a[1] ? { x: q.x + a[1], y: q.y + (a[2] ?? 0), r: 0 } : T0();
                q.aim = Math.atan2(m.y - q.y, m.x - q.x);
                T.castNow(a[0], m);
              }
              if (viec === 'an') T.seedSeals(a[0], a[1] ?? 4);
              if (viec === 'van') {
                T.prog.arts.chu = null;
                T.stepGame(1 / 60);
                T.prog.arts.chu = a[0];
                T.prog.arts.known[a[0]] ??= { t: 9, x: 0 };
                T.emit('loadout');
              }
              if (viec === 'than') {
                const st = T.powerState();
                st.ready = {};
                const e = T0();
                q.aim = Math.atan2(e.y - q.y, e.x - q.x);
                for (let z = 0; z < (a[1] ?? 1); z++)
                  T.firePowers(a[0], { a: q.aim, ...(a[0] === 'ha' || a[0] === 'bao' ? { e, x: e.x, y: e.y } : {}) });
              }
              if (viec === 'luot') {
                q.dashCd = 0;
                T.dodgeRoll();
              }
              if (viec === 'nang') T.releaseHeavy(2, q.aim, T0());
              if (viec === 'js') new Function('T', 'g', 'q', 'a', a[0])(T, g, q, a);
            }
          if (s.danh && i / 30 >= (s.danh[0] ?? 0) && i / 30 < (s.danh[1] ?? 99)) T.heroAttack();
          const w = window.__buoc;
          if (cham) {
            w(1000 / 60);
          } else if (nhanh) {
            for (let z = 0; z < 4; z++) w(1000 / 60);
          } else {
            w(1000 / 60);
            w(1000 / 60);
          }
        },
        {
          i,
          cham: s.cham && i / 30 >= s.cham[0] && i / 30 < s.cham[1],
          nhanh: s.nhanh && i / 30 >= s.nhanh[0] && i / 30 < s.nhanh[1],
        },
      );
      if (!thu || k % 9 === 4) {
        const j = await p.screenshot({
          type: 'jpeg',
          quality: thu ? 80 : 97,
          ...(s.can
            ? {
                clip: {
                  x: 480 * (1 - s.can) + (s.lx ?? 0),
                  y: 270 * (1 - s.can) + (s.ly ?? 0),
                  width: 960 * s.can,
                  height: 540 * s.can,
                },
              }
            : {}),
        });
        if (thu) cao.push(j);
        else if (!ff.stdin.write(j)) await new Promise((r) => ff.stdin.once('drain', r));
      }
      k++;
    }
  }
  if (ff) {
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
  } else {
    const g = spawn(
      FF,
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        '-vf',
        `scale=480:270,tile=5x${Math.ceil(cao.length / 5)}`,
        '-frames:v',
        '1',
        '-update',
        '1',
        `${ra}/${c.ten}-thu.jpg`,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    for (const j of cao) g.stdin.write(j);
    g.stdin.end();
    await new Promise((r) => g.on('close', r));
  }
  console.log(c.ten, k, 'khung', JSON.stringify(moc), (((Date.now() - t0) / 1000) | 0) + 's');
  await cx.close();
}
await b.close();
