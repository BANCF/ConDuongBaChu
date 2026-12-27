// Bí cảnh (T28, docs/32): vào bằng Bí cảnh lệnh, giờ đếm, các đợt quái, kiếm bia gọi đợt hoặc luật riêng, trùm cuối, rương thưởng.
// Trùm ở bi-canh-trum.ts, luật riêng ở bi-canh-luat.ts, gọi quái ở bi-canh-goi.ts, phần vẽ ở render/bi-canh.ts.
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { SECRETS, SECRET_EXIT_SEC, SECRET_EXP_MUL, SECRET_WAVE_GAP, type SecretDef } from '../data/bi-canh';
import { QUAI } from '../data/quai';
import { dropScroll, rollChestArt } from './bi-kip';
import { chestLoot } from './roi';
import { pushNews } from './tin';
import { noteMonSecret } from './tong-mon';
import { ITEM_COLORS, ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import type { Foe, PathId, Zone } from '../types';
import { ringFx } from '../combat/fx';
import { playSound } from './audio';
import { newRun, secretFoes, secretRun, setSecretRun, spawnGroup, type SecretRun } from './bi-canh-goi';
import { calmRule, inBossYard, openRule, ruleStage, setupRule, stepRule, stepRuleFight } from './bi-canh-luat';
import { stepSecretFoes } from './bi-canh-trum';
import { addSparks, floatText, shakeScreen } from './effects';
import { emit, on } from './events';
import { spawnFoe } from './foes';
import { trieuTheo } from './linh-trieu';
import { dist, rand } from './math';
import { GATE_FADE_T } from './packs';
import { addItem, addLenh, addLinhKhi, danDienCap, lenhCount, lenhName, prog } from './progress';
import { build, game } from './state';
import { getZone, world } from './world';
import { noteDay } from './nhat-khoa';
import { noteCt } from './cong-tich';

export { secretRun } from './bi-canh-goi';
export type { SecretPhase, SecretRun } from './bi-canh-goi';

/** Đang ở trong bí cảnh mà chưa xong thì không ngồi thiền */
export const secretBusy = () => {
  const run = secretRun();
  return !!run && (run.phase === 'danh' || run.phase === 'tru' || run.phase === 'nghi');
};

export function secretDefOfZone(zoneId: string): SecretDef | undefined {
  return Object.values(SECRETS).find((d) => d.zone === zoneId);
}

/** Dựng kiếm bia quanh mộ; bia đứng yên, không đánh, chỉ chờ bị phá */
function spawnSteles(def: SecretDef): Foe[] {
  const st = def.steles!;
  const out: Foe[] = [];
  for (const [x, y] of st.at) {
    const e = spawnFoe('truc', x, y, st.loai, trieuTheo(st.realm, st.stage));
    out.push(e);
    e.secret = true;
    e.scale = SECRET_EXP_MUL;
    e.holdX = x;
    e.holdY = y;
    e.holdT = 1;
    ringFx(x, y, 34, '#b8cce4', 0.6, 0);
  }
  return out;
}

/** Kiếm bia: phá một bia thì đợt kế tiếp hiện quanh bia đó; bia còn lại được kiếm khí che khi kiếm hồn còn bay */
function stepSteles(r: SecretRun) {
  const def = r.def;
  const st = def.steles!;
  const fighting = () => secretFoes().some((e) => e.loai !== st.loai);
  // quái chết bị gỡ khỏi game.foes ngay trong bước, nên giữ danh sách bia riêng
  for (const e of [...r.steles]) {
    if (e.dead || e.hp <= 0 || !game.foes.includes(e)) {
      r.steles.splice(r.steles.indexOf(e), 1);
      const wave = def.waves[Math.min(r.broken, def.waves.length - 1)];
      r.broken++;
      for (const g of wave) {
        spawnGroup(def, g, false, e);
      }
      shakeScreen(7);
      addSparks(e.x, e.y - 20, '#c8d8f0', 24, 160);
      playSound('hit_heavy', 0.7, 0.5);
      game.zoneBanner = { name: `Kiếm bia ${r.broken} / ${st.at.length}`, sub: 'Kiếm hồn thức dậy', t: 1.4 };
      continue;
    }
    // đứng yên, không ra đòn; được che khi còn kiếm hồn
    e.t = 9;
    e.holdT = 1;
    e.invulnT = fighting() ? 0.25 : 0;
  }
  if (r.broken >= st.at.length && !fighting()) {
    r.wave = def.waves.length;
    r.phase = 'nghi';
    r.wait = SECRET_WAVE_GAP;
  }
}

function startWave(r: SecretRun) {
  const def = r.def;
  if (def.steles && !r.stelesUp) {
    r.steles = spawnSteles(def);
    r.stelesUp = true;
    r.phase = 'danh';
    game.zoneBanner = { name: `Phá ${def.steles.at.length} kiếm bia`, sub: def.name, t: 2.2 };
    return;
  }
  if (openRule(r)) {
    r.phase = 'danh';
    return;
  }
  if (r.wave < def.waves.length) {
    for (const g of def.waves[r.wave]) {
      spawnGroup(def, g);
    }
    r.phase = 'danh';
    game.zoneBanner = { name: `Đợt ${r.wave + 1} / ${def.waves.length}`, sub: def.name, t: 1.6 };
  } else if (def.boss) {
    spawnGroup(def, def.boss, true);
    r.phase = 'tru';
    game.zoneBanner = { name: QUAI[def.boss.loai ?? '']?.name ?? def.name, sub: def.bossHint, t: 2.2 };
    playSound('boss_roar', 0.8, 0.5);
  }
}

/** Vào khu bí cảnh: trừ 1 lệnh nếu có, bắt đầu đếm giờ. Rời khu: xóa lượt. */
function onZone() {
  const z = world.zone;
  const def = z ? secretDefOfZone(z.id) : undefined;
  if (!def || !z?.instance) {
    setSecretRun(null);
    return;
  }
  const paid = lenhCount(def.region) > 0;
  if (paid) {
    prog.lenh[def.region] = lenhCount(def.region) - 1;
    emit('progress');
  }
  const r = newRun(def, paid);
  setSecretRun(r);
  setupRule(r);
}

on('zone', onZone);
on('mode', () => setSecretRun(null));

function leaveSecret(sub: string) {
  const z = world.zone;
  const out = z?.gates[0];
  if (!out || !game.travel || game.travel.fade) {
    return;
  }
  game.travel.fade = { phase: 'out', t: 0, d: GATE_FADE_T, to: out.to, at: out.at, subtitle: sub };
}

function openChest(r: SecretRun) {
  if (r.chestOpen) {
    return;
  }
  const def = r.def;
  r.chestOpen = true;
  r.wait = SECRET_EXIT_SEC;
  const p = game.p;
  const paths = build.path as PathId[];
  const el = REGIONS[def.region].el;
  const n = Math.round(rand(def.reward[0], def.reward[1]));
  const got: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const kind = MACH_ITEM[paths[Math.floor(rand(paths.length)) % paths.length]];
    addItem(kind, el);
    got[kind] = (got[kind] ?? 0) + 1;
  }
  addLinhKhi(danDienCap());
  // rương có khi có bí kíp công pháp (T29)
  const art = rollChestArt(def.id);
  if (art) {
    dropScroll(p.x + 30, p.y + 10, art);
  }
  // linh thạch, trang bị, tinh thạch (T31). Huyết Nguyệt Lâm không có trùm thì tính theo cảnh giới vào cửa
  chestLoot(p.x, p.y, trieuTheo(def.boss?.realm ?? def.band[0], 1)[0]);
  noteMonSecret();
  noteDay('bi');
  noteCt('bi');
  const used = def.timeSec - r.t;
  const first = !(def.id in prog.secrets);
  if (r.paid && (first || used < prog.secrets[def.id])) {
    prog.secrets[def.id] = Math.round(used * 10) / 10;
  }
  if (first) {
    addLenh(def.region);
  }
  let k = 0;
  for (const [kind, c] of Object.entries(got)) {
    const name = kind == 'yeuHon' ? `${ITEM_NAMES.yeuHon} (${ELEMENTS[el].n})` : ITEM_NAMES[kind as keyof typeof ITEM_NAMES];
    floatText(p.x, p.y - 60 - k * 16, `+${c} ${name}`, ITEM_COLORS[kind as keyof typeof ITEM_COLORS], 1);
    pushNews(`Rương: ${c} ${name}`, ITEM_COLORS[kind as keyof typeof ITEM_COLORS]);
    k++;
  }
  floatText(p.x, p.y - 60 - k * 16, 'Đan điền đầy linh khí', '#8fd0ff', 1);
  if (first) {
    floatText(p.x, p.y - 76 - k * 16, `+1 ${lenhName(def.region)} (lần đầu)`, '#f4d873', 1.1);
  }
  ringFx(p.x, p.y, 60, '#f4d873', 0.8, 0);
  addSparks(p.x, p.y - 20, '#f4d873', 30, 160, { up: 60 });
  playSound('level_up', 1, 0.6);
  emit('progress');
  emit('mach');
}

