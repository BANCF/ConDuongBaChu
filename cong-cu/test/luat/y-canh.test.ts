// Bài kiểm luật ý cảnh vũ kỹ (T105, docs/111): bảng dữ liệu, điều kiện mở, giá chọn đổi, không chạy ở sân tập, từng ý cảnh chạy đúng mô tả.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { chonYc, giaYc, ycCua, ycMo } from '../../../src/core/y-canh';
import { ARTS } from '../../../src/data/cong-phap';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { SKILLS_BO } from '../../../src/data/bo';
import { Y_CANH, YC_CHIEU, YC_GIA } from '../../../src/data/y-canh';
import { castNow } from '../../../src/skills';
import { YC_CHAY } from '../../../src/skills/y-canh';
import type { WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, run } from '../san';

const weaponOf = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

function setupWorld(k: string, rank: 0 | 1 | 2 | 3, ma?: string, n = 1) {
  setProgress(defaultProgress());
  const w = weaponOf(k);
  const g = SKILLS[k].g ?? 0;
  [prog.realm, prog.stage] = TU_VI_CAN[g];
  prog.books.push(k);
  prog.skillXp[k] = [0, 25, 80, 200][rank];
  if (ma) {
    prog.yc[k] = ma;
  }
  open({ wp: [w], root: ['hoa'], path: ['linh', 'the', 'hon'] }, 'world', n);
  enterZone('bt_nguyen', null);
  refreshHeroStats(true);
  dummies([
    [36, 0],
    [48, 16],
    [48, -16],
    [-36, 6],
  ]);
  seedSeals(w, 3);
}

function avgDmg(k: string, rank: 2 | 3, ma: string | undefined, giay: number, burn = false): number {
  let tong = 0;
  for (const n of [1, 2]) {
    setupWorld(k, rank, ma, n);
    if (burn) {
      game.foes.forEach((f) => (f.burn = 3));
    }
    tong += damageDuring(() => {
      castNow(k, game.foes[0]);
      run(giay);
    });
  }
  return tong / 2;
}

describe('luật cơ bản ý cảnh vũ kỹ (T105)', () => {
  it('mã ý cảnh tối đa 8 ký tự, không trùng tên vũ kỹ/công pháp, mọi chiêu đã gán đều có đúng 2 ý cảnh khác hướng cùng bậc', () => {
    const usedNames = new Set([...Object.values(SKILLS).map((s) => s.n), ...Object.values(ARTS).map((a) => a.n)]);
    for (const [id, yc] of Object.entries(Y_CANH)) {
      expect(id.length, id).toBeLessThanOrEqual(8);
      expect(YC_CHAY[id], `có hàm chạy cho ${id}`).toBeTypeOf('function');
      expect(usedNames.has(yc.n), `${id} trùng tên đã có: ${yc.n}`).toBe(false);
    }
    for (const [k, pair] of Object.entries(YC_CHIEU)) {
      expect(SKILLS[k]?.g, `chiêu ${k} có g`).not.toBeUndefined();
      expect(pair.length, k).toBe(2);
      const a = Y_CANH[pair[0]];
      const b = Y_CANH[pair[1]];
      expect(a && b, k).toBeTruthy();
      expect(a.huong, k).not.toBe(b.huong);
      const cap = capOf(SKILLS[k].g!);
      expect(a.cap, `${k} -> ${pair[0]}`).toBe(cap);
      expect(b.cap, `${k} -> ${pair[1]}`).toBe(cap);
    }
  });

  it('chưa Đại thành thì không chọn được và không chạy; đạt Đại thành chọn lần đầu miễn phí, đổi trừ đúng giá, thiếu tiền không đổi', () => {
    const k = 'dao_ngang';
    setProgress(defaultProgress());
    open({ wp: ['dao'], root: ['hoa'], path: ['linh'] }, 'world', 1);
    prog.skillXp[k] = 79;
    expect(ycMo(k)).toBe(false);
    expect(chonYc(k, 'h_phan').ok).toBe(false);
    expect(ycCua(k)).toEqual({ ma: null, muc: 0 });

    prog.skillXp[k] = 80;
    expect(ycMo(k)).toBe(true);
    expect(giaYc(k)).toBe(0);
    prog.coin = 0;
    expect(chonYc(k, 'h_phan').ok).toBe(true);
    expect(ycCua(k)).toEqual({ ma: 'h_phan', muc: 1 });
    expect(giaYc(k)).toBe(YC_GIA[0]);

    // thiếu linh thạch không đổi được
    prog.coin = 199;
    const fail = chonYc(k, 'h_lui');
    expect(fail.ok).toBe(false);
    expect(prog.yc[k]).toBe('h_phan');
    expect(prog.coin).toBe(199);

    // đủ linh thạch thì đổi và trừ đúng 200
    prog.coin = 250;
    expect(chonYc(k, 'h_lui').ok).toBe(true);
    expect(prog.yc[k]).toBe('h_lui');
    expect(prog.coin).toBe(50);

    // đạt Viên mãn nâng mức lên 2
    prog.skillXp[k] = 200;
    expect(ycCua(k)).toEqual({ ma: 'h_lui', muc: 2 });
  });

  it('không chạy ở sân tập (train) và đánh đợt (fight)', () => {
    const k = 'dao_ngang';
    setProgress(defaultProgress());
    prog.skillXp[k] = 200;
    prog.yc[k] = 'h_phan';
    open({ wp: ['dao'], root: ['hoa'], path: ['linh'] }, 'train', 1);
    expect(ycCua(k)).toEqual({ ma: null, muc: 0 });
    dummies([[36, 0]]);
    const dWith = damageDuring(() => {
      castNow(k, game.foes[0]);
      run(2);
    });
    prog.yc = {};
    open({ wp: ['dao'], root: ['hoa'], path: ['linh'] }, 'train', 1);
    dummies([[36, 0]]);
    const dBase = damageDuring(() => {
      castNow(k, game.foes[0]);
      run(2);
    });
    expect(dWith).toBeCloseTo(dBase, 4);

    prog.yc[k] = 'h_phan';
    open({ wp: ['dao'], root: ['hoa'], path: ['linh'] }, 'fight', 1);
    expect(ycCua(k)).toEqual({ ma: null, muc: 0 });
  });
});

