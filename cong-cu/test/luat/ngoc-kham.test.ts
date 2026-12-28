// Bài kiểm luật Khảm ngọc, ghép ngọc, nguồn rơi, tương tác vỡ/bán/phân giải/tinh luyện và bản lưu 22 lên 23 (T83, docs/91).
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { buyBack, sellGear, sold } from '../../../src/core/da-bao';
import { giaThaoNgoc } from '../../../src/core/gia';
import {
  addNgoc,
  canKham,
  canThaoNgoc,
  ghepHetNgoc,
  ghepNgoc,
  ghepRate,
  kham,
  ngocCapTran,
  ngocCount,
  ngocSlots,
  ngocVal,
  thaoNgoc,
} from '../../../src/core/ngoc-kham';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { cuongHoa, refineUp, salvage } from '../../../src/core/ren';
import { chestLoot, dropLoot } from '../../../src/core/roi';
import { build, game } from '../../../src/core/state';
import { addGear, gearBonus, gearScore } from '../../../src/core/trang-bi';
import { ARTS } from '../../../src/data/cong-phap';
import { GIA_REN } from '../../../src/data/gia';
import { HINH_NET } from '../../../src/data/hinh-net';
import { NGOC_IDS, NGOC_KHAM, NGOC_LO, NGOC_MAX, type NgocId } from '../../../src/data/ngoc-kham';
import { SKILLS } from '../../../src/data/skills';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { nhanVatThu } from '../../../src/dev/nhan-vat-thu';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { open, release, run, seed } from '../san';

const plain = (b: string, g: number, r = 0): GearItem => ({ b, g, r, af: [] });

function vao(hat = 11) {
  setProgress(defaultProgress());
  sold.length = 0;
  open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', hat);
  game.foes = [];
}

afterEach(() => {
  setProgress(defaultProgress());
  sold.length = 0;
  release();
});

describe('dữ liệu 6 loại ngọc khảm', () => {
  it('đủ 6 loại đúng chỉ số, v8, icon nằm trong HINH_NET và ATLAS, tên và màu không trùng dữ liệu có sẵn', () => {
    expect(NGOC_IDS).toHaveLength(6);
    expect(NGOC_LO).toEqual([0, 1, 2, 3]);
    expect(GIA_REN.thao).toBe(0.05);
    expect(NGOC_KHAM.cong).toMatchObject({ s: 'atk', v8: 0.02 });
    expect(NGOC_KHAM.sinh).toMatchObject({ s: 'max', v8: 0.025 });
    expect(NGOC_KHAM.thu).toMatchObject({ s: 'df', v8: 0.05 });
    expect(NGOC_KHAM.bao).toMatchObject({ s: 'crit', v8: 0.01 });
    expect(NGOC_KHAM.chieu).toMatchObject({ s: 'skill', v8: 0.02 });
    expect(NGOC_KHAM.linh).toMatchObject({ s: 'mp', v8: 0.05 });

    const existing = new Set([
      ...Object.values(GEAR).map((d) => d.n),
      ...Object.values(PASSIVES).map((d) => d.n),
      ...Object.values(ARTS).map((d) => d.n),
      ...Object.values(SKILLS).map((d) => d.n),
    ]);
    const names = new Set<string>();
    const colors = new Set<string>();
    for (const id of NGOC_IDS) {
      const d = NGOC_KHAM[id];
      expect(HINH_NET).toContain(d.ic);
      expect(ATLAS[d.ic], d.ic).toBeTruthy();
      expect(existing.has(d.n), `trùng tên ${d.n}`).toBe(false);
      names.add(d.n);
      colors.add(d.c);
    }
    expect(names.size).toBe(6);
    expect(colors.size).toBe(6);
  });
});

