// Bài kiểm luật T124 (docs/120): bảng hồi sinh ba lựa chọn, Hồi Hồn Đan, Tiểu Nguyên Anh thoát thể, ngưng tụ,
// một lần mỗi trận trùm, đổi khu giữa chừng, tổ đội, Thiên Kiếp, Vấn Tâm Tháp, bí cảnh và nâng bản lưu 26 -> 27.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { heroAttack } from '../../../src/combat/attack';
import { releaseHeavy } from '../../../src/combat/heavy-attacks';
import { buyWare } from '../../../src/core/da-bao';
import { addShield, healHero, hurtHero, smiteHero } from '../../../src/core/damage';
import { addDan, danCount, eatDan } from '../../../src/core/dan-duoc';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll, drinkPotion, swapWeapon } from '../../../src/core/hero-actions';
import {
  cauHinhNguyenAnh,
  coNguyenAnh,
  coTheHoiSinhTaiCho,
  hoiSinhCuaKhu,
  hoiSinhState,
  hoiSinhTaiCho,
  hoiSinhVeThon,
  isBangHoiSinh,
  isNguyenAnh,
  isNguyenAnhThoat,
  isNguyenAnhTu,
  lyDoKhoaTaiCho,
  nguyenAnhCd,
  nguyenAnhState,
  nguyenAnhTocDo,
} from '../../../src/core/hoi-sinh';
import { keys } from '../../../src/core/input';
import { lanGuc, xongGuc } from '../../../src/core/loi-khuyen';
import { mainId } from '../../../src/core/nhiem-vu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, expNeed, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { dropCoin } from '../../../src/core/roi';
import { game } from '../../../src/core/state';
import { isMeditating, startThien } from '../../../src/core/thien';
import { startKiep } from '../../../src/core/thien-kiep';
import { batCuoi } from '../../../src/core/thu-cuoi';
import { gapDongDao, nhanLo, quenDongDao } from '../../../src/core/dong-dao';
import { datTo, gapNguoiTo, maTo } from '../../../src/core/to-doi';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { world } from '../../../src/core/world';
import { HOI_SINH, NGUYEN_ANH } from '../../../src/data/hoi-sinh';
import { QUEST_LIST } from '../../../src/data/nhiem-vu';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { MIGRATORS, migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, createNewSave, validateSave } from '../../../src/save/schema';
import { castSlot } from '../../../src/skills';
import { open, release, run } from '../san';

function raNgoai(realm = 1, stage = 1, zoneId: 'bt_nguyen' | 'bt_nhai' | 'pc_ruong' = 'bt_nguyen') {
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'dao'] }, 'world', 11);
  enterZone(zoneId, ZONES[zoneId].gates[0].id);
  refreshHeroStats(true);
  game.p.x = 760;
  game.p.y = 620;
  game.foes = [];
}

function haThang() {
  game.p.invulnT = 0;
  game.p.shieldHp = 0;
  game.p.hp = 0.01;
  hurtHero(1e7);
}

beforeEach(() => {
  setProgress(defaultProgress());
  datTo('');
  quenDongDao();
});

afterEach(() => {
  release();
  xongGuc();
  datTo('');
  quenDongDao();
  setProgress(defaultProgress());
});

