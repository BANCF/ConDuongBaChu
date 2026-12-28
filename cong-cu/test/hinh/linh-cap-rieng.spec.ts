// T121 (docs/119): chụp đủ sáu thần thông Linh cấp riêng dáng (ba nhịp Tụ, Bung, Dư chấn) trên cảnh sạch không hiệu ứng ngoài,
// và đo độ rõ thân nhân vật so với ảnh không chiêu (>= 60% điểm ảnh lệch dưới 60 mức sáng).
import { expect, test, type Page } from '@playwright/test';
import { readPng } from '../png';
import { fullSave, openWorld, playFor, SLOW } from './chung';

interface MocQuyen {
  id: string;
  tu: number;
  bung: number;
  duChan: number;
  /** Mốc kiểm độ rõ thân nhân vật trong nhịp Bung khi mốc bung trùng lúc chim bay ngang hay hai tay khép <= 0,2s */
  kiemBung?: number;
}

const SAU_QUYEN: readonly MocQuyen[] = [
  { id: 'khai_thien', tu: 0.28, bung: 0.82, duChan: 1.68 },
  { id: 'thanh_tieu_loi_dien', tu: 0.22, bung: 0.68, duChan: 1.18 },
  { id: 'tinh_ha', tu: 0.3, bung: 0.95, duChan: 1.95 },
  { id: 'han_tuy_nguyet_dien', tu: 0.26, bung: 0.58, duChan: 1.46 },
  { id: 'kim_o_huy_dien', tu: 0.24, bung: 0.56, kiemBung: 0.8, duChan: 1.18 },
  { id: 'hao_kim_phap_kinh', tu: 0.28, bung: 0.8, kiemBung: 0.62, duChan: 1.32 },
];

const SAN_KHU = 'ct_mon';
const SAN_X = 600;
const SAN_Y = 295;
const CLIP_W = 760;
const CLIP_H = 480;
const KHUNG_W = 48;
const KHUNG_H = 74;
const NGUONG_SANG = 60;

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

interface KetQuaChup {
  file: string;
  hx: number;
  hy: number;
}

/** Đứng giữa bãi tuyết trống của Tuyết Nguyên (không NPC, không đột phá, không vòng đổi công pháp), dựng 5 cọc quanh người */
const danSan = (page: Page, id: string) =>
  page.evaluate(
    ([sx, sy, ma]) => {
      const T = (window as any).T;
      T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: ['kiem', 'dao'] });
      T.prog.mastery = { kiem: 900 };
      T.game.p.weaponIdx = 0;
      T.setRunning(false);
      // Ghi nhận sẵn mã công pháp trước khi bước để stepPowers không nổ vòng đổi công pháp (flourish)
      T.prog.arts.known = { [ma]: { t: 1, x: 0 } };
      T.prog.arts.chu = ma;
      T.prog.arts.phu = [null, null];
      const s = T.powerState();
      s.on = ma;
      s.ready = { [ma]: 1e9 };
      s.fired = {};
      s.orbit = {};

      const g = T.game;
      g.foes = [];
      g.shots = [];
      g.fx = [];
      g.particles = [];
      g.texts = [];
      g.seals = [];
      g.shake = 0;
      g.p.x = sx;
      g.p.y = sy;
      g.p.aim = 0;
      g.p.moving = false;
      g.p.hp = g.p.max * 0.55;
      g.p.mp = g.p.mpMax;
      g.p.shieldHp = 0;
      g.p.link = 1;
      for (const [dx, dy] of [
        [62, -26],
        [88, 2],
        [62, 30],
        [-60, -18],
        [-58, 24],
      ]) {
        T.spawnFoe('coc', sx + dx, sy + dy);
      }
      // Cho camera và trạng thái ổn định hẳn, rồi dọn sạch mọi fx/hạt tồn dư trước khi chụp nền
      for (let i = 0; i < 24; i++) {
        T.stepGame(1 / 60);
      }
      g.fx = [];
      g.particles = [];
      g.texts = [];
      g.shake = 0;
      g.p.hp = g.p.max * 0.55;
      g.p.mp = g.p.mpMax;
      s.ready = {};
      s.fired = {};
    },
    [SAN_X, SAN_Y, id] as [number, number, string],
  );

async function vaoSan(page: Page) {
  await page.evaluate(
    ([khu, sx, sy]) => {
      const T = (window as any).T;
      T.enterZone(khu, null);
      T.game.p.x = sx;
      T.game.p.y = sy;
    },
    [SAN_KHU, SAN_X, SAN_Y] as [string, number, number],
  );
  await playFor(page, 900);
}

/** Đẩy mô phỏng thêm dt giây, kiểm tra trần số vật vẽ rồi chụp khung quanh nhân vật */
async function chupKhung(page: Page, dt: number, duongDan: string): Promise<KetQuaChup> {
  if (dt > 0) {
    const peak = (await page.evaluate((s) => {
      const T = (window as any).T;
      const buoc = Math.max(1, Math.round(s * 60));
      let cao = 0;
      for (let i = 0; i < buoc; i++) {
        T.stepGame(1 / 60);
        cao = Math.max(cao, T.game.fx.length + T.game.shots.length);
      }
      // Ngừng rung ngẫu nhiên giữa các khung vẽ tĩnh để ảnh chụp khớp tọa độ khung thân nhân vật
      T.game.shake = 0;
      return cao;
    }, dt)) as number;
    expect(peak, duongDan).toBeLessThan(220);
  }
  await playFor(page, 120);
  const p = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  const clipX = Math.max(0, Math.min(1280 - CLIP_W, Math.round(p.x - CLIP_W / 2)));
  const clipY = Math.max(0, Math.min(800 - CLIP_H, Math.round(p.y - CLIP_H / 2 - 36)));
  await page.screenshot({
    path: duongDan,
    clip: { x: clipX, y: clipY, width: CLIP_W, height: CLIP_H },
  });
  return {
    file: duongDan,
    hx: Math.max(0, Math.min(CLIP_W - KHUNG_W, Math.round(p.x - clipX - KHUNG_W / 2))),
    hy: Math.max(0, Math.min(CLIP_H - KHUNG_H, Math.round(p.y - clipY - 76))),
  };
}

