// Bài kiểm luật Sổ công tích (T79, docs/88): dữ liệu 6 nhóm, mốc tăng dần, trần Duyên Ngọc <= 900, không nhận trùng,
// đạt rồi không mất, số đếm mới, bản lưu 19 lên 20, dữ liệu hỏng, nhân vật cũ có sẵn tiến độ và hiệu năng dưới 2 ms.
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import {
  ctAny,
  ctCoin,
  ctTinhLai,
  ctTongHop,
  nhanBacCt,
  nhanCongTich,
  nhanHetCt,
  noteCt,
  noteCtBiDanh,
  noteCtBuoc,
  noteCtHa,
  noteCtKhu,
  stepCt,
} from '../../../src/core/cong-tich';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { hasNt, heroTitle, wearNt } from '../../../src/core/ngoai-trang';
import { noteDodge } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { ctMoi } from '../../../src/core/so-cong-tich';
import { build, game } from '../../../src/core/state';
import { clearNews, news } from '../../../src/core/tin';
import { CONG_TICH, CT_BAC, CT_NGOC_TRAN, CT_NHOM, CT_NHOM_IDS } from '../../../src/data/cong-tich';
import { HINH_NET } from '../../../src/data/hinh-net';
import { NGOAI_TRANG } from '../../../src/data/ngoai-trang';
import { validateCt } from '../../../src/save/cong-tich';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { open, release } from '../san';

function vao() {
  setProgress(defaultProgress());
  clearNews();
  open({ reg: 'tuyet', wp: ['kiem', 'truong'], root: ['hoa', 'loi'], path: ['linh'] }, 'world', 5);
  enterZone('bt_thon', null);
  game.foes = [];
  game.packs = [];
}

afterEach(() => {
  setProgress(defaultProgress());
  clearNews();
  release();
});

describe('dữ liệu sổ công tích', () => {
  it('đủ sáu nhóm, mỗi nhóm 8 tới 12 công tích, mã và tên không trùng, mốc tăng dần 1 tới 4 bậc', () => {
    expect(CT_NHOM_IDS).toHaveLength(6);
    expect(new Set(CONG_TICH.map((d) => d.id)).size).toBe(CONG_TICH.length);
    expect(new Set(CONG_TICH.map((d) => d.n)).size).toBe(CONG_TICH.length);
    for (const id of CT_NHOM_IDS) {
      expect(CT_NHOM[id], id).toBeTruthy();
      const list = CONG_TICH.filter((d) => d.nhom === id);
      expect(list.length, id).toBeGreaterThanOrEqual(8);
      expect(list.length, id).toBeLessThanOrEqual(12);
    }
    const hinhNetSet = new Set(HINH_NET);
    for (const d of CONG_TICH) {
      expect(d.moc.length, d.id).toBeGreaterThanOrEqual(1);
      expect(d.moc.length, d.id).toBeLessThanOrEqual(4);
      expect(Boolean(ATLAS[d.ic] || hinhNetSet.has(d.ic)), `${d.id}:${d.ic}`).toBe(true);
      expect(d.n + d.d, d.id).not.toMatch(/[–—]/);
      for (let i = 0; i < d.moc.length; i++) {
        const m = d.moc[i];
        expect(m.can, `${d.id}#${i}`).toBeGreaterThan(0);
        expect(m.diem, `${d.id}#${i}`).toBeGreaterThan(0);
        expect(m.coin, `${d.id}#${i}`).toBeGreaterThan(0);
        if (i > 0) {
          expect(m.can, `${d.id}#${i}`).toBeGreaterThan(d.moc[i - 1].can);
          expect(m.ngoc, `${d.id}#${i}`).toBeGreaterThanOrEqual(d.moc[i - 1].ngoc);
        }
        if (m.hieu) {
          expect(NGOAI_TRANG[m.hieu]?.o, m.hieu).toBe('hieu');
        }
      }
    }
  });

  it('sáu bậc công tích tăng dần điểm, mỗi bậc một danh hiệu riêng; thưởng Duyên Ngọc trong trần', () => {
    expect(CT_BAC).toHaveLength(6);
    let tongNgoc = 0;
    for (const d of CONG_TICH) {
      for (const m of d.moc) {
        expect(m.ngoc, d.id).toBeGreaterThanOrEqual(2);
        expect(m.ngoc, d.id).toBeLessThanOrEqual(15);
        tongNgoc += m.ngoc;
      }
    }
    const bacHieu = new Set<string>();
    for (let i = 0; i < CT_BAC.length; i++) {
      const b = CT_BAC[i];
      expect(b.so).toBe(i + 1);
      expect(b.ngoc).toBeGreaterThanOrEqual(2);
      expect(b.ngoc).toBeLessThanOrEqual(15);
      expect(NGOAI_TRANG[b.hieu]?.o, b.hieu).toBe('hieu');
      bacHieu.add(b.hieu);
      if (i > 0) {
        expect(b.diem).toBeGreaterThan(CT_BAC[i - 1].diem);
      }
      tongNgoc += b.ngoc;
    }
    expect(bacHieu.size).toBe(CT_BAC.length);
    expect(tongNgoc).toBeLessThanOrEqual(CT_NGOC_TRAN);
  });
});

