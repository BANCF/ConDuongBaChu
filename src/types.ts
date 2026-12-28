// Từ điển kiểu dữ liệu của game. Tên trường ngắn trong vòng lặp nóng được giải nghĩa ở đây.
import type { Pack, TerrainTrap, Zone, ZoneId } from './types-khu';
import type { KiepRun } from './types-kiep';
import type { Cau, QuestPickup, TalkState } from './types-nv';
import type { RoiThu } from './types-to';

export * from './types-kiep';
export * from './types-luu';
export * from './types-khu';
export * from './types-nv';
export * from './types-to';

/** Bốn đại lục, 'giua' là Hiểm Địa Tứ Lục (T35), 'troi' là Thượng Không Phù Châu (T49), 'sao' là Tinh Không Cổ Chiến Trường (T97): ba nơi sau không chọn làm quê */
export type RegionId = 'tuyet' | 'truc' | 'viem' | 'dao' | 'giua' | 'troi' | 'sao';
/** Đại lục chọn được làm quê */
export type HomeRegion = Exclude<RegionId, 'giua' | 'troi' | 'sao'>;
export type OriginId = 'tien' | 'ma' | 'yeu';
export type PathId = 'linh' | 'the' | 'hon';
export type ElementId = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho' | 'bang' | 'phong' | 'loi';
export type WeaponId = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';
/** Thứ đang cầm: một vũ khí, hoặc 'tay' khi chưa có món nào */
export type HeldId = WeaponId | 'tay';
/** truc = áp sát, den = bắn xa, da = húc, coc = cọc gỗ luyện công */
export type FoeKind = 'truc' | 'den' | 'da' | 'boss' | 'coc';
export type FoeHabit = 'dao' | 'ngu' | 'canh';
export type GameMode = 'menu' | 'train' | 'fight' | 'world';

/** Thông số loại quái mở rộng trong src/data/quai.ts */
export interface QuaiSpec {
  name: string;
  sprite: string;
  base: 'truc' | 'den' | 'da' | 'boss';
  hpMul: number;
  atMul: number;
  spMul: number;
  /** ghi đè sinh lực, công cố định (vd: trùm thế giới) */
  hp?: number;
  at?: number;
  r: number;
  /** tu vi thưởng (hệ số/giá trị cho T02 đọc) */
  tv: number;
  /** mã đếm nhiệm vụ (Sương Nha Lang Vương tính là 'da' = Sương Nha Lang) */
  countAs: string;
  /** tỉ lệ bóng, chiều cao đầu (đơn vị logic), có phải đầu đàn/trùm không */
  shadowS: number;
  headH: number;
  elite?: boolean;
  /** nhuộm màu nhân cho hình mượn (vd: Sương Tùng Yêu mượn cây, nhuộm xanh băng) */
  tint?: string;
  /** cỡ vẽ, mặc định 1 */
  scale?: number;
  /** vẽ bằng một khung hình đơn thay cho bộ khung m/ (vd: kiếm bia 'p/stele', kiếm hồn 'fly') */
  art?: string;
  /** art có mấy khung (art/0, art/1, ...): 0 và 1 đứng thở, 2 lấy đà, 3 ra đòn (trùm bí cảnh T28) */
  artN?: number;
  /** mượn bộ khung linh thú b/ tuy không phải trùm thế giới (Ảnh Long) */
  khungB?: boolean;
  /** đánh xa nhưng chân chạm đất, không bay lơ lửng như quỷ đăng */
  dat?: boolean;
  /** khung đơn xoay theo hướng lao (phi kiếm) */
  aim?: boolean;
}

/** Cột băng trong sân Bạch Hổ Nhai: bị trùm húc vỡ, mọc lại sau 40 giây */
export interface IcePillar {
  prop: any;
  x: number;
  y: number;
  r: number;
  broken: boolean;
  respawnT: number;
}

