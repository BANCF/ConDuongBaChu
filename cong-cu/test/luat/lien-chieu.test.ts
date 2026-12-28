// Bài kiểm luật liên chiêu (T107, docs/114): đủ chỉ tiêu, không trùng, đúng bậc và vũ khí, đúng nhịp chốt/đứt/nghỉ/đổi khu/sân tập, tự hết.
import { describe, expect, it } from 'vitest';
import { hitFoe } from '../../../src/core/damage';
import { dodgeRoll, swapWeapon } from '../../../src/core/hero-actions';
import { lcCua, lcDang, lcGhi, lcGoi, lcMo, lcNghi, lcTrung, lcXoa } from '../../../src/core/lien-chieu';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { skillGrade } from '../../../src/core/vu-ky';
import { ARTS } from '../../../src/data/cong-phap';
import { LC_DONG, LC_MO, LIEN_CHIEU, type LienChieuDef } from '../../../src/data/lien-chieu';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { POWERS } from '../../../src/data/than-thong';
import { Y_CANH } from '../../../src/data/y-canh';
import { castNow } from '../../../src/skills';
import { LC_CHAY } from '../../../src/skills/lien-chieu';
import type { WeaponId } from '../../../src/types';
import { WEAPONS_ALL, damageDuring, dummies, open, run } from '../san';

