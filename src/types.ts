// Từ điển kiểu dữ liệu của game. Tên trường ngắn trong vòng lặp nóng được giải nghĩa ở đây.

export type RegionId = 'tuyet' | 'truc' | 'viem' | 'dao';
export type OriginId = 'tien' | 'ma' | 'yeu';
export type PathId = 'linh' | 'the' | 'hon';
export type ElementId = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho' | 'bang' | 'phong' | 'loi';
export type WeaponId = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';
/** truc = áp sát, den = bắn xa, da = húc, coc = cọc gỗ luyện công */
export type FoeKind = 'truc' | 'den' | 'da' | 'boss' | 'coc';
export type GameMode = 'menu' | 'train' | 'fight' | 'world';

/** [x, y, rộng, cao, neo x, neo y] trong public/assets/hinh/atlas.png */
export type AtlasFrame = [number, number, number, number, number, number];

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
  wp: [WeaponId, WeaponId] | WeaponId[];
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
  /** 0 hoặc 1: món đang cầm trong build.wp */
  weaponIdx: number;
  /** nhịp kế tiếp của chuỗi đòn */
  step: number;
  comboWeapon?: WeaponId;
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
  [k: string]: any;
}

export interface PackRuntime {
  pack: Pack;
  /** thời gian đếm ngược hồi lại bãi sau khi bị dọn sạch, giây */
  respawnT: number;
  cleared: boolean;
  /** thời gian người chơi ra khỏi vòng trùm, giây */
  bossOutT: number;
}

export interface TravelFade {
  phase: 'out' | 'in';
  t: number;
  d: number;
  to: ZoneId;
  /** mã cổng đối ứng ở khu đích; null thì đặt ở spawn khu */
  at: string | null;
  subtitle?: string;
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

export interface ZoneNotice {
  text: string;
  t: number;
}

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
  /** mốc thời gian giao chiến gần nhất để tính hồi sinh lực ngoài trận */
  lastCombatT?: number;
  /** mã khu sắp tới cần nạp trước ngầm */
  prefetchZone?: ZoneId | null;
  /** cảnh giới hiện tại của người chơi (dùng kiểm need cổng; mặc định [1, 1]) */
  realm?: [number, number];
  /** mã nhiệm vụ đã xong / đang làm (dùng kiểm need cổng) */
  questsDone?: string[];
  questsActive?: string[];
  /** đang đứng trong vùng an toàn hay không (để bắt lúc bước vào vùng an toàn) */
  inSafe?: boolean;
  /** điểm đánh dấu nhiệm vụ / nhân vật phụ hiện trên bản đồ nhỏ */
  markers?: MinimapMarker[];
  /** người chơi khác trong khu (chừa sẵn cho O04) */
  others?: OtherPlayer[];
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
  /** vùng an toàn: quái không vào, không đánh nhau */
  safe?: { x: number; y: number; r: number };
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
  /** hồi chiêu (giây) và linh lực */
  cd: number;
  mp: number;
  d: string;
}

export interface Region {
  n: string;
  d: string;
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