describe('Mẻ 1: 8 ý cảnh Hoàng cấp chạy đúng mô tả', () => {
  it('đủ 8 ý cảnh Hoàng cấp và cả 22 chiêu Hoàng cấp có g đều đã gán', () => {
    const ycHoang = Object.entries(Y_CANH).filter(([, v]) => v.cap == 0);
    expect(ycHoang.length).toBe(8);
    const chieuHoang = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined && capOf(SKILLS[k].g!) == 0);
    for (const k of chieuHoang) {
      expect(YC_CHIEU[k], k).toBeTruthy();
    }
  });

  it('4 ý cảnh thiên đánh Hoàng cấp đều tăng sát thương thật và Viên mãn mạnh hơn Đại thành', () => {
    const pairs: [string, string][] = [
      ['dao_ngang', 'h_phan'],
      ['cung_xuyen', 'h_tach'],
      ['thuong_diem', 'h_du'],
      ['truong_chan', 'h_tu'],
    ];
    for (const [k, ma] of pairs) {
      setupWorld(k, 2);
      const base2 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(2.5);
      });
      setupWorld(k, 2, ma);
      const yc2 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(2.5);
      });
      setupWorld(k, 3);
      const base3 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(2.5);
      });
      setupWorld(k, 3, ma);
      const yc3 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(2.5);
      });
      expect(yc2, `${k}/${ma} Đại thành`).toBeGreaterThan(base2);
      expect(yc3 / base3, `${k}/${ma} Viên mãn > Đại thành`).toBeGreaterThan(yc2 / base2);
    }
  });

  it('4 ý cảnh giữ mình Hoàng cấp chạy đúng hiệu ứng và tuân thủ trần chỉ số (không choáng trùm, khiên <= 8%)', () => {
    // h_lui: trượt lùi + làm chậm + Viên mãn có khiên <= 8%
    setupWorld('dao_ngang', 3, 'h_lui');
    const xBefore = game.p.x;
    game.p.shieldHp = 0;
    castNow('dao_ngang', game.foes[0]);
    run(0.6);
    expect(game.p.x).toBeLessThan(xBefore - 4);
    expect(game.foes[0].slow).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);

    // h_ho: khiên <= 8% và hồi máu ở Viên mãn
    setupWorld('quyen_thau', 3, 'h_ho');
    game.p.hp = game.p.max * 0.5;
    game.p.shieldHp = 0;
    castNow('quyen_thau', game.foes[0]);
    run(0.5);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);

    // h_giu: làm chậm + choáng ngắn quái thường, KHÔNG choáng trùm
    setupWorld('truong_chan', 3, 'h_giu');
    const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
    boss.born = 0;
    game.foes = [boss];
    castNow('truong_chan', boss);
    run(0.35);
    expect(boss.slow).toBeGreaterThan(0);
    expect(boss.stun).toBeLessThanOrEqual(0.28 * 0.35 + 0.02); // chỉ choáng từ chiêu gốc (nếu có), ý cảnh không choáng trùm

    // h_luot: tăng tốc chạy, giảm hồi chiêu <= 10%, hoàn linh lực <= 20%
    setupWorld('kiem_nhanh', 3, 'h_luot');
    game.p.cd['kiem_nhanh'] = 9;
    game.p.mp = 10;
    castNow('kiem_nhanh', game.foes[0]);
    run(0.4);
    expect(game.p.haste).toBeGreaterThan(0);
    expect(game.p.cd['kiem_nhanh']).toBeLessThan(9);
    expect(game.p.mp).toBeGreaterThan(10);
  });
});