describe('khảm, tháo, trần bậc và chỉ số không nhân capFit', () => {
  it('số lỗ theo phẩm, không khảm hai viên cùng loại, tháo trả nguyên viên và trừ linh thạch nhỏ', () => {
    vao();
    expect([0, 1, 2, 3].map((g) => ngocSlots(plain('suong_hoa_kiem', g)))).toEqual([0, 1, 2, 3]);

    prog.gear.eq.wp = plain('suong_hoa_kiem', 0);
    addNgoc('cong', 2, 3);
    addNgoc('bao', 3, 2);
    expect(canKham(prog.gear.eq.wp, 'cong', 2).ok).toBe(false);
    expect(kham({ slot: 'wp' }, 'cong', 2)).toBe(false);

    // Trung phẩm: 1 lỗ
    prog.gear.eq.wp = plain('suong_hoa_kiem', 1);
    expect(kham({ slot: 'wp' }, 'cong', 2)).toBe(true);
    expect(ngocCount('cong', 2)).toBe(2);
    expect(kham({ slot: 'wp' }, 'bao', 3)).toBe(false);

    // Cực phẩm: 3 lỗ, cấm trùng loại
    prog.gear.eq.wp = plain('suong_hoa_kiem', 3);
    expect(kham({ slot: 'wp' }, 'cong', 2)).toBe(true);
    expect(kham({ slot: 'wp' }, 'cong', 2)).toBe(false);
    expect(kham({ slot: 'wp' }, 'bao', 3)).toBe(true);
    expect(prog.gear.eq.wp.ng).toEqual([
      ['cong', 2],
      ['bao', 3],
    ]);

    // Tháo ngọc
    const cost = giaThaoNgoc(prog.gear.eq.wp);
    prog.coin = cost - 1;
    expect(canThaoNgoc(prog.gear.eq.wp, 0)).toBe(false);
    expect(thaoNgoc({ slot: 'wp' }, 0)).toBe(false);

    prog.coin = cost;
    expect(thaoNgoc({ slot: 'wp' }, 0)).toBe(true);
    expect(prog.coin).toBe(0);
    expect(ngocCount('cong', 2)).toBe(2);
    expect(prog.gear.eq.wp.ng).toEqual([['bao', 3]]);
  });

  it('trần bậc 2 + đại cảnh giới; chỉ số ngọc cộng vào gearBonus và gearScore nhưng KHÔNG nhân capFit', () => {
    vao();
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((r) => ngocCapTran(r))).toEqual([3, 4, 5, 6, 7, 8, 8, 8]);

    // Luyện Khí (realm 1) -> trần bậc 3: viên bậc 7 chỉ tính bằng bậc 3
    prog.realm = 1;
    expect(ngocVal('cong', 7, 1)).toBeCloseTo((0.02 * 3) / 8, 8);
    expect(ngocVal('cong', 7, 5)).toBeCloseTo((0.02 * 7) / 8, 8);

    // Món Hoàng cấp (cap 0) ở cảnh giới Hóa Thần (realm 5, capFit = 0.25): phần ngọc KHÔNG nhân capFit
    prog.realm = 5;
    const bare = plain('suong_hoa_kiem', 3);
    prog.gear.eq.wp = bare;
    const baseAtk = gearBonus().stat.atk;
    const baseScore = gearScore(bare);

    addNgoc('cong', 6, 1);
    expect(kham({ slot: 'wp' }, 'cong', 6)).toBe(true);
    const expectedAdd = (0.02 * 6) / 8;
    expect(gearBonus().stat.atk - baseAtk).toBeCloseTo(expectedAdd, 8);
    expect(gearScore(prog.gear.eq.wp)).toBeGreaterThan(baseScore);
  });
});

describe('ghép ngọc chắc chắn, ghép may rủi đo 20.000 lần và ghép hết tới bậc 5', () => {
  it('lên bậc 2..5 chắc chắn 100%; Ghép hết chỉ chạy tới bậc 5', () => {
    vao();
    expect([1, 2, 3, 4, 5, 6, 7].map(ghepRate)).toEqual([100, 100, 100, 100, 70, 55, 40]);

    addNgoc('cong', 1, 81); // 81 bậc 1 -> 27 bậc 2 -> 9 bậc 3 -> 3 bậc 4 -> 1 bậc 5
    addNgoc('cong', 5, 9); // 9 bậc 5 không được đụng bởi Ghép hết
    const made = ghepHetNgoc('cong');
    expect(made).toBe(27 + 9 + 3 + 1);
    expect(ngocCount('cong', 1)).toBe(0);
    expect(ngocCount('cong', 5)).toBe(10);
    expect(ngocCount('cong', 6)).toBe(0);
  });

  it('đo 20.000 lần cho ghép lên bậc 6, 7, 8: đúng tỉ lệ 70, 55, 40% và hỏng mất đúng 1 viên trong 3', () => {
    vao();
    const N = 20_000;
    for (const [bac, want] of [
      [5, 70],
      [6, 55],
      [7, 40],
    ] as const) {
      seed(900 + bac * 19);
      let thang = 0;
      let hong = 0;
      for (let i = 0; i < N; i++) {
        prog.ngoc = { [`cong.${bac}`]: 3 };
        const r = ghepNgoc('cong', bac);
        expect(r.ok).toBe(true);
        if (r.thang) {
          thang++;
          expect(ngocCount('cong', bac)).toBe(0);
          expect(ngocCount('cong', bac + 1)).toBe(1);
        } else {
          hong++;
          // Hỏng mất đúng 1 viên, còn lại 2 viên bậc cũ
          expect(ngocCount('cong', bac)).toBe(2);
          expect(ngocCount('cong', bac + 1)).toBe(0);
        }
      }
      expect(hong).toBeGreaterThan(0);
      const pct = (thang / N) * 100;
      expect(Math.abs(pct - want), `B${bac}->B${bac + 1}: ${pct.toFixed(2)}% vs ${want}%`).toBeLessThan(1.5);
    }
  });
});