describe('bảng hồi sinh ba lựa chọn', () => {
  it('gục ngoài thế giới không tự về thôn mà mở bảng ba lựa chọn và chặn mọi hành động', () => {
    raNgoai(2, 1);
    const x0 = game.p.x;
    const y0 = game.p.y;
    haThang();
    expect(world.zone?.id).toBe('bt_nguyen');
    expect(isBangHoiSinh()).toBe(true);
    expect(game.p.dead).toBe(1);
    expect(game.p.hp).toBe(0);
    // Chặn đánh, chiêu, lướt, uống thuốc, thiền, di chuyển
    keys.KeyD = 1;
    heroAttack();
    dodgeRoll();
    drinkPotion();
    castSlot(0);
    expect(startThien()).toBe(false);
    run(0.3);
    expect(game.p.x).toBe(x0);
    expect(game.p.y).toBe(y0);
    expect(game.p.swing).toBeNull();
    expect(game.p.dash).toBeNull();
  });

  it('Đứng dậy ở cửa khu: đầy máu, không mất gì, về đúng cổng vào, trùm hồi đầy máu, xóa đồ rơi dở', () => {
    raNgoai(2, 2, 'bt_nguyen');
    prog.coin = 500;
    prog.exp = 123;
    const boss = spawnFoe('boss', game.p.x + 60, game.p.y, 'ho_vuong', [2, 2]);
    boss.home = { x: 840, y: 620 };
    boss.aggro = true;
    boss.hp = Math.round(boss.max * 0.25);
    boss.rg = 1;
    // Thả đồ rơi dở trên đất
    dropCoin(game.p.x + 80, game.p.y, 50);
    expect(game.fx.some((o) => o.roi)).toBe(true);

    haThang();
    expect(isBangHoiSinh()).toBe(true);
    // Đang mở bảng thì trùm không tự chạy về hồi đầy máu
    run(2);
    expect(boss.hp).toBe(Math.round(boss.max * 0.25));

    expect(hoiSinhCuaKhu()).toBe(true);
    expect(isBangHoiSinh()).toBe(false);
    expect(game.p.dead).toBe(0);
    expect(game.p.hp).toBe(game.p.max);
    expect(game.p.mp).toBe(game.p.mpMax);
    expect(game.p.invulnT).toBeCloseTo(HOI_SINH.mienCuaKhu, 5);
    // Đưa đúng về cổng vừa vào và không mất gì
    const cong = ZONES.bt_nguyen.gates[0];
    expect([game.p.x, game.p.y]).toEqual([cong.x, cong.y]);
    expect(game.travel?.lockGateId).toBe(cong.id);
    expect([prog.coin, prog.exp]).toEqual([500, 123]);
    // Trùm hồi đầy máu và đồ rơi dở đã bị dọn
    expect(boss.hp).toBe(boss.max);
    expect(boss.rg).toBe(0);
    expect(boss.aggro).toBe(false);
    expect(game.fx.some((o) => o.roi)).toBe(false);
    // Lời khuyên Hệ Thống vẫn ghi nhận sau khi rời trận
    expect(lanGuc()?.ten).toBeTruthy();
  });

  it('Hồi sinh tại chỗ: tốn 1 Hồi Hồn Đan, nửa sinh lực, miễn đòn 2 giây, giữ nguyên máu trùm', () => {
    raNgoai(2, 2);
    const boss = spawnFoe('boss', game.p.x + 60, game.p.y, 'ho_vuong', [2, 2]);
    boss.home = { x: 840, y: 620 };
    boss.aggro = true;
    boss.hp = Math.round(boss.max * 0.4);
    const x0 = game.p.x;
    const y0 = game.p.y;

    haThang();
    // Chưa có Hồi Hồn Đan thì bị khóa
    expect(coTheHoiSinhTaiCho()).toBe(false);
    expect(lyDoKhoaTaiCho()).toContain('Hồi Hồn Đan');
    expect(hoiSinhTaiCho()).toBe(false);

    // Có 2 viên Hồi Hồn Đan thì đứng dậy ngay tại chỗ
    addDan(HOI_SINH.dan, 2);
    expect(coTheHoiSinhTaiCho()).toBe(true);
    expect(hoiSinhTaiCho()).toBe(true);
    expect(isBangHoiSinh()).toBe(false);
    expect(danCount(HOI_SINH.dan)).toBe(1);
    expect([game.p.x, game.p.y]).toEqual([x0, y0]);
    expect(game.p.hp).toBe(Math.round(game.p.max * HOI_SINH.mauTaiCho));
    expect(game.p.invulnT).toBeCloseTo(HOI_SINH.mienTaiCho, 5);
    expect(boss.hp).toBe(Math.round(boss.max * 0.4));
    // Trong 2 giây miễn đòn không mất máu
    const hp0 = game.p.hp;
    hurtHero(500);
    expect(game.p.hp).toBe(hp0);
  });

  it('Hồi Hồn Đan mua được ở Đa Bảo Các bằng linh thạch, có thưởng việc chính, không tự uống bằng phím H', () => {
    raNgoai(1, 1);
    prog.coin = 500;
    expect(buyWare(`dn:${HOI_SINH.dan}`, 2)).toBe(true);
    expect(danCount(HOI_SINH.dan)).toBe(2);
    expect(eatDan(HOI_SINH.dan)).toBe(false);
    game.p.potions = 0;
    game.p.hp = 10;
    drinkPotion();
    expect(danCount(HOI_SINH.dan)).toBe(2);
    // Việc chính các đại lục có thưởng Hồi Hồn Đan
    for (const qid of ['bt5', 'un5', 'hs5', 'hc5', 'tk2', 'ct2']) {
      const q = QUEST_LIST.find((x) => x.id === qid);
      expect(q?.thuong?.dan?.[HOI_SINH.dan], qid).toBeGreaterThanOrEqual(1);
    }
  });

  it('Về thôn: đưa về thôn quê, hồi đầy sinh lực và bình thuốc như cũ', () => {
    raNgoai(2, 1);
    game.p.potions = 0;
    haThang();
    expect(hoiSinhVeThon()).toBe(true);
    expect(isBangHoiSinh()).toBe(false);
    expect(world.zone?.id).toBe('bt_thon');
    expect(game.p.hp).toBe(game.p.max);
    expect(game.p.potions).toBeGreaterThan(0);
  });
});

