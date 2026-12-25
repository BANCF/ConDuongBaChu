// Ngoại trang rực rỡ (T63, docs/69): dữ liệu 37 món mới, trọn bộ, hàm thuần lopNt, ngân sách lệnh, trận pháp không đè vòng đỏ, giảm chuyển động, viền sáng.
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { ownNt, wearNt } from '../../../src/core/ngoai-trang';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { NGOAI_TRANG, NT_AO_FX, NT_BO, NT_PHAM, NT_SANG } from '../../../src/data/ngoai-trang';
import { PHAM } from '../../../src/data/pham-cap';
import { makeBuf, rotSquash } from '../../../src/render/nt-hinh';
import { boActive, lopNt, type NtDang } from '../../../src/render/nt-lop';
import { newPix } from '../../../src/render/ngoai-hinh';
import { makeRimPix } from '../../../src/render/than-nhan-vat';
import { open, release } from '../san';

const baseDang = (overrides: Partial<NtDang> = {}): NtDang => ({
  r: 0,
  fx: false,
  trang: 'dung',
  dauX: 0,
  dauZ: 36,
  vaiX: 0,
  vaiZ: 24,
  ...overrides,
});

describe('ngoại trang T63', () => {
  it('bảng bậc riêng có bậc 4 Thần phẩm và không đụng PHAM', () => {
    expect(PHAM).toHaveLength(4);
    expect(NT_PHAM).toHaveLength(5);
    expect(NT_PHAM[4]).toEqual({ n: 'Thần phẩm', c: '#ff7a4a' });
  });

  it('mọi mã trong NT_BO, NT_AO_FX, NT_SANG đều có thật; áo bậc 2+ có viền, bậc 3+ có đốm', () => {
    expect(NT_BO).toHaveLength(7);
    for (const bo of NT_BO) {
      expect(bo.mon.length).toBeGreaterThanOrEqual(3);
      const slots = new Set<string>();
      for (const id of bo.mon) {
        expect(NGOAI_TRANG[id], `${bo.id}:${id}`).toBeTruthy();
        slots.add(NGOAI_TRANG[id].o);
      }
      expect(slots.size, bo.id).toBe(bo.mon.length);
    }
    for (const id of Object.keys(NT_AO_FX)) {
      expect(NGOAI_TRANG[id]?.o, id).toBe('ao');
    }
    for (const id of Object.keys(NT_SANG)) {
      expect(NGOAI_TRANG[id], id).toBeTruthy();
    }
    for (const [id, d] of Object.entries(NGOAI_TRANG)) {
      if (d.o === 'ao' && d.ph >= 2) {
        expect(NT_AO_FX[id]?.vien, `${id} thiếu viền`).toHaveLength(2);
      }
      if (d.o === 'ao' && d.ph >= 3) {
        expect(NT_AO_FX[id]?.dom, `${id} thiếu đốm`).toBeTruthy();
      }
    }
  });

  it('mọi món hình vẽ được ở cả 3 hướng và 3 động tác, ít nhất 1 lệnh và không có NaN', () => {
    const dirs = [0, 1, 2];
    const poses: NtDang['trang'][] = ['dung', 'chay', 'danh'];
    const visual = Object.entries(NGOAI_TRANG).filter(([, d]) => d.o !== 'hieu');
    expect(visual.length).toBeGreaterThanOrEqual(65);
    for (const [id, d] of visual) {
      for (const r of dirs) {
        for (const trang of poses) {
          const cmds = lopNt({ [d.o]: id }, 1.25, baseDang({ r, fx: r === 1, trang }));
          expect(cmds.length, `${id} r=${r} ${trang}`).toBeGreaterThanOrEqual(1);
          for (const c of cmds) {
            expect(c.hinh.length).toBeGreaterThan(0);
            for (const num of [c.x, c.y, c.z, c.sx, c.sy, c.xoay, c.mo]) {
              expect(Number.isFinite(num), `${id} có số NaN/Infinity`).toBe(true);
            }
            if (c.sau === 'dat') {
              expect(c.mo, `${id} trận pháp vượt 0,55`).toBeLessThanOrEqual(0.55);
            }
          }
        }
      }
    }
  });

  it('một người không quá 60 lệnh, người chơi khác không quá 24 lệnh; trận pháp khi thiền vẫn không vượt 0,55', () => {
    const combos = [
      {
        ao: 'ao_phuong_hoang',
        lung: 'lung_phuong_hoang',
        dau: 'dau_phuong_tram',
        hao: 'hao_hong_lien',
        buoc: 'buoc_hoa_an',
      },
      {
        ao: 'ao_tinh_ha',
        lung: 'lung_cuu_vi',
        dau: 'dau_long_quan',
        hao: 'hao_song_long',
        buoc: 'buoc_kim_lien',
      },
      {
        ao: 'ao_nguyet_bach',
        lung: 'lung_van_kiem',
        dau: 'dau_bang_quan',
        hao: 'hao_van_kiem',
        buoc: 'buoc_tinh_tran',
      },
    ];
    for (const ids of combos) {
      const hero = lopNt(ids, 2.4, baseDang({ trang: 'thien', boLoe: 0.2 }));
      const other = lopNt(ids, 2.4, baseDang({ trang: 'chay', gon: true }));
      expect(hero.length).toBeGreaterThan(8);
      expect(hero.length).toBeLessThanOrEqual(60);
      expect(other.length).toBeGreaterThan(4);
      expect(other.length).toBeLessThanOrEqual(24);
      for (const c of hero) {
        if (c.sau === 'dat') {
          expect(c.mo).toBeLessThanOrEqual(0.55);
        }
      }
    }
  });

  it('giảm chuyển động cho cùng danh sách lệnh ở hai mốc thời gian khác nhau', () => {
    const ids = {
      ao: 'ao_phuong_hoang',
      lung: 'lung_phuong_hoang',
      dau: 'dau_phuong_tram',
      hao: 'hao_hong_lien',
      buoc: 'buoc_hoa_an',
    };
    const a = lopNt(ids, 0.3, baseDang({ tinh: true, trang: 'chay' }));
    const b = lopNt(ids, 5.7, baseDang({ tinh: true, trang: 'chay' }));
    expect(a).toEqual(b);
    expect(boActive(ids)?.id).toBe('niet_ban');
  });

  it('viền sáng quanh người nở đúng 1 rồi 2 điểm ảnh và trừ phần thân', () => {
    const p = newPix(9, 9);
    p.d[4 * 9 + 4] = 0xffffffff;
    const rim = makeRimPix(p);
    // tâm thuộc thân phải rỗng
    expect(rim.d[4 * 9 + 4]).toBe(0);
    // cách 1 ô (4 hướng) alpha = 235
    expect((rim.d[3 * 9 + 4] >>> 24) & 255).toBe(235);
    expect((rim.d[4 * 9 + 5] >>> 24) & 255).toBe(235);
    // cách 2 ô (cả chéo 1,1 và thẳng 2,0) alpha = 108
    expect((rim.d[2 * 9 + 4] >>> 24) & 255).toBe(108);
    expect((rim.d[3 * 9 + 3] >>> 24) & 255).toBe(108);
    // cách 3 ô rỗng
    expect(rim.d[1 * 9 + 4]).toBe(0);
  });

  it('mặc trọn bộ Thần phẩm vẫn không thêm chỉ số nào', () => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', 7);
    const before = JSON.stringify(heroStats());
    for (const id of NT_BO[0].mon) {
      ownNt(id);
      wearNt(id);
      wearNt(id); // đảm bảo đang mặc
    }
    expect(JSON.stringify(heroStats())).toBe(before);
    release();
  });

  it('trận pháp dưới đất và đài sen không xoay elip (xoay luôn bằng 0); rồng Song Long dùng khung atlas ro/... có thật', () => {
    const flatHao = [
      'hao_bat_quai',
      'hao_tinh_ha',
      'hao_loi_vong',
      'hao_tuyet_vu',
      'hao_lua_xanh',
      'hao_vong_sao',
      'hao_dai_sen',
      'hao_hong_lien',
    ];
    for (const id of flatHao) {
      for (const t of [0, 0.7, 1.4, 2.1]) {
        const cmds = lopNt({ hao: id }, t, baseDang());
        for (const c of cmds) {
          if (c.sau === 'dat' || c.hinh.startsWith('fs_')) {
            expect(c.xoay, `${id} t=${t} ${c.hinh}`).toBe(0);
          }
        }
      }
    }
    // Song Long dùng hình atlas ro/kim/... và ro/thuy/...
    const slHero = lopNt({ hao: 'hao_song_long' }, 1.2, baseDang());
    const slOther = lopNt({ hao: 'hao_song_long' }, 1.2, baseDang({ gon: true }));
    expect(slHero.length).toBeGreaterThanOrEqual(32);
    expect(slHero.length).toBeLessThanOrEqual(60);
    expect(slOther.length).toBeGreaterThanOrEqual(16);
    expect(slOther.length).toBeLessThanOrEqual(24);
    for (const c of slHero) {
      expect(c.hinh.startsWith('ro/'), c.hinh).toBe(true);
      expect(ATLAS[c.hinh], c.hinh).toBeTruthy();
    }
    // rotSquash ép chiều cao còn đúng một nửa
    const src = makeBuf(40, 40, 20, 20);
    src.d[20 * 40 + 20] = 0xffffffff;
    const sq = rotSquash(src, 0.8, 0.5);
    expect([sq.w, sq.h, sq.px, sq.py]).toEqual([40, 20, 20, 10]);
    expect(sq.d[10 * 40 + 20]).toBe(0xffffffff);
  });
});
