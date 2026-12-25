// Luật T66 (docs/72): tranh nhân vật, cánh và binh khí vẽ tay khớp với dữ liệu; tùy chọn nét hình; máy chậm thì tự vẽ nhẹ.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadOptions, NET_LEVELS, opts } from '../../../src/core/tuy-chon';
import { NGOAI_TRANG } from '../../../src/data/ngoai-trang';
import { BODIES } from '../../../src/data/ngoai-hinh';
import { CAM, CANH, CANH_NT, CANH_O, DANG_CU, NGUOI, NGUOI_CAO, NGUOI_NET } from '../../../src/data/nguoi-net';
import { WEAPONS } from '../../../src/data/weapons';
import { lamNet, lamNetDuoc } from '../../../src/render/lam-net';
import { lopNt, type NtDang } from '../../../src/render/nt-lop';
import { ROOT } from '../san';

const HINH = join(ROOT, 'public/assets/hinh');

/** Cỡ ảnh webp đọc từ đầu file (khối VP8X, kiểu có kênh trong suốt) */
function co(file: string): [number, number] {
  const b = readFileSync(file);
  const kieu = b.toString('latin1', 12, 16);
  // VP8L: tấm lưu không mất nét, bề rộng và cao nằm trong 28 bit sau byte ký hiệu
  if (kieu == 'VP8L') {
    const n = b.readUInt32LE(21);
    return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)];
  }
  expect(kieu, file).toBe('VP8X');
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
}

describe('nhân vật và cánh vẽ tay (T66)', () => {
  it('dáng nào ghi là có tranh thì có tấm đúng cỡ lưới 5 x 3', () => {
    const ids = Object.keys(NGUOI_NET);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(BODIES, id).toHaveProperty(id);
      const f = join(HINH, 'nguoi', `${id}.webp`);
      expect(existsSync(f), f).toBe(true);
      expect(co(f), id).toEqual([NGUOI.w * NGUOI.cot, NGUOI.h * NGUOI.hang]);
      expect(statSync(f).size, `${id} phải nhẹ`).toBeLessThan(260 * 1024);
    }
  });

  it('khung cũ nào cũng có dáng mới ứng với nó', () => {
    expect(DANG_CU).toHaveLength(14);
    for (const d of DANG_CU) expect(d).toBeLessThan(NGUOI.cot);
    expect(NGUOI.cao / NGUOI_CAO).toBe(3);
  });

  it('món đeo lưng trỏ tới cánh có thật, ô cánh nằm trong tấm', () => {
    const [w, h] = co(join(HINH, 'canh.webp'));
    const cot = w / CANH_O;
    for (const [nt, k] of Object.entries(CANH_NT)) {
      expect(NGOAI_TRANG[nt]?.o, nt).toBe('lung');
      expect(CANH, k).toHaveProperty(k);
    }
    for (const [k, c] of Object.entries(CANH)) {
      expect((Math.floor(c.i / cot) + 1) * CANH_O, k).toBeLessThanOrEqual(h);
      expect(c.y, k).toBeLessThan(CANH_O);
    }
  });

  it('loại vũ khí nào cũng có cách cầm', () => {
    for (const w of Object.keys(WEAPONS)) expect(CAM, w).toHaveProperty(w);
  });

  it('đồ đội đầu co lại quanh đỉnh đầu, món khác giữ nguyên cỡ', () => {
    const dang: NtDang = { r: 0, fx: false, trang: 'dung', dauX: 0, dauZ: 45, vaiX: 0, vaiZ: 27, tinh: true };
    const ids = { dau: 'dau_long_quan', hao: 'hao_song_long' };
    const to = lopNt(ids, 1, dang);
    const nho = lopNt(ids, 1, { ...dang, dauK: 0.5 });
    expect(nho).toHaveLength(to.length);
    const khac = to.filter((c, i) => c.sx !== nho[i].sx);
    expect(khac.length).toBeGreaterThan(0);
    to.forEach((c, i) => {
      if (c.sx !== nho[i].sx) {
        expect(nho[i].sx).toBeCloseTo(c.sx * 0.5);
        expect(nho[i].z - 45).toBeCloseTo((c.z - 45) * 0.5);
      }
    });
  });
});

describe('tùy chọn nét hình (T66)', () => {
  afterEach(() => loadOptions(null));

  it('mặc định tự chọn, đọc lại đúng, giá trị lạ thì về mặc định', () => {
    loadOptions(null);
    expect(opts.net).toBe('tu');
    for (const [k] of NET_LEVELS) {
      loadOptions({ net: k });
      expect(opts.net).toBe(k);
    }
    loadOptions({ net: 'sieu' });
    expect(opts.net).toBe('tu');
  });

  it('không có card đồ họa thì trả null để nơi gọi dùng hình cũ', () => {
    expect(lamNetDuoc()).toBe(false);
    expect(lamNet({} as TexImageSource, 8, 8, [[0, 0, 8, 8, 0]], { k: 2, sig: 0.5, tol: 0.1 })).toBeNull();
  });
});