describe('Tiểu Nguyên Anh từ Nguyên Anh Sơ kỳ', () => {
  it('dưới Nguyên Anh không kích hoạt; từ Nguyên Anh tự thoát thể trước bảng ba lựa chọn', () => {
    raNgoai(3, 4);
    expect(coNguyenAnh()).toBe(false);
    haThang();
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(true);

    raNgoai(4, 1);
    expect(coNguyenAnh()).toBe(true);
    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    expect(isBangHoiSinh()).toBe(false);
    expect(nguyenAnhState()?.d).toBe(NGUYEN_ANH.thoiGian);
  });

  it('khi thoát thể: chạy nhanh hơn 40%, không đánh/chiêu/lướt/hồi máu/khiên, trúng 1 đòn là tan và mới mở bảng', () => {
    raNgoai(4, 1);
    world.obs = [];
    // Đo tốc độ chạy thường trong 0,5 giây trên đất trống
    const xThuong0 = game.p.x;
    keys.KeyD = 1;
    run(0.5);
    const quangThuong = game.p.x - xThuong0;
    release();

    // Thoát thể Tiểu Nguyên Anh (đo từ cùng một điểm trống như lúc chạy thường)
    game.p.x = xThuong0;
    game.p.y = 620;
    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    expect(nguyenAnhTocDo()).toBe(1.4);

    // Thử mọi hành động bị cấm
    const casts0 = game.casts ?? 0;
    heroAttack();
    releaseHeavy(1, 0, { x: 600, y: 620, r: 0 });
    castSlot(0);
    dodgeRoll();
    swapWeapon();
    drinkPotion();
    healHero(9999);
    addShield(9999, 5);
    batCuoi();
    expect(startThien()).toBe(false);
    expect(isMeditating()).toBe(false);
    expect([game.p.swing, game.p.dash, game.p.hp, game.p.shieldHp, game.casts ?? 0]).toEqual([null, null, 0, 0, casts0]);

    // Đo tốc độ chạy khi thoát thể trong 0,5 giây (phải nhanh hơn đúng 40%)
    const xNa0 = game.p.x;
    keys.KeyD = 1;
    run(0.5);
    const quangNa = game.p.x - xNa0;
    release();
    expect(quangNa / quangThuong).toBeCloseTo(1.4, 2);

    // Trúng 1 đòn sau miễn đòn khởi đầu -> tan ngay, mở bảng và bắt đầu hồi chiêu
    game.p.invulnT = 0;
    hurtHero(10);
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(true);
    expect(hoiSinhState()?.vuaTan).toBe(true);
    expect(nguyenAnhCd()).toBe(cauHinhNguyenAnh(4).hoi);
  });

  it('trụ đủ 6 giây thì ngưng tụ tại chỗ với đúng % sinh lực và thời gian hồi theo từng đại cảnh giới', () => {
    const bang: [number, number, number][] = [
      [4, 0.35, 360],
      [5, 0.45, 300],
      [6, 0.5, 240],
      [7, 0.6, 180],
      [8, 0.6, 180],
    ];
    for (const [realm, mau, hoi] of bang) {
      raNgoai(realm, 1);
      haThang();
      expect(isNguyenAnhThoat(), `bậc ${realm}`).toBe(true);
      // Chạy sang chỗ mới rồi trụ đủ 6 giây
      keys.KeyD = 1;
      run(0.5);
      release();
      const xDung = game.p.x;
      const yDung = game.p.y;
      run(5.6);
      expect(isNguyenAnhTu(), `bậc ${realm} ngưng tụ`).toBe(true);
      expect(game.p.hp, `bậc ${realm} máu`).toBe(Math.round(game.p.max * mau));
      expect(Math.round(nguyenAnhCd()), `bậc ${realm} hồi`).toBe(hoi);
      expect([Math.round(game.p.x), Math.round(game.p.y)]).toEqual([Math.round(xDung), Math.round(yDung)]);
      // Hoàn tất pha ngưng tụ từ chân lên
      run(NGUYEN_ANH.ngungTu + 0.1);
      expect(isNguyenAnh(), `bậc ${realm} xong ngưng tụ`).toBe(false);
      // Thời gian hồi giảm dần theo từng giây
      const cdTruoc = nguyenAnhCd();
      run(5);
      expect(nguyenAnhCd()).toBeCloseTo(cdTruoc - 5, 1);
    }
  });

  it('đang hồi chiêu thì gục không thoát thể nữa mà hiện bảng ngay', () => {
    raNgoai(5, 1);
    prog.naCd = 120;
    haThang();
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(true);
  });
});