/** Vùng đỏ báo trước đang hiện trên sân của Bạch Hổ (dùng chung cho vẽ, sát thương và bot né) */
export interface DangerZone {
  id: number;
  kind: 'circle' | 'fan' | 'line' | 'ring_gap' | 'vanh';
  x: number;
  y: number;
  /** thời điểm xuất hiện trên mặt đất và tổng thời gian báo trước */
  createdAt: number;
  endAt: number;
  r: number;
  /** góc hướng (quạt, dải lao, hoặc hướng khe thoát vòng gai băng) */
  a?: number;
  /** nửa góc mở quạt hoặc nửa góc khe thoát */
  arc?: number;
  /** chiều dài và nửa bề rộng cho dải lao húc */
  len?: number;
  halfW?: number;
  /** bán kính lõi: vòng gai băng thì lõi cũng trúng, vành khăn ('vanh') thì lõi là chỗ đứng được */
  innerR?: number;
  /** của con nào, mạnh gấp mấy công của nó, đã báo cho đồng đội chưa (O07B) */
  cua?: Foe;
  cong?: number;
  bao?: boolean;
}

/** [x, y, rộng, cao, neo x, neo y] trong public/assets/hinh/atlas.webp */
export type AtlasFrame = [number, number, number, number, number, number];

/** Một hiệu ứng ở vfx.webp: [số khung, mili giây mỗi khung, 1 nếu lặp, nửa bề rộng lớn nhất tính từ neo, điểm ảnh] */
export type VfxAnim = [number, number, number, number];

export interface Point {
  x: number;
  y: number;
}

export type BodyId = 'hiep_khach' | 'vo_tang' | 'anh_ve' | 'cam_nu' | 'tuyet_nu' | 'liep_nu' | 'nu_tuong';
export type BeastId = 'ho_ly' | 'ho' | 'xa' | 'ung' | 'quy';

/** Ngoại hình chọn lúc tạo nhân vật (T13): số là thứ tự trong danh sách màu ở data/ngoai-hinh.ts */
export interface Look {
  sex: 'nam' | 'nu';
  body: BodyId;
  hair: number;
  cloth: number;
  skin: number;
}

/** Lựa chọn của người chơi, được lưu trong bản lưu của từng ô (src/save/) */
export interface Build {
  /** vùng khởi đầu */
  reg: RegionId;
  /** xuất thân */
  org: OriginId;
  /** 1 đến 3 đại đạo */
  path: PathId[];
  /** 1 đến 3 linh căn, thứ tự có ý nghĩa: xem docs/04-he-chieu-thuc.md */
  root: ElementId[];
  /** tối đa 2 vũ khí */
  wp: WeaponId[];
  look: Look;
  /** bản thể, chỉ có khi xuất thân là Yêu tu */
  beast?: BeastId;
}

export interface Swing {
  /** thời gian đã qua và tổng thời gian, giây */
  t: number;
  d: number;
  a: number;
  /** danh sách khung hình sẽ lần lượt hiện */
  fr?: number[];
  /** đang xoay người */
  spin?: number;
  /** độ cao nhảy, 1 = 20 điểm ảnh */
  jump?: number;
  f?: number;
}

export interface Dash {
  t: number;
  a: number;
  /** tốc độ */
  v: number;
  /** có giá trị khi là lướt né của người chơi (khác lướt do chiêu) */
  g?: number;
  x?: number;
  y?: number;
  n?: number;
}

