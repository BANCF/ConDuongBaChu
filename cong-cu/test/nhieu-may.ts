// Nhiều máy chơi trong một tiến trình (O07B): mỗi máy nạp một bản mã riêng nên ván, tiến trình, tổ đội của nó không dính gì tới máy khác,
// nối với nhau qua đường truyền giả có độ trễ. Đồng hồ là giờ giả, chạy nhanh hơn giờ thật.
import { vi } from 'vitest';
import type { Build } from '../../src/types';
import type { KenhKhu, MoKenh } from '../../src/net/kenh-khu';
import { docNuoc } from './doc-nuoc';

type Tin = { toi: number; kenh: string; tu: May; chu: string };

/** Nạp một bản mã mới tinh */
async function nap() {
  vi.resetModules();
  const [
    san,
    state,
    packs,
    tienTrinh,
    foes,
    damage,
    khu,
    to,
    toDoi,
    cungSan,
    dongDao,
    cuu,
    world,
    input,
    tin,
    bachHo,
    gio,
    kn,
    vungDo,
    botNe,
    skills,
    assets,
    tuyChon,
    loot,
    knLich,
    bienDi,
  ] = await Promise.all([
    import('./san'),
    import('../../src/core/state'),
    import('../../src/core/packs'),
    import('../../src/core/progress'),
    import('../../src/core/foes'),
    import('../../src/core/damage'),
    import('../../src/net/noi-khu'),
    import('../../src/net/noi-to'),
    import('../../src/core/to-doi'),
    import('../../src/core/cung-san'),
    import('../../src/core/dong-dao'),
    import('../../src/core/cuu'),
    import('../../src/core/world'),
    import('../../src/core/input'),
    import('../../src/core/tin'),
    import('../../src/core/bach-ho'),
    import('../../src/core/gio'),
    import('../../src/core/ky-ngo'),
    import('../../src/core/vung-do'),
    import('./bot-ne'),
    import('../../src/skills'),
    import('../../src/assets'),
    import('../../src/core/tuy-chon'),
    import('../../src/core/loot'),
    import('../../src/core/ky-ngo-lich'),
    import('../../src/core/bien-di'),
  ]);
  return {
    san,
    state,
    packs,
    tienTrinh,
    foes,
    damage,
    khu,
    to,
    toDoi,
    cungSan,
    dongDao,
    cuu,
    world,
    input,
    tin,
    bachHo,
    gio,
    kn,
    vungDo,
    botNe,
    skills,
    assets,
    tuyChon,
    loot,
    knLich,
    bienDi,
  };
}
type Ma = Awaited<ReturnType<typeof nap>>;

export class May {
  /** game đang tạm dừng: không chạy bước nào nhưng lớp mạng vẫn chạy */
  dung = false;
  /** thẻ bị trình duyệt cho ngủ: không chạy gì cả */
  ngu = false;
  /** rút dây mạng */
  mat = false;
  /** mọi tin đã gửi: kênh, chuỗi */
  gui: { kenh: string; chu: string; t: number }[] = [];
  nghe = new Map<string, (t: unknown) => void>();
  kho = new Map<string, string>();
  /** việc làm trước mỗi bước, như bot */
  lam: (() => void) | null = null;
  constructor(
    readonly ten: string,
    readonly m: Ma,
    readonly mang: Mang,
  ) {}
  get g() {
    return this.m.state.game;
  }
  get p() {
    return this.m.state.game.p;
  }
  get prog() {
    return this.m.tienTrinh.prog;
  }
  /** con thú còn sống mang mã này */
  thu(ma: string) {
    return this.g.foes.find((e) => !e.dead && e.ma === ma);
  }
  /** mã phiên của mình ở khu đang đứng */
  get phien() {
    return this.m.cungSan.phienMinh();
  }
}

const STEP = 1 / 60;

/** Đường truyền giả nối các máy */
export class Mang {
  t = 1000;
  may: May[] = [];
  tre = 80;
  /** mỗi tin trễ thêm ngẫu nhiên tới chừng này, nhưng cùng một kênh thì không vượt nhau */
  lech = 0;
  /** giờ thật lúc t = 0, cho kỳ ngộ; 0 là không có sự kiện nào */
  that = 0;
  private cho: Tin[] = [];
  private cuoi = new Map<string, number>();
  private so = 7;
  /** Mã phiên, mã tổ cũng theo hạt giống: máy nào mã nhỏ hơn thì được giữ con thú, để ngẫu nhiên thật thì mỗi lần chạy một kiểu */
  private ma = {
    getRandomValues: (b: Uint8Array) => {
      for (let i = 0; i < b.length; i++) b[i] = Math.floor(this.nn() * 256);
      return b;
    },
  };