/** So tỉ lệ điểm ảnh trong khung thân nhân vật lệch dưới 60 mức sáng so với ảnh không chiêu */
function tyLeRoThan(nen: KetQuaChup, chieu: KetQuaChup): number {
  const a = readPng(nen.file);
  const b = readPng(chieu.file);
  let giu = 0;
  let tong = 0;
  for (let dy = 0; dy < KHUNG_H; dy++) {
    for (let dx = 0; dx < KHUNG_W; dx++) {
      const ax = nen.hx + dx;
      const ay = nen.hy + dy;
      const bx = chieu.hx + dx;
      const by = chieu.hy + dy;
      if (ax >= a.w || ay >= a.h || bx >= b.w || by >= b.h) {
        continue;
      }
      const ia = (ay * a.w + ax) * 4;
      const ib = (by * b.w + bx) * 4;
      const la = 0.299 * a.rgba[ia] + 0.587 * a.rgba[ia + 1] + 0.114 * a.rgba[ia + 2];
      const lb = 0.299 * b.rgba[ib] + 0.587 * b.rgba[ib + 1] + 0.114 * b.rgba[ib + 2];
      if (Math.abs(la - lb) < NGUONG_SANG) {
        giu++;
      }
      tong++;
    }
  }
  return tong > 0 ? giu / tong : 0;
}

test.describe('sáu thần thông Linh cấp riêng dáng T121', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const nhom of [SAU_QUYEN.slice(0, 3), SAU_QUYEN.slice(3, 6)]) {
    test(`chụp ba nhịp và đo rõ thân nhân vật: ${nhom.map((q) => q.id).join(', ')}`, async ({ page }, info) => {
      test.setTimeout(120_000 * SLOW);
      // Dựng sẵn bản lưu ở cảnh giới 8 kỳ 4 ngay từ đầu để vào khu không kích hiệu ứng đột phá (cột sáng vàng + bát quái)
      const save = fullSave({ progress: { realm: 8, stage: 4, exp: 0, failStreak: 0 } });
      const errors = await openWorld(page, save);
      await vaoSan(page);
      for (const q of nhom) {
        await danSan(page, q.id);
        // Chụp ảnh gốc không có thần thông để so độ rõ thân nhân vật
        const anhNen = await chupKhung(page, 0, info.outputPath(`${q.id}-khong-chieu.png`));

        const daRa = (await page.evaluate((id) => {
          const T = (window as any).T;
          const s = T.powerState();
          const d = T.POWERS[id];
          const e = T.game.foes[0];
          const ctx = id == 'thanh_tieu_loi_dien' ? { x: e.x, y: e.y, a: 0 } : { e, x: e.x, y: e.y, a: 0 };
          T.firePowers(d.when, ctx);
          return s.fired[id] ?? 0;
        }, q.id)) as number;
        expect(daRa, `${q.id} phải phát chiêu`).toBeGreaterThan(0);

        let moc = 0;
        const chupDen = async (t: number, ten: string) => {
          const dt = Math.max(0.016, t - moc);
          moc = t;
          return chupKhung(page, dt, info.outputPath(`${q.id}-${ten}.png`));
        };

        const anhTu = await chupDen(q.tu, 'tu');
        let anhBung: KetQuaChup;
        let anhKiemBung: KetQuaChup;
        if (q.kiemBung && q.kiemBung < q.bung) {
          anhKiemBung = await chupDen(q.kiemBung, 'bung-ro');
          anhBung = await chupDen(q.bung, 'bung');
        } else if (q.kiemBung && q.kiemBung > q.bung) {
          anhBung = await chupDen(q.bung, 'bung');
          anhKiemBung = await chupDen(q.kiemBung, 'bung-ro');
        } else {
          anhBung = await chupDen(q.bung, 'bung');
          anhKiemBung = anhBung;
        }
        const anhDu = await chupDen(q.duChan, 'du-chan');

        const roTu = tyLeRoThan(anhNen, anhTu);
        const roBung = tyLeRoThan(anhNen, anhKiemBung);
        const roDu = tyLeRoThan(anhNen, anhDu);
        console.log(
          `${q.id} do ro than (tu / bung / du-chan): ${(roTu * 100).toFixed(1)}% / ${(roBung * 100).toFixed(1)}% / ${(roDu * 100).toFixed(1)}%`,
        );
        expect(roTu, `${q.id} nhịp Tụ phải thấy rõ thân nhân vật >= 60%`).toBeGreaterThanOrEqual(0.6);
        expect(roBung, `${q.id} nhịp Bung phải thấy rõ thân nhân vật >= 60%`).toBeGreaterThanOrEqual(0.6);
        expect(roDu, `${q.id} nhịp Dư chấn phải thấy rõ thân nhân vật >= 60%`).toBeGreaterThanOrEqual(0.6);
      }
      expect(errors).toEqual([]);
    });
  }
});
