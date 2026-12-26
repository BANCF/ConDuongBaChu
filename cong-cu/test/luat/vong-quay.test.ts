// Bài kiểm luật Vòng quay cơ duyên (T57, docs/64): dữ liệu, kỳ 14 ngày, tỉ lệ khớp rút, chống tải lại, phân bố 20 000 hạt, lượt miễn phí, đổi ngọc món đã biết và bản lưu 17.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { DAY, dayOf, dayStart, fixNow } from '../../../src/core/gio';
import { plWaiting, quaList } from '../../../src/core/phuc-loi';
import { cloneProgress, defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { build } from '../../../src/core/state';
import { clearNews, news } from '../../../src/core/tin';
import { makeGear } from '../../../src/core/trang-bi';
import {
  syncVq,
  vqBaoKy,
  vqDaBiet,
  vqDaLay,
  vqDeny,
  vqGia,
  vqKy,
  vqMienCo,
  vqMonTen,
  vqQuay,
  vqRut,
  vqTiLe,
  vqTiLeTuTrongSo,
  vqTrongSo,
} from '../../../src/core/vong-quay';
import { ARTS } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';
import { GEAR, GEAR_BAG_CAP } from '../../../src/data/trang-bi';
import {
  VQ_BU_NGOC,
  VQ_GIA,
  VQ_KY,
  VQ_MIEN_MAX,
  VQ_MOC,
  VQ_NGAY,
  VQ_THUONG,
  VQ_TRONG_SO,
  type VqMon,
} from '../../../src/data/vong-quay';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { validateVq } from '../../../src/save/vong-quay';
import { open, release } from '../san';

const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const KY0 = at(2026, 12, 25, 10, 0);

function start(hat = 12345) {
  setProgress(defaultProgress());
  prog.vq.hat = hat;
  clearNews();
  open({ reg: 'tuyet', wp: ['kiem', 'truong'], root: ['loi'], path: ['linh'] }, 'world', 7);
}

beforeEach(() => {
  fixNow(KY0);
  start();
});
afterEach(() => {
  fixNow(null);
  release();
});

describe('dữ liệu vòng quay', () => {
  it('mọi món trong VQ_KY có thật, có hình trong atlas, không kỳ nào trùng hai món', () => {
    expect(VQ_KY.length).toBeGreaterThanOrEqual(6);
    for (const k of VQ_KY) {
      const [a, b] = k.hiem;
      expect(`${a.loai}:${a.id}`, k.ten).not.toBe(`${b.loai}:${b.id}`);
      for (const m of k.hiem) {
        if (m.loai == 'gear') {
          expect(GEAR[m.id], m.id).toBeTruthy();
          expect(ATLAS[GEAR[m.id].ic], GEAR[m.id].ic).toBeTruthy();
        } else if (m.loai == 'art') {
          expect(ARTS[m.id], m.id).toBeTruthy();
        } else {
          expect(SKILLS[m.id], m.id).toBeTruthy();
        }
        expect(vqMonTen(m).length).toBeGreaterThan(0);
      }
    }
    expect(VQ_THUONG).toHaveLength(4);
    for (const t of VQ_THUONG) {
      const list = quaList(t.qua);
      expect(list.length).toBeGreaterThan(0);
      for (const m of list) {
        expect(ATLAS[m.ic], m.ic).toBeTruthy();
      }
    }
  });
});

describe('kỳ 14 ngày và giá sáu lượt', () => {
  it('đổi kỳ đúng 0 giờ sau mỗi 14 ngày từ mốc 21/12/2026 và xoay vòng danh sách kỳ', () => {
    expect(vqKy(0)).toBeNull();
    expect(vqKy(at(2026, 12, 20, 23, 59))).toBeNull();

    const k0 = vqKy(dayStart(VQ_MOC))!;
    expect(k0.so).toBe(0);
    expect(k0.ten).toBe(VQ_KY[0].ten);
    expect(dayOf(k0.mo)).toBe(20261221);
    expect(dayOf(k0.dong)).toBe(20270104);

    // 23:59 ngày thứ 14 vẫn là kỳ 0
    expect(vqKy(at(2027, 1, 3, 23, 59))!.so).toBe(0);
    // 0:00 ngày 4/1/2027 sang kỳ 1
    const k1 = vqKy(at(2027, 1, 4, 0, 0))!;
    expect(k1.so).toBe(1);
    expect(k1.ten).toBe(VQ_KY[1].ten);

    // Xoay vòng đủ độ dài VQ_KY thì quay lại kỳ đầu
    const wrap = vqKy(dayStart(VQ_MOC) + VQ_KY.length * VQ_NGAY * DAY + 3600_000)!;
    expect(wrap.so).toBe(VQ_KY.length);
    expect(wrap.ten).toBe(VQ_KY[0].ten);
  });

  it('giá sáu lượt là 10, 20, 40, 80, 160, 320; dùng lượt miễn phí lượt sau vẫn lên giá; sang kỳ mới về 10', () => {
    expect(VQ_GIA).toEqual([10, 20, 40, 80, 160, 320]);
    prog.pl.ngoc = 1000;
    syncVq();
    expect([vqGia(), vqMienCo()]).toEqual([10, 1]);

    // Lượt 1 miễn phí: không mất ngọc, lượt 2 vẫn giá 20
    const kq0 = vqQuay(true)!;
    expect(kq0).not.toBeNull();
    expect([prog.pl.ngoc - (kq0.o.qua?.ngoc ?? 0), vqMienCo(), vqGia()]).toEqual([1000, 0, 20]);

    // Quay tiếp năm lượt trả bằng ngọc: 20 + 40 + 80 + 160 + 320 = 620
    for (const gia of [20, 40, 80, 160, 320]) {
      expect(vqGia()).toBe(gia);
      const truoc = prog.pl.ngoc;
      const kq = vqQuay(false)!;
      expect(kq).not.toBeNull();
      expect(truoc - prog.pl.ngoc + (kq.o.qua?.ngoc ?? 0)).toBe(gia);
    }
    expect(vqGia()).toBeNull();
    expect(vqDeny(false)).toContain('Đã lấy hết');

    // Sang kỳ sau: đủ sáu ô lại, giá về 10
    fixNow(dayStart(VQ_MOC) + VQ_NGAY * DAY + 3600_000);
    expect(vqGia()).toBe(10);
    expect(vqDaLay()).toEqual([]);
  });
});

describe('rút ô, tỉ lệ và chống gian lận tải lại', () => {
  it('trúng ô nào mất ô đó, sáu lượt đủ sáu món với mọi hạt, tổng tỉ lệ luôn bằng 1 sau mỗi lượt', () => {
    for (let hat = 1; hat <= 120; hat++) {
      start(hat);
      prog.pl.ngoc = 1000;
      const seen: number[] = [];
      for (let luot = 0; luot < 6; luot++) {
        const tl = vqTiLe();
        expect(tl.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
        for (const x of seen) {
          expect(tl[x]).toBe(0);
        }
        const kq = vqQuay(false)!;
        expect(kq).not.toBeNull();
        expect(seen).not.toContain(kq.idx);
        seen.push(kq.idx);
      }
      expect(seen.sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5]);
      expect(vqTiLe()).toEqual([0, 0, 0, 0, 0, 0]);
    }
  });

  it('tải lại (chép tiến độ rồi quay lại) luôn ra đúng ô cũ; hai nhân vật khác hạt cho chuỗi kết quả khác nhau', () => {
    prog.pl.ngoc = 1000;
    syncVq();
    const truoc = cloneProgress(prog);
    const kq1 = vqQuay(false)!;

    // Giả lập tải lại bản lưu trước khi bấm Quay
    setProgress(truoc);
    const kq2 = vqQuay(false)!;
    expect(kq2.idx).toBe(kq1.idx);

    // Hai nhân vật tạo riêng có hạt khác nhau và cho chuỗi sáu lượt khác nhau
    const s1 = createNewSave(1_700_000_001_000, build, 'Vân Hạc');
    const s2 = createNewSave(1_700_000_002_000, build, 'Lạc Nam');
    expect(s1.progress.vq.hat).not.toBe(s2.progress.vq.hat);
    const run6 = (hat: number) => {
      const ky = vqKy()!;
      const da: number[] = [];
      for (let i = 0; i < 6; i++) {
        da.push(vqRut(hat, ky.so, i, vqTrongSo(ky, da)));
      }
      return da;
    };
    expect(run6(s1.progress.vq.hat)).not.toEqual(run6(s2.progress.vq.hat));
  });

  it('rút 20 000 hạt ở lượt đầu: tần suất mỗi ô lệch tỉ lệ hiển thị dưới 1 điểm phần trăm', () => {
    const trongSo = [
      VQ_TRONG_SO.hiem,
      VQ_TRONG_SO.thuong,
      VQ_TRONG_SO.thuong,
      VQ_TRONG_SO.hiem,
      VQ_TRONG_SO.thuong,
      VQ_TRONG_SO.thuong,
    ];
    const kyVong = vqTiLeTuTrongSo(trongSo);
    const dem = [0, 0, 0, 0, 0, 0];
    const N = 20_000;
    for (let hat = 1; hat <= N; hat++) {
      const idx = vqRut(hat, 0, 0, trongSo);
      dem[idx]++;
    }
    for (let i = 0; i < 6; i++) {
      const thucTe = dem[i] / N;
      expect(Math.abs(thucTe - kyVong[i]), `ô ${i}`).toBeLessThan(0.01);
    }
  });
});

describe('lượt miễn phí, chấm đỏ, báo tin và điều kiện chặn', () => {
  it('tặng một lượt miễn phí mỗi kỳ khi mở trang lần đầu, để dành tối đa 3, vặn đồng hồ lùi không cộng thêm', () => {
    expect(plWaiting('vq')).toBe(true);
    syncVq();
    expect(prog.vq.mien).toBe(1);
    syncVq();
    expect(prog.vq.mien).toBe(1);

    // Qua 4 kỳ liền không dùng -> trần tối đa 3
    for (let k = 1; k <= 4; k++) {
      fixNow(dayStart(VQ_MOC) + k * VQ_NGAY * DAY + 3600_000);
      syncVq();
    }
    expect(prog.vq.mien).toBe(VQ_MIEN_MAX);

    // Vặn đồng hồ lùi về kỳ trước: không tặng thêm, không cho quay
    fixNow(dayStart(VQ_MOC) + 2 * VQ_NGAY * DAY + 3600_000);
    syncVq();
    expect(prog.vq.mien).toBe(VQ_MIEN_MAX);
    expect(vqDeny(true)).not.toBeNull();
    expect(vqQuay(true)).toBeNull();
  });

  it('báo tin mở kỳ một lần duy nhất trong kỳ, sang kỳ mới báo tiếp một lần', () => {
    expect(vqBaoKy()).toBe(true);
    expect(vqBaoKy()).toBe(false);
    expect(news.filter((n) => n.base.includes('Vòng quay mở'))).toHaveLength(1);
    expect(news[0].base).toContain(VQ_KY[0].ten);

    fixNow(dayStart(VQ_MOC) + VQ_NGAY * DAY + 3600_000);
    expect(vqBaoKy()).toBe(true);
    expect(vqBaoKy()).toBe(false);
    expect(news.filter((n) => n.base.includes('Vòng quay mở'))).toHaveLength(2);
  });

  it('hết ngọc, hết lượt miễn phí, túi đầy, hết ô thì không quay được và không mất gì', () => {
    syncVq();
    prog.pl.ngoc = 5;
    expect(vqDeny(false)).toContain('10 Duyên Ngọc');
    expect(vqQuay(false)).toBeNull();
    expect([prog.pl.ngoc, prog.vq.mien, prog.vq.o.length]).toEqual([5, 1, 0]);

    // Túi trang bị đầy thì cả lượt miễn phí lẫn trả ngọc đều bị chặn
    prog.pl.ngoc = 500;
    for (let i = 0; i < GEAR_BAG_CAP; i++) {
      prog.gear.bag.push(makeGear('tinh_lac_kiem', 0));
    }
    expect(vqDeny(true)).toContain('Túi trang bị đã đầy');
    expect(vqDeny(false)).toContain('Túi trang bị đã đầy');
    expect(vqQuay(true)).toBeNull();
    expect([prog.pl.ngoc, prog.vq.mien, prog.vq.o.length]).toEqual([500, 1, 0]);

    // Dọn túi, dùng hết lượt miễn phí thì nút miễn phí bị chặn
    prog.gear.bag = [];
    expect(vqQuay(true)).not.toBeNull();
    expect(vqDeny(true)).not.toBeNull();
    expect(vqQuay(true)).toBeNull();
  });

  it('công pháp và vũ kỹ đã biết quay trúng đổi thành 150 Duyên Ngọc, chưa biết thì học được', () => {
    const artMon: VqMon = { loai: 'art', id: Object.keys(ARTS)[0] };
    const skillId = Object.keys(SKILLS).find((k) => SKILLS[k].g !== undefined)!;
    const skillMon: VqMon = { loai: 'skill', id: skillId };

    // Tạm thay hai món hiếm kỳ 0 để kiểm đúng nhánh art và skill
    const kyGoc = VQ_KY[0].hiem;
    (VQ_KY[0] as { hiem: readonly [VqMon, VqMon] }).hiem = [artMon, skillMon];
    try {
      expect([vqDaBiet(artMon), vqDaBiet(skillMon)]).toEqual([false, false]);
      prog.pl.ngoc = 1000;
      // Quay hết 6 ô khi chưa biết -> học được cả công pháp lẫn vũ kỹ
      for (let i = 0; i < 6; i++) {
        expect(vqQuay(false)).not.toBeNull();
      }
      expect(vqDaBiet(artMon)).toBe(true);
      expect(vqDaBiet(skillMon)).toBe(true);

      // Sang kỳ cùng mẫu (6 kỳ sau quay lại VQ_KY[0]) khi đã biết cả hai -> mỗi món đổi thành 150 ngọc
      fixNow(dayStart(VQ_MOC) + VQ_KY.length * VQ_NGAY * DAY + 3600_000);
      prog.pl.ngoc = 1000;
      let buCount = 0;
      for (let i = 0; i < 6; i++) {
        const kq = vqQuay(false)!;
        if (kq.buNgoc) {
          buCount++;
        }
      }
      expect(buCount).toBe(2);
      // 1000 - (10+20+40+80+160+320) + 30 (ô thường ngọc) + 2 * 150 (bù hai món đã biết) = 710
      expect(prog.pl.ngoc).toBe(1000 - 630 + 30 + 2 * VQ_BU_NGOC);
    } finally {
      (VQ_KY[0] as { hiem: readonly [VqMon, VqMon] }).hiem = kyGoc;
    }
  });
});

describe('bản lưu 17', () => {
  it('bản 16 lên 17 gieo hạt mới khác nhau theo nhân vật, các phần còn lại trống', () => {
    expect(SAVE_VERSION).toBe(19);
    const makeOld16 = (createdAt: number, name: string) => {
      const s = JSON.parse(JSON.stringify(createNewSave(createdAt, build, name)));
      s.version = 16;
      delete s.progress.vq;
      s.progress.coin = 888;
      return s;
    };
    const m1 = migrateSave(makeOld16(1_700_000_000_001, 'Vân Hạc'));
    const m2 = migrateSave(makeOld16(1_700_000_000_002, 'Lạc Nam'));
    expect([m1.status, m2.status]).toEqual(['ok', 'ok']);
    if (m1.status == 'ok' && m2.status == 'ok') {
      expect(m1.save.version).toBe(SAVE_VERSION);
      expect(m1.save.progress.coin).toBe(888);
      expect(m1.save.progress.vq.hat).toBeGreaterThan(0);
      expect(m1.save.progress.vq.hat).not.toBe(m2.save.progress.vq.hat);
      expect({ ...m1.save.progress.vq, hat: 0 }).toEqual({ hat: 0, ky: -1, o: [], mien: 0, bao: -1 });
    }
  });

  it('lưu rồi đọc lại nguyên vẹn; dữ liệu hỏng bị từ chối', () => {
    prog.pl.ngoc = 200;
    syncVq();
    vqQuay(true);
    vqQuay(false);
    const s = createNewSave(1000, build, 'Vân Hạc');
    s.progress = cloneProgressSave(prog as any);
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok).toBe(true);
    if (back.ok) {
      expect(back.value.progress.vq).toEqual(prog.vq);
    }

    const ok = { hat: 123, ky: 0, o: [0, 3], mien: 2, bao: 0 };
    expect(validateVq(ok).ok).toBe(true);
    for (const bad of [
      null,
      5,
      { ...ok, hat: -1 },
      { ...ok, hat: 1.5 },
      { ...ok, hat: 0x80000000 },
      { ...ok, ky: -2 },
      { ...ok, bao: -2 },
      { ...ok, mien: -1 },
      { ...ok, mien: VQ_MIEN_MAX + 1 },
      { ...ok, o: '0' },
      { ...ok, o: [0, 0] },
      { ...ok, o: [6] },
      { ...ok, o: [-1] },
      { ...ok, o: [0, 1, 2, 3, 4, 5, 0] },
    ]) {
      expect(validateVq(bad).ok, JSON.stringify(bad)).toBe(false);
    }
  });
});
