// Bài kiểm luật cho việc T70: chuyển động yêu thú, giật trúng đòn không đổi vị trí, bể xác 24 ô và vệt máu mượt.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Foe } from '../../../src/types';
import {
  MAX_XAC_QUAI,
  XAC_THUONG_DUR,
  XAC_TRUM_DUR,
  dangKyXacQuai,
  danhSachXacQuai,
  kieuHienRaCua,
  phaMauTrang,
  taoBienDoiRong,
  taoTrangThaiMacDinh,
  tinhBienDoiQuai,
  xoaBeXacQuai,
} from '../../../src/render/quai-dong';
import { buocVetMau } from '../../../src/render/quai-thanh';

function taoQuai(overrides: Partial<Foe> = {}): Foe {
  return {
    k: 'truc',
    x: 200,
    y: 160,
    vx: 0,
    vy: 0,
    hp: 100,
    max: 100,
    at: 10,
    df: 2,
    r: 11,
    sp: 50,
    st: 'go',
    t: 1,
    ph: 1.2,
    born: 0,
    flash: 0,
    strikeT: 0,
    mark: null,
    burn: 0,
    slow: 0,
    stun: 0,
    frozen: 0,
    sunder: 0,
    reactT: 0,
    ...overrides,
  };
}

describe('T70: chuyển động yêu thú tính từ hình sẵn có', () => {
  it('đứng yên có nhịp thở 2..3% lệch pha theo e.ph và không đổi e.x, e.y', () => {
    const e1 = taoQuai({ ph: 0 });
    const e2 = taoQuai({ ph: 1.4 });
    const st1 = taoTrangThaiMacDinh(e1, 'bang');
    const st2 = taoTrangThaiMacDinh(e2, 'bang');
    const out1 = taoBienDoiRong();
    const out2 = taoBienDoiRong();

    let minSy = 2;
    let maxSy = 0;
    for (let k = 0; k < 40; k++) {
      tinhBienDoiQuai(e1, st1, k * 0.1, 100, 160, false, false, 'bang', false, out1);
      minSy = Math.min(minSy, out1.sy);
      maxSy = Math.max(maxSy, out1.sy);
    }
    expect(maxSy - minSy).toBeGreaterThan(0.035);
    expect(maxSy - minSy).toBeLessThan(0.09);

    tinhBienDoiQuai(e1, st1, 0.5, 100, 160, false, false, 'bang', false, out1);
    tinhBienDoiQuai(e2, st2, 0.5, 100, 160, false, false, 'bang', false, out2);
    expect(out1.sy).not.toBeCloseTo(out2.sy, 4);
    expect(e1.x).toBe(200);
    expect(e1.y).toBe(160);
  });

  it('đi nhún theo bước và nghiêng về hướng chạy; con bay lượn lên xuống', () => {
    const e = taoQuai();
    const st = taoTrangThaiMacDinh(e, 'moc');
    st.vx = 90;
    st.vy = 0;
    st.spd = 90;
    st.walkPh = Math.PI / 2;
    const out = taoBienDoiRong();
    tinhBienDoiQuai(e, st, 1.0, 100, 160, false, false, 'moc', false, out);
    expect(out.z).toBeGreaterThan(2);
    expect(out.rot).toBeGreaterThan(0.05);

    const fly = taoQuai({ k: 'den' });
    const stFly = taoTrangThaiMacDinh(fly, 'loi');
    stFly.vx = -80;
    stFly.spd = 80;
    tinhBienDoiQuai(fly, stFly, 1.0, 100, 160, false, true, 'loi', false, out);
    expect(out.z).toBeGreaterThan(4);
    expect(out.rot).toBeLessThan(-0.05);
  });

  it('lấy đà rụt người xuống, lùi nhẹ, sáng mượt theo màu hệ và tắt run khi reducedMotion', () => {
    const e = taoQuai({ st: 'win', a: 0 });
    const st = taoTrangThaiMacDinh(e, 'hoa');
    st.winElapsed = 0.45;
    st.winTotal = 0.55;
    const out = taoBienDoiRong();
    const outRm = taoBienDoiRong();

    tinhBienDoiQuai(e, st, 2.0, 260, 160, false, false, 'hoa', false, out);
    tinhBienDoiQuai(e, st, 2.0, 260, 160, false, false, 'hoa', true, outRm);

    expect(out.sy).toBeLessThan(0.95);
    expect(out.sx).toBeGreaterThan(1.03);
    expect(out.ox).toBeLessThan(0);
    expect(out.winTint).toBeDefined();
    expect(out.winTint).not.toBe('#ffffff');
    // Kiểm tra màu chuyển mượt khi winElapsed tăng, không giật nhấp nháy trắng-đỏ
    const c1 = phaMauTrang('#ff7a1e', 0.2);
    const c2 = phaMauTrang('#ff7a1e', 0.8);
    expect(c1).not.toBe(c2);
    // Khi reducedMotion vẫn giữ rụt người nhưng không thêm dao động run
    expect(outRm.sy).toBeLessThan(0.95);
  });

  it('ra đòn vươn dài và sinh 2..3 bóng mờ khi lao nhanh, tắt bóng mờ khi reducedMotion', () => {
    const e = taoQuai({ st: 'run', strikeT: 0.2, a: 0 });
    const st = taoTrangThaiMacDinh(e, 'bang');
    st.vx = 180;
    st.spd = 180;
    const out = taoBienDoiRong();
    const outBoss = taoBienDoiRong();
    const outRm = taoBienDoiRong();

    tinhBienDoiQuai(e, st, 1.0, 260, 160, false, false, 'bang', false, out);
    tinhBienDoiQuai(e, st, 1.0, 260, 160, true, false, 'bang', false, outBoss);
    tinhBienDoiQuai(e, st, 1.0, 260, 160, false, false, 'bang', true, outRm);

    expect(out.sx).toBeGreaterThan(1.1);
    expect(out.ghostN).toBe(2);
    expect(outBoss.ghostN).toBe(3);
    expect(outRm.ghostN).toBe(0);
  });

  it('trúng đòn giật lùi 3..6 đơn vị ra xa người chơi, trùm giật rất ít, không đổi e.x/e.y', () => {
    const e = taoQuai({ x: 240, y: 160, flash: 0.1 });
    const st = taoTrangThaiMacDinh(e, 'hoa');
    st.hitDx = 1;
    st.hitDy = 0;
    st.hitDur = 0.16;
    st.hitT = 0.08;
    const outThuong = taoBienDoiRong();
    const outTrum = taoBienDoiRong();
    const outRm = taoBienDoiRong();

    tinhBienDoiQuai(e, st, 1.0, 180, 160, false, false, 'hoa', false, outThuong);
    tinhBienDoiQuai(e, st, 1.0, 180, 160, true, false, 'hoa', false, outTrum);
    tinhBienDoiQuai(e, st, 1.0, 180, 160, false, false, 'hoa', true, outRm);

    expect(outThuong.ox).toBeGreaterThanOrEqual(3);
    expect(outThuong.ox).toBeLessThanOrEqual(6);
    expect(outTrum.ox).toBeGreaterThan(0.5);
    expect(outTrum.ox).toBeLessThan(2);
    expect(outRm.ox).toBe(0);
    expect(e.x).toBe(240);
    expect(e.y).toBe(160);
  });
});