describe('nguồn rơi ngọc và tương tác vỡ, phân giải, bán, tinh luyện', () => {
  it('trùm và rương bí cảnh luôn rơi 1 viên bậc max(1, realm - 1); tinh anh ~10% rơi 1 viên bậc 1', () => {
    vao(5);
    const totalNgoc = () => Object.values(prog.ngoc).reduce((a, b) => a + b, 0);

    // Trùm cảnh giới 4 -> rơi 1 viên bậc 3
    dropLoot(game.p.x + 4, game.p.y, 'trum', 4, 1);
    run(3);
    expect(totalNgoc()).toBe(1);
    expect(Object.keys(prog.ngoc)[0].endsWith('.3')).toBe(true);

    // Rương bí cảnh cảnh giới 1 -> rơi 1 viên bậc 1
    prog.ngoc = {};
    chestLoot(game.p.x, game.p.y - 6, 1);
    run(3);
    expect(totalNgoc()).toBe(1);
    expect(Object.keys(prog.ngoc)[0].endsWith('.1')).toBe(true);

    // Tinh anh: đo 300 con, khoảng 10% rơi bậc 1
    prog.ngoc = {};
    for (let i = 0; i < 300; i++) {
      game.fx = [];
      prog.gear.bag = [];
      dropLoot(game.p.x + 2, game.p.y, 'tinhAnh', 3, 1);
      run(0.7);
    }
    const got = totalNgoc();
    expect(got / 300).toBeGreaterThan(0.05);
    expect(got / 300).toBeLessThan(0.16);
    for (const k of Object.keys(prog.ngoc)) {
      expect(k.endsWith('.1')).toBe(true);
    }
  });

  it('món vỡ khi cường hóa thì ngọc mất theo; phân giải, bán, tinh luyện tự trả ngọc về kho', () => {
    vao(13);
    // 1. Vỡ khi cường hóa -> ngọc mất theo
    let vo = false;
    for (let i = 0; i < 200; i++) {
      prog.coin = 500_000;
      prog.mat.yeuCot = 500;
      prog.ngoc = {};
      prog.gear.bag = [
        {
          b: 'loi_van_kiem',
          g: 2,
          r: 12,
          af: [],
          ng: [
            ['cong', 5],
            ['bao', 4],
          ],
        },
      ];
      const kq = cuongHoa({ bag: 0 }, false);
      if (kq.status == 'vo') {
        vo = true;
        expect(prog.ngoc).toEqual({});
        break;
      }
    }
    expect(vo).toBe(true);

    // 2. Phân giải trả ngọc
    prog.ngoc = {};
    prog.gear.bag = [
      {
        b: 'han_ngoc_boi',
        g: 2,
        r: 0,
        af: [],
        ng: [
          ['sinh', 3],
          ['linh', 4],
        ],
      },
    ];
    expect(salvage([0])).toBeGreaterThan(0);
    expect(prog.ngoc).toEqual({ 'sinh.3': 1, 'linh.4': 1 });

    // 3. Bán đồ trả ngọc, và mua lại không nhân đôi ngọc
    prog.ngoc = {};
    prog.coin = 0;
    addGear({ b: 'han_ngoc_boi', g: 2, r: 0, af: [], ng: [['thu', 5]] });
    expect(sellGear([0])).toBeGreaterThan(0);
    expect(prog.ngoc).toEqual({ 'thu.5': 1 });
    expect(buyBack(0)).toBe(true);
    expect(prog.gear.bag[0].ng).toBeUndefined();

    // 4. Tinh luyện trả ngọc của cả 5 món
    prog.ngoc = {};
    prog.coin = 100_000;
    prog.gear.bag = [
      { b: 'han_ngoc_boi', g: 1, r: 0, af: [], ng: [['cong', 2]] },
      { b: 'han_ngoc_boi', g: 1, r: 0, af: [], ng: [['chieu', 3]] },
      plain('han_ngoc_boi', 1),
      plain('han_ngoc_boi', 1),
      plain('han_ngoc_boi', 1),
    ];
    expect(refineUp([0, 1, 2, 3, 4])).not.toBeNull();
    expect(prog.ngoc).toEqual({ 'cong.2': 1, 'chieu.3': 1 });
  });

  it('nhân vật thử bậc Mở hết có 60 viên bậc 5 và 12 viên bậc 7 mỗi loại, chưa khảm sẵn', () => {
    const s = nhanVatThu();
    for (const id of NGOC_IDS) {
      expect(s.progress.ngoc[`${id}.5`]).toBe(60);
      expect(s.progress.ngoc[`${id}.7`]).toBe(12);
    }
    for (const i of [...Object.values(s.progress.gear.eq), ...s.progress.gear.bag]) {
      expect(i?.ng).toBeUndefined();
    }
  });
});

