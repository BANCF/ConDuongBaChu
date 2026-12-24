// Từ điển kiểu dữ liệu của game. Tên trường ngắn trong vòng lặp nóng được giải nghĩa ở đây.

export type RegionId = 'tuyet' | 'truc' | 'viem' | 'dao';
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
}

/** [x, y, rộng, cao, neo x, neo y] trong public/assets/hinh/atlas.png */
export type AtlasFrame = [number, number, number, number, number, number];

/** Một hiệu ứng ở vfx.png: [số khung, mili giây mỗi khung, 1 nếu lặp, nửa bề rộng lớn nhất tính từ neo, điểm ảnh] */
export type VfxAnim = [number, number, number, number];

export interface Point {
  x: number;
  y: number;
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
  /** đúng 2 vũ khí */
  wp: WeaponId[];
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
  /** liên kích của Quyền */
  streak: number;
  streakT: number;
  /** liên hoàn: số lần nối chiêu khác nhau, tối đa 3 */
  link: number;
  linkT: number;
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
  /** quái của bí cảnh (T28): không rơi lẻ, Thủ Vệ có giờ đập sàn và giờ đứng yên */
  secret?: boolean;
  slamT?: number;
  holdT?: number;
  holdX?: number;
  holdY?: number;
  /** hệ số của bãi, nhân vào tu vi nhận được */
  scale?: number;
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
  /** không để lại ấn, không kích phản ứng */
  noReact?: number;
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
  color?: string;
  label?: string;
}

/** Người chơi khác trong cùng khu (chừa sẵn cho O04) */
export interface OtherPlayer extends Point {
  id: string;
  name?: string;
}

/** Dân làng, trẻ con hoặc thú chạy cảnh (chỉ vẽ và hiện chấm trên bản đồ) */
export interface Folk {
  art: string;
  kind: 'dan' | 'tre' | 'thu';
  path: [number, number][];
  wait: [number, number];
  shy?: number;
}

/** Nhà lớn hoặc địa điểm có tên hiện trên bản đồ lớn */
export interface ZonePlace {
  name: string;
  x: number;
  y: number;
}