/** Quái còn lại tan đi, không tính là bị hạ */
function vanishFoes() {
  for (const e of game.foes) {
    if (e.secret) {
      e.dead = true;
    }
  }
}

function win(r: SecretRun) {
  r.phase = 'thang';
  calmRule(r);
  game.zoneBanner = { name: `Qua ${r.def.name}`, sub: 'Mở rương ở giữa sân', t: 2.4 };
  playSound('level_up', 0.8, 0.5);
}

/** Gọi mỗi bước trong chế độ thế giới, sau khi quái đã đi */
export function stepSecret(dt: number) {
  const r = secretRun();
  if (!r || game.mode !== 'world' || game.travel?.fade) {
    return;
  }
  if (r.phase === 'thang' || r.phase === 'thua') {
    if (r.phase === 'thang' && !r.chestOpen) {
      const spot = world.zone?.spots.find((s) => s.id === 'ruong');
      if (spot && dist(game.p, spot) <= spot.r + 14) {
        openChest(r);
      }
      return;
    }
    r.wait -= dt;
    if (r.wait <= 0) {
      leaveSecret(r.phase === 'thang' ? `Qua ${r.def.name}` : 'Hết giờ');
      r.wait = 99;
    }
    return;
  }
  r.t -= dt;
  if (r.t <= 0) {
    r.t = 0;
    vanishFoes();
    if (!r.def.boss) {
      // nơi không có trùm: trụ được tới hết giờ là qua
      win(r);
      return;
    }
    r.phase = 'thua';
    r.wait = 1.5;
    calmRule(r);
    game.zoneNotice = { ten: 'Hết giờ', text: 'Hết giờ. Bí cảnh khép lại.', t: 2 };
    return;
  }
  stepRule(r, dt);
  stepSecretFoes(r, dt);
  if (r.phase === 'nghi') {
    // cửa đã mở mà người chưa vào sân thì trùm chưa thức
    if (r.wave >= r.def.waves.length && !inBossYard(r)) {
      return;
    }
    r.wait -= dt;
    if (r.wait <= 0) {
      startWave(r);
    }
    return;
  }
  if (r.phase === 'danh') {
    if (r.def.steles) {
      stepSteles(r);
      return;
    }
    if (stepRuleFight(r, dt)) {
      return;
    }
  }
  if (secretFoes().length) {
    return;
  }
  if (r.phase === 'danh') {
    r.wave++;
    r.phase = 'nghi';
    r.wait = SECRET_WAVE_GAP;
    return;
  }
  // hạ trùm
  win(r);
}