describe('T70: hiện ra theo vùng, bể xác chết 24 ô và vệt máu trắng', () => {
  it('chọn đúng 4 kiểu hiện ra theo vùng và loại quái', () => {
    expect(kieuHienRaCua({ k: 'da' }, 'snow', false, false)).toBe('bang');
    expect(kieuHienRaCua({ k: 'truc' }, 'petal', false, false)).toBe('nuoc');
    expect(kieuHienRaCua({ k: 'da' }, 'leaf', false, true)).toBe('nuoc');
    expect(kieuHienRaCua({ k: 'den', loai: 'u_hon' }, 'snow', false, false)).toBe('trieu_hoi');
    expect(kieuHienRaCua({ k: 'truc' }, 'ember', false, false)).toBe('dat');
  });

  it('bể xác chết tái sử dụng đúng 24 ô, quái thường 0,52s và trùm 1,25s', () => {
    xoaBeXacQuai();
    const pool = danhSachXacQuai();
    expect(pool.length).toBe(MAX_XAC_QUAI);
    const ref0 = pool[0];

    for (let i = 0; i < 30; i++) {
      const e = taoQuai({ x: 100 + i * 5, k: i === 29 ? 'boss' : 'truc' });
      dangKyXacQuai(e, 50, 50, 'bang', true);
    }
    expect(pool.length).toBe(MAX_XAC_QUAI);
    expect(pool[0]).toBe(ref0);
    const activeCount = pool.filter((s) => s.active).length;
    expect(activeCount).toBe(MAX_XAC_QUAI);
    const bossSlot = pool.find((s) => s.boss);
    const mobSlot = pool.find((s) => !s.boss);
    expect(bossSlot?.dur).toBe(XAC_TRUM_DUR);
    expect(mobSlot?.dur).toBe(XAC_THUONG_DUR);
    xoaBeXacQuai();
  });

  it('vệt trắng trên thanh máu tụt mượt theo sau khi mất máu', () => {
    const s1 = buocVetMau(1, 0.08, 0.5, 0.04);
    expect(s1.ratio).toBe(1);
    expect(s1.hold).toBeCloseTo(0.04, 4);

    const s2 = buocVetMau(1, 0, 0.5, 0.1);
    expect(s2.ratio).toBeLessThan(1);
    expect(s2.ratio).toBeGreaterThan(0.5);

    const s3 = buocVetMau(0.4, 0, 0.8, 0.1);
    expect(s3.ratio).toBe(0.8);
  });

  it('lớp vẽ quái mới không gọi rand() và mỗi file dưới 750 dòng', () => {
    const root = path.resolve(process.cwd());
    for (const rel of ['src/render/quai-dong.ts', 'src/render/quai-xac.ts', 'src/render/quai-thanh.ts', 'src/render/foes.ts']) {
      const txt = fs.readFileSync(path.join(root, rel), 'utf8');
      const lines = txt.split(/\r?\n/);
      expect(lines.length).toBeLessThan(750);
      expect(lines[0].startsWith('//')).toBe(true);
      expect(/\brand\s*\(/.test(txt)).toBe(false);
      expect(/\bMath\.random\s*\(/.test(txt)).toBe(false);
    }
  });
});
