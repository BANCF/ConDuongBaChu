// Nhân vật thử của thầy (T61, docs/68): nút vào chơi ở màn ngoài và bảng chỉnh trong game. Chỉ gắn khi mở trên chính máy này, kho lưu riêng, không lên tài khoản.
import '../styles/thu.css';
import { on } from '../core/events';
import { realmName } from '../core/char-sheet';
import { potionCap } from '../core/nhiem-vu';
import { game } from '../core/state';
import { world } from '../core/world';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { BEASTS } from '../data/ngoai-hinh';
import { ZONES } from '../data/the-gioi/dai-luc';
import { WEAPONS } from '../data/weapons';
import { REGIONS } from '../data/regions';
import type { SaveFile, SaveWorld } from '../save/schema';
import { createSaveStore, type SaveStorage, type SaveStore } from '../save/store';
import type { ZoneId } from '../types';
import { khoRieng } from './kho-thu';
import { docChon, MUC_THU, nhanVatThu, type ChonThu } from './nhan-vat-thu';

export interface ThuHooks {
  base: SaveStorage;
  /** Vào chơi bằng bản lưu này, ghi vào kho riêng */
  play(store: SaveStore, save: SaveFile): void;
}

const CHON = 'chon';
/** Ô lưu nằm trong kho riêng, chỉ dùng ô 1 */
const O = 1;

const opt = (v: string, n: string, on: boolean) => `<option value="${v}"${on ? ' selected' : ''}>${n}</option>`;
const chon = (id: string, nhan: string, ds: string) => `<label>${nhan}<select id="${id}">${ds}</select></label>`;