describe('một lần mỗi trận trùm (tính chung Nguyên Anh và Hồi Hồn Đan)', () => {
  it('Nguyên Anh ngưng tụ thành công trong trận trùm -> gục lại khóa cả Nguyên Anh lẫn Hồi Hồn Đan', () => {
    raNgoai(4, 2);
    addDan(HOI_SINH.dan, 3);
    const boss = spawnFoe('boss', game.p.x + 260, game.p.y, 'ho_vuong', [4, 2]);
    boss.home = { x: game.p.x + 260, y: game.p.y };
    boss.aggro = true;
    boss.stun = 30;

    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    run(6.9);
    expect(isNguyenAnh()).toBe(false);
    expect(game.bossHoiSinh).toBe(true);

    // Kể cả khi đặt lại thời gian hồi, cùng trận trùm vẫn không được thoát thể hay dùng Hồi Hồn Đan lần hai
    prog.naCd = 0;
    haThang();
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(true);
    expect(coTheHoiSinhTaiCho()).toBe(false);
    expect(hoiSinhTaiCho()).toBe(false);
    expect(lyDoKhoaTaiCho()).toContain('trận trùm');

    // Đứng dậy ở cửa khu thì trùm hồi đầy máu và trận mới được mở lại quyền đứng dậy
    expect(hoiSinhCuaKhu()).toBe(true);
    expect(game.bossHoiSinh).toBe(false);
    boss.aggro = true;
    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
  });

  it('dùng Hồi Hồn Đan trong trận trùm -> gục lại khóa cả Nguyên Anh lẫn Hồi Hồn Đan', () => {
    raNgoai(4, 2);
    addDan(HOI_SINH.dan, 3);
    prog.naCd = 100;
    const boss = spawnFoe('boss', game.p.x + 260, game.p.y, 'ho_vuong', [4, 2]);
    boss.home = { x: game.p.x + 260, y: game.p.y };
    boss.aggro = true;
    boss.stun = 30;

    haThang();
    expect(isBangHoiSinh()).toBe(true);
    expect(hoiSinhTaiCho()).toBe(true);
    expect(game.bossHoiSinh).toBe(true);

    // Kể cả khi hồi Nguyên Anh xong trong trận đó, vẫn bị khóa lần đứng dậy thứ hai
    prog.naCd = 0;
    haThang();
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(true);
    expect(coTheHoiSinhTaiCho()).toBe(false);
  });

  it('Nguyên Anh bị đánh tan (chưa đứng dậy) -> vẫn dùng được 1 lần Hồi Hồn Đan, sau đó khóa hẳn', () => {
    raNgoai(4, 2);
    addDan(HOI_SINH.dan, 3);
    const boss = spawnFoe('boss', game.p.x + 260, game.p.y, 'ho_vuong', [4, 2]);
    boss.home = { x: game.p.x + 260, y: game.p.y };
    boss.aggro = true;
    boss.stun = 30;

    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    game.p.invulnT = 0;
    hurtHero(50);
    expect(isBangHoiSinh()).toBe(true);
    expect(coTheHoiSinhTaiCho()).toBe(true);
    expect(hoiSinhTaiCho()).toBe(true);
    expect(game.bossHoiSinh).toBe(true);

    // Gục lần nữa trong cùng trận -> khóa hẳn
    haThang();
    expect(isBangHoiSinh()).toBe(true);
    expect(coTheHoiSinhTaiCho()).toBe(false);
  });
});