/** Nhân vật có tên đặt trong khu */
export interface ZoneNpc {
  id: string;
  x: number;
  y: number;
  need?: Need;
  /** tên và vai trò (dùng khi hiện trên bản đồ lớn trước T07 hoặc trong bài kiểm) */
  name?: string;
  role?: string;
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
  bayTam?: (TerrainTrap & { het: number })[];
  /** lúc trận vừa được kích hoạt, để vẽ sáng bừng */
  tranLit?: number;
  /** mốc thời gian giao chiến gần nhất để tính hồi sinh lực ngoài trận */
  lastCombatT?: number;
  /** mã khu sắp tới cần nạp trước ngầm */
  prefetchZone?: ZoneId | null;
  /** mã nhiệm vụ đã xong / đang làm (dùng kiểm need cổng) */
  questsDone?: string[];
  questsActive?: string[];
  /** đang đứng trong vùng an toàn hay không (để bắt lúc bước vào vùng an toàn) */
  inSafe?: boolean;
  /** điểm đánh dấu nhiệm vụ / nhân vật phụ hiện trên bản đồ nhỏ */
  markers?: MinimapMarker[];
  /** người chơi khác trong khu (chừa sẵn cho O04) */
  others?: OtherPlayer[];
  /** bốn cột băng phá được trên sân Bạch Hổ Nhai */
  icePillars?: IcePillar[];
  /** vùng đỏ báo trước của Bạch Hổ đang hiện trên mặt đất */
  dangerZones?: DangerZone[];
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

/** Mã định danh một khu trong thế giới (vd: 'bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai') */
export type ZoneId = string;

/** Điều kiện mở khóa cổng hoặc hiện nhân vật phụ */
export type Need = {
  /** cần 1 Bí cảnh lệnh của vùng này, bước vào thì mất (T28) */
  lenh?: RegionId;
  quest?: string;
  done?: string;
  realm?: [number, number];
};

/** Một bãi quái sống cố định trong khu */
export interface Pack {
  id: string;
  k: FoeKind;
  /** số con tối đa của bãi */
  n: number;
  x: number;
  y: number;
  /** bán kính rải quái quanh tâm bãi */
  r: number;
  /** đại cảnh giới (1 = Luyện Khí) */
  realm: number;
  /** tiểu kỳ (1 = Sơ, 2 = Trung, 3 = Hậu, 4 = Viên mãn) */
  stage: number;
  /** hệ số nhân sinh lực và công, mặc định 1 */
  scale?: number;
  /** giây để hồi lại một con */
  every: number;
  /** mã loại quái mở rộng (đợt 3) */
  loai?: string;
  /** nếp sống khi chưa thấy người (đợt 3) */
  nep?: FoeHabit;
}

/** Cổng nối sang khu khác */
export interface ZoneGate {
  id: string;
  x: number;
  y: number;
  to: ZoneId;
  /** mã cổng đối ứng ở khu đích */
  at: string;
  need?: Need;
}

/** Một chỗ địa hình nguy hiểm, vòng dẹt theo mặt đất */
export interface TerrainTrap extends Point {
  k: 'doc' | 'lun' | 'loc' | 'lua';
  r: number;
  /** đi qua đi lại quanh chỗ của nó, xa nhất chừng này theo ngang và dọc (lốc cát) */
  di?: [number, number];
}

/** Dữ liệu tĩnh của một khu trong thế giới (xem docs/23-the-gioi.md) */
export interface Zone {
  id: ZoneId;
  name: string;
  region: RegionId;
  /** kích thước khu, tính bằng đơn vị logic */
  w: number;
  h: number;
  /** mã file ảnh nền trong public/assets/nen/ nếu khác id (vd: bt_nhai dùng 'tuyet') */
  bg?: string;
  /** màu ánh sáng nền riêng cho khu tối (vd: hang động), bỏ trống thì dùng theo đại lục */
  amb?: number;
  /** sương mù: bán kính nhìn rõ quanh người (đơn vị logic), ngoài đó sương dày dần (T24, Hàn Vụ Lâm) */
  fog?: number;
  /** bí cảnh: khu riêng có giờ đếm, đợt quái, rương (T28) */
  instance?: boolean;
  /** khu phụ (T24): nhãn cổng dẫn tới khu này nhường chỗ trên bản đồ nhỏ như Bí Cảnh Môn */
  side?: boolean;
  /** vùng an toàn: quái không vào, không đánh nhau */
  safe?: { x: number; y: number; r: number };
  /** cây đá sinh ở viền khu và cỏ hoa nhỏ rải trong khu; bỏ trống thì theo đại lục (T24) */
  vien?: string[];
  deco?: string[];
  /** đường và sân vẽ trên nền: [nửa rộng, x0, y0, x1, y1, ...], không rải cỏ lên */
  duong?: number[][];
  /** địa hình nguy hiểm (T24, src/core/bay.ts): vũng độc, cát lún, lốc cát, vệt lửa */
  bay?: TerrainTrap[];
  /** hoa, lá, thuyền nổi trên mặt nước, không cản đường */
  noi?: { f: string; x: number; y: number; fx?: boolean }[];
  /** tâm Truyền Tống Trận (T24, src/core/truyen-tong.ts) */
  tran?: Point;
  /** mặt cầu vẽ sẵn trên nền: không rải sỏi, cỏ, đá đè lên */
  bridges?: { x0: number; x1: number; y: number; r: number }[];
  /** chỗ hiện ra lần đầu */
  spawn: Point;
  gates: ZoneGate[];
  npcs: ZoneNpc[];
  folk: Folk[];
  places: ZonePlace[];
  packs: Pack[];
  pickups: { item: string; x: number; y: number; every: number }[];
  spots: { id: string; x: number; y: number; r: number }[];
  props: { f: string; x: number; y: number; r: number; fx?: boolean; light?: boolean }[];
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
  /** màu nửa dưới: có thì tô chuyển từ t (trên) sang t2 (dưới) */
  t2?: string | number;
  /** tô kiểu overlay cho hình xám ở vfx.png: xám giữa ra đúng màu t, tối thì đậm, sáng thì ngả trắng */
  ov?: any;
  /** tô kiểu screen: làm hình sáng lên theo màu t mà vẫn giữ nét (không thành bóng phẳng như fill) */
  scr?: any;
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
  g?: 0 | 1 | 2 | 3;
  /** hồi chiêu (giây) và linh lực */
  cd: number;
  mp: number;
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