describe('Mẻ 2: 8 ý cảnh Huyền cấp có điều kiện chạy đúng mô tả', () => {
  it('đủ 8 ý cảnh Huyền cấp và cả 47 chiêu Huyền cấp có g đều đã gán, giá đổi 800 linh thạch', () => {
    const ycHuyen = Object.entries(Y_CANH).filter(([, v]) => v.cap == 1);
    expect(ycHuyen.length).toBe(8);
    const chieuHuyen = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined && capOf(SKILLS[k].g!) == 1);
    const boHuyen = Object.keys(SKILLS_BO).filter((k) => SKILLS_BO[k].g !== undefined && capOf(SKILLS_BO[k].g!) == 1).length;
    expect(chieuHuyen.length).toBe(47 + boHuyen);
    for (const k of chieuHuyen) {
      expect(YC_CHIEU[k], k).toBeTruthy();
    }
    setupWorld('kiem_phan', 2, 'x_song');
    expect(giaYc('kiem_phan')).toBe(YC_GIA[1]);
  });

  it('4 ý cảnh thiên đánh Huyền cấp đều kích điều kiện tăng sát thương và Viên mãn mạnh hơn Đại thành', () => {
    const pairs: [string, string][] = [
      ['kiem_phan', 'x_song'],
      ['cung_giang', 'x_truy'],
      ['dao_truy', 'x_tap'],
      ['kiem_tuong', 'x_tram'],
    ];
    for (const [k, ma] of pairs) {
      const base2 = avgDmg(k, 2, undefined, 2.5, true);
      const yc2 = avgDmg(k, 2, ma, 2.5, true);
      const base3 = avgDmg(k, 3, undefined, 2.5, true);
      const yc3 = avgDmg(k, 3, ma, 2.5, true);
      expect(yc2, `${k}/${ma} Đại thành`).toBeGreaterThan(base2);
      expect(yc3 / base3, `${k}/${ma} Viên mãn > Đại thành`).toBeGreaterThan(yc2 / base2);
    }
  });

  it('4 ý cảnh giữ mình Huyền cấp kích điều kiện đúng mô tả và tuân thủ trần chỉ số', () => {
    // x_ne: có địch sát <=55 -> lướt lệch sang hông, để tàn ảnh làm chậm và tạo khiên ở Viên mãn
    setupWorld('kiem_phan', 3, 'x_ne');
    const yBefore = game.p.y;
    game.p.shieldHp = 0;
    castNow('kiem_phan', game.foes[0]);
    run(0.7);
    expect(Math.abs(game.p.y - yBefore)).toBeGreaterThan(3);
    expect(game.foes[0].slow).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);

    // x_hut: chạm >=2 địch -> hoàn linh lực và hồi máu
    setupWorld('truong_goi', 3, 'x_hut');
    game.p.hp = game.p.max * 0.5;
    game.p.mp = 10;
    castNow('truong_goi', game.foes[0]);
    run(0.5);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);
    expect(game.p.mp).toBeGreaterThan(10);

    // x_khoa: địch mang ấn/trạng thái -> choáng ngắn quái thường, không choáng trùm
    setupWorld('cung_giang', 3, 'x_khoa');
    const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
    boss.born = 0;
    boss.burn = 3;
    game.foes = [boss];
    castNow('cung_giang', boss);
    run(0.35);
    expect(boss.slow).toBeGreaterThan(0);
    expect(boss.stun).toBeLessThanOrEqual(0.2);

    // x_giap: dưới 70% máu -> khiên <= 8% và hồi máu Viên mãn
    setupWorld('dao_sat', 3, 'x_giap');
    game.p.hp = game.p.max * 0.5;
    game.p.shieldHp = 0;
    castNow('dao_sat', game.foes[0]);
    run(0.5);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);
  });
});