/** Nhân vật. Trường kết thúc bằng T là đồng hồ đếm ngược, tính bằng giây. */
export interface Hero extends Point {
  vx: number;
  vy: number;
  /** góc ngắm và góc di chuyển */
  aim: number;
  ma: number;
  moving?: boolean;
  hp: number;
  max: number;
  mp: number;
  /** linh lực tối đa, theo cảnh giới (T55) */
  mpMax: number;
  shieldHp: number;
  shieldT: number;
  atk: number;
  df: number;
  crit: number;
  cooldownCut: number;
  /** tỷ lệ xuyên thủ */
  pen: number;
  lifesteal: number;
  rootBonus: number;
  /** nhân từ công pháp (T29): tốc chạy, hồi linh lực, tu vi từ quái, tốc thiền, sát thương chiêu, đòn thường */
  spdMul: number;
  mpMul: number;
  expMul: number;
  thienMul: number;
  skillMul: number;
  comboMul: number;
  /** sinh lực, công, thủ khi chưa kể trang bị và đan dược (T78) */
  nen?: { max: number; atk: number; df: number };
  /** sát thương thêm theo hệ của đòn */
  elMul: Partial<Record<ElementId, number>>;
  /** 0 hoặc 1: món đang cầm trong build.wp */
  weaponIdx: number;
  /** nhịp kế tiếp của chuỗi đòn */
  step: number;
  comboWeapon?: HeldId;
  last?: number;
  attackT: number;
  castT: number;
  swing: Swing | null;
  dash: Dash | null;
  dodgeT: number;
  /** còn trôi trên sàn băng bao lâu sau khi lướt (T28) */
  truotT?: number;
  /** cửa sổ ra đòn sau lướt */
  after: number;
  from?: Point;
  /** đang giữ nút trọng kích / đang tụ lực */
  heavy?: any;
  charging: { t: number } | null;
  heavyT: number;
  invulnT: number;
  haste: number;
  rage: number;
  /** Kim Cương Bất Hoại */
  steel: number;
  /** yêu hình */
  form: number;
  /** Quy tộc (T48): đang cuộn trong mai; đang bật giáp phản chấn, số lần đã đỡ, linh căn của giáp; giờ nghỉ giữa hai lần dội đòn */
  cuonT?: number;
  phanT?: number;
  phanN?: number;
  phanEl?: ElementId;
  doiT?: number;
  /** liên kích của Quyền */
  streak: number;
  streakT: number;
  /** liên hoàn: số lần nối chiêu khác nhau, tối đa 3 */
  link: number;
  linkT: number;
  /** còn mấy giây mới ra chiêu kế được, và ô chiêu bấm sớm đang chờ tới lượt (T85) */
  nghiT: number;
  cho: number | null;
  lastSkill: string;
  /** hồi chiêu còn lại theo mã chiêu */
  cd: Record<string, number>;
  potions: number;
  potionT: number;
  buf: number;
  combo: number;
  hold: number;
  flash: number;
  dead?: number;
  fly?: number;
  warn?: number;
}

