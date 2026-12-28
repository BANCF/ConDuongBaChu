// Đo cân bằng 24 thần thông hai thức (T110, docs/116): cả hai thức Thiên 20-34%, Linh 24-38%, chỉ thức một dưới 18%.
import { describe, expect, it } from 'vitest';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { dodgeRoll, swapWeapon } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { ARTS } from '../../../src/data/cong-phap';
import { TAN_ARTS_C } from '../../../src/data/cong-phap-tan-c';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { TAN_POWERS_C } from '../../../src/data/than-thong-tan-c';
import { castSlot } from '../../../src/skills';
import { firePowers } from '../../../src/skills/than-thong';
import { donVatHaiThuc, vatHaiThuc } from '../../../src/skills/than-thong-hai-thuc';
import { damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(TAN_ARTS_C);
const RING: [number, number][] = [
  [34, 0],
  [44, 16],
  [44, -16],
  [-34, 6],
];
/** THU_ID=a,b: chỉ đo mấy quyển ấy cho nhanh */
const CHON = process.env.THU_ID?.split(',');
const SEEDS = [1, 2, 3];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

/** Đổi vũ khí tính lại chỉ số thật của cảnh giới, nên đổi xong phải đưa về mức đo chung */
function doiMon() {
  swapWeapon();
  Object.assign(game.p, { atk: 20, max: 200, crit: 0.1, comboMul: 1, skillMul: 1, elMul: {}, pen: 0 });
}

/** Đưa bốn cọc về đúng vòng chuẩn quanh tâm (cx, cy) */
function datCoc(cx: number, cy: number) {
  game.foes.forEach((f, idx) => {
    const [dx, dy] = RING[idx] ?? [34, 0];
    f.x = cx + dx;
    f.y = cy + dy;
  });
}

/**
 * Đánh cọc 24 giây trong thế giới theo đúng khung đo của can-bang/than-thong:
 * bung=true thì giả người chơi chủ động làm đúng việc với vật để bung thức hai;
 * bung=false thì bỏ qua vật để đo riêng sức của thức một.
 */
function doHaiThuc(art: string | null, bung: boolean, n: number, [realm, stage]: readonly [number, number]) {
  setProgress(defaultProgress());
  prog.realm = realm;
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the'], root: ['phong'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  donVatHaiThuc();
  dummies(RING);
  prog.stage = stage;
  if (art) {
    prog.arts.known[art] = { t: 1, x: 0 };
    equipArt(art, 'chu');
    // chỉ đo thần thông, bỏ phần cộng chỉ số nền của công pháp
    Object.assign(game.p, { atk: 20, crit: 0.1, comboMul: 1, skillMul: 1, elMul: {}, pen: 0 });
  }
  Object.assign(game.p, { atk: 20, max: 200 });
  const when = art ? TAN_POWERS_C[art].when : null;
  let traDao = false;
  let dangDung = false;
  let giuDu = 0;

  const d = damageDuring(() => {
    keys.KeyJ = 1;
    run(24, (i) => {
      const p = game.p;
      p.hp = p.max * 0.65;
      p.mp = p.mpMax;
      if (traDao) {
        if (p.weaponIdx !== 0) {
          doiMon();
        }
        traDao = false;
      }

      const v = vatHaiThuc()[0];
      if (!v) {
        if (dangDung) {
          dangDung = false;
          p.x = 340;
          p.y = 330;
        }
        if (giuDu > 0) {
          giuDu--;
          if (giuDu == 0) {
            datCoc(340, 330);
          }
        }
        p.x = 340;
        p.y = 330;
        p.aim = 0;
      } else if (!bung) {
        // không làm gì với vật: dọn khỏi tầm tương tác để không vô tình kích thức hai
        donVatHaiThuc();
        p.x = 340;
        p.y = 330;
        p.aim = 0;
      } else if (v.viec == 'dung_trong') {
        dangDung = true;
        p.x = v.x;
        p.y = v.y;
        p.aim = 0;
      } else if (v.viec == 'du_quai') {
        p.x = v.x - 28;
        p.y = v.y;
        p.aim = 0;
        if (v.t >= 0.36) {
          datCoc(v.x - 18, v.y);
          giuDu = 45;
        }
      } else if (v.viec == 'luot_qua' && v.t >= 0.22) {
        p.dash = null;
        p.dodgeT = 0;
        p.x = v.x - 20;
        p.y = v.y;
        p.aim = 0;
        dodgeRoll();
      } else if (v.viec == 'danh_trung' && v.t >= 0.16) {
        p.x = v.x - 18;
        p.y = v.y;
        p.aim = 0;
      } else if (v.viec == 'doi_vu_khi' && v.t >= 0.16) {
        p.x = v.x;
        p.y = v.y;
        doiMon();
        traDao = true;
      } else if (v.viec == 'roi_xa' && v.t >= 0.24) {
        p.x = v.x - (v.can + 18);
        p.y = v.y;
        p.aim = 0;
      } else if (v.viec == 'chieu_qua' && i % 90 == 0 && v.t >= 0.12) {
        p.x = v.x - 22;
        p.y = v.y;
        p.aim = 0;
      } else {
        p.x = 340;
        p.y = 330;
        p.aim = 0;
      }

      if (i % 90 == 0) {
        castSlot((i / 90) % 3);
      }
      if (i % 300 == 150) {
        dodgeRoll();
      }
      if (i % 300 == 299) {
        p.shieldHp = 0;
        p.invulnT = 0;
        hurtHero(10);
      }
      if (when == 'ha' && i % 180 == 60) {
        firePowers('ha', { x: 374, y: 330, a: 0 });
      }
    });
  });
  release();
  donVatHaiThuc();
  setProgress(defaultProgress());
  return d;
}

describe('cân bằng 24 thần thông hai thức (T110)', () => {
  it('cả hai thức nằm đúng khung Thiên 20-34%, Linh 24-38% và chỉ thức một dưới 18%', () => {
    const nen: Record<string, number> = {};
    const rows: string[] = [];
    const bad: string[] = [];

    for (const id of IDS.filter((k) => !CHON || CHON.includes(k))) {
      const g = ARTS[id].g;
      const tv = TU_VI_CAN[g][0] > 1 ? TU_VI_CAN[g] : ([1, 4] as const);
      const key = tv.join('.');
      const base = (nen[key] ??= mean(SEEDS.map((n) => doHaiThuc(null, false, n, tv))));
      const thuc1 = mean(SEEDS.map((n) => doHaiThuc(id, false, n, tv))) / base - 1;
      const haiThuc = mean(SEEDS.map((n) => doHaiThuc(id, true, n, tv))) / base - 1;
      const laLinh = capOf(g) >= 4;
      const min = laLinh ? 0.24 : 0.2;
      const max = laLinh ? 0.38 : 0.34;
      rows.push(
        `g=${g} ${id.padEnd(23)} ${TAN_POWERS_C[id].when.padEnd(6)} T1=${(thuc1 * 100).toFixed(1).padStart(5)}%  T1+T2=${(haiThuc * 100).toFixed(1).padStart(5)}%`,
      );
      if (thuc1 >= 0.18) {
        bad.push(`${id} thức 1 ${(thuc1 * 100).toFixed(1)}% >= 18%`);
      }
      if (haiThuc < min || haiThuc > max) {
        bad.push(
          `${id} cả hai thức ${(haiThuc * 100).toFixed(1)}% ngoài khung ${(min * 100).toFixed(0)}-${(max * 100).toFixed(0)}%`,
        );
      }
    }

    if (process.env.THU) {
      console.log(rows.join('\n'));
    }
    expect(bad, rows.join('\n')).toEqual([]);
  });
});