describe('Mẻ 3: 8 ý cảnh Địa cấp để lại vật trên đất chạy đúng mô tả', () => {
  it('đủ 8 ý cảnh Địa cấp và cả 26 chiêu Địa cấp có g đều đã gán, giá đổi 3000 linh thạch', () => {
    const ycDia = Object.entries(Y_CANH).filter(([, v]) => v.cap == 2);
    expect(ycDia.length).toBe(8);
    const chieuDia = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined && capOf(SKILLS[k].g!) == 2);
    const boDia = Object.keys(SKILLS_BO).filter((k) => SKILLS_BO[k].g !== undefined && capOf(SKILLS_BO[k].g!) == 2).length;
    expect(chieuDia.length).toBe(26 + boDia);
    for (const k of chieuDia) {
      expect(YC_CHIEU[k], k).toBeTruthy();
    }
    setupWorld('kiem_mac', 2, 'd_bia');
    expect(giaYc('kiem_mac')).toBe(YC_GIA[2]);
  });

  it('4 ý cảnh thiên đánh Địa cấp để lại vật trên đất tăng sát thương và Viên mãn mạnh hơn Đại thành', () => {
    const pairs: [string, string][] = [
      ['kiem_mac', 'd_bia'],
      ['dao_ho', 'd_ranh'],
      ['truong_lien', 'd_hoa'],
      ['cung_truc', 'd_chau'],
    ];
    for (const [k, ma] of pairs) {
      setupWorld(k, 2);
      const base2 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.5);
      });
      setupWorld(k, 2, ma);
      const yc2 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.5);
      });
      setupWorld(k, 3);
      const base3 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.5);
      });
      setupWorld(k, 3, ma);
      const yc3 = damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.5);
      });
      expect(yc2, `${k}/${ma} Đại thành`).toBeGreaterThan(base2);
      expect(yc3 / base3, `${k}/${ma} Viên mãn > Đại thành`).toBeGreaterThan(yc2 / base2);
    }
  });

  it('4 ý cảnh giữ mình Địa cấp để lại vật trên đất đúng hiệu ứng và tuân thủ trần chỉ số', () => {
    // d_tuong: khiên <= 8% + làm chậm
    setupWorld('kiem_mac', 3, 'd_tuong');
    game.p.shieldHp = 0;
    castNow('kiem_mac', game.foes[0]);
    run(1);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
    expect(game.foes[0].slow).toBeGreaterThan(0);

    // d_suong: vũng làm chậm + hoàn linh lực Viên mãn, không choáng trùm
    setupWorld('cung_truc', 3, 'd_suong');
    const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
    boss.born = 0;
    game.foes = [boss];
    game.p.mp = 20;
    castNow('cung_truc', boss);
    run(0.8);
    expect(boss.slow).toBeGreaterThan(0);
    expect(boss.stun).toBeLessThanOrEqual(0.2);
    expect(game.p.mp).toBeGreaterThan(20);

    // d_duong: vòng suối hồi máu + hoàn linh lực + khiên Viên mãn <= 8%
    setupWorld('truong_lien', 3, 'd_duong');
    game.p.hp = game.p.max * 0.5;
    game.p.mp = 20;
    game.p.shieldHp = 0;
    castNow('truong_lien', game.foes[0]);
    run(1.8);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);
    expect(game.p.mp).toBeGreaterThan(20);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);

    // d_neo: tăng tốc chạy + làm chậm + rút hồi chiêu Viên mãn
    setupWorld('dao_ho', 3, 'd_neo');
    game.p.cd['dao_ho'] = 10.5;
    castNow('dao_ho', game.foes[0]);
    run(0.7);
    expect(game.p.haste).toBeGreaterThan(0);
    expect(game.foes[0].slow).toBeGreaterThan(0);
    expect(game.p.cd['dao_ho']).toBeLessThan(10.5);
  });
});