describe('tiến độ, nhận thưởng và luật không mất', () => {
  it('nhận từng bậc và nhận hết cộng đúng Duyên Ngọc, linh thạch theo cảnh giới, danh hiệu; không nhận trùng và không tăng sức đánh', () => {
    vao();
    prog.realm = 2;
    prog.stage = 4;
    prog.quai = { 'tuyet.da': 1200 };
    prog.ct.dem.khongTrung = 10;
    const statsTruoc = JSON.stringify(heroStats());
    const tong = ctTinhLai(false);
    expect(ctAny()).toBe(true);
    expect(tong.ds.find((x) => x.def.id === 'cc_ha_yeu')?.dat).toBe(2);

    const ngoc0 = prog.pl.ngoc;
    const coin0 = prog.coin;
    const m1 = CONG_TICH.find((d) => d.id === 'cc_ha_yeu')!.moc[0];
    expect(nhanCongTich('cc_ha_yeu')).toBe(true);
    expect(prog.pl.ngoc - ngoc0).toBe(m1.ngoc);
    expect(prog.coin - coin0).toBe(ctCoin(m1.coin, 2));
    // nhận bậc 2 thành công, bậc 3 chưa đạt nên trả false
    expect(nhanCongTich('cc_ha_yeu')).toBe(true);
    expect(nhanCongTich('cc_ha_yeu')).toBe(false);
    const ngocSau = prog.pl.ngoc;
    expect(nhanCongTich('cc_ha_yeu')).toBe(false);
    expect(prog.pl.ngoc).toBe(ngocSau);

    // nhận hết mọi phần còn lại kể cả bậc công tích và danh hiệu
    const daNhan = nhanHetCt();
    expect(daNhan).toBeGreaterThan(0);
    expect(nhanHetCt()).toBe(0);
    expect(nhanBacCt()).toBe(false);
    expect(ctAny()).toBe(false);
    expect(hasNt('hieu_vo_thuong')).toBe(true);
    expect(hasNt('hieu_tieu_danh')).toBe(true);
    wearNt('hieu_vo_thuong');
    if (heroTitle()?.n !== NGOAI_TRANG.hieu_vo_thuong.n) {
      wearNt('hieu_vo_thuong');
    }
    expect(heroTitle()?.n).toBe(NGOAI_TRANG.hieu_vo_thuong.n);
    // công tích và danh hiệu không làm mạnh sức đánh
    expect(JSON.stringify(heroStats())).toBe(statsTruoc);
  });

  it('công tích đạt rồi không bao giờ mất dù tiêu hết linh thạch hay rời tông môn', () => {
    vao();
    prog.coin = 12_000;
    prog.mon = { id: 'thanh_van', cong: 600, tong: 600, viec: [], ta: false };
    ctTinhLai(false);
    expect(prog.ct.mo.tt_linh_thach).toBe(2);
    expect(prog.ct.mo.gh_nhap_mon).toBe(1);
    expect(prog.ct.mo.gh_cong_hien).toBe(2);

    // tiêu hết linh thạch và rời tông môn
    prog.coin = 0;
    prog.mon = { id: null, cong: 0, tong: 0, viec: [], ta: false };
    const sau = ctTinhLai(false);
    expect(sau.ds.find((x) => x.def.id === 'tt_linh_thach')?.dat).toBe(2);
    expect(sau.ds.find((x) => x.def.id === 'gh_nhap_mon')?.dat).toBe(1);
    expect(sau.ds.find((x) => x.def.id === 'gh_cong_hien')?.dat).toBe(2);
    expect(nhanCongTich('tt_linh_thach')).toBe(true);
  });

  it('số đếm mới cộng đúng lúc: né sát nút, bước đi, hạ trùm không trúng đòn, khu mới và báo bảng tin', () => {
    vao();
    clearNews();
    // né sát nút
    for (let i = 0; i < 10; i++) {
      game.t += 1;
      noteDodge();
    }
    expect(prog.ct.dem.ne).toBe(10);
    // dồn lại, nửa giây mới tính một lần: chưa tới nhịp thì chưa báo
    expect(prog.ct.mo.cc_ne_sat).toBeUndefined();
    game.t += 0.6;
    stepCt();
    expect(prog.ct.mo.cc_ne_sat).toBe(1);
    expect(news.some((n) => n.s.includes('Lách mình giữa lưỡi đao'))).toBe(true);

    // bước đi (10 đơn vị logic = 1 bước)
    for (let i = 0; i < 60; i++) {
      noteCtBuoc(100);
    }
    expect(prog.ct.dem.buoc).toBe(600);
    game.t += 0.6;
    stepCt();
    expect(prog.ct.mo.nd_van_ly).toBe(1);

    // hạ trùm không trúng đòn vs có trúng đòn
    const b1 = spawnFoe('boss', game.p.x + 60, game.p.y, 'bach_ho', [1, 4]);
    b1.aggro = true;
    noteCtHa(b1);
    expect(prog.ct.dem.khongTrung).toBe(1);
    const b2 = spawnFoe('boss', game.p.x + 60, game.p.y, 'bach_ho', [1, 4]);
    b2.aggro = true;
    game.p.invulnT = 0;
    game.p.hp = game.p.max;
    noteCtBiDanh();
    noteCtHa(b2);
    expect(prog.ct.dem.khongTrung).toBe(1);

    // hạ trùm thật qua killFoe khi chưa trúng đòn
    const b3 = spawnFoe('boss', game.p.x + 60, game.p.y, 'bach_ho', [1, 4]);
    b3.aggro = true;
    b3.born = 0;
    killFoe(b3);
    expect(prog.ct.dem.khongTrung).toBe(2);

    // trúng đòn thật từ hurtHero
    const b4 = spawnFoe('boss', game.p.x + 60, game.p.y, 'bach_ho', [1, 4]);
    b4.aggro = true;
    b4.born = 0;
    game.p.invulnT = 0;
    Object.assign(game.p, { x: 100, y: 100 });
    hurtHero(5);
    killFoe(b4);
    expect(prog.ct.dem.khongTrung).toBe(2);

    // ghé khu mới và số đếm khác
    noteCtKhu('bt_nguyen');
    noteCtKhu('bt_nguyen');
    noteCt('ren', 5);
    expect(prog.ct.dem.khu).toContain('bt_nguyen');
    expect(prog.ct.dem.ren).toBe(5);
  });

  it('nhân vật cũ mở lên có ngay tiến độ từ dữ liệu sẵn có trong prog và Sắp đạt có tối đa ba mốc', () => {
    vao();
    prog.realm = 2;
    prog.stage = 4;
    prog.mach = { linh: 10, the: 12, hon: 0 };
    prog.quai = { 'tuyet.da': 150, 'tuyet.truc': 60, bach_ho: 2 };
    prog.secrets = { bc_bang_tinh: 95, bc_kiem_trung: 110 };
    prog.thap.cao = 12;
    prog.tran = ['bt_thon', 'bt_nguyen', 'bt_thanh', 'un_trai'];
    prog.nv.done = ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6'];
    prog.pl.knTong = 12;
    prog.di.tang = { di_bang: 3, di_hoa: 2 };
    prog.thu.co = ['o_van', 'giap_quy'];
    prog.mon = { id: 'thanh_van', cong: 150, tong: 150, viec: [], ta: false };
    prog.nt.co = ['ao_nguyet_bach', 'dau_dai_lua', 'lung_o_giay'];

    const t = ctTinhLai(false);
    expect(t.diem).toBeGreaterThanOrEqual(CT_BAC[0].diem);
    expect(t.bacDat).toBeGreaterThanOrEqual(1);
    expect(t.choNhan).toBeGreaterThan(10);
    expect(t.sapDat).toHaveLength(3);
    expect(t.ds.find((x) => x.def.id === 'th_canh_gioi')?.dat).toBe(2);
    expect(t.ds.find((x) => x.def.id === 'th_tam_mach')?.dat).toBe(2);
    expect(t.ds.find((x) => x.def.id === 'cc_ha_yeu')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'cc_van_tam')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'nd_dat_chan')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'nd_dai_luc')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'nd_chuong_dau')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'kd_di_vat')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'kd_toa_ky')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'kd_linh_thu')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'gh_nhap_mon')?.dat).toBe(1);
    expect(t.ds.find((x) => x.def.id === 'tt_ngoai_trang')?.dat).toBe(1);
  });

  it('tính tiến độ cả sổ dưới 2 ms', () => {
    vao();
    prog.quai = { 'tuyet.da': 4500, bach_ho: 8, thuong_long: 3 };
    prog.nv.done = ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6', 'tl6'];
    prog.tran = ['bt_thon', 'bt_nguyen', 'un_trai', 'hs_tran', 'hc_thon'];
    // làm nóng
    for (let i = 0; i < 10; i++) {
      ctTinhLai(false);
    }
    const N = 50;
    const t0 = performance.now();
    for (let i = 0; i < N; i++) {
      ctTinhLai(false);
    }
    const avgMs = (performance.now() - t0) / N;
    expect(avgMs).toBeLessThan(2);
    expect(ctTongHop().ds).toHaveLength(CONG_TICH.length);
  });
});

