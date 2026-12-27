// Bài kiểm luật T20 đợt 3: quái mới, đếm nhiệm vụ, nếp sống, hồi từng con 15s/160/0.8s, giới hạn 8 con đuổi, cổng Tuyết Nguyên và Bạch Hổ 3 giai đoạn.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS, WATER_MASK } from '../../../src/assets';
import {
  BACH_HO_ARENA_CX,
  BACH_HO_ARENA_CY,
  BACH_HO_ARENA_R,
  BACH_HO_CHARGE_HALF_W,
  BACH_HO_CHARGE_LEN,
  BACH_HO_PHASE2_HP,
  BACH_HO_PHASE3_HP,
  BACH_HO_PHASE_INVULN,
  BACH_HO_PILLAR_RESPAWN,
  BACH_HO_PILLAR_STUN,
  BACH_HO_RING_GAP_MIN_W,
  capBossRawAt,
  isPointInDangerZone,
  resetBachHoFight,
} from '../../../src/core/bach-ho';
import { applyDamage, hitFoe, hurtHero, killFoe } from '../../../src/core/damage';
import { foeDisplayName, foeQuestCountKey, foeSpriteInfo, headHeight, nearestFoe } from '../../../src/core/foes';
import {
  BOSS_OUT_RESET_T,
  MAX_CHASERS,
  RESPAWN_BORN_T,
  RESPAWN_EACH_T,
  RESPAWN_MIN_DIST,
  enterZone,
} from '../../../src/core/packs';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import { QUAI } from '../../../src/data/quai';
import { DI_IDS, QUAI_DI } from '../../../src/data/di-vat';
import { QUAI_HAU_KY } from '../../../src/data/quai-hau-ky';
import { QUAI_BI_CANH_HOA_THAN } from '../../../src/data/bi-canh-hoa-than';
import { QUAI_HOA_THAN } from '../../../src/data/quai-hoa-than';
import { QUAI_KIM_DAN } from '../../../src/data/quai-kim-dan';
import { QUAI_NGUYEN_ANH } from '../../../src/data/quai-nguyen-anh';
import { QUAI_TRUC_CO } from '../../../src/data/quai-truc-co';
import { BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { formatPackLabel } from '../../../src/ui/ban-do';
import { ROOT, open, run } from '../san';

function ensureMasks() {
  for (const id of BANG_THIEN_ZONE_IDS) {
    if (!WATER_MASK[id]) {
      WATER_MASK[id] = new Uint8Array(readFileSync(join(ROOT, 'public/assets/nen', `${id}.nuoc.bin`)));
    }
  }
}

describe('T20 đợt 3: dữ liệu quái mới, hình trong atlas và hàm đếm nhiệm vụ', () => {
  it('src/data/quai.ts đủ các loại (bốn đại lục của T24, quái và trùm tám bí cảnh của T28), đủ khung trong atlas và lấy đúng tên + hình ưu tiên theo loai', () => {
    const keys = [
      'tuyet_vien',
      'u_hon',
      'thach_su',
      'ngo_cong',
      'soi_dau_dan',
      'bach_ho',
      'bang_tinh_thu_ve',
      'vu_ho',
      'tung_yeu',
      'kiem_bia',
      'kiem_hon',
      'kiem_hon_co',
      'thanh_ho',
      'duong_lang_vuong',
      'bich_ngo',
      'co_moc_yeu',
      'chieu_hon',
      'dam_vien',
      'thuong_long',
      'xich_lang',
      'hat_vuong',
      'thach_ve',
      'sa_thi',
      'sa_yeu',
      'chu_tuoc',
      'chuong_vuong',
      'thuy_kinh',
      'dung_nham',
      'hoa_ho',
      'huyen_vu',
      'dang_yeu',
      'huyet_lang',
      'huyet_hon',
      'thi_vuong',
      'hoa_linh',
      'dom_lua',
      'ngoc_ve',
      'anh_long',
      'cot_binh',
      'cot_kinh',
      // vùng Trúc Cơ (T35)
      'bang_tru',
      'tuyet_nhan',
      'bang_thi',
      'ho_vuong',
      'co_hat',
      'lam_tru',
      'thach_tang',
      'quy_vuong',
      'sa_ngo',
      'sa_tru',
      'hoa_lang',
      'viem_nhan_vuong',
      'san_ho_yeu',
      'trieu_lang',
      'loi_kinh',
      'loi_chuong',
      // Trúc Cơ Hậu kỳ và khu hiểm (T35 bước 2)
      'suong_lang',
      'tuyet_su',
      'bang_giap',
      'bang_linh',
      'bang_hau',
      'uyen_vien',
      'hac_ho',
      'hoa_yeu',
      'dan_ho',
      'do_hon',
      'thuy_thi',
      'dao_cong',
      'mo_lang',
      'thi_tuong',
      'kim_giap',
      'sa_su',
      'luu_kinh',
      'tinh_hat',
      'kinh_vuong',
      'nguc_quy',
      'dia_tru',
      'long_ve',
      'hai_ngo',
      'vu_anh',
      'vu_vien',
      'thu_vuong',
      'tram_hon',
      'uyen_chuong',
      // Hiểm Địa Tứ Lục, Kim Đan (T35 bước 3)
      'to_thu',
      'thiet_phong',
      'kho_moc',
      'thu_mau',
      'lo_binh',
      'phi_yeu',
      'hoang_lang',
      'cot_soai',
      'xa_yeu',
      'chuong_co',
      'trach_ngo',
      'xa_hau',
      'phung_ve',
      'khe_anh',
      'ho_ve',
      'thach_tuong',
      // Thượng Không Phù Châu (T49)
      'van_duong',
      'phong_dien',
      'dien_lang',
      'dien_vuong',
      'khoi_ngoc',
      'van_sua',
      'dien_kinh',
      'ngoc_tuong',
      'loi_dieu',
      'loi_xa',
      'loi_nhan',
      'loi_man',
      'tinh_nga',
      'tinh_ve',
      'anh_khach',
      'nga_mau',
      // Tinh Không Cổ Chiến Trường và bốn bí cảnh của vùng đó (T97)
      ...'toai_giap tan_kiem tinh_thu kiem_chu tinh_ngu ham_dang tram_thu ham_linh cot_ung tuy_hoa cot_ve cot_hon'.split(' '),
      ...'kiep_diep thien_khao mon_khoi mon_tuong lo_kiem_linh khoang_chu han_tuy_vuong kiep_anh_chu'.split(' '),
      // Vấn Tâm Tháp (T43)
      'tam_anh',
      // hình hóa của tám dị vật (T58)
      ...DI_IDS,
    ];
    expect(Object.keys(QUAI).sort()).toEqual([...keys].sort());
    // các bảng nhỏ trải chung vào QUAI: trùng mã thì con sau đè mất con trước mà không ai báo
    const nho = [QUAI_TRUC_CO, QUAI_HAU_KY, QUAI_KIM_DAN, QUAI_NGUYEN_ANH, QUAI_HOA_THAN, QUAI_BI_CANH_HOA_THAN, QUAI_DI].flatMap(
      (b) => Object.keys(b),
    );
    expect(nho.filter((id, i) => nho.indexOf(id) !== i)).toEqual([]);

    for (const id of keys) {
      const q = QUAI[id];
      expect(q.tv, `${id} có tu vi tv`).toBeGreaterThan(0);
      if (q.artN) {
        // trùm bí cảnh tự vẽ: đủ bốn dáng đứng, thở, lấy đà, ra đòn
        expect(q.artN).toBe(4);
        for (let i = 0; i < q.artN; i++) {
          expect(ATLAS[`${q.art}/${i}`], `${id} khung ${i}`).toBeDefined();
        }
      } else if (q.art) {
        // vẽ bằng một khung đơn (kiếm bia, phi kiếm): khung đó phải có trong atlas
        expect(ATLAS[q.art], `${id} khung ${q.art}`).toBeDefined();
      } else {
        const isBoss = q.base === 'boss' || !!q.khungB;
        const frames = isBoss ? 5 : 6;
        const prefix = isBoss ? 'b/' : 'm/';
        for (let i = 0; i < frames; i++) {
          expect(ATLAS[`${prefix}${q.sprite}/${i}`], `${id} khung ${i}`).toBeDefined();
        }
      }
      expect(foeDisplayName({ k: q.base, loai: id }, 'tuyet')).toBe(q.name);
      const info = foeSpriteInfo({ k: q.base, loai: id }, 'tuyet');
      expect(info.sprite).toBe(q.sprite);
      expect(info.headH).toBe(q.headH);
    }

    // Nhãn bản đồ lớn lấy tên từ QUAI
    const vienPack = BANG_THIEN_ZONES.bt_nguyen.packs.find((p) => p.loai === 'tuyet_vien')!;
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_nguyen, vienPack, true)).toBe('Hàn Sơn Tuyết Viên');
    const lvPack = BANG_THIEN_ZONES.bt_nguyen.packs.find((p) => p.loai === 'soi_dau_dan')!;
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_nguyen, lvPack, true)).toBe('Sương Nha Lang Vương');
    const suPack = BANG_THIEN_ZONES.bt_dong.packs.find((p) => p.loai === 'thach_su')!;
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_dong, suPack, true)).toBe('Trấn Động Thạch Sư');
    const ncPack = BANG_THIEN_ZONES.bt_dong.packs.find((p) => p.loai === 'ngo_cong')!;
    expect(formatPackLabel(BANG_THIEN_ZONES.bt_dong, ncPack, true)).toBe('Hàn Tủy Ngô Công');
  });

  it('hàm đếm nhiệm vụ: Sương Nha Lang Vương tính là Sương Nha Lang, các loại mới khác không lẫn vào quái cũ', () => {
    // Sương Nha Lang và Lang Vương đều đếm là 'da'
    expect(foeQuestCountKey({ k: 'da' })).toBe('da');
    expect(foeQuestCountKey({ k: 'da', loai: 'soi_dau_dan' })).toBe('da');
    expect(QUAI.soi_dau_dan.tv).toBe(3);

    // Tuyết Viên không lẫn vào Hàn Thạch Khôi ('truc')
    expect(foeQuestCountKey({ k: 'truc' })).toBe('truc');
    expect(foeQuestCountKey({ k: 'truc', loai: 'tuyet_vien' })).toBe('tuyet_vien');
    expect(foeQuestCountKey({ k: 'truc', loai: 'tuyet_vien' })).not.toBe('truc');

    // U Hồn không lẫn vào Huyễn Kính Yêu ('den')
    expect(foeQuestCountKey({ k: 'den' })).toBe('den');
    expect(foeQuestCountKey({ k: 'den', loai: 'u_hon' })).toBe('u_hon');
    expect(foeQuestCountKey({ k: 'den', loai: 'u_hon' })).not.toBe('den');

    // Thạch Sư và Ngô Công không lẫn vào Sương Nha Lang ('da')
    expect(foeQuestCountKey({ k: 'da', loai: 'thach_su' })).toBe('thach_su');
    expect(foeQuestCountKey({ k: 'da', loai: 'ngo_cong' })).toBe('ngo_cong');
  });

  it('mỗi khu có quái dùng ít nhất 2 nếp sống và tổng số con <= 70', () => {
    for (const id of ['bt_nguyen', 'bt_dong'] as const) {
      const z = BANG_THIEN_ZONES[id];
      const total = z.packs.reduce((s, p) => s + p.n, 0);
      expect(total, `${id} <= 70`).toBeLessThanOrEqual(70);
      const neps = new Set(z.packs.map((p) => p.nep ?? 'dao'));
      expect(neps.size, `${id} dùng >= 2 nếp sống`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('T20 đợt 3: nếp sống, hồi từng con, giới hạn 8 con đuổi và cổng Tuyết Nguyên', () => {
  it('quái ngủ không dậy khi đi ngang cách 80 đơn vị, chỉ dậy khi vào trong 70 đơn vị', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 51);
    enterZone('bt_nguyen', null);
    const sleeper = game.foes.find((e) => e.nep === 'ngu' && e.loai === 'tuyet_vien')!;
    expect(sleeper).toBeDefined();
    // Đứng cách 80 đơn vị -> không dậy
    game.p.x = sleeper.x + 80;
    game.p.y = sleeper.y;
    run(0.5);
    expect(sleeper.aggro).toBe(false);
    // Tiến vào trong 65 đơn vị -> dậy
    game.p.x = sleeper.x + 65;
    game.p.y = sleeper.y;
    run(0.2);
    expect(sleeper.aggro).toBe(true);
  });

  it('hồi từng con: trong 0,8 giây chui lên chưa đánh, chưa bị đánh và không bị tự ngắm', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 53);
    const pack = BANG_THIEN_ZONES.bt_thon.packs[0];
    const target = game.foes.find((e) => e.packId === pack.id)!;
    // Giết riêng 1 con trong khi 2 con kia vẫn sống
    killFoe(target);
    run(0.1);
    expect(game.foes.filter((e) => e.packId === pack.id)).toHaveLength(2);

    // Đứng ở thôn cách bãi > 160 và chờ 15s -> hồi lại đúng 1 con mới
    game.p.x = BANG_THIEN_ZONES.bt_thon.spawn.x;
    game.p.y = BANG_THIEN_ZONES.bt_thon.spawn.y;
    run(RESPAWN_EACH_T);
    const bornFoe = game.foes.find((e) => e.packId === pack.id && e.born > 0)!;
    expect(bornFoe).toBeDefined();
    expect(bornFoe.born).toBeGreaterThan(0.5);
    expect(bornFoe.born).toBeLessThanOrEqual(RESPAWN_BORN_T);
    expect(Math.hypot(bornFoe.x - game.p.x, bornFoe.y - game.p.y)).toBeGreaterThanOrEqual(RESPAWN_MIN_DIST);

    // Đưa người chơi lại ngay cạnh con đang chui lên: chưa bị đánh, không bị tự ngắm
    for (const o of game.foes) {
      if (o !== bornFoe) o.x = 50;
    }
    game.p.x = bornFoe.x + 15;
    game.p.y = bornFoe.y;
    expect(nearestFoe(game.p, 150)).toBeNull();
    const hp0 = bornFoe.hp;
    hitFoe(bornFoe, 1.5, 'hoa');
    expect(bornFoe.hp).toBe(hp0);

    // Qua 0,85s chui lên xong -> tự ngắm được và đánh trúng bình thường
    run(0.85);
    expect(bornFoe.born).toBeLessThanOrEqual(0);
    expect(nearestFoe(game.p, 150)).toBe(bornFoe);
    hitFoe(bornFoe, 1.5, 'hoa');
    expect(bornFoe.hp).toBeLessThan(hp0);
  });

  it('tối đa 8 con đuổi cùng lúc; con chờ gầm gừ di chuyển; đánh con chờ thì nó vào nhóm 8 đẩy con xa nhất ra', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 55);
    enterZone('bt_nguyen', null);
    // Kéo 12 con quái thường tới quanh người chơi ở bãi trống (380, 760)
    game.p.x = 380;
    game.p.y = 760;
    const pool = game.foes.filter((e) => !e.dead && e.k !== 'boss').slice(0, 12);
    pool.forEach((e, i) => {
      const ang = (i * Math.PI * 2) / 12;
      const rr = 55 + (i % 3) * 20;
      e.x = game.p.x + Math.cos(ang) * rr;
      e.y = game.p.y + Math.sin(ang) * rr;
      e.home = { x: 380, y: 760 };
      e.nep = 'dao';
      e.aggro = false;
      e.waitChase = false;
    });
    run(0.2);

    const aggroed = game.foes.filter((e) => !e.dead && e.aggro && !e.retreat);
    const chasers = aggroed.filter((e) => !e.waitChase);
    const waiters = aggroed.filter((e) => e.waitChase);
    expect(aggroed.length).toBeGreaterThanOrEqual(10);
    expect(chasers.length).toBe(MAX_CHASERS);
    expect(waiters.length).toBeGreaterThanOrEqual(2);

    // Con chờ không đứng im như tượng: chạy 1 giây phải có chuyển động quanh mép
    const w0 = waiters[0];
    const wx0 = w0.x;
    const wy0 = w0.y;
    run(1.0);
    expect(Math.hypot(w0.x - wx0, w0.y - wy0)).toBeGreaterThan(8);

    // Đẩy một con trong nhóm 8 ra xa nhất, rồi đánh trúng một con đang chờ -> con bị đánh vào nhóm 8, con xa nhất bị đẩy ra chờ
    const curChasers = game.foes.filter((e) => !e.dead && e.aggro && !e.retreat && !e.waitChase);
    const curWaiter = game.foes.find((e) => !e.dead && e.aggro && !e.retreat && e.waitChase)!;
    const farthest = curChasers[0];
    farthest.x = game.p.x + 190;
    farthest.y = game.p.y;
    for (let i = 1; i < curChasers.length; i++) {
      curChasers[i].x = game.p.x + 35 + i * 3;
      curChasers[i].y = game.p.y;
    }
    curWaiter.x = game.p.x - 110;
    curWaiter.y = game.p.y;
    hitFoe(curWaiter, 0.4, null);
    expect(curWaiter.waitChase).toBe(false);
    expect(farthest.waitChase).toBe(true);
    expect(game.foes.filter((e) => !e.dead && e.aggro && !e.retreat && !e.waitChase).length).toBeLessThanOrEqual(MAX_CHASERS);
  });

  it('đi theo đường chính từ cổng tây Tuyết Nguyên tới cầu không bị quá 4 con để ý cùng lúc', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 57);
    enterZone('bt_nguyen', 'tay');
    let maxAggro = 0;
    for (let x = 85; x <= 606; x += 14) {
      game.p.x = x;
      game.p.y = 530;
      game.p.hp = game.p.max;
      run(0.12);
      const cur = game.foes.filter((e) => !e.dead && e.aggro && !e.retreat).length;
      if (cur > maxAggro) maxAggro = cur;
    }
    expect(maxAggro, 'đi từ cổng tây tới cầu không bị quá 4 con để ý cùng lúc').toBeLessThanOrEqual(4);
  });
});