export interface Foe extends Point {
  /** loại quái */
  k: FoeKind;
  vx: number;
  vy: number;
  hp: number;
  max: number;
  at: number;
  df: number;
  /** bán kính va chạm và tốc độ */
  r: number;
  sp: number;
  /** trạng thái AI: go = đi, win = lấy đà, aim = boss ngắm, run = lao */
  st: 'go' | 'win' | 'aim' | 'run';
  t: number;
  a?: number;
  ph: number;
  /** còn bao lâu mới hiện hẳn; > 0 thì chưa bị đánh */
  born: number;
  flash: number;
  strikeT: number;
  dead?: boolean;
  /** ấn thuộc tính để kích phản ứng */
  mark: { el: ElementId; t: number } | null;
  /** tầng tích từ đòn thường, đòn kết tiêu thụ */
  sk?: { el: ElementId; n: number; t: number } | null;
  burn: number;
  burnTick?: number;
  /** yêu độc của Xà tộc (T19): số tầng, thời gian còn lại, nhịp, hệ */
  doc?: { n: number; t: number; tick: number; el: ElementId };
  slow: number;
  stun: number;
  frozen: number;
  sunder: number;
  reactT: number;
  /** đang bị kéo về một điểm */
  pull?: { x: number; y: number; t: number };
  hit?: number;
  /** boss nổi giận khi dưới nửa sinh lực */
  rg?: number;
  n?: number;
  /** cảnh giới và kỳ của quái, tính tu vi và rơi đồ (docs/11) */
  realm?: number;
  stage?: number;
  /** uy áp đang nhân sẵn trong `at` (T55); đã báo cho người chơi là bị áp chế chưa */
  ap?: number;
  apBao?: boolean;
  /** giờ nghỉ giữa hai đòn, 1 là như bảng gốc */
  nhip?: number;
  /** tới giờ này thì đòn nhẹ mới làm nó khựng lại được */
  liT?: number;
  /** quái của bí cảnh (T28): không rơi lẻ, Thủ Vệ có giờ đập sàn và giờ đứng yên */
  secret?: boolean;
  slamT?: number;
  holdT?: number;
  holdX?: number;
  holdY?: number;
  /** bóng trong Vấn Tâm Tháp (T43): tan thành khói, có tu vi mà không rơi gì, không tính vào nhiệm vụ và đồ giám */
  bong?: boolean;
  /** bóng đã bị bỏ xa bấy lâu (T43) */
  xaT?: number;
  /** hệ số của bãi, nhân vào tu vi nhận được */
  scale?: number;
  /** Thú Vương của kỳ ngộ, thủ lĩnh biến dị: vẽ to gấp chừng này (T41, T96) */
  to?: number;
  bien?: { id: import('./data/linh-trieu').BienId; hp: number; t: number; no?: boolean };
  /** mã bãi quái (chế độ world) */
  packId?: string;
  /** tâm bãi để tính bỏ cuộc và quay về (chế độ world) */
  home?: Point;
  /** đã phát hiện người chơi trong chế độ world */
  aggro?: boolean;
  /** đang bỏ cuộc chạy về bãi hồi đầy máu */
  retreat?: boolean;
  /** thời gian đã chạy về bãi để tránh kẹt vô hạn */
  retreatT?: number;
  /** mã loại quái mở rộng (vd: đầu đàn soi_dau_dan từ đợt 3) */
  loai?: string;
  /** chữ thêm sau tên: 'gầy', 'non' (T14) */
  them?: string;
  /** nếp sống khi chưa thấy người (đợt 3) */
  nep?: FoeHabit;
  /** bán kính bãi quái để đi dạo trong bãi */
  packR?: number;
  /** tổng thời gian chui lên/hiện dần (0,6 hoặc 0,8 giây) */
  bornDur?: number;
  /** đang chờ chỗ ngoài nhóm 8 con đuổi: đứng gầm gừ quanh mép */
  waitChase?: boolean;
  /** mốc thời gian gần nhất bị người chơi đánh trúng (ưu tiên vào nhóm 8) */
  hitByPlayerT?: number;
  /** điểm đích đi dạo trong bãi */
  patrolPt?: Point;
  /** thời gian dừng nghỉ giữa hai lượt đi dạo */
  patrolWait?: number;
  /** bộ đếm bước tính thưa cho quái ở xa người chơi */
  farTick?: number;
  /** giai đoạn của Bạch Hổ (1, 2, 3) */
  phase?: number;
  /** thời gian không nhận sát thương khi đổi giai đoạn (1,5 giây) */
  invulnT?: number;
  /** thời gian choáng do húc cột băng (đủ 2,5 giây, nhận +30% sát thương) */
  pillarStun?: number;
  /** số cú lao húc nối tiếp còn lại của Bạch Hổ */
  chargeLeft?: number;
  /** đã gọi 2 con sói ở giai đoạn 2 chưa */
  summonedWolves?: boolean;
  /** sói được Bạch Hổ gọi thêm (xóa khi đặt lại trận) */
  summonedByBoss?: boolean;
  /** thế hệ trận của linh thú để hủy hẹn giờ cũ khi đặt lại trận hoặc đổi giai đoạn */
  fightGen?: number;
  /** linh thú đang lặn mất dạng, đang quay xoáy hút (giây còn lại, T24) */
  hideT?: number;
  pullT?: number;
  /** trùm bí cảnh (T28): khung đang diễn và còn bao lâu, độ rõ (1 là rõ hẳn), độ cao khi nhảy (điểm ảnh) */
  pose?: number;
  poseT?: number;
  mo?: number;
  cao?: number;
  /** trùm đang ở lượt nào của mình, còn bao lâu; giờ gọi thêm quái; đang hở sườn (nhận thêm sát thương) */
  pha?: string;
  phaT?: number;
  /** chỗ đất đứng được gần nhất, để không kẹt trong vách */
  dat?: Point;
  goiT?: number;
  yeuT?: number;
  /** Hỏa Linh: 0 còn tách được, 1 vừa bị đánh cạn, 2 đang tách thành đốm lửa */
  tach?: number;
  /** Hỏa Linh: lần tách sau còn mấy đốm lửa, đốm đã dập thì mất hẳn (T78) */
  conDom?: number;
  /** mã chung của con này giữa các máy trong tổ: bãi#số (O07B, docs/58) */
  ma?: string;
  /** mã phiên của đồng đội đang giữ nó: máy họ chạy trí khôn của nó, máy mình dựng lại theo tin */
  chu?: string;
  roi?: RoiThu;
  /** đang giữ: thù của từng người ('' là mình), lần nhận giữ gần nhất */
  thu?: Record<string, number>;
  giaoLuc?: number;
  /** gục theo tin của đồng đội: mình được mấy phần, 0 là đứng quá xa */
  chia?: number;
}