describe('Mẻ 4: 8 ý cảnh Thiên cấp hai nhịp chạy đúng mô tả', () => {
  it('đủ 8 ý cảnh Thiên cấp và cả 22 chiêu Thiên cấp có g đều đã gán, giá đổi 10000 linh thạch', () => {
    const ycThien = Object.entries(Y_CANH).filter(([, v]) => v.cap == 3);
    expect(ycThien.length).toBe(8);
    const chieuThien = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined && capOf(SKILLS[k].g!) == 3);
    const boThien = Object.keys(SKILLS_BO).filter((k) => SKILLS_BO[k].g !== undefined && capOf(SKILLS_BO[k].g!) == 3).length;
    expect(chieuThien.length).toBe(22 + boThien);
    for (const k of chieuThien) {
      expect(YC_CHIEU[k], k).toBeTruthy();
    }
    setupWorld('kiem_truc', 2, 't_co');
    expect(giaYc('kiem_truc')).toBe(YC_GIA[3]);
  });

  it('4 ý cảnh thiên đánh Thiên cấp hai nhịp tăng sát thương và Viên mãn mạnh hơn Đại thành', () => {
    const pairs: [string, string][] = [
      ['dao_khai', 't_hoanh'],
      ['cung_dau', 't_loi'],
      ['kiem_truc', 't_co'],
      ['quyen_bao', 't_anh'],
    ];
    for (const [k, ma] of pairs) {
      const base2 = avgDmg(k, 2, undefined, 4);
      const yc2 = avgDmg(k, 2, ma, 4);
      const base3 = avgDmg(k, 3, undefined, 4);
      const yc3 = avgDmg(k, 3, ma, 4);
      expect(yc2, `${k}/${ma} Đại thành`).toBeGreaterThan(base2);
      expect(yc3 / base3, `${k}/${ma} Viên mãn > Đại thành`).toBeGreaterThan(yc2 / base2);
    }
  });

  it('4 ý cảnh giữ mình Thiên cấp chạy đủ hai nhịp và tuân thủ trần chỉ số', () => {
    // t_don: nhịp 1 khiên <=8%, nhịp 2 làm chậm (không choáng trùm)
    setupWorld('dao_tu', 3, 't_don');
    const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
    boss.born = 0;
    game.foes = [boss];
    game.p.shieldHp = 0;
    castNow('dao_tu', boss);
    run(1);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
    expect(boss.slow).toBeGreaterThan(0);

    // t_phong: nhịp 1 lướt + tốc chạy, nhịp 2 rút CD <= 10% + hoàn MP Viên mãn
    setupWorld('cung_loan', 3, 't_phong');
    game.p.cd['cung_loan'] = 15;
    game.p.mp = 20;
    const y0 = game.p.y;
    castNow('cung_loan', game.foes[0]);
    run(0.9);
    expect(Math.abs(game.p.y - y0)).toBeGreaterThan(3);
    expect(game.p.cd['cung_loan']).toBeLessThan(15);
    expect(game.p.mp).toBeGreaterThan(20);

    // t_tinh: nhịp 1 chậm, nhịp 2 hồi máu + hoàn MP
    setupWorld('truong_am', 3, 't_tinh');
    game.p.hp = game.p.max * 0.5;
    game.p.mp = 20;
    castNow('truong_am', game.foes[0]);
    run(1.1);
    expect(game.foes[0].slow).toBeGreaterThan(0);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);
    expect(game.p.mp).toBeGreaterThan(20);

    // t_ap: nhịp 1 chậm, nhịp 2 choáng <= 0,5s quái thường + phá giáp + khiên
    setupWorld('thuong_bang', 3, 't_ap');
    game.p.shieldHp = 0;
    castNow('thuong_bang', game.foes[0]);
    run(0.9);
    expect(game.foes[0].sunder).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
  });
});

