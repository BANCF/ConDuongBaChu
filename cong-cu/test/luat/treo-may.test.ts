// Treo máy ngồi thiền (T102, docs/109): nhịp so với đi săn, giờ đủ nhịp mỗi ngày, bế quan lúc rời máy, bản lưu 23 lên 24.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { emit } from '../../../src/core/events';
import { DAY, dayOf, fixNow, now, setNow } from '../../../src/core/gio';
import { keys } from '../../../src/core/input';
import { addLinhKhi, danDienCap, defaultProgress, expNeed, killExp, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { canMeditate, isMeditating, startThien, stopThien, thienSo } from '../../../src/core/thien';
import { chuGio, hapThu, nhipSan, nhipTroi, thieuVienMan, treoCon, xuatQuan } from '../../../src/core/treo-may';
import { BE_QUAN_MAX, SAN_MOI_PHUT, TREO_BAC, TREO_NGAY, TREO_NO, TREO_PHAN, TREO_TROI } from '../../../src/data/treo-may';
import { EXP_NEED } from '../../../src/data/tu-vi';
import { migrateSave } from '../../../src/save/migrate';
import { cloneProgressSave, createNewSave, SAVE_VERSION } from '../../../src/save/schema';
import { open, release, run } from '../san';

const GIO = 3600;
/** 8 giờ sáng 27/12/2026 theo giờ máy */
const SANG = new Date(2026, 11, 27, 8).getTime();

/** Ngồi được: vào thế giới, dọn quái, hết giờ vừa bị đánh */
function vao() {
  open({ reg: 'tuyet', root: ['hoa'], org: 'tien', path: ['linh'] }, 'world', 5);
  game.foes.length = 0;
  game.t = 100;
  game.zoneBanner = null;
}

beforeEach(() => {
  setProgress(defaultProgress());
  fixNow(SANG);
  vao();
});

afterEach(() => {
  stopThien();
  setProgress(defaultProgress());
  fixNow(null);
  setNow(0);
  release();
});

describe('nhịp hấp thu', () => {
  it('mốc đi săn đúng bằng 27 con cùng kỳ mỗi phút, đủ 8 bậc, 4 kỳ và 3 kiểu linh căn', () => {
    for (let realm = 1; realm <= 8; realm++)
      for (let stage = 1; stage <= 4; stage++)
        for (const roots of [1, 2, 3]) {
          Object.assign(prog, { realm, stage });
          const con = killExp({ realm, stage, cls: 'thuong' }, { org: 'tien', roots });
          expect(nhipSan(realm, stage, roots) * 60).toBeCloseTo(con * SAN_MOI_PHUT, 6);
        }
  });

  it('ngồi một đêm tám tiếng ở nơi vừa được chừng nửa bậc là cùng, bậc nào cũng vậy', () => {
    const dem = (TREO_NGAY + 2 * GIO * TREO_NO) * TREO_PHAN;
    for (let r = 1; r <= 8; r++) {
      const san = EXP_NEED[r - 1].reduce((t, n, s) => t + n / nhipSan(r, s + 1, 1), 0);
      const phan = (dem * TREO_BAC[r - 1]) / san;
      expect(phan, `bậc ${r}`).toBeGreaterThan(0.15);
      expect(phan, `bậc ${r}`).toBeLessThan(0.52);
    }
  });

  it('không trợ gì thì bằng một phần mười đi săn; cộng hết linh tuyền, công pháp, linh thú cũng không quá trần', () => {
    prog.realm = 5;
    game.p.thienMul = 1;
    expect(nhipTroi() / nhipSan()).toBeGreaterThanOrEqual(TREO_PHAN * TREO_TROI[0]);
    game.p.thienMul = 50;
    expect(nhipTroi() / nhipSan()).toBeCloseTo(TREO_PHAN * TREO_TROI[1], 9);
    expect(TREO_PHAN * TREO_TROI[1]).toBeLessThan(0.2);
    game.p.thienMul = 0.0001;
    expect(nhipTroi() / nhipSan()).toBeCloseTo(TREO_PHAN * TREO_TROI[0], 9);
  });

  it('treo trọn một ngày không bằng hai giờ rưỡi đi săn, ở nơi vừa thì chưa tới một giờ rưỡi', () => {
    const ngay = (TREO_NGAY + (24 * GIO - TREO_NGAY) * TREO_NO) * TREO_PHAN;
    expect(ngay / GIO).toBeLessThan(1.5);
    expect((ngay * TREO_TROI[1]) / GIO).toBeLessThan(2.5);
  });

  it('hết giờ đủ nhịp thì chậm còn một phần năm; sang ngày mới lại đủ', () => {
    prog.realm = 8;
    expect(treoCon()).toBe(TREO_NGAY);
    expect(hapThu(TREO_NGAY, 1)).toBeCloseTo(TREO_NGAY, 6);
    expect(treoCon()).toBe(0);
    expect(hapThu(1000, 1)).toBeCloseTo(1000 * TREO_NO, 6);
    fixNow(SANG + DAY);
    expect(treoCon()).toBe(TREO_NGAY);
  });

  it('vặn đồng hồ lùi không được thêm giờ; sổ lỡ ghi ngày xa thì kéo về hôm nay', () => {
    hapThu(TREO_NGAY, 0.001);
    fixNow(SANG - DAY);
    expect(treoCon()).toBe(0);
    prog.treo.ngay = 20991231;
    expect(treoCon()).toBe(0);
    expect(prog.treo.ngay).toBe(dayOf());
  });

  it('dừng ở Viên mãn: không vượt mốc, không tự đột phá, không tốn thêm giờ', () => {
    expect(thieuVienMan()).toBe(EXP_NEED[0].reduce((a, b) => a + b, 0));
    expect(hapThu(100, 1e6)).toBe(EXP_NEED[0].reduce((a, b) => a + b, 0));
    expect([prog.realm, prog.stage, prog.exp]).toEqual([1, 4, expNeed()]);
    const con = treoCon();
    expect(hapThu(100, 1e6)).toBe(0);
    expect(treoCon()).toBe(con);
  });
});

describe('ngồi trong game', () => {
  it('đan điền trống vẫn được tu vi; có linh khí thì luyện linh khí trước', () => {
    expect(canMeditate()).toBe(true);
    expect(startThien()).toBe(true);
    run(10);
    expect(prog.exp).toBeCloseTo(nhipTroi() * 10, 1);
    expect(thienSo()!.duoc).toBeCloseTo(prog.exp, 6);
    const [exp, con] = [prog.exp, treoCon()];
    addLinhKhi(danDienCap());
    run(2);
    expect(prog.exp - exp).toBeGreaterThan(nhipTroi() * 2 * 3);
    expect(treoCon()).toBe(con);
  });

  it('bị đánh hay bước đi thì đứt, mốc giờ xóa ngay nên không ăn bù', () => {
    startThien();
    run(1);
    expect(prog.treo.moc).toBe(now());
    emit('hurt');
    expect(isMeditating()).toBe(false);
    expect(prog.treo.moc).toBe(0);
    game.t += 10;
    startThien();
    keys.KeyD = 1;
    run(0.1);
    keys.KeyD = 0;
    expect(prog.treo.moc).toBe(0);
  });

  it('ẩn tab một giờ rồi quay lại: vẫn đang ngồi, được đúng phần một giờ, có báo', () => {
    startThien();
    run(0.1);
    const [thieu, nhip] = [thieuVienMan(), nhipTroi(false)];
    fixNow(SANG + GIO * 1000);
    run(0.02);
    expect(isMeditating()).toBe(true);
    expect(thieu - thieuVienMan()).toBeGreaterThan(nhip * GIO * 0.99);
    expect(thieu - thieuVienMan()).toBeLessThan(nhip * GIO * 1.01);
    expect(game.zoneBanner?.name).toBe('Xuất quan');
    expect(game.zoneBanner?.sub).toContain('1 giờ');
    expect(thienSo()!.t).toBeGreaterThan(GIO);
  });
});

describe('bế quan lúc tắt game', () => {
  it('mốc giờ nằm trong bản lưu; vào lại thì tính bù một lần, tối đa mười giờ', () => {
    prog.realm = 8;
    startThien();
    run(0.1);
    const luu = cloneProgressSave(prog);
    expect(luu.treo.moc).toBe(SANG);
    stopThien();
    setProgress({ ...defaultProgress(), ...luu } as typeof prog);
    vao();
    fixNow(SANG + 3 * DAY);
    const [thieu, nhip] = [thieuVienMan(), nhipTroi(false)];
    run(0.02);
    const duoc = thieu - thieuVienMan();
    expect(duoc).toBeCloseTo(nhip * (TREO_NGAY + (BE_QUAN_MAX - TREO_NGAY) * TREO_NO), 0);
    expect(isMeditating()).toBe(false);
    expect(prog.treo.moc).toBe(0);
    run(0.1);
    expect(thieu - thieuVienMan()).toBe(duoc);
  });

  it('chờ dòng tên khu tan rồi mới báo; ngồi xuống sớm hơn thì tính bù trước', () => {
    prog.treo.moc = SANG - GIO * 1000;
    game.zoneBanner = { name: 'Tuyết Khê Thôn', sub: '', t: 2 };
    run(0.02);
    expect(prog.exp).toBe(0);
    startThien();
    expect(prog.exp).toBeGreaterThan(0);
    expect(prog.treo.moc).toBe(SANG);
  });

  it('mốc ở tương lai (đồng hồ vặn lùi) thì không được gì và không trừ', () => {
    prog.treo.moc = SANG + GIO * 1000;
    expect(xuatQuan()).toBe(0);
    expect(prog.exp).toBe(0);
    expect(prog.treo.moc).toBe(0);
  });

  it('chữ giờ phút', () => {
    expect([59, 60, 3600, 3900, 36000].map(chuGio)).toEqual(['0 phút', '1 phút', '1 giờ', '1 giờ 5 phút', '10 giờ']);
  });
});

describe('bản lưu 24', () => {
  it('bản 23 nâng lên có sổ trống, phần khác giữ nguyên; sổ hỏng thì báo lỗi', () => {
    expect(SAVE_VERSION).toBe(26);
    const cu = JSON.parse(JSON.stringify(createNewSave(1, undefined, 'Thử')));
    cu.version = 23;
    delete cu.progress.treo;
    const kq = migrateSave(cu);
    expect(kq.status).toBe('ok');
    if (kq.status == 'ok') {
      expect(kq.save.progress.treo).toEqual({ ngay: 0, dung: 0, moc: 0 });
      const hong = JSON.parse(JSON.stringify(kq.save));
      hong.progress.treo = { ngay: 1, dung: -5, moc: 0 };
      expect(migrateSave(hong).status).toBe('corrupt');
    }
  });
});