/** Mục tiêu có thể là quái thật hoặc một điểm trước mặt (none = 1) */
export type Target = Foe | (Point & { r: number; none?: number; [k: string]: any });

export interface HitOptions {
  /** góc đẩy lùi */
  a?: number;
  knockback?: number;
  /** choáng, giây (boss chỉ chịu 35%) */
  stun?: number;
  /** tính là chiêu: hưởng thưởng linh căn và liên hoàn */
  sk?: number;
  /** tích 1 tầng thuộc tính lên quái */
  st?: number;
  lifesteal?: number;
  noReact?: number; // không để lại ấn, không kích phản ứng
  phu?: number; // đòn phụ tự ra (kiếm ấn): không tính là đòn thường để nối liên chiêu (T107)
  crit?: number;
  /** khựng hình khi trúng, giây. Trần 0,12 */
  stop?: number;
  quake?: number;
  /** đầu mũi thương: trúng 1/3 cuối tầm mạnh thêm 25% */
  tip?: number;
  from?: Point;
  loi?: number;
}

export interface Shot extends Point {
  k: string;
  t: number;
  l: number;
  /** góc và tốc độ (đạn của người chơi) */
  a?: number;
  v?: number;
  /** vận tốc (đạn của quái) */
  vx?: number;
  vy?: number;
  foe?: number;
  at?: number;
  r: number;
  co?: number;
  el?: ElementId;
  c?: string;
  pierce?: number;
  seen?: Set<Foe>;
  /** tự tìm mục tiêu: tốc độ bẻ lái và độ trễ */
  home?: number;
  hd?: number;
  /** bán kính nổ */
  boom?: number;
  big?: number;
  /** trúng thì đóng tinh ấn */
  mark?: any;
  /** trúng thì chạy hiệu ứng linh căn này */
  fin?: ElementId;
  /** chiêu sinh ra đạn này (T29) */
  ctx?: string | null;
  [k: string]: any;
}

/** Khí ấn: xem docs/04-he-chieu-thuc.md */
export interface Seal extends Point {
  w: WeaponId;
  id: number;
  t: number;
  /** tuổi */
  b: number;
  a: number;
  /** quái đang mang tinh ấn */
  e?: Foe;
  off?: number;
}

/** Hiệu ứng tự quản: up chạy mỗi bước, draw vẽ mỗi khung, end chạy một lần khi hết giờ */
export interface Effect {
  t?: number;
  /** thời lượng, giây */
  l: number;
  /** 0 = dưới chân nhân vật, 1 = trên cùng */
  lay?: number;
  up?(dt: number): void;
  draw?(): void;
  end?(): void;
  /** chiêu sinh ra hiệu ứng này (T29) */
  ctx?: string | null;
  [k: string]: any;
}