describe('bản lưu 22 lên 23 và kiểm dữ liệu hỏng', () => {
  it('bản 22 nâng lên 23 thêm progress.ngoc rỗng và giữ nguyên đồ cũ; lưu món khảm ngọc đọc lại nguyên vẹn', () => {
    expect(SAVE_VERSION).toBe(25);
    const s = createNewSave(1700000000000, build, 'Lâm Diệp');
    s.progress.coin = 777;
    s.progress.gear.eq.wp = plain('suong_hoa_kiem', 3, 6);
    const old22 = JSON.parse(JSON.stringify(s));
    old22.version = 22;
    delete old22.progress.ngoc;

    const mig = migrateSave(old22);
    expect(mig.status).toBe('ok');
    if (mig.status == 'ok') {
      expect(mig.save.version).toBe(SAVE_VERSION);
      expect(mig.save.progress.coin).toBe(777);
      expect(mig.save.progress.ngoc).toEqual({});
      expect(mig.save.progress.gear.eq.wp?.r).toBe(6);
    }

    s.progress.ngoc = { 'cong.5': 12, 'bao.7': 3 };
    s.progress.gear.eq.wp = {
      b: 'suong_hoa_kiem',
      g: 3,
      r: 6,
      af: [['crit', 0.01]],
      ng: [
        ['cong', 5],
        ['bao', 7],
      ],
    };
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok).toBe(true);
    if (back.ok) {
      expect(back.value.progress.ngoc).toEqual({ 'cong.5': 12, 'bao.7': 3 });
      expect(back.value.progress.gear.eq.wp?.ng).toEqual([
        ['cong', 5],
        ['bao', 7],
      ]);
    }

    const cloned = cloneProgressSave(s.progress);
    cloned.ngoc['cong.5'] = 99;
    cloned.gear.eq.wp!.ng![0][1] = 8;
    expect(s.progress.ngoc['cong.5']).toBe(12);
    expect(s.progress.gear.eq.wp!.ng![0][1]).toBe(5);
  });

  it('loại lạ, quá số lỗ, trùng loại bị gỡ; bậc ngoài 1..8 hoặc sai kiểu báo hỏng', () => {
    const base = createNewSave(1700000000000, build, 'Lâm Diệp');
    const kiem = (patch: (x: any) => void) => {
      const c = JSON.parse(JSON.stringify(base));
      patch(c);
      return validateSave(c);
    };

    // Loại lạ, trùng loại, quá số lỗ trên món Trung phẩm (1 lỗ) -> gỡ sạch còn đúng 1 viên hợp lệ
    const cleaned = kiem((c) => {
      c.progress.ngoc = { 'la_ngoc.2': 5, 'cong.3': 4 };
      c.progress.gear.eq.wp = {
        b: 'suong_hoa_kiem',
        g: 1,
        r: 0,
        af: [],
        ng: [
          ['la_ngoc', 2],
          ['cong', 3],
          ['cong', 4],
          ['bao', 2],
        ],
      };
    });
    expect(cleaned.ok).toBe(true);
    if (cleaned.ok) {
      expect(cleaned.value.progress.ngoc).toEqual({ 'cong.3': 4 });
      expect(cleaned.value.progress.gear.eq.wp?.ng).toEqual([['cong', 3]]);
    }

    // Hạ phẩm (0 lỗ) có ngọc -> gỡ hết ng
    const haClean = kiem((c) => {
      c.progress.gear.bag = [{ b: 'han_ngoc_boi', g: 0, r: 0, af: [], ng: [['cong', 1]] }];
    });
    expect(haClean.ok).toBe(true);
    if (haClean.ok) {
      expect(haClean.value.progress.gear.bag[0].ng).toBeUndefined();
    }

    // Bậc ngoài 1..8 hoặc sai kiểu -> báo hỏng
    for (const badNg of [[['cong', 0]], [['cong', 9]], [['cong', 1.5]], 'bad']) {
      expect(
        kiem((c) => {
          c.progress.gear.bag = [{ b: 'han_ngoc_boi', g: 2, r: 0, af: [], ng: badNg }];
        }).ok,
      ).toBe(false);
    }
    for (const badKho of [{ 'cong.0': 1 }, { 'cong.9': 1 }, { 'cong.3': -1 }, { 'cong.3': 1.2 }, null]) {
      expect(
        kiem((c) => {
          c.progress.ngoc = badKho;
        }).ok,
      ).toBe(false);
    }
  });
});