describe('đổi khu giữa chừng, tổ đội và khu đặc biệt', () => {
  it('đổi khu giữa lúc đang thoát thể hay đang mở bảng: dọn sạch gọn gàng, không kẹt', () => {
    raNgoai(4, 1);
    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    // Đứng ở vòng cổng trong lúc thoát thể không được qua cổng sớm
    const cong = ZONES.bt_nguyen.gates[0];
    game.p.x = cong.x;
    game.p.y = cong.y;
    game.travel!.lockGateId = null;
    run(1);
    expect(world.zone?.id).toBe('bt_nguyen');

    // Chuyển khu trực tiếp giữa chừng
    enterZone('bt_thon', null);
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(false);
    expect(game.p.dead).toBe(0);
    expect(game.p.hp).toBeGreaterThan(0);
    expect(nguyenAnhCd()).toBe(cauHinhNguyenAnh(4).hoi);

    // Đang mở bảng rồi chuyển khu cũng dọn sạch
    enterZone('bt_nguyen', null);
    game.p.x = 760;
    game.p.y = 620;
    game.foes = [];
    haThang();
    expect(isBangHoiSinh()).toBe(true);
    enterZone('bt_thon', null);
    expect(isBangHoiSinh()).toBe(false);
    expect(game.p.dead).toBe(0);
    expect(game.p.hp).toBe(game.p.max);
  });

  it('đang tổ đội có đồng đội cùng khu: Nguyên Anh chạy trước, bị đánh tan mới nằm chờ cứu', () => {
    const themDongDoi = () => {
      datTo('to1');
      gapNguoiTo({
        id: 'ban1',
        ten: 'Tô Nguyệt',
        phien: 'p1',
        khu: 'bt_nguyen',
        realm: 4,
        stage: 1,
        the: false,
        x: game.p.x + 80,
        y: game.p.y,
        hp: 1,
        guc: false,
        lau: 9e12,
        nghe: 1e9,
      });
      gapDongDao(
        'p1',
        {
          ten: 'Tô Nguyệt',
          build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'], look: DEFAULT_LOOK },
          realm: 4,
          stage: 1,
          eq: {},
          nt: {},
          mon: null,
          thu: { ky: null, linh: null },
        },
        1000,
      );
      nhanLo('p1', { t: 1000, moc: [{ t: 1000, x: game.p.x + 80, y: game.p.y, a: 0, co: 0 }], dong: [] }, 1000);
    };
    // Dưới Nguyên Anh + có đồng đội -> nằm chờ cứu như docs/58
    raNgoai(2, 1);
    themDongDoi();
    expect(maTo()).toBe('to1');
    haThang();
    expect(isNguyenAnh()).toBe(false);
    expect(game.guc).toBeTruthy();
    expect(isBangHoiSinh()).toBe(false);

    // Từ Nguyên Anh + có đồng đội -> Tiểu Nguyên Anh chạy trước cả nằm chờ cứu
    datTo('');
    quenDongDao();
    raNgoai(4, 1);
    themDongDoi();
    haThang();
    expect(isNguyenAnhThoat()).toBe(true);
    expect(game.guc ?? null).toBeNull();
    expect(isBangHoiSinh()).toBe(false);
    // Trúng 1 đòn -> tan -> nằm chờ đồng đội cứu như docs/58
    game.p.invulnT = 0;
    hurtHero(20);
    expect(isNguyenAnh()).toBe(false);
    expect(game.guc).toBeTruthy();
    expect(isBangHoiSinh()).toBe(false);
  });

  it('Thiên Kiếp giữ nguyên luật gục riêng kể cả khi đã lên Nguyên Anh', () => {
    setProgress({ ...defaultProgress(), realm: 4, stage: 4, exp: expNeed(4, 4) });
    prog.nv.done = [1, 2, 3, 4, 5, 6].map((i) => mainId(i, 'tuyet'));
    open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'] }, 'world', 5);
    enterZone('vk_tuyet', 'ra');
    run(0.4);
    Object.assign(game, { talk: null, canhCho: [] });
    startKiep();
    run(0.2);
    game.p.invulnT = 0;
    game.p.hp = 0.01;
    smiteHero(0.5);
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(false);
    expect(world.zone?.id).toBe('bt_thon');
  });

  it('Vấn Tâm Tháp giữ nguyên luật gục riêng kể cả khi đã lên Nguyên Anh', () => {
    setProgress({ ...defaultProgress(), realm: 4, stage: 1 });
    open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'] }, 'world', 5);
    enterZone('vt_tuyet', 'ra');
    expect(world.zone?.thap).toBe(true);
    game.p.invulnT = 0;
    game.p.hp = 0.01;
    hurtHero(1e7);
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(false);
    expect(world.zone?.thap).toBeFalsy();
  });

  it('bí cảnh giữ nguyên luật gục riêng kể cả khi đã lên Nguyên Anh', () => {
    setProgress({ ...defaultProgress(), realm: 4, stage: 1, lenh: { tuyet: 2 } });
    open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: ['kiem'] }, 'world', 5);
    enterZone('bc_bang_tinh', 'ra');
    expect(world.zone?.instance).toBe(true);
    game.p.invulnT = 0;
    game.p.hp = 0.01;
    hurtHero(1e7);
    expect(isNguyenAnh()).toBe(false);
    expect(isBangHoiSinh()).toBe(false);
    expect(world.zone?.instance).toBeFalsy();
  });
});