export interface PackRuntime {
  pack: Pack;
  /** thời gian đếm ngược hồi lại bãi trùm sau khi bị hạ, giây */
  respawnT: number;
  cleared: boolean;
  /** thời gian người chơi ra khỏi vòng trùm, giây */
  bossOutT: number;
  /** đồng hồ hồi từng con cho quái thường (15 giây sau khi chết) */
  pendingRespawns: number[];
  /** bãi của nhiệm vụ đang không có việc cần tới (T14) */
  off?: boolean;
}

export interface TravelFade {
  phase: 'out' | 'in';
  t: number;
  d: number;
  to: ZoneId;
  /** mã cổng đối ứng ở khu đích; null thì đặt ở spawn khu */
  at: string | null;
  subtitle?: string;
  /** chỗ đứng ở khu tới khi đi bằng Truyền Tống Trận */
  pos?: Point;
}

export interface TravelState {
  gateId: string | null;
  standT: number;
  fade?: TravelFade;
  /** khóa cổng vừa bước ra để không bị nảy ngược lại ngay */
  lockGateId: string | null;
  /** chờ tải ảnh nền và mặt nạ nước ở trình duyệt trước khi mở màn đen */
  loading?: boolean;
}

export interface ZoneBanner {
  name: string;
  sub: string;
  t: number;
}

export type ZoneNotice = { text: string; t: number; ten?: string };

/** Điểm đánh dấu trên bản đồ nhỏ (chừa cho mục tiêu nhiệm vụ, nhân vật phụ ở T07/T08) */
export interface MinimapMarker {
  x: number;
  y: number;
  kind: 'quest' | 'npc' | 'spot';
  /** dấu của việc trả được là '?', bỏ trống là '!' */
  chu?: string;
  color?: string;
  label?: string;
  /** dấu do luật nhiệm vụ đặt, mỗi lần tính lại thì thay hết */
  nv?: boolean;
}

/** Người chơi khác trong cùng khu: chỗ đứng để chấm lên bản đồ (O07A, core/dong-dao.ts) */
export interface OtherPlayer extends Point {
  id: string;
  name?: string;
  /** cùng tổ với mình (O07B) */
  to?: boolean;
}

