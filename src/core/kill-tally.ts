// Cộng số quái và trùm hạ được trong thế giới vào bản lưu, mỗi con chỉ một lần (docs/31).

export interface KillStats {
  kills: number;
  bossKills: number;
}

interface KillSource {
  kills: number;
  bossKills: number;
}

/** Trả về hàm cộng dồn. Đổi sang ván mới (đối tượng game khác) thì đếm lại từ 0. Có cộng thêm thì trả true. */
export function makeKillTally() {
  let src: KillSource | null = null;
  let k = 0;
  let b = 0;
  return (g: KillSource, stats: KillStats): boolean => {
    if (g !== src) {
      src = g;
      k = 0;
      b = 0;
    }
    const dk = Math.max(0, g.kills - k);
    const db = Math.max(0, g.bossKills - b);
    k = Math.max(k, g.kills);
    b = Math.max(b, g.bossKills);
    if (!dk && !db) {
      return false;
    }
    stats.kills += dk;
    stats.bossKills += db;
    return true;
  };
}