export function ganNhanVatThu(h: ThuHooks) {
  const kho = khoRieng(h.base);
  const store = createSaveStore(kho);
  let batTu = false;
  let choi = false;

  const docLuaChon = (): ChonThu => {
    try {
      return docChon(JSON.parse(kho.getItem(CHON) ?? 'null'));
    } catch {
      return docChon(null);
    }
  };
  const vao = (save: SaveFile) => {
    // vào lại thì game rời nhân vật cũ trước (gọi roi), nên bật lại sau khi vào xong
    const giu = batTu;
    h.play(store, save);
    choi = true;
    batTu = giu;
    nut.hidden = false;
  };
  /** Dựng lại nhân vật theo lựa chọn, giữ chỗ đang đứng nếu đang chơi */
  const dung = (c: ChonThu, cho?: SaveWorld) => {
    kho.setItem(CHON, JSON.stringify(c));
    const save = nhanVatThu(c, Date.now(), cho);
    store.writeSlot(O, save);
    vao(save);
  };
  const vaoChoi = () => {
    const cu = store.readSlot(O);
    if (cu.status == 'ok') {
      vao(cu.save);
    } else {
      dung(docLuaChon());
    }
  };

  // ---- màn ngoài: một dòng ở màn chọn nhân vật và ở màn mở đầu
  const dong = () => {
    const d = document.createElement('section');
    d.className = 'thu-dong';
    d.setAttribute('aria-label', 'Nhân vật thử');
    d.innerHTML =
      '<p><b>Nhân vật thử</b> Mở sẵn mọi thứ để kiểm game. Chỉ có trên máy này.</p>' +
      '<button type="button" data-thu="vao">Vào bằng nhân vật thử</button><button type="button" data-thu="moi">Dựng lại từ đầu</button>';
    d.addEventListener('click', (e) => {
      const k = (e.target as HTMLElement).closest<HTMLElement>('[data-thu]')?.dataset.thu;
      if (k == 'vao') vaoChoi();
      if (k == 'moi') dung(docLuaChon());
    });
    return d;
  };
  document.querySelector('#slotList')!.after(dong());
  document.querySelector('#loginBtns')!.after(dong());

  // ---- trong game: nút góc trái dưới (F2) mở bảng chỉnh
  const nut = document.createElement('button');
  nut.type = 'button';
  nut.id = 'bThu';
  nut.className = 'hud';
  nut.textContent = 'Thử';
  nut.setAttribute('aria-label', 'Bảng nhân vật thử');
  nut.hidden = true;
  document.querySelector('#game')!.append(nut);
  const bang = document.createElement('dialog');
  bang.id = 'thuDlg';
  bang.setAttribute('aria-labelledby', 'thuTen');
  document.body.append(bang);
  const gia = (id: string) => bang.querySelector<HTMLSelectElement>('#' + id)!.value;
  const o = (id: string) => bang.querySelector<HTMLElement>('#' + id)!;

  const ve = () => {
    const c = docLuaChon();
    const vk = (i: number) => Object.entries(WEAPONS).map(([k, w]) => opt(k, `${w.t}: ${w.n}`, c.wp[i] == k));
    const he = (i: number) =>
      (i ? opt('', 'Không', !c.root[i]) : '') +
      Object.entries(ELEMENTS)
        .map(([k, e]) => opt(k, e.n, c.root[i] == k))
        .join('');
    const khu = Object.keys(REGIONS)
      .map((r) => {
        const ds = Object.values(ZONES).filter((z) => z.region == r && !z.instance && !z.thap);
        return ds.length
          ? `<optgroup label="${REGIONS[r as keyof typeof REGIONS].dl}">${ds.map((z) => opt(z.id, z.name, z.id == world.zone?.id)).join('')}</optgroup>`
          : '';
      })
      .join('');
    bang.innerHTML =
      '<h2 id="thuTen">Nhân vật thử</h2>' +
      '<div class="thu-luoi">' +
      chon(
        'thuCanh',
        'Cảnh giới',
        Array.from({ length: 32 }, (_, i) => [Math.floor(i / 4) + 1, (i % 4) + 1])
          .map(([r, s]) => opt(`${r}.${s}`, realmName('linh', r, s), c.realm == r && c.stage == s))
          .join(''),
      ) +
      chon(
        'thuMuc',
        'Mức đồ',
        Object.entries(MUC_THU)
          .map(([k, m]) => opt(k, m.n, c.muc == k))
          .join(''),
      ) +
      chon('thuVk0', 'Vũ khí chính', vk(0).join('')) +
      chon('thuVk1', 'Vũ khí phụ', vk(1).join('')) +
      chon(
        'thuOrg',
        'Xuất thân',
        opt('tien', ORIGINS.tien.n, c.org == 'tien') +
          opt('ma', ORIGINS.ma.n, c.org == 'ma') +
          Object.entries(BEASTS)
            .map(([k, b]) => opt(`yeu.${k}`, `${ORIGINS.yeu.n}, ${b.n}`, c.org == 'yeu' && c.beast == k))
            .join(''),
      ) +
      chon(
        'thuDao',
        'Đại đạo',
        opt('linh.the.hon', 'Cả ba', c.path.length > 1) +
          Object.entries(PATHS)
            .map(([k, p]) => opt(k, p.n, c.path.length == 1 && c.path[0] == k))
            .join(''),
      ) +
      chon('thuCan0', 'Linh căn thứ nhất', he(0)) +
      chon('thuCan1', 'Linh căn thứ hai', he(1)) +
      chon('thuCan2', 'Linh căn thứ ba', he(2)) +
      '</div><button type="button" class="big" id="thuDung">Đổi nhân vật theo các ô trên</button>' +
      `<div class="thu-hang"><label>Tới khu<select id="thuKhu">${khu}</select></label><button type="button" id="thuDi">Tới đó</button></div>` +
      `<div class="thu-hang"><button type="button" id="thuBat" aria-pressed="${batTu}">Không mất máu: ${batTu ? 'đang bật' : 'đang tắt'}</button><button type="button" id="thuDay">Hồi đầy, hết hồi chiêu</button><button type="button" id="thuDong">Đóng</button></div>` +
      '<p class="hint">Đổi nhân vật thì tiền, đá, đan và nhiệm vụ cũng đầy lại như mới. Muốn thử trùm cho đúng sức, chọn Người chơi thường và cảnh giới ngang trùm.</p>';
    o('thuDung').onclick = () => {
      const [realm, stage] = gia('thuCanh').split('.').map(Number);
      const [org, beast] = gia('thuOrg').split('.');
      const wp0 = gia('thuVk0');
      const wp1 = gia('thuVk1');
      const root = [...new Set([gia('thuCan0'), gia('thuCan1'), gia('thuCan2')].filter(Boolean))];
      const khac = Object.keys(WEAPONS).find((k) => k != wp0)!;
      const p = game?.p;
      const z = world.zone;
      bang.close();
      dung(
        docChon({
          realm,
          stage,
          muc: gia('thuMuc'),
          org,
          beast: beast ?? c.beast,
          path: gia('thuDao').split('.'),
          root,
          wp: [wp0, wp1 == wp0 ? khac : wp1],
        }),
        // trong bí cảnh, trong tháp thì không có chỗ đứng hợp lệ để giữ
        p && z && !z.instance && !z.thap ? { zone: z.id, x: Math.round(p.x), y: Math.round(p.y) } : undefined,
      );
    };
    o('thuDi').onclick = () => {
      const z = ZONES[gia('thuKhu') as ZoneId];
      const cu = store.readSlot(O);
      bang.close();
      if (cu.status == 'ok') {
        vao({ ...cu.save, world: { zone: z.id, x: z.spawn.x, y: z.spawn.y } });
      }
    };
    o('thuBat').onclick = () => {
      batTu = !batTu;
      ve();
    };
    o('thuDay').onclick = () => {
      const p = game?.p;
      if (p) {
        p.hp = p.max;
        p.mp = p.mpMax;
        p.cd = {};
        p.potions = potionCap();
      }
      bang.close();
    };
    o('thuDong').onclick = () => bang.close();
  };
  const mo = () => {
    if (!choi || nut.hidden || bang.open) return;
    ve();
    bang.showModal();
  };
  nut.onclick = mo;
  nut.addEventListener('pointerdown', (e) => e.stopPropagation());
  window.addEventListener('keydown', (e) => {
    if (e.code == 'F2' && choi) {
      e.preventDefault();
      if (bang.open) bang.close();
      else mo();
    }
  });
  on('mode', () => {
    nut.hidden = !choi || game?.mode != 'world';
  });
  // không mất máu: cứ mỗi phần mười giây lại đầy, đòn đơn nào cũng không hạ nổi người đang đầy máu
  setInterval(() => {
    if (batTu && choi && game?.mode == 'world' && !game.over) {
      game.p.hp = game.p.max;
    }
  }, 100);
  return {
    /** Đã rời nhân vật thử, về nhân vật thật */
    roi() {
      choi = false;
      batTu = false;
      nut.hidden = true;
      if (bang.open) bang.close();
    },
  };
}