export interface GameState {
  mode: GameMode;
  t: number;
  wave: number;
  next: number;
  p: Hero;
  foes: Foe[];
  shots: Shot[];
  fx: Effect[];
  particles: any[];
  texts: any[];
  seals: Seal[];
  shake: number;
  /** còn khựng hình bao lâu */
  stop: number;
  dmgLog: [number, number][];
  over: { win: boolean; t: number; shown?: number } | null;
  kills: number;
  bossKills: number;
  /** số đòn báo trước của trùm vừa trúng liền nhau, và lúc trúng gần nhất (T78) */
  lienTrung?: { n: number; t: number };
  /** số bình đã uống trong trận trùm này và lần uống gần nhất (T78) */
  uongTrum?: { n: number; t: number };
  /** trạng thái các bãi quái trong khu hiện tại (chế độ world) */
  packs?: PackRuntime[];
  /** trạng thái đứng cổng và tối màn chuyển khu */
  travel?: TravelState;
  /** tên khu hiện trong 2 giây khi mới bước vào */
  zoneBanner?: ZoneBanner | null;
  /** câu thông báo khi cổng bị khóa bởi need hoặc lỗi tải khu */
  zoneNotice?: ZoneNotice | null;
  /** đang giẫm địa hình nguy hiểm nào, còn bao lâu tới nhịp sau; loại nào đã nhắc rồi; vệt lửa tạm tự tắt khi đồng hồ ván tới `het` (T24) */
  trap?: { k: TerrainTrap['k']; t: number } | null;
  trapTold?: Partial<Record<TerrainTrap['k'], boolean>>;
  bayTam?: (TerrainTrap & { het: number; bao?: boolean })[];
  /** đang bay theo cột gió: từ đâu tới đâu, bay được bao lâu; vừa đáp thì phải ra khỏi vòng gió mới bay tiếp; đã nhắc chưa (T49) */
  gio?: { x0: number; y0: number; x1: number; y1: number; t: number; d: number } | null;
  gioKhoa?: boolean;
  gioTold?: boolean;
  /** đang ngồi trên lưng tọa kỵ (T59) */
  cuoi?: boolean;
  /** ải của Vấn Tâm Tháp đang bày: tầm nhìn trong sương, sàn băng (T43) */
  suong?: number;
  truot?: boolean;
  /** nước dâng ở Thận Lâu Hải Cung (T28): ngoài vòng này là nước xiết */
  trieu?: { x: number; y: number; r: number } | null;
  /** lúc trận vừa được kích hoạt, để vẽ sáng bừng */
  tranLit?: number;
  /** mốc thời gian giao chiến gần nhất để tính hồi sinh lực ngoài trận */
  lastCombatT?: number;
  /** mã khu sắp tới cần nạp trước ngầm */
  prefetchZone?: ZoneId | null;
  /** đang nói chuyện với ai (T07): đứng yên, không đánh, không bị nhắm */
  talk?: TalkState | null;
  /** lúc vừa nói xong, để bấm nhanh không mở lại ngay */
  talkEnd?: number;
  /** cảnh nói chuyện chờ hết giao chiến mới mở */
  canhCho?: Cau[][];
  /** đang mở sách, bản đồ hay bảng chọn: cảnh nói chuyện chờ đóng xong mới mở */
  banTay?: boolean;
  /** món nhiệm vụ nằm trong khu đang đứng */
  nhat?: QuestPickup[];
  /** số yêu thú hạ liền chưa mất sinh lực, lần né đòn cuối đã tính (việc của Hệ Thống) */
  chuoiSach?: number;
  neLan?: number;
  /** đang đứng trong vùng an toàn hay không (để bắt lúc bước vào vùng an toàn) */
  inSafe?: boolean;
  /** điểm đánh dấu nhiệm vụ / nhân vật phụ hiện trên bản đồ nhỏ */
  markers?: MinimapMarker[];
  /** người chơi khác trong khu (chừa sẵn cho O04) */
  others?: OtherPlayer[];
  /** ván dựng lại của người chơi khác (O07A): tiền tố khung hình nhân vật ('hA'), và nghe to bao nhiêu theo khoảng cách */
  khung?: string;
  nghe?: number;
  /** bốn cột băng phá được trên sân Bạch Hổ Nhai */
  icePillars?: IcePillar[];
  /** vùng đỏ báo trước của Bạch Hổ đang hiện trên mặt đất */
  dangerZones?: DangerZone[];
  /** trận Thiên Kiếp đang diễn ra ở Vấn Kiếp Đài (T03) */
  kiep?: KiepRun | null;
  /** gục giữa trận, chờ đồng đội cứu: đã nằm bấy lâu, được cứu tới đâu (O07B) */
  guc?: { t: number; k: number } | null;
  [k: string]: any;
}

export interface SpatialGrid {
  cell: number;
  cols: number;
  rows: number;
  props: any[][];
  deco: any[][];
  water: any[][];
}

export interface World {
  /** kích thước logic của khu hiện tại */
  w: number;
  h: number;
  /** dữ liệu khu đang đứng khi chơi ở chế độ world */
  zone?: Zone;
  /** mã nền hiện tại trong public/assets/nen/ */
  bg?: string;
  props: any[];
  deco: any[];
  water: any[];
  /** lưới ô không gian để bỏ qua vật ngoài khung nhìn nhanh */
  grid?: SpatialGrid;
  sp?: [number, number, number, number][];
  /** vật cản tròn; null khi ở màn tạo nhân vật */
  obs?: any[] | null;
  wet?: (x: number, y: number) => boolean;
  block?: boolean;
}