function setupWorldLc(lc: LienChieuDef, n = 1) {
  setProgress(defaultProgress());
  const w0 = lc.vk[0];
  const w1 = lc.vk[1] ?? (w0 === 'dao' ? 'kiem' : 'dao');
  const maxG = Math.max(...lc.chuoi.map((k) => skillGrade(k)));
  [prog.realm, prog.stage] = TU_VI_CAN[maxG];
  prog.mastery[w0] = 900;
  prog.mastery[w1] = 900;
  for (const k of lc.chuoi) {
    if (SKILLS[k]?.g !== undefined && !prog.books.includes(k)) {
      prog.books.push(k);
    }
  }
  open({ wp: [w0, w1], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'world', n);
  enterZone('bt_nguyen', null);
  refreshHeroStats(true);
  dummies([
    [42, 0],
    [54, 16],
    [54, -16],
    [-36, 6],
  ]);
  lcXoa();
}

function thoaNhip(lc: LienChieuDef) {
  if (lc.nhip === 'danh') {
    lcTrung();
  } else if (lc.nhip === 'luot') {
    dodgeRoll();
    run(0.2);
  } else if (lc.nhip === 'doi') {
    swapWeapon();
  } else if (lc.nhip === 'trang_thai') {
    for (const f of game.foes) {
      f.burn = 3;
      f.slow = 3;
    }
  } else if (lc.nhip === 'lui') {
    game.p.x -= 64;
  }
}

function kiemTuHet(lc: LienChieuDef) {
  setupWorldLc(lc, 1);
  game.fx = [];
  game.seals = [];
  const p = game.p;
  LC_CHAY[lc.ma]({
    ma: lc.ma,
    k: lc.chuoi[lc.chuoi.length - 1],
    el: 'kim',
    c: '#ffd98a',
    a: 0,
    T: game.foes[0],
    x0: p.x,
    y0: p.y,
    tx: game.foes[0].x,
    ty: game.foes[0].y,
    vk: lc.vk,
  });
  expect(game.fx.length, `${lc.ma} có hiệu ứng vẽ`).toBeGreaterThan(0);
  run(3.5);
  expect(game.fx.length, `${lc.ma} mọi vật vẽ cú chốt tự hết`).toBe(0);
  expect(game.seals.length, `${lc.ma} không thêm khí ấn`).toBe(0);
}

describe('luật cơ bản hệ thống liên chiêu (T107)', () => {
  it('mã, tên, chuỗi không trùng; không trùng tên chiêu, công pháp, thần thông, ý cảnh; mọi chiêu có thật, đúng vũ khí, đúng luật bậc, <= 3 liên chiêu/chiêu', () => {
    const usedNames = new Set([
      ...Object.values(SKILLS).map((s) => s.n),
      ...Object.values(ARTS).map((a) => a.n),
      ...Object.values(POWERS).map((p) => p.n),
      ...Object.values(Y_CANH).map((y) => y.n),
    ]);
    const maSet = new Set<string>();
    const tenSet = new Set<string>();
    const chuoiSet = new Set<string>();
    const demChieu = new Map<string, number>();

    for (const lc of LIEN_CHIEU) {
      expect(maSet.has(lc.ma), `trùng mã ${lc.ma}`).toBe(false);
      maSet.add(lc.ma);

      expect(tenSet.has(lc.n), `trùng tên ${lc.n}`).toBe(false);
      tenSet.add(lc.n);
      expect(usedNames.has(lc.n), `${lc.ma} trùng tên đã có: ${lc.n}`).toBe(false);

      const key = lc.chuoi.join('>');
      expect(chuoiSet.has(key), `trùng chuỗi ${key}`).toBe(false);
      chuoiSet.add(key);

      expect(LC_CHAY[lc.ma], `có hàm chốt cho ${lc.ma}`).toBeTypeOf('function');
      expect(lc.chuoi.length === 2 || lc.chuoi.length === 3, lc.ma).toBe(true);
      expect(new Set(lc.chuoi).size, `${lc.ma} không lặp chiêu`).toBe(lc.chuoi.length);
      expect(lc.nghi, `${lc.ma} thời gian nghỉ`).toBe(lc.chuoi.length === 3 ? 20 : 12);
      expect(lc.d, `${lc.ma} mô tả có con số`).toMatch(/\d/);
      expect(lc.d, `${lc.ma} không gạch ngang dài`).not.toMatch(/[—–]/);

      const caps: number[] = [];
      for (let i = 0; i < lc.chuoi.length; i++) {
        const k = lc.chuoi[i];
        expect(SKILLS[k], `${lc.ma} chiêu ${k} có thật`).toBeTruthy();
        expect(SKILLS[k].mon, `${lc.ma} chiêu ${k} không khóa tông môn`).toBeUndefined();
        expect(isCommon(k), `${lc.ma} chiêu ${k} gắn vũ khí`).toBe(false);
        const w = k.split('_')[0] as WeaponId;
        const expectedW = lc.vk.length === 1 ? lc.vk[0] : lc.vk[i];
        expect(w, `${lc.ma} chiêu ${k} đúng vũ khí`).toBe(expectedW);
        caps.push(capOf(skillGrade(k)));
        demChieu.set(k, (demChieu.get(k) ?? 0) + 1);
      }

      const maxCap = Math.max(...caps);
      expect(lc.bac, `${lc.ma} bậc theo chiêu cao nhất`).toBe(maxCap);
      for (const c of caps) {
        expect(c, `${lc.ma} chiêu trong chuỗi cùng bậc hoặc thấp hơn tối đa 1 bậc`).toBeGreaterThanOrEqual(maxCap - 1);
      }
    }

    for (const [k, cnt] of demChieu.entries()) {
      expect(cnt, `chiêu ${k} xuất hiện ${cnt} liên chiêu (tối đa 3)`).toBeLessThanOrEqual(3);
    }
  });

  it('đúng nhịp thì chốt và hiện floatText 1 lần; thiếu nhịp giữa, quá sớm, quá muộn thì đứt; đang nghỉ không chốt lại', () => {
    const lc = LIEN_CHIEU.find((q) => q.ma === 'lc_kiem_h1')!;
    setupWorldLc(lc);
    expect(lcMo(lc.ma)).toBe(true);
    expect(lcCua(lc.chuoi[0]).some((q) => q.ma === lc.ma)).toBe(true);

    // quá sớm (< 0,35s) dù có đòn thường -> đứt
    castNow(lc.chuoi[0], game.foes[0]);
    expect(lcDang()?.ma).toBe(lc.ma);
    expect(lcDang()?.buoc).toBe(1);
    run(0.2);
    lcTrung();
    const resEarly = lcGhi(lc.chuoi[1], game.foes[0]);
    expect(resEarly).toBeNull();
    expect(lcNghi(lc.ma)).toBe(0);

    // thiếu đòn thường giữa dù trong cửa sổ -> đứt
    lcXoa();
    castNow(lc.chuoi[0], game.foes[0]);
    run(0.6);
    const resNoHit = lcGhi(lc.chuoi[1], game.foes[0]);
    expect(resNoHit).toBeNull();

    // quá muộn (> 2,6s) -> đứt
    lcXoa();
    castNow(lc.chuoi[0], game.foes[0]);
    run(0.5);
    lcTrung();
    run(LC_DONG + 0.1);
    expect(lcDang()).toBeNull();
    const resLate = lcGhi(lc.chuoi[1], game.foes[0]);
    expect(resLate).toBeNull();

    // đúng nhịp: mở sau 0,35s, có đòn thường trúng -> chốt!
    lcXoa();
    game.texts = [];
    castNow(lc.chuoi[0], game.foes[0]);
    run(LC_MO + 0.2);
    lcTrung();
    castNow(lc.chuoi[1], game.foes[0]);
    const tenTexts = game.texts.filter((t) => t.s === lc.n);
    expect(tenTexts.length, 'tên liên chiêu hiện đúng 1 lần bằng floatText').toBe(1);
    expect(lcNghi(lc.ma)).toBeGreaterThan(11.5);
    expect(lcDang()).toBeNull();

    // đang nghỉ 12 giây thì không chốt lại được
    run(1);
    castNow(lc.chuoi[0], game.foes[0]);
    run(0.5);
    lcTrung();
    expect(lcGhi(lc.chuoi[1], game.foes[0])).toBeNull();

    // chờ hết nghỉ thì chốt lại được
    run(12);
    expect(lcNghi(lc.ma)).toBe(0);
    castNow(lc.chuoi[0], game.foes[0]);
    run(0.5);
    lcTrung();
    expect(lcGhi(lc.chuoi[1], game.foes[0])).toBe(lc.ma);
  });

  it('đổi khu thì xóa trạng thái; không chạy ở sân tập (train) hay đánh đợt (fight); chưa học đủ chiêu thì lcMo là false', () => {
    const lc = LIEN_CHIEU.find((q) => q.ma === 'lc_kiem_h1')!;
    setupWorldLc(lc);
    // bỏ sách kiem_vu -> lcMo = false
    prog.books = [];
    expect(lcMo(lc.ma)).toBe(false);
    prog.books = ['kiem_vu'];
    expect(lcMo(lc.ma)).toBe(true);

    // vào khu khác -> xóa trạng thái đang nối và nghỉ
    castNow(lc.chuoi[0], game.foes[0]);
    expect(lcDang()).not.toBeNull();
    enterZone('bt_thon', null);
    expect(lcDang()).toBeNull();
    expect(lcNghi(lc.ma)).toBe(0);

    // sân tập (train) không chạy
    open({ wp: ['kiem'], root: ['kim'], path: ['linh'] }, 'train', 1);
    dummies([[42, 0]]);
    castNow(lc.chuoi[0], game.foes[0]);
    expect(lcDang()).toBeNull();
    run(0.6);
    lcTrung();
    expect(lcGhi(lc.chuoi[1], game.foes[0])).toBeNull();

    // fight không chạy
    open({ wp: ['kiem'], root: ['kim'], path: ['linh'] }, 'fight', 1);
    expect(lcGhi(lc.chuoi[0])).toBeNull();
    expect(lcDang()).toBeNull();
  });

  it('Mẻ 1: đủ 12 liên chiêu Hoàng và Huyền (mỗi vũ khí 2), mọi cú chốt chạy thật, tăng sát thương và tự hết', () => {
    const me1 = LIEN_CHIEU.filter((q) => q.loai === 'hoang_huyen');
    expect(me1.length).toBe(12);
    for (const w of WEAPONS_ALL) {
      const ds = me1.filter((q) => q.vk.length === 1 && q.vk[0] === w);
      expect(ds.length, `vũ khí ${w} có 2 liên chiêu Hoàng/Huyền`).toBe(2);
    }

    for (const lc of me1) {
      setupWorldLc(lc, 1);
      const dmgWith = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt`).toBeGreaterThan(0);
      expect(dmgWith, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('Mẻ 2: đủ 6 liên chiêu Địa cấp (mỗi vũ khí 1), mọi cú chốt chạy thật và tự hết', () => {
    const me2 = LIEN_CHIEU.filter((q) => q.loai === 'dia');
    expect(me2.length).toBe(6);
    for (const w of WEAPONS_ALL) {
      expect(me2.filter((q) => q.vk.length === 1 && q.vk[0] === w).length, w).toBe(1);
    }
    for (const lc of me2) {
      expect(lc.bac, lc.ma).toBe(2);
      setupWorldLc(lc, 1);
      const dmg = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt`).toBeGreaterThan(0);
      expect(dmg, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('Mẻ 3: đủ 6 liên chiêu Thiên cấp (mỗi vũ khí 1), mọi cú chốt chạy thật và tự hết', () => {
    const me3 = LIEN_CHIEU.filter((q) => q.loai === 'thien');
    expect(me3.length).toBe(6);
    for (const w of WEAPONS_ALL) {
      expect(me3.filter((q) => q.vk.length === 1 && q.vk[0] === w).length, w).toBe(1);
    }
    for (const lc of me3) {
      expect(lc.bac, lc.ma).toBe(3);
      setupWorldLc(lc, 1);
      const dmg = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt`).toBeGreaterThan(0);
      expect(dmg, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('Mẻ 4: đủ 6 liên chiêu Linh cấp (mỗi vũ khí 1), mọi cú chốt chạy thật và tự hết', () => {
    const me4 = LIEN_CHIEU.filter((q) => q.loai === 'linh');
    expect(me4.length).toBe(6);
    for (const w of WEAPONS_ALL) {
      expect(me4.filter((q) => q.vk.length === 1 && q.vk[0] === w).length, w).toBe(1);
    }
    for (const lc of me4) {
      expect(lc.bac, lc.ma).toBe(4);
      setupWorldLc(lc, 1);
      const dmg = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt`).toBeGreaterThan(0);
      expect(dmg, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('Mẻ 5: đủ 6 liên chiêu Bộ ba (3 chiêu từ Địa cấp trở lên, nghỉ 20s), đủ 2 nhịp mới chốt và tự hết', () => {
    const me5 = LIEN_CHIEU.filter((q) => q.loai === 'bo_ba');
    expect(me5.length).toBe(6);
    for (const w of WEAPONS_ALL) {
      expect(me5.filter((q) => q.vk.length === 1 && q.vk[0] === w).length, w).toBe(1);
    }
    for (const lc of me5) {
      expect(lc.chuoi.length, lc.ma).toBe(3);
      expect(lc.bac, lc.ma).toBeGreaterThanOrEqual(2);
      expect(lc.nghi, lc.ma).toBe(20);
      setupWorldLc(lc, 1);
      // thiếu nhịp giữa bước 2 và bước 3 thì đứt
      castNow(lc.chuoi[0], game.foes[0]);
      run(0.5);
      thoaNhip(lc);
      castNow(lc.chuoi[1], game.foes[0]);
      expect(lcDang()?.buoc, `${lc.ma} sang bước 2`).toBe(2);
      run(0.5);
      expect(lcGhi(lc.chuoi[2], game.foes[0]), `${lc.ma} thiếu nhịp giữa bước 2-3 phải đứt`).toBeNull();

      // đủ cả 2 nhịp giữa -> chốt, nghỉ 20s
      lcXoa();
      const dmg = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[2], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt nghỉ ~20s`).toBeGreaterThan(15);
      expect(dmg, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('Mẻ 6: đủ 12 liên chiêu Đổi binh (12 cặp vũ khí khác nhau), không đổi vũ khí thì đứt, đổi tay thì chốt; tổng đủ 48 liên chiêu', () => {
    expect(LIEN_CHIEU.length, 'tổng đủ 48 liên chiêu').toBe(48);
    const me6 = LIEN_CHIEU.filter((q) => q.loai === 'doi_binh');
    expect(me6.length).toBe(12);
    const capSet = new Set<string>();
    for (const lc of me6) {
      expect(lc.vk.length, lc.ma).toBe(2);
      expect(lc.vk[0], lc.ma).not.toBe(lc.vk[1]);
      expect(lc.nhip, lc.ma).toBe('doi');
      const pairKey = [...lc.vk].sort().join('+');
      expect(capSet.has(pairKey), `${lc.ma} trùng cặp vũ khí ${pairKey}`).toBe(false);
      capSet.add(pairKey);

      setupWorldLc(lc, 1);
      // không đổi vũ khí -> đứt
      castNow(lc.chuoi[0], game.foes[0]);
      run(0.5);
      expect(lcGhi(lc.chuoi[1], game.foes[0]), `${lc.ma} không đổi vũ khí phải đứt`).toBeNull();

      // đổi vũ khí đúng nhịp -> chốt
      lcXoa();
      game.p.weaponIdx = 0;
      const dmg = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        run(0.5);
        thoaNhip(lc);
        castNow(lc.chuoi[1], game.foes[0]);
        run(4);
      });
      expect(lcNghi(lc.ma), `${lc.ma} đã chốt`).toBeGreaterThan(0);
      expect(dmg, `${lc.ma} gây sát thương`).toBeGreaterThan(0);
      kiemTuHet(lc);
    }
  });

  it('kiếm ấn tự bay ra trúng quái không tính là đòn thường: chỉ ra chiêu thì chưa đủ nhịp, chém một nhát thì đủ', () => {
    for (const lc of LIEN_CHIEU.filter((q) => q.nhip === 'danh' && q.vk[0] === 'kiem')) {
      setupWorldLc(lc, 3);
      let san = false;
      const mat = damageDuring(() => {
        castNow(lc.chuoi[0], game.foes[0]);
        for (let i = 0; i < 24; i++) {
          run(0.1);
          san ||= !!lcGoi()?.san && lcGoi()?.ma === lc.ma;
        }
      });
      expect(mat, `${lc.ma} chiêu có trúng`).toBeGreaterThan(0);
      expect(san, `${lc.ma} chưa chém thường mà đã đủ nhịp`).toBe(false);

      setupWorldLc(lc, 3);
      castNow(lc.chuoi[0], game.foes[0]);
      run(0.9);
      hitFoe(game.foes[0], 1, null);
      expect(lcGoi()?.san, `${lc.ma} đã chém thường`).toBe(true);
    }
  });
});