describe('Mẻ 5: 8 ý cảnh Linh cấp đổi luật chiêu và kiểm tra đủ 40 ý cảnh / mọi chiêu có g', () => {
  it('đủ 40 ý cảnh (8 mỗi bậc), mọi vũ kỹ trong SKILLS có g đều có đúng 2 ý cảnh khác hướng cùng bậc, giá đổi 30000', () => {
    expect(Object.keys(Y_CANH).length).toBe(40);
    for (let cap = 0; cap < 5; cap++) {
      const ds = Object.values(Y_CANH).filter((v) => v.cap == cap);
      expect(ds.length, `bậc ${cap} đủ 8`).toBe(8);
      expect(ds.filter((v) => v.huong == 'danh').length, `bậc ${cap} 4 đánh`).toBe(4);
      expect(ds.filter((v) => v.huong == 'giu').length, `bậc ${cap} 4 giữ`).toBe(4);
    }
    const allWithG = Object.keys(SKILLS).filter((k) => SKILLS[k].g !== undefined);
    expect(Object.keys(YC_CHIEU).length).toBe(allWithG.length);
    for (const k of allWithG) {
      const pair = YC_CHIEU[k];
      expect(pair, `chiêu ${k} có 2 ý cảnh`).toBeTruthy();
      expect(Y_CANH[pair[0]].huong).not.toBe(Y_CANH[pair[1]].huong);
      expect(Y_CANH[pair[0]].cap).toBe(capOf(SKILLS[k].g!));
      expect(Y_CANH[pair[1]].cap).toBe(capOf(SKILLS[k].g!));
    }
    setupWorld('kiem_vuc', 2, 'l_truyen');
    expect(giaYc('kiem_vuc')).toBe(YC_GIA[4]);
  });

  it('4 ý cảnh thiên đánh Linh cấp đổi luật tăng sát thương và Viên mãn mạnh hơn Đại thành', () => {
    const pairs: [string, string][] = [
      ['dao_hoang', 'l_doat'],
      ['kiem_vuc', 'l_truyen'],
      ['cung_ngan', 'l_quy'],
      ['kiem_khai', 'l_dao'],
    ];
    for (const [k, ma] of pairs) {
      const base2 = avgDmg(k, 2, undefined, 4.5);
      const yc2 = avgDmg(k, 2, ma, 4.5);
      const base3 = avgDmg(k, 3, undefined, 4.5);
      const yc3 = avgDmg(k, 3, ma, 4.5);
      expect(yc2, `${k}/${ma} Đại thành`).toBeGreaterThan(base2);
      expect(yc3 / base3, `${k}/${ma} Viên mãn > Đại thành`).toBeGreaterThan(yc2 / base2);
    }
  });

  it('4 ý cảnh giữ mình Linh cấp đổi luật đúng mô tả và tuân thủ trần chỉ số', () => {
    // l_hoan: hoàn MP theo số địch (<= 20%) + rút CD (<= 10%) + khiên Viên mãn
    setupWorld('kiem_vuc', 3, 'l_hoan');
    game.p.cd['kiem_vuc'] = 18;
    game.p.mp = 20;
    game.p.shieldHp = 0;
    castNow('kiem_vuc', game.foes[0]);
    run(0.6);
    expect(game.p.mp).toBeGreaterThan(20);
    expect(game.p.cd['kiem_vuc']).toBeLessThan(18);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);

    // l_dich: hoán vị + tàn ảnh làm chậm + khiên Viên mãn <= 8%
    setupWorld('kiem_khai', 3, 'l_dich');
    const y0 = game.p.y;
    game.p.shieldHp = 0;
    castNow('kiem_khai', game.foes[0]);
    run(0.8);
    expect(Math.abs(game.p.y - y0)).toBeGreaterThan(3);
    expect(game.foes[0].slow).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);

    // l_hoa: khiên <= 8% + hồi máu + tốc chạy Viên mãn
    setupWorld('dao_hoang', 3, 'l_hoa');
    game.p.hp = game.p.max * 0.5;
    game.p.shieldHp = 0;
    castNow('dao_hoang', game.foes[0]);
    run(0.6);
    expect(game.p.shieldHp).toBeGreaterThan(0);
    expect(game.p.shieldHp).toBeLessThanOrEqual(game.p.max * 0.08 + 0.01);
    expect(game.p.hp).toBeGreaterThan(game.p.max * 0.5);
    expect(game.p.haste).toBeGreaterThan(0);

    // l_dinh: làm chậm + phá giáp + hoàn MP, KHÔNG choáng trùm
    setupWorld('quyen_thien', 3, 'l_dinh');
    const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
    boss.born = 0;
    game.foes = [boss];
    game.p.mp = 20;
    castNow('quyen_thien', boss);
    run(0.5);
    expect(boss.slow).toBeGreaterThan(0);
    expect(boss.sunder).toBeGreaterThan(0);
    expect(game.p.mp).toBeGreaterThan(20);
  });
});
