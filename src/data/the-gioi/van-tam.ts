// Lòng Vấn Tâm Tháp (T43, docs/48). Bốn đại lục chung một nền do cong-cu/hinh/khu_thap.py vẽ, mỗi nơi một khu để cửa ra dẫn về đúng thành.
import type { HomeRegion, Zone, ZoneId } from '../../types';

const LONG: Omit<Zone, 'id' | 'region' | 'gates'> = {
  name: 'Vấn Tâm Tháp',
  instance: true,
  thap: true,
  lang: true,
  w: 1000,
  h: 820,
  bg: 'van_tam',
  amb: 0xd8d2f4,
  vien: [],
  deco: [],
  spawn: { x: 500, y: 600 },
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  pickups: [],
  spots: [],
  props: [
    { f: 'p/lamp', x: 446, y: 700, r: 0, light: true },
    { f: 'p/lamp', x: 554, y: 700, r: 0, fx: true, light: true },
  ],
};

export const THAP_ZONE_ID: Record<HomeRegion, ZoneId> = { tuyet: 'vt_tuyet', truc: 'vt_truc', viem: 'vt_viem', dao: 'vt_dao' };

export const THAP_ZONES: Record<ZoneId, Zone> = {
  vt_tuyet: { ...LONG, id: 'vt_tuyet', region: 'tuyet', gates: [{ id: 'ra', x: 500, y: 690, to: 'bt_thanh', at: 'van_tam' }] },
  vt_truc: { ...LONG, id: 'vt_truc', region: 'truc', gates: [{ id: 'ra', x: 500, y: 690, to: 'un_thanh', at: 'van_tam' }] },
  vt_viem: { ...LONG, id: 'vt_viem', region: 'viem', gates: [{ id: 'ra', x: 500, y: 690, to: 'hs_kim', at: 'van_tam' }] },
  vt_dao: { ...LONG, id: 'vt_dao', region: 'dao', gates: [{ id: 'ra', x: 500, y: 690, to: 'hc_thanh', at: 'van_tam' }] },
};