/** Dòng trạng thái trên màn: tên, đợt, giờ còn lại */
export function secretStatus(): string | null {
  const run = secretRun();
  if (!run) {
    return null;
  }
  const t = Math.ceil(run.t);
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const n = run.def.waves.length;
  const stage =
    run.phase === 'thang'
      ? run.chestOpen
        ? 'Đã mở rương'
        : 'Mở rương'
      : run.phase === 'thua'
        ? 'Hết giờ'
        : run.phase === 'tru'
          ? 'Trùm'
          : (ruleStage(run) ??
            (run.wave >= n
              ? 'Trùm'
              : run.def.steles
                ? `Kiếm bia ${run.broken} / ${run.def.steles.at.length}`
                : `Đợt ${Math.min(run.wave + 1, n)} / ${n}`));
  return `${run.def.name} · ${stage} · ${clock}`;
}

/** Phần máu còn lại của trùm đang đánh, để vẽ vạch dưới dòng trạng thái; null là chưa có trùm */
export function secretBossHp(): number | null {
  const r = secretRun();
  if (r?.phase !== 'tru') {
    return null;
  }
  const e = secretFoes().find((q) => q.loai === r.def.boss?.loai);
  return e ? e.hp / e.max : null;
}

/** Chỗ ghi vào bản lưu khi đang ở trong bí cảnh: đứng ở Bí Cảnh Môn bên ngoài */
export function exitSpot(z: Zone): { zone: string; x: number; y: number } | null {
  if (!z.instance || !z.gates[0]) {
    return null;
  }
  const out = z.gates[0];
  const g = getZone(out.to)?.gates.find((q) => q.id === out.at);
  return g ? { zone: out.to, x: g.x, y: g.y } : null;
}