describe('bản lưu phiên bản 27', () => {
  it('tăng SAVE_VERSION lên 27, nâng bản lưu 26 và bản cũ không mất dữ liệu, kiểm naCd hợp lệ', () => {
    expect(SAVE_VERSION).toBe(27);
    const moi = createNewSave(1000);
    expect(moi.progress.naCd).toBe(0);

    // Bản lưu 26 thiếu naCd -> nâng lên 27 giữ nguyên toàn bộ đồ, linh thạch, đan, cảnh giới
    const { naCd, ...prog26 } = moi.progress;
    void naCd;
    const cu26 = {
      ...moi,
      version: 26,
      progress: { ...prog26, realm: 5, stage: 2, coin: 8888, dan: { hoi_hon: 4, hoi_xuan: 3 } },
    };
    expect(MIGRATORS[26](cu26).version).toBe(27);
    const r26 = migrateSave(cu26);
    expect(r26.status).toBe('ok');
    if (r26.status !== 'ok') return;
    expect(r26.save.version).toBe(27);
    expect(r26.save.progress.naCd).toBe(0);
    expect(r26.save.progress.realm).toBe(5);
    expect(r26.save.progress.coin).toBe(8888);
    expect(r26.save.progress.dan).toEqual({ hoi_hon: 4, hoi_xuan: 3 });

    // Kiểm cắt trần và từ chối naCd sai kiểu / âm
    const hopLe = validateSave({ ...moi, progress: { ...moi.progress, naCd: 9999 } });
    expect(hopLe.ok && hopLe.value.progress.naCd).toBe(NGUYEN_ANH.hoiMax);
    expect(validateSave({ ...moi, progress: { ...moi.progress, naCd: -1 } }).ok).toBe(false);
    expect(validateSave({ ...moi, progress: { ...moi.progress, naCd: Number.NaN } }).ok).toBe(false);
  });
});