export interface SpriteOptions {
  /** alpha */
  a?: number;
  /** tỷ lệ chung, hoặc riêng từng chiều */
  s?: number;
  sx?: number;
  sy?: number;
  /** góc xoay */
  r?: number;
  /** lật ngang, lật dọc */
  fx?: any;
  fy?: any;
  /** độ cao so với mặt đất, điểm ảnh */
  z?: number;
  /** thứ tự vẽ; bỏ trống thì xếp theo y */
  d?: number;
  /** nhuộm màu nhân, hoặc tô kín một màu */
  t?: string | number;
  fill?: string | number;
  /** cộng sáng */
  add?: any;
  /** chịu ánh sáng động */
  lit?: any;
  /** Vẽ kèm bóng đổ dù đã tự đặt độ sâu (render/bong-do.ts) */
  bong?: 0 | 1;
  /** màu nửa dưới: có thì tô chuyển từ t (trên) sang t2 (dưới) */
  t2?: string | number;
  /** tô kiểu overlay cho hình xám ở vfx.webp: xám giữa ra đúng màu t, tối thì đậm, sáng thì ngả trắng */
  ov?: any;
  /** tô kiểu screen: làm hình sáng lên theo màu t mà vẫn giữ nét (không thành bóng phẳng như fill) */
  scr?: any;
  /** giữ khung điểm ảnh, không thay bằng binh khí nét cao (quái là phi kiếm, bia kiếm) */
  diem?: 1;
}

/** Hình của đòn mà hiệu ứng linh căn chạy theo */
export interface VerbShape extends Point {
  /** line = đường thẳng, fan = quạt, arc = cung, ring = vòng, pt = điểm */
  t: 'line' | 'fan' | 'arc' | 'ring' | 'pt';
  a: number;
  r?: number;
  arc?: number;
  w: WeaponId;
  /** bản nhỏ, dùng cho chiêu nối và đòn sau lướt */
  sm?: number;
}

/** el: linh căn, c: màu chính của linh căn, a: góc ngắm, T: mục tiêu */
export type SkillCast = (el: ElementId, c: string, a: number, T: Target) => void;

export interface ComboStep {
  /** giây */
  duration: number;
  /** hệ số nhân công */
  coef: number;
  frames: number[];
  spin?: number;
  jump?: number;
}

export interface SkillInfo {
  n: string;
  /** phẩm của vũ kỹ học từ sách (T33). Không ghi là chiêu tự lĩnh ngộ theo thuần thục */
  g?: number;
  /** chỉ bán ở Tàng Kinh Các của đại lục này (T36) */
  vung?: RegionId;
  /** vũ kỹ trấn phái của nơi này, chỉ đổi bằng công (T47) */
  mon?: string;
  /** hồi chiêu (giây) và linh lực */
  cd: number;
  mp: number;
  /** hệ số sát thương của chiêu cấp cao, chỉnh theo số đo ở can-bang/than-thong (T56). Không ghi là 1 */
  luc?: number;
  d: string;
}

export interface Region {
  n: string;
  d: string;
  /** tên đại lục và cảnh vật theo truyện: docs/09-noi-dung-truyen.md */
  dl: string;
  dlD: string;
  /** đã dựng thế giới nên chọn được lúc tạo nhân vật */
  mo: boolean;
  /** vùng hoang: không chọn làm quê được, không có Bí Cảnh Môn, thành lớn hay linh thú canh giữ */
  hoang?: boolean;
  /** màu ánh sáng nền và màu đèn */
  amb: number;
  lamp: number;
  /** màu và kiểu hạt không khí */
  p: string;
  pk: 'snow' | 'leaf' | 'ember' | 'petal';
  /** linh căn của boss vùng */
  el: ElementId;
  tree: string[];
  deco: string[];
  land: string[];
  /** [khung hình, tên] */
  foe: Record<'truc' | 'den' | 'da', string[]>;
  boss: string[];
}

/** Kiểu vụn khí quanh rồng: hình, tốc độ bay lên (âm là rơi) và độ dạt ngang, đơn vị mỗi giây */
export interface AuraStyle {
  bit: 'spark' | 'leaf' | 'drop' | 'ember' | 'rock' | 'flake' | 'streak' | 'bolt';
  rise: number;
  drift: number;
}