  /** Chạy với hạt khác: HAT=12 */
  constructor(hat = Number(process.env.HAT) || 7) {
    this.so = hat;
  }

  async them(ten: string): Promise<May> {
    const x = new May(ten, await nap(), this);
    this.may.push(x);
    return x;
  }
  /** số ngẫu nhiên riêng của đường truyền, không đụng chuỗi ngẫu nhiên của game */
  private nn() {
    this.so = (this.so * 16807) % 2147483647;
    return this.so / 2147483647;
  }
  moCho(x: May): MoKenh {
    return (kenh, nhan): KenhKhu => {
      x.nghe.set(kenh, nhan);
      return {
        thong: () => !x.mat,
        gui: (tin) => {
          if (x.mat) return;
          const chu = JSON.stringify(tin);
          x.gui.push({ kenh, chu, t: this.t });
          const k = x.ten + kenh;
          const toi = Math.max(this.cuoi.get(k) ?? 0, this.t + this.tre + this.nn() * this.lech);
          this.cuoi.set(k, toi);
          this.cho.push({ toi, kenh, tu: x, chu });
        },
        dong: () => void x.nghe.delete(kenh),
      };
    };
  }
  /** Chạy mã của một máy với kho phiên của nó */
  trong<T>(x: May, f: () => T): T {
    vi.stubGlobal('crypto', this.ma);
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => x.kho.get(k) ?? null,
      setItem: (k: string, v: string) => void x.kho.set(k, v),
      removeItem: (k: string) => void x.kho.delete(k),
    });
    return f();
  }
  buoc(): void {
    this.t += STEP * 1000;
    const den = this.cho.filter((q) => q.toi <= this.t);
    this.cho = this.cho.filter((q) => q.toi > this.t);
    for (const x of this.may) {
      for (const q of den) {
        if (q.tu !== x && !x.mat && !x.ngu) this.trong(x, () => x.nghe.get(q.kenh)?.(JSON.parse(q.chu)));
      }
    }
    for (const x of this.may) {
      if (x.ngu) continue;
      this.trong(x, () => {
        if (this.that) x.m.gio.setNow(this.that + this.t);
        if (!x.dung) {
          x.lam?.();
          x.m.san.run(STEP);
        }
        x.m.khu.tickKhu(STEP, this.t);
      });
    }
  }
  chay(giay: number, moi?: () => void): void {
    for (let i = 0; i < Math.round(giay * 60); i++) {
      this.buoc();
      moi?.();
    }
  }
  /** Chạy tới khi f đúng; quá giờ thì trả về false */
  cho_(giay: number, f: () => boolean): boolean {
    for (let i = 0; i < Math.round(giay * 60); i++) {
      if (f()) return true;
      this.buoc();
    }
    return f();
  }
  /** Bỏ hết tin đang bay */
  xoa(): void {
    this.cho = [];
  }
}

/** Đưa một máy vào thế giới với nhân vật mới */
export function vaoKhu(
  x: May,
  khu: string,
  at: { x: number; y: number },
  o: { realm?: number; stage?: number; b?: Partial<Build>; seed?: number } = {},
): void {
  const { m } = x;
  x.mang.trong(x, () => {
    m.khu.dungKenh(null);
    m.tienTrinh.setProgress({ ...m.tienTrinh.defaultProgress(), realm: o.realm ?? 2, stage: o.stage ?? 1 });
    m.san.open({ wp: ['kiem', 'truong'], root: ['hoa'], ...o.b }, 'world', o.seed ?? 7);
    m.state.setHeroName(x.ten);
    m.assets.WATER_MASK[khu] ??= docNuoc(`${m.san.ROOT}public/assets/nen/${khu}.nuoc`);
    m.packs.enterZone(khu, null, '', at);
    m.khu.dungKenh(x.mang.moCho(x));
  });
  x.dung = x.ngu = x.mat = false;
  x.lam = null;
  x.gui.length = 0;
}

/** Hai máy đứng cùng khu và đã cùng tổ */
export function lapTo(mang: Mang, a: May, ...b: May[]): void {
  mang.chay(1.2);
  for (const x of b) {
    const id = a.m.dongDao.dongDao().find((o) => o.gt.ten === x.ten)!.id;
    mang.trong(a, () => a.m.to.moiVaoTo(id));
    mang.cho_(3, () => !!x.m.to.loiMoi());
    mang.trong(x, () => x.m.to.traLoiMoi(true));
    mang.cho_(3, () => a.m.toDoi.nguoiTo().some((n) => n.ten === x.ten));
  }
  mang.chay(1);
}
