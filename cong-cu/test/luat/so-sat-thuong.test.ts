// Luật T122: gộp số sát thương cùng nhịp đúng tổng, chí mạng không bị gộp mất, giữ trần sáu số, chọn quái đang nhắm và tham số ?nhin.
import { describe, expect, it } from 'vitest';
import { applyDamage } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { shortNum } from '../../../src/core/math';
import {
  GOP_CUA_SO,
  GOP_TOI_DA,
  MAX_SO,
  giuTranSo,
  themSoPhu,
  themSoSatThuong,
  type SoNoi,
} from '../../../src/core/so-sat-thuong';
import { game } from '../../../src/core/state';
import { buocChanZoom, heSoNhin } from '../../../src/render/nhin-thu';
import { chonQuaiDangNham } from '../../../src/render/text';
import { boxesTouch, placeFoeLabel, type LabelBox } from '../../../src/render/xep-ten';
import type { Foe } from '../../../src/types';
import { open } from '../san';

describe('T122: gộp số sát thương và trần sáu số', () => {
  it('nhiều đòn thường trúng cùng nhịp trong cụm quái gộp lại đúng tổng', () => {
    const ds: SoNoi[] = [];
    const cacDon = [120, 245, 310, 185, 140];
    for (let i = 0; i < cacDon.length; i++) {
      themSoSatThuong(ds, 100 + i * 18, 100 + (i % 2) * 14, cacDon[i], '#ff8142', false);
    }
    expect(ds).toHaveLength(1);
    const tong = cacDon.reduce((a, b) => a + b, 0);
    expect(ds[0].v).toBe(tong);
    expect(ds[0].s).toBe(shortNum(tong));
    expect(ds[0].n).toBe(5);
    expect(ds[0].cr).toBeUndefined();
  });

  it('chí mạng không bị gộp vào đòn thường và đòn thường không nuốt chí mạng', () => {
    const ds: SoNoi[] = [];
    themSoSatThuong(ds, 100, 100, 300, '#fff', false);
    themSoSatThuong(ds, 112, 104, 850, '#ffe07a', true);
    themSoSatThuong(ds, 118, 98, 200, '#fff', false);

    expect(ds).toHaveLength(2);
    const thuong = ds.filter((o) => !o.cr);
    const chiMang = ds.filter((o) => o.cr === 1);
    expect(thuong).toHaveLength(1);
    expect(chiMang).toHaveLength(1);
    expect(thuong[0].v).toBe(500);
    expect(thuong[0].s).toBe('500');
    expect(chiMang[0].v).toBe(850);
    expect(chiMang[0].s).toBe('850');
  });

  it('chí mạng đến trước rồi đòn thường đến sau cùng nhịp vẫn tách riêng', () => {
    const ds: SoNoi[] = [];
    themSoSatThuong(ds, 200, 200, 1200, '#ffe07a', true);
    themSoSatThuong(ds, 205, 202, 400, '#fff', false);
    themSoSatThuong(ds, 210, 198, 600, '#fff', false);

    expect(ds).toHaveLength(2);
    expect(ds[0].cr).toBe(1);
    expect(ds[0].v).toBe(1200);
    expect(ds[1].cr).toBeUndefined();
    expect(ds[1].v).toBe(1000);
    expect(ds[1].s).toBe('1k');
  });

  it('khác nhịp (lớn hơn cửa sổ gộp) thì tách thành số riêng', () => {
    const ds: SoNoi[] = [];
    themSoSatThuong(ds, 100, 100, 250, '#fff', false);
    ds[0].t = GOP_CUA_SO + 0.05;
    themSoSatThuong(ds, 102, 100, 350, '#fff', false);
    expect(ds).toHaveLength(2);
    expect(ds[0].v).toBe(250);
    expect(ds[1].v).toBe(350);
  });

  it('không quá sáu số cùng lúc; đẩy số thường cũ trước để giữ chí mạng', () => {
    const ds: SoNoi[] = [];
    for (let i = 0; i < MAX_SO; i++) {
      themSoSatThuong(ds, 100, 100, 100 + i * 10, '#fff', false);
      // đẩy tuổi lên để các đòn thuộc nhịp khác nhau
      for (const o of ds) o.t += 0.12;
    }
    expect(ds).toHaveLength(MAX_SO);

    themSoSatThuong(ds, 100, 100, 999, '#ffe07a', true);
    expect(ds).toHaveLength(MAX_SO);
    expect(ds.some((o) => o.cr === 1 && o.v === 999)).toBe(true);
    // số thường cũ nhất (100) đã bị bỏ đi
    expect(ds.some((o) => o.v === 100)).toBe(false);
  });

  it('vượt quá sáu chí mạng cùng lúc thì gộp hai chí mạng cũ nhất, không mất tổng hay cờ chí mạng', () => {
    const ds: SoNoi[] = [];
    const cacCr = [500, 600, 700, 800, 900, 1000, 1100, 1200];
    for (let i = 0; i < cacCr.length; i++) {
      themSoSatThuong(ds, 100 + i * 5, 100, cacCr[i], '#ffe07a', true);
      for (const o of ds) o.t += 0.02;
    }
    expect(ds).toHaveLength(MAX_SO);
    expect(ds.every((o) => o.cr === 1)).toBe(true);
    const tong = ds.reduce((a, b) => a + (b.v ?? 0), 0);
    expect(tong).toBe(cacCr.reduce((a, b) => a + b, 0));
  });

  it('số phụ (hồi máu, mất máu) cũng tuân trần sáu số và không đẩy mất chữ thường', () => {
    const ds: SoNoi[] = [{ x: 0, y: 0, s: 'Hỏa Lôi', c: '#ff8142', z: 1.2, t: 0.1 }];
    for (let i = 0; i < 8; i++) {
      themSoPhu(ds, 10, 10, `+${50 + i}`, '#9fe58a', 'hoi');
      for (const o of ds) o.t += 0.05;
    }
    giuTranSo(ds);
    expect(ds.filter((o) => o.so || o.dmg)).toHaveLength(MAX_SO);
    expect(ds.some((o) => o.s === 'Hỏa Lôi')).toBe(true);
  });

  it('chuỗi đòn dày 3 giây (0,05s một nhịp): mỗi số chỉ gộp tối đa 0,25s rồi mở số mới và bay đi đúng hạn', () => {
    let ds: SoNoi[] = [];
    const dt = 0.05;
    const soNhip = 60; // 3 giây liên tục
    const moiNhip = 100;
    const daMo = new Set<SoNoi>();
    let tongTatCa = 0;
    let soDaTan = 0;

    for (let k = 0; k < soNhip; k++) {
      const muc = themSoSatThuong(ds, 100, 100, moiNhip, '#ff8142', false);
      daMo.add(muc);
      expect(ds.length).toBeLessThanOrEqual(MAX_SO);
      // tiến đồng hồ và loại số hết hạn 0,8s như stepGame
      for (const o of ds) {
        o.t += dt;
      }
      const con: SoNoi[] = [];
      for (const o of ds) {
        if (o.t < 0.8) {
          con.push(o);
        } else {
          tongTatCa += o.v ?? 0;
          soDaTan++;
        }
      }
      ds = con;
    }
    for (const o of ds) {
      tongTatCa += o.v ?? 0;
    }
    // 3 giây chia theo cửa sổ 0,25s phải mở nhiều số mới và các số cũ phải tan đi, không đứng mãi một số
    expect(daMo.size).toBeGreaterThanOrEqual(Math.floor(3 / (GOP_TOI_DA + dt)));
    expect(soDaTan).toBeGreaterThanOrEqual(5);
    expect(tongTatCa).toBe(soNhip * moiNhip);
    // mọi số đang sống đều còn tuổi dưới 0,8s
    expect(ds.every((o) => o.t < 0.8)).toBe(true);
  });

  it('thứ tự bỏ khi vượt trần: sát thương thường cũ nhất, rồi hồi máu, giữ mất máu nhân vật và chí mạng', () => {
    const ds: SoNoi[] = [];
    // 2 mất máu nhân vật + 2 chí mạng + 1 hồi máu + 1 sát thương thường = 6 số
    themSoPhu(ds, 10, 10, '-123', '#ff8b78', 'mat', 1.1);
    ds[0].t = 0.6; // rất cũ nhưng là mất máu nhân vật
    themSoPhu(ds, 10, 10, '-89', '#ff8b78', 'mat', 1.1);
    ds[1].t = 0.5;
    themSoSatThuong(ds, 10, 10, 900, '#ffe07a', true);
    ds[2].t = 0.45;
    themSoPhu(ds, 10, 10, '+40', '#9fe58a', 'hoi');
    ds[3].t = 0.4;
    themSoSatThuong(ds, 10, 10, 150, '#fff', false);
    ds[4].t = 0.35;
    themSoSatThuong(ds, 10, 10, 200, '#fff', false);
    ds[5].t = 0.2;
    expect(ds).toHaveLength(MAX_SO);

    // Thêm 1 đòn thường mới (cách nhịp > 0,08s): phải bỏ sát thương thường cũ nhất (150), giữ -123 và +40
    themSoSatThuong(ds, 10, 10, 260, '#fff', false);
    expect(ds).toHaveLength(MAX_SO);
    expect(ds.some((o) => o.s === '-123')).toBe(true);
    expect(ds.some((o) => o.s === '+40')).toBe(true);
    expect(ds.some((o) => o.v === 150)).toBe(false);

    // Bỏ hết sát thương thường còn lại bằng thêm 2 chí mạng mới -> đến lượt +40 bị bỏ, -123 và -89 vẫn còn
    themSoSatThuong(ds, 10, 10, 1100, '#ffe07a', true);
    themSoSatThuong(ds, 10, 10, 1200, '#ffe07a', true);
    themSoSatThuong(ds, 10, 10, 1300, '#ffe07a', true);
    expect(ds).toHaveLength(MAX_SO);
    expect(ds.some((o) => o.s === '-123')).toBe(true);
    expect(ds.some((o) => o.s === '-89')).toBe(true);
    expect(ds.some((o) => o.s === '+40')).toBe(false);
    // Thêm tiếp chí mạng nữa: hai chí mạng cũ gộp lại, hai số mất máu nhân vật vẫn giữ nguyên
    themSoSatThuong(ds, 10, 10, 1400, '#ffe07a', true);
    expect(ds).toHaveLength(MAX_SO);
    expect(ds.some((o) => o.s === '-123')).toBe(true);
    expect(ds.some((o) => o.s === '-89')).toBe(true);
  });

  it('applyDamage trên năm quái thật gộp đòn thường đúng tổng và giữ riêng chí mạng', () => {
    open({}, 'train', 1);
    game.foes = [];
    game.texts = [];
    const bay: Foe[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const e = spawnFoe('da', game.p.x + Math.cos(a) * 40, game.p.y + Math.sin(a) * 30);
      e.born = 0;
      e.hp = e.max = 10000;
      bay.push(e);
    }
    applyDamage(bay[0], 220, '#ff8142', false);
    applyDamage(bay[1], 280, '#ff8142', false);
    applyDamage(bay[2], 750, '#ffe07a', true);
    applyDamage(bay[3], 300, '#ff8142', false);
    applyDamage(bay[4], 200, '#ff8142', false);

    const ds = game.texts as SoNoi[];
    expect(ds.length).toBe(2);
    const thuong = ds.find((o) => !o.cr)!;
    const cr = ds.find((o) => o.cr === 1)!;
    expect(thuong.v).toBe(1000);
    expect(thuong.s).toBe('1k');
    expect(cr.v).toBe(750);
    expect(cr.s).toBe('750');
  });
});