describe('T20 đợt 3: Hàn Uyên Bạch Hổ 3 giai đoạn, cột băng vỡ và đặt lại trận', () => {
  it('đổi giai đoạn đúng một lần mỗi mốc 65% và 30%, có 1,5s bất tử và gọi 2 sói một lần ở giai đoạn 2', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 61);
    enterZone('bt_nhai', null, '', { x: 550, y: 415 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
    expect(boss).toBeDefined();
    expect(boss.phase).toBe(1);
    expect(headHeight(boss)).toBe(QUAI.bach_ho.headH);

    // Kích hoạt giao chiến trong vòng
    run(0.1);
    expect(boss.aggro).toBe(true);

    // Hạ máu xuống dưới 65% -> sang giai đoạn 2, bất tử 1,5 giây
    boss.hp = Math.round(boss.max * BACH_HO_PHASE2_HP) - 5;
    run(1 / 60);
    expect(boss.phase).toBe(2);
    expect(boss.invulnT).toBeGreaterThan(1.3);
    expect(boss.invulnT).toBeLessThanOrEqual(BACH_HO_PHASE_INVULN);

    // Trong 1,5 giây bất tử không nhận sát thương
    const hpLock = boss.hp;
    hitFoe(boss, 3.0, 'hoa');
    applyDamage(boss, 500);
    expect(boss.hp).toBe(hpLock);

    // Hết 1,5s bất tử -> gọi đúng 2 con Sương Nha Lang một lần
    run(2.0);
    expect(boss.summonedWolves).toBe(true);
    const wolves = game.foes.filter((e) => e.summonedByBoss);
    expect(wolves).toHaveLength(2);

    // Chạy thêm không gọi sói lần hai
    run(3.0);
    expect(game.foes.filter((e) => e.summonedByBoss)).toHaveLength(2);

    // Hạ máu xuống dưới 30% -> sang giai đoạn 3, bất tử 1,5 giây
    boss.hp = Math.round(boss.max * BACH_HO_PHASE3_HP) - 5;
    run(1 / 60);
    expect(boss.phase).toBe(3);
    expect(boss.invulnT).toBeGreaterThan(1.3);
  });

  it('húc cột băng: cột vỡ mất vật cản, Bạch Hổ choáng đủ 2,5s và nhận +30% sát thương; cột mọc lại sau 40s không đè người/trùm', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 63);
    enterZone('bt_nhai', null, '', { x: 550, y: 415 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
    const pillar = game.icePillars![0];
    expect(game.icePillars).toHaveLength(4);
    expect(world.obs!.includes(pillar.prop)).toBe(true);

    // Đo sát thương thường khi chưa bị choáng cột
    boss.aggro = true;
    const hp0 = boss.hp;
    hitFoe(boss, 1.0, null, { crit: 0, noReact: 1 });
    // Dùng cùng một điều kiện không chí mạng để so sánh hệ số +30%:
    game.p.crit = 0;
    const hp1 = boss.hp;
    hitFoe(boss, 1.0, null, { noReact: 1 });
    const normalDmg = hp1 - boss.hp;
    expect(hp0).toBeGreaterThan(0);

    // Cho Bạch Hổ lao thẳng vào cột băng
    boss.x = pillar.x - 52;
    boss.y = pillar.y;
    boss.st = 'run';
    boss.a = 0;
    boss.t = 0.6;
    boss.hit = 0;
    run(0.25);

    // Cột vỡ, biến mất khỏi vật cản, Bạch Hổ choáng đủ 2,5 giây (không bị giảm 0,35!)
    expect(pillar.broken).toBe(true);
    expect(pillar.prop.broken).toBe(true);
    expect(world.obs!.includes(pillar.prop)).toBe(false);
    expect(boss.pillarStun).toBeGreaterThan(BACH_HO_PILLAR_STUN - 0.3);
    expect(boss.stun).toBeGreaterThan(BACH_HO_PILLAR_STUN - 0.3);

    // Khi bị choáng cột, sát thương nhận thêm 30%
    const hp2 = boss.hp;
    hitFoe(boss, 1.0, null, { noReact: 1 });
    const boostedDmg = hp2 - boss.hp;
    expect(boostedDmg / normalDmg).toBeCloseTo(1.3, 1);

    // Đứng đè lên vị trí cột vỡ suốt 42 giây -> cột KHÔNG được mọc đè lên người chơi
    boss.stun = 60;
    run(BACH_HO_PILLAR_RESPAWN + 2, () => {
      game.p.x = pillar.x;
      game.p.y = pillar.y;
      game.p.hp = game.p.max;
    });
    expect(pillar.broken).toBe(true);

    // Tránh ra khỏi vị trí cột -> cột mọc lại ngay và trở lại thành vật cản
    game.p.x = 550;
    game.p.y = 415;
    boss.x = 550;
    boss.y = 295;
    run(0.2);
    expect(pillar.broken).toBe(false);
    expect(world.obs!.includes(pillar.prop)).toBe(true);
  });

  it('choáng từ chiêu người chơi vẫn bị giảm 0,35 như trùm cũ; không đòn nào quá 35% sinh lực đầy; khe vòng gai băng >= 60 đv', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 65);
    enterZone('bt_nhai', null, '', { x: 550, y: 415 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;

    // Choáng từ chiêu người chơi bị giảm 0,35
    hitFoe(boss, 1.0, null, { stun: 2.0, noReact: 1 });
    expect(boss.stun).toBeCloseTo(0.7, 2);

    // Trần 35% sinh lực đầy cho 1 hit
    const raw = capBossRawAt(999);
    const hpBefore = game.p.hp;
    game.p.invulnT = 0;
    hurtHero(raw);
    expect(hpBefore - game.p.hp).toBeLessThanOrEqual(game.p.max * 0.35);

    // Kiểm hình học vòng gai băng: khe thoát rộng >= 60 đơn vị và trùng với isPointInDangerZone
    const ringZone = {
      id: 99,
      kind: 'ring_gap' as const,
      x: 550,
      y: 415,
      createdAt: 0,
      endAt: 1.05,
      r: 112,
      innerR: 26,
      a: 0,
      arc: 0.56,
    };
    const gapWidthAtMid = 2 * 70 * Math.sin(ringZone.arc);
    expect(gapWidthAtMid).toBeGreaterThanOrEqual(BACH_HO_RING_GAP_MIN_W);
    // Đứng trong khe thoát an toàn
    expect(isPointInDangerZone({ x: 550 + 60, y: 415 }, ringZone)).toBe(false);
    // Đứng ngoài khe thoát trong vòng bị ăn đòn
    expect(isPointInDangerZone({ x: 550 - 60, y: 415 }, ringZone)).toBe(true);
    // Đứng ngoài hẳn vòng an toàn
    expect(isPointInDangerZone({ x: 550 - 120, y: 415 }, ringZone)).toBe(false);
  });

  it('ra khỏi vòng 5 giây thì trận đặt lại đầy máu, giai đoạn 1, đủ 4 cột và hết sói gọi thêm', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 67);
    enterZone('bt_nhai', null, '', { x: 550, y: 415 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
    run(0.1);
    boss.hp = Math.round(boss.max * 0.5);
    run(2.2);
    expect(boss.phase).toBe(2);
    expect(game.foes.filter((e) => e.summonedByBoss)).toHaveLength(2);
    // Phá 1 cột băng
    game.icePillars![0].broken = true;
    game.icePillars![0].prop.broken = true;

    // Người chơi chạy ra ngoài vòng (tại cổng nam y = 780) đủ 5 giây
    game.p.x = 550;
    game.p.y = 780;
    run(BOSS_OUT_RESET_T + 0.3);

    expect(boss.hp).toBe(boss.max);
    expect(boss.phase).toBe(1);
    expect(boss.summonedWolves).toBe(false);
    expect(game.foes.filter((e) => e.summonedByBoss)).toHaveLength(0);
    expect(game.icePillars!.every((pl) => !pl.broken)).toBe(true);

    // Gọi resetBachHoFight trực tiếp cũng bảo đảm sạch
    resetBachHoFight(boss);
    expect(boss.hp).toBe(boss.max);
  });

  it('lao húc: chỗ ăn đòn trùng dải đỏ, đứng ngoài dải thì không mất máu, đứng trong dải thì trúng', () => {
    ensureMasks();
    const charge = (side: number) => {
      open({ reg: 'tuyet' }, 'world', 71);
      enterZone('bt_nhai', null, '', { x: 550, y: 540 });
      const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
      Object.assign(boss, { x: 550, y: 330, n: 2, t: 0, st: 'go', aggro: true, born: 0 });
      run(1 / 60);
      expect(boss.st).toBe('aim');
      const zone = game.dangerZones!.find((z) => z.kind === 'line')!;
      expect(zone.halfW).toBe(BACH_HO_CHARGE_HALF_W);
      expect(zone.len).toBe(BACH_HO_CHARGE_LEN);
      const a = zone.a!;
      // đặt người chơi giữa đường lao, lệch ngang side đơn vị so với trục dải đỏ
      game.p.x = zone.x + Math.cos(a) * 150 - Math.sin(a) * side;
      game.p.y = zone.y + Math.sin(a) * 150 + Math.cos(a) * side;
      game.p.invulnT = 0;
      const hp = game.p.hp;
      expect(isPointInDangerZone(game.p, zone)).toBe(Math.abs(side) <= BACH_HO_CHARGE_HALF_W);
      run(0.88 + 0.7);
      return hp - game.p.hp;
    };
    expect(charge(BACH_HO_CHARGE_HALF_W + 4)).toBeLessThanOrEqual(0);
    expect(charge(BACH_HO_CHARGE_HALF_W - 8)).toBeGreaterThan(0);
  });

  it('vuốt quét báo trước ít nhất 1 giây; rời nhai giữa đòn thì đòn hẹn giờ không nổ ở khu khác', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 73);
    enterZone('bt_nhai', null, '', { x: 550, y: 390 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
    Object.assign(boss, { x: 550, y: 330, n: 0, t: 0, st: 'go', aggro: true, born: 0 });
    run(1 / 60);
    const fan = game.dangerZones!.find((z) => z.kind === 'fan')!;
    expect(fan.endAt - fan.createdAt).toBeCloseTo(1, 5);

    // Giậm băng nhiều nhịp rồi sang động ngay: sang khu mới không còn vùng đỏ, không mất máu
    Object.assign(boss, { hp: boss.max * 0.2, phase: 3, n: 3, t: 0, st: 'go', invulnT: 0, summonedWolves: true, x: 550, y: 230 });
    run(0.1);
    enterZone('bt_dong', null, '', { x: 145, y: 410 });
    game.foes = [];
    const hp = game.p.hp;
    run(2.5);
    expect(game.dangerZones).toHaveLength(0);
    expect(game.p.hp).toBeGreaterThanOrEqual(hp);
  });

  it('lao húc liền ba lần về phía cổng nam vẫn không ra khỏi sân đấu', () => {
    ensureMasks();
    open({ reg: 'tuyet' }, 'world', 75);
    enterZone('bt_nhai', null, '', { x: 550, y: 640 });
    const boss = game.foes.find((e) => e.loai === 'bach_ho')!;
    Object.assign(boss, {
      x: 550,
      y: 520,
      hp: boss.max * 0.2,
      phase: 3,
      summonedWolves: true,
      n: 1,
      t: 0,
      st: 'go',
      aggro: true,
      born: 0,
    });
    let far = 0;
    let charges = 0;
    run(5, () => {
      game.p.x = 550;
      game.p.y = 640;
      game.p.hp = game.p.max;
      if (boss.st === 'run') charges++;
      far = Math.max(far, Math.hypot(boss.x - BACH_HO_ARENA_CX, boss.y - BACH_HO_ARENA_CY));
    });
    expect(charges).toBeGreaterThan(60);
    expect(far).toBeLessThanOrEqual(BACH_HO_ARENA_R + 0.01);
  });
});
