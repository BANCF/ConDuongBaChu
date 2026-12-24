// Vấn Kiếp Đài (T03, docs/12): đài đá trên biển mây, nơi đột phá đại cảnh giới. Nền do cong-cu/hinh/khu_kiep.py vẽ.
// Mỗi đại lục có một khu riêng dùng chung nền, để cửa ra dẫn về đúng khu 1 của đại lục đó.
import type { HomeRegion, Zone, ZoneId } from '../../types';

const DAI: Omit<Zone, 'id' | 'region' | 'gates'> = {
  name: 'Vấn Kiếp Đài',
  instance: true,
  kiep: true,
  w: 900,
  h: 720,
  bg: 'van_kiep',
  amb: 0xa8b4e0,
  vien: [],
  deco: [],
  spawn: { x: 450, y: 560 },
  npcs: [],
  folk: [],
  places: [],
  packs: [],
  pickups: [],
  spots: [{ id: 'tam_dai', x: 450, y: 330, r: 46 }],
  props: [
    // trụ dẫn lôi, đèn đá và sư tử đá đứng ngoài mặt đài nên không vướng chân lúc né sét
    { f: 'p/statue', x: 398, y: 512, r: 0 },
    { f: 'p/statue', x: 502, y: 512, r: 0, fx: true },
    { f: 'p/tru_loi', x: 232, y: 262, r: 0, light: true },
    { f: 'p/tru_loi', x: 668, y: 262, r: 0, light: true },
    { f: 'p/tru_loi', x: 232, y: 402, r: 0, light: true },
    { f: 'p/tru_loi', x: 668, y: 402, r: 0, light: true },
    { f: 'p/lamp', x: 362, y: 174, r: 0 },
    { f: 'p/lamp', x: 538, y: 174, r: 0 },
    { f: 'p/lamp', x: 408, y: 596, r: 0 },
    { f: 'p/lamp', x: 492, y: 596, r: 0 },
  ],
};

export const KIEP_ZONE_ID: Record<HomeRegion, ZoneId> = { tuyet: 'vk_tuyet', truc: 'vk_truc', viem: 'vk_viem', dao: 'vk_dao' };

export const KIEP_ZONES: Record<ZoneId, Zone> = {
  vk_tuyet: { ...DAI, id: 'vk_tuyet', region: 'tuyet', gates: [{ id: 'ra', x: 450, y: 612, to: 'bt_thon', at: 'kiep' }] },
  vk_truc: { ...DAI, id: 'vk_truc', region: 'truc', gates: [{ id: 'ra', x: 450, y: 612, to: 'un_trai', at: 'kiep' }] },
  vk_viem: { ...DAI, id: 'vk_viem', region: 'viem', gates: [{ id: 'ra', x: 450, y: 612, to: 'hs_tran', at: 'kiep' }] },
  vk_dao: { ...DAI, id: 'vk_dao', region: 'dao', gates: [{ id: 'ra', x: 450, y: 612, to: 'hc_thon', at: 'kiep' }] },
};