describe('T122: chọn quái đang nhắm trên điện thoại', () => {
  it('chọn đúng một con thường gần hướng ngắm, bỏ qua tinh anh và trùm', () => {
    open({}, 'train', 1);
    game.foes = [];
    const p = { x: 200, y: 200, aim: 0 };
    const truoc = spawnFoe('da', 250, 200);
    const sau = spawnFoe('da', 155, 200);
    const tinhAnh = spawnFoe('da', 235, 200, 'soi_dau_dan');
    const trum = spawnFoe('boss', 230, 200);
    for (const e of [truoc, sau, tinhAnh, trum]) {
      e.born = 0;
      e.aggro = true;
    }
    const chon = chonQuaiDangNham(p, [truoc, sau, tinhAnh, trum], null);
    expect(chon).toBe(truoc);
  });

  it('tên quái tránh tuyệt đối khung thân nhân vật, hết chỗ thì ẩn', () => {
    const heroBox: LabelBox = { x: 400, y: 260, w: 60, h: 76 };
    const taken: LabelBox[] = [];
    // Quái đứng ngay dưới chân nhân vật: tên gốc đè trúng thân người -> phải dời xuống dưới chân quái hoặc sang bên
    const want: LabelBox = { x: 402, y: 242, w: 120, h: 16 };
    const at = placeFoeLabel(taken, heroBox, want, 304, 844, 390);
    expect(at).not.toBeNull();
    expect(boxesTouch(heroBox, at!)).toBe(false);

    // Nếu mọi vị trí quanh thân đều đã bị tên khác lấp kín trong màn nhỏ -> trả null (ẩn) thay vì đè thân
    const hepTaken: LabelBox[] = [
      { x: 100, y: 120, w: 180, h: 40 },
      { x: 100, y: 164, w: 180, h: 40 },
    ];
    const hepHero: LabelBox = { x: 100, y: 80, w: 90, h: 76 };
    const an = placeFoeLabel(hepTaken, hepHero, { x: 100, y: 60, w: 120, h: 18 }, 118, 200, 180);
    expect(an).toBeNull();
  });
});

describe('T122: tham số ?nhin chỉ chạy ở localhost bản kiểm', () => {
  it('chấp nhận 1.25 và 1.5 ở localhost bản kiểm, chặn ở bản thật và giá trị lạ', () => {
    expect(heSoNhin('localhost', '?thu&nhin=1.25', true)).toBe(1.25);
    expect(heSoNhin('127.0.0.1', '?nhin=1.5', true)).toBe(1.5);
    expect(heSoNhin('localhost', '?nhin=1', true)).toBe(1);
    expect(heSoNhin('localhost', '?nhin=2', true)).toBe(1);
    expect(heSoNhin('localhost', '?nhin=1.5', false)).toBe(1);
    expect(heSoNhin('conduongbachu.io.vn', '?thu&nhin=1.5', true)).toBe(1);
  });

  it('bội số khung hình cho số nguyên điểm ảnh với mọi mức phóng', () => {
    expect(buocChanZoom(1)).toBe(1);
    expect(buocChanZoom(1.5)).toBe(2);
    expect(buocChanZoom(1.25)).toBe(4);
    expect(buocChanZoom(2.25)).toBe(4);
    expect(buocChanZoom(1.875)).toBe(8);
  });
});
