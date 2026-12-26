// Trùm khinh đồ (T78, docs/84): trước mặt trùm thì đồ và đan chỉ còn một phần tác dụng, trúng liền thì đau dần, uống bình liền thì nhạt dần. Ngoài bãi mọi thứ như cũ.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { drinkPotion } from '../../../src/core/hero-actions';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { congLen, dangDauTrum, duocLuc, laTrum, lienTrung, nangTruocTrum } from '../../../src/core/uy-trum';
import { danTrum } from '../../../src/core/vung-do';
import { TRUM } from '../../../src/data/canh-gioi';
import type { Foe } from '../../../src/types';
import { samDo } from '../bo-do';
import { ROOT, open } from '../san';

function vao(deo: boolean): Foe {
  setProgress({ ...defaultProgress(), stage: 4 });
  if (deo) samDo('cayKy', 'kiem')();
  open({ reg: 'tuyet', wp: ['kiem'] }, 'world', 5);
  prog.stage = 4;
  enterZone('bt_nhai', null, '', { x: 550, y: 415 });
  const e = game.foes.find((q) => q.loai === 'bach_ho')!;
  game.p.x = e.x;
  game.p.y = e.y + 60;
  game.p.invulnT = 0;
  game.p.shieldHp = 0;
  return e;
}

describe('trùm khinh đồ', () => {
  beforeAll(() => {
    WATER_MASK.bt_nhai ??= new Uint8Array(readFileSync(`${ROOT}public/assets/nen/bt_nhai.nuoc.bin`));
  });
  afterEach(() => setProgress(defaultProgress()));

  it('công do đồ cộng thêm chỉ còn một phần khi đánh trùm, đánh quái thường thì đủ', () => {
    const e = vao(true);
    const p = game.p;
    expect(p.atk).toBeGreaterThan(p.nen!.atk * 1.15);
    expect(laTrum(e)).toBe(true);
    expect(congLen(e)).toBeCloseTo(p.nen!.atk * (p.atk / p.nen!.atk) ** TRUM.giuDo, 6);
    expect(congLen({ ...e, k: 'da', loai: 'da' } as Foe)).toBe(p.atk);
  });

  it('không mặc gì thì không bị trừ gì; ở xa trùm thì đồ còn đủ tác dụng', () => {
    const tron = vao(false);
    expect(congLen(tron)).toBeCloseTo(game.p.atk, 6);
    expect(nangTruocTrum(200)).toBeCloseTo(1, 6);
    vao(true);
    expect(nangTruocTrum(200)).toBeGreaterThan(1.1);
    game.p.x += TRUM.tam + 400;
    expect(dangDauTrum()).toBe(false);
    expect(nangTruocTrum(200)).toBe(1);
  });

  it('bóng trong Vấn Tâm Tháp không tính, vì bóng đã theo sức người leo', () => {
    const e = vao(true);
    expect(laTrum({ ...e, bong: true })).toBe(false);
  });

  it('trúng đòn báo trước liền nhau thì đòn sau nặng hơn, tới mức trần; nghỉ đủ lâu thì tính lại từ đầu', () => {
    vao(false);
    const so = Array.from({ length: 5 }, () => lienTrung());
    expect(so).toEqual([0, 1, 2, 3, 3].map((n) => 1 + TRUM.lien * n));
    game.t += TRUM.quenTrung + 0.1;
    expect(lienTrung()).toBe(1);
    // đang lướt né, còn bất tử thì không tính là trúng
    game.p.invulnT = 0.2;
    expect(lienTrung()).toBe(1);
    expect(game.lienTrung!.n).toBe(1);
  });

  it('đang đầy sinh lực thì không gục vì đúng một đòn, kể cả trúng liền trước trùm hơn cảnh giới', () => {
    const e = vao(false);
    e.ap = 1.6;
    const p = game.p;
    for (let i = 0; i < 6; i++) {
      p.hp = p.max;
      p.invulnT = 0;
      danTrum(e, 1e6);
      expect((p.max - p.hp) / p.max).toBeLessThanOrEqual(TRUM.tranLien + 0.001);
    }
  });

  it('uống bình liền trong trận trùm thì dược lực nhạt dần, có đáy; ngoài trận thì luôn đủ', () => {
    vao(false);
    expect(duocLuc()).toBeCloseTo(TRUM.duoc, 6);
    expect(duocLuc()).toBeCloseTo(TRUM.duoc * (1 - TRUM.duocGiam), 6);
    for (let i = 0; i < 9; i++) duocLuc();
    expect(duocLuc()).toBeCloseTo(TRUM.duoc * TRUM.duocDay, 6);
    game.foes = [];
    expect(duocLuc()).toBe(TRUM.duoc);
    const p = game.p;
    p.hp = p.max * 0.2;
    p.potionT = 0;
    drinkPotion();
    expect(p.hp / p.max).toBeGreaterThanOrEqual(0.2 + TRUM.duoc - 0.001);
  });
});
