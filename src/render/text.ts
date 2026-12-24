// Chữ nổi, vẽ ở độ phân giải thật của màn hình để dễ đọc.
import { $ } from '../core/env';
import { foeDisplayName, headHeight } from '../core/foes';
import { foeClass, foeTag } from '../core/loot';
import { clamp, dist } from '../core/math';
import { npcHere } from '../core/packs';
import { game, heroName } from '../core/state';
import { getZone, world } from '../core/world';
import { NPCS } from '../data/the-gioi/nguoi';
import { getNpcLivePosition } from './dan-lang';
import { cam, dpr, toPxX, toPxY, zoom } from './view';

export const NPC_NAME_RANGE = 160;

// chữ nổi vẽ ở độ phân giải thật để dễ đọc
export let textCanvas: HTMLCanvasElement | null = null;

export let textCtx: CanvasRenderingContext2D | null = null;

export const initText = () => {
  textCanvas = $('#tx');
  textCtx = textCanvas.getContext('2d');
};

export function drawText() {
  textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  textCtx.textAlign = 'center';
  textCtx.lineJoin = 'round';
  if (game.mode === 'world' && world.zone) {
    textCtx.font = `700 ${Math.round(14 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
    textCtx.lineWidth = 4 * dpr;
    textCtx.strokeStyle = '#140f1e';
    for (const g of world.zone.gates) {
      // đứng ngay dưới cổng đá thì tên cổng đè tên người, bỏ đi
      if (dist(game.p, g) > 240 || (g.need?.kiep && dist(game.p, g) < 26)) {
        continue;
      }
      const dest = getZone(g.to);
      if (!dest) {
        continue;
      }
      // trong bí cảnh: cửa ra ghi rõ là bỏ cuộc, đặt dưới chân để không đè tên nhân vật (T28)
      const inSecret = !!world.zone.instance;
      const x = (toPxX(g.x) - cam.sx) * zoom;
      const y = (toPxY(g.y + (inSecret ? 22 : -26)) - cam.sy) * zoom;
      const label = world.zone.kiep ? 'Xuống núi' : inSecret ? 'Cửa ra (bỏ cuộc)' : `→ ${dest.name}`;
      textCtx.globalAlpha = 0.92;
      textCtx.strokeText(label, x, y);
      textCtx.fillStyle = '#dff7ff';
      textCtx.fillText(label, x, y);
    }
    for (const pr of world.zone.props) {
      if (pr.f !== 'p/vsign' || dist(game.p, pr) > 120) {
        continue;
      }
      const x = (toPxX(pr.x) - cam.sx) * zoom;
      const y = (toPxY(pr.y - 26) - cam.sy) * zoom;
      textCtx.globalAlpha = 0.9;
      textCtx.strokeText('Biển chỉ đường', x, y);
      textCtx.fillStyle = '#f3ead8';
      textCtx.fillText('Biển chỉ đường', x, y);
    }
    // Tên màu vàng trên đầu nhân vật có tên khi người chơi đứng trong 160 đơn vị (docs/30)
    for (const npc of world.zone.npcs ?? []) {
      if (!npcHere(npc)) {
        continue;
      }
      const pos = getNpcLivePosition(npc);
      if (dist(game.p, pos) > NPC_NAME_RANGE) {
        continue;
      }
      const name = npc.name ?? NPCS[npc.id]?.name ?? npc.id;
      const x = (toPxX(pos.x) - cam.sx) * zoom;
      const y = (toPxY(pos.y - 31) - cam.sy) * zoom;
      textCtx.globalAlpha = 0.96;
      textCtx.strokeText(name, x, y);
      textCtx.fillStyle = '#ffd84a';
      textCtx.fillText(name, x, y);
    }
    // Dấu chấm than trên đầu người đang có việc cho mình
    textCtx.font = `800 ${Math.round(24 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
    for (const m of game.markers ?? []) {
      if (m.kind !== 'quest') {
        continue;
      }
      const x = (toPxX(m.x) - cam.sx) * zoom;
      const y = (toPxY(m.y - 38) - cam.sy) * zoom;
      textCtx.globalAlpha = 1;
      const c = m.chu ?? '!';
      textCtx.strokeText(c, x, y);
      textCtx.fillStyle = c == '?' ? '#ffd84a' : '#7dff8a';
      textCtx.fillText(c, x, y);
    }
    textCtx.font = `700 ${Math.round(14 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
    // Đạo hiệu trên đầu nhân vật của mình
    if (heroName && !game.over) {
      const x = (toPxX(game.p.x) - cam.sx) * zoom;
      const y = (toPxY(game.p.y - 31) - cam.sy) * zoom;
      textCtx.globalAlpha = 0.92;
      textCtx.strokeText(heroName, x, y);
      textCtx.fillStyle = '#ffffff';
      textCtx.fillText(heroName, x, y);
    }
    // Tên quái mở rộng / đầu đàn (lấy từ src/data/quai.ts) và chữ "Choáng" trên đầu Bạch Hổ khi húc cột
    // Mỗi loại quái thường chỉ hiện tên cho con gần nhất (trừ đầu đàn và con đang mất máu) để chữ không chồng rối
    const shownNormalName = new Set<string>();
    const nearFoes = game.foes
      .filter((e) => !e.dead && e.k !== 'coc' && e.born <= 0)
      .sort((a, b) => dist(game.p, a) - dist(game.p, b));
    for (const e of nearFoes) {
      if (e.loai === 'bach_ho' && (e.pillarStun ?? 0) > 0) {
        const x = (toPxX(e.x) - cam.sx) * zoom;
        const y = (toPxY(e.y - headHeight(e) - 10) - cam.sy) * zoom;
        textCtx.font = `800 ${Math.round(18 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
        textCtx.globalAlpha = 0.98;
        textCtx.strokeText('Choáng', x, y);
        textCtx.fillStyle = '#ffe07a';
        textCtx.fillText('Choáng', x, y);
        textCtx.font = `700 ${Math.round(14 * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
        continue;
      }
      if (e.k === 'boss') {
        continue;
      }
      // Tên và cảnh giới hiện khi quái để ý mình hoặc bị đánh trúng; tinh anh luôn hiện (docs/11)
      const isElite = foeClass(e) === 'tinhAnh';
      const maxD = isElite ? 220 : 140;
      if (!isElite && e.hp >= e.max && !e.aggro) {
        continue;
      }
      if (dist(game.p, e) > maxD) {
        continue;
      }
      const name = foeDisplayName(e);
      if (!isElite && e.hp >= e.max && shownNormalName.has(name)) {
        continue;
      }
      shownNormalName.add(name);
      const x = (toPxX(e.x) - cam.sx) * zoom;
      const y = (toPxY(e.y - headHeight(e) - 8) - cam.sy) * zoom;
      const tag = foeTag(e);
      const label = game.mode === 'world' ? `${name} · ${tag.realm}` : name;
      textCtx.font = `${isElite ? 800 : 600} ${Math.round((isElite ? 14 : 13) * dpr)}px "Be Vietnam Pro",system-ui,sans-serif`;
      textCtx.globalAlpha = isElite ? 0.96 : 0.9;
      textCtx.strokeText(label, x, y);
      textCtx.fillStyle = tag.color;
      textCtx.fillText(label, x, y);
    }
    textCtx.globalAlpha = 1;
  }
  for (const t of game.texts) {
    const k = clamp(t.t / 0.8, 0, 1);
    // bạo kích: phồng to lúc hiện rồi nảy lên một nhịp, viền dày màu nâu đỏ (T23)
    const pop = t.cr ? 1 + 0.7 * clamp(1 - t.t / 0.14, 0, 1) : t.t < 0.09 ? 1.35 : 1;
    const hop = t.cr ? Math.sin(clamp(t.t / 0.3, 0, 1) * Math.PI) * 9 : 0;
    const z = t.z * pop * (t.cr ? 1.15 : 1);
    const x = (toPxX(t.x) - cam.sx) * zoom;
    const y = (toPxY(t.y) - cam.sy - k * 22 - hop) * zoom;
    textCtx.font = `800 ${Math.round(16 * dpr * z)}px "Be Vietnam Pro",system-ui,sans-serif`;
    textCtx.globalAlpha = 1 - k ** 3;
    textCtx.lineWidth = (t.cr ? 6.5 : 4.5) * dpr;
    textCtx.strokeStyle = t.cr ? '#3a0d02' : '#140f1e';
    textCtx.strokeText(t.s, x, y);
    textCtx.fillStyle = t.c;
    textCtx.fillText(t.s, x, y);
  }
  textCtx.globalAlpha = 1;
}