describe('bản lưu 20', () => {
  it('bản 19 lên bản 20 thêm sổ công tích trống và giữ nguyên phần cũ', () => {
    expect(SAVE_VERSION).toBe(21);
    const s = createNewSave(1700000000000, build, 'Tô Diệp');
    s.progress.coin = 543;
    s.progress.quai = { 'tuyet.da': 120 };
    const { ct: _ct, ...cu } = s.progress;
    const m = migrateSave({ ...s, version: 19, progress: cu });
    expect(m.status).toBe('ok');
    if (m.status === 'ok') {
      expect(m.save.version).toBe(SAVE_VERSION);
      expect(m.save.progress.ct).toEqual(ctMoi());
      expect(m.save.progress.coin).toBe(543);
      expect(m.save.progress.quai).toEqual({ 'tuyet.da': 120 });
    }

    s.progress.ct = {
      nhan: { cc_ha_yeu: 1 },
      mo: { cc_ha_yeu: 2 },
      bac: 1,
      dem: { ...ctMoi().dem, ne: 15, buoc: 800, khongTrung: 2, khu: ['bt_thon', 'bt_nguyen'] },
    };
    const v = validateSave(JSON.parse(JSON.stringify(s)));
    expect(v.ok && v.value.progress.ct).toEqual(s.progress.ct);

    const cloned = cloneProgressSave(s.progress);
    cloned.ct.nhan.cc_ha_yeu = 3;
    cloned.ct.dem.khu.push('bt_thanh');
    expect(s.progress.ct.nhan.cc_ha_yeu).toBe(1);
    expect(s.progress.ct.dem.khu).toEqual(['bt_thon', 'bt_nguyen']);
  });

  it('mã lạ bỏ qua, bậc vượt trần ghìm lại, dữ liệu hỏng báo lỗi', () => {
    const ok = validateCt({
      nhan: { cc_ha_yeu: 99, la_hoac: 3 },
      mo: { cc_ha_yeu: 1, la_hoac: 2 },
      bac: 2,
      dem: { ...ctMoi().dem, ne: 5, khu: ['bt_thon', 'bt_thon', 'khu_khong_co'] },
    });
    expect(ok).toEqual({
      ok: true,
      value: {
        nhan: { cc_ha_yeu: 4 },
        mo: { cc_ha_yeu: 4 },
        bac: 2,
        dem: { ...ctMoi().dem, ne: 5, khu: ['bt_thon'] },
      },
    });
    for (const bad of [
      null,
      5,
      'a',
      { ...ctMoi(), nhan: null },
      { ...ctMoi(), nhan: { cc_ha_yeu: -1 } },
      { ...ctMoi(), mo: 'sai' },
      { ...ctMoi(), bac: -1 },
      { ...ctMoi(), bac: CT_BAC.length + 1 },
      { ...ctMoi(), dem: null },
      { ...ctMoi(), dem: { ...ctMoi().dem, ne: -2 } },
      { ...ctMoi(), dem: { ...ctMoi().dem, buoc: 1.5 } },
      { ...ctMoi(), dem: { ...ctMoi().dem, khu: [123] } },
    ]) {
      expect(validateCt(bad).ok, JSON.stringify(bad)).toBe(false);
    }
  });
});
